import React, { useState, useRef, useEffect } from 'react';
import { Rail, MountedComponent, ComponentDef, Wire, Pin, WireDuct } from '../types';
import { ComponentRenderer } from './ComponentRenderer';
import { Trash2, GripHorizontal, ToggleLeft, ToggleRight, Cable, ArrowRight, ZoomIn, ZoomOut, Maximize, Minimize } from 'lucide-react';

interface PanelCanvasProps {
  rails: Rail[];
  mountedComponents: MountedComponent[];
  componentDefs: ComponentDef[];
  wires: Wire[];
  activeMode: 'rails' | 'mount' | 'wire';
  wireColor: string;
  wireThickness: number;
  useDuctRouting: boolean;
  activeNodes: string[]; // State of energized terminals for live simulation glow!
  selectedStepTarget?: { fromComp: string; fromPin: string; toComp: string; toPin: string } | null;
  onAddWire: (newWire: Omit<Wire, 'id'>) => void;
  onRemoveWire: (wireId: string) => void;
  onUpdateRails: (updatedRails: Rail[]) => void;
  onUpdateMounted: (updatedMounted: MountedComponent[]) => void;
  onSelectComponent: (mountedId: string | null) => void;
  selectedComponentId: string | null;

  // New customizable channels & rails support:
  wireDucts: WireDuct[];
  onUpdateWireDucts: (updatedDucts: WireDuct[]) => void;
  selectedRailId: string | null;
  selectedDuctId: string | null;
  onSelectRail: (railId: string | null) => void;
  onSelectDuct: (ductId: string | null) => void;
  onRemoveRail: (railId: string) => void;
  onRemoveDuct?: (ductId: string) => void;
  onDragEnd?: () => void;

  panelWidth: number;
  panelHeight: number;
}

export const PanelCanvas: React.FC<PanelCanvasProps> = ({
  rails,
  mountedComponents,
  componentDefs,
  wires,
  activeMode,
  wireColor,
  wireThickness,
  useDuctRouting,
  activeNodes,
  selectedStepTarget,
  onAddWire,
  onRemoveWire,
  onUpdateRails,
  onUpdateMounted,
  onSelectComponent,
  selectedComponentId,

  wireDucts,
  onUpdateWireDucts,
  selectedRailId,
  selectedDuctId,
  onSelectRail,
  onSelectDuct,
  onRemoveRail,
  onRemoveDuct,
  onDragEnd,
  panelWidth,
  panelHeight,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const justDraggedRef = useRef(false);

  // Connection process state
  const [wireStart, setWireStart] = useState<{ compId: string; pinId: string } | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Zoom & Pan State (Figma-style custom board)
  const [scale, setScale] = useState(1.0);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const panOffsetStartRef = useRef({ x: 0, y: 0 });

  // Component Dragging State (Malzeme Montajı / Düzenleme modu)
  const [draggingCompId, setDraggingCompId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState(0);

  // Fullscreen view state
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Entity Dragging State inside Rails mode
  const [draggingEntity, setDraggingEntity] = useState<{
    type: 'rail' | 'duct';
    id: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  // Simple Zoom Controls
  const handleZoomIn = () => setScale((s) => Math.min(5.0, s + 0.15));
  const handleZoomOut = () => setScale((s) => Math.max(0.12, s - 0.15));
  const handleZoomReset = () => {
    setScale(1.0);
    setPanOffset({ x: 0, y: 0 });
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const zoomIntensity = 0.05;
    const delta = e.deltaY < 0 ? 1 : -1;
    setScale((prev) => Math.min(5.0, Math.max(0.12, prev + delta * zoomIntensity)));
  };

  const handleOuterMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    // Allow panning with Left-click (0) on empty backgrounds OR Right-click (2) anywhere on canvas!
    const isLeftClickOnBg = e.button === 0;
    const isRightClick = e.button === 2;

    if (!isLeftClickOnBg && !isRightClick) return;
    if (activeMode === 'wire' && wireStart) return; // Prevent panning mid-connection

    const target = e.target as HTMLElement;
    const isInsideControl = target.closest('button') || target.closest('input') || target.closest('select');
    if (isInsideControl) return;

    if (isRightClick) {
      setIsPanning(true);
      setPanStart({ x: e.clientX, y: e.clientY });
      panOffsetStartRef.current = panOffset;
      e.preventDefault();
      e.stopPropagation();
    } else {
      // Allow panning if clicking directly on canvas framing, background grids or inert container spaces
      if (
        target.id === 'main-panel-board-frame' ||
        target.id === 'main-grid-background-svg' ||
        target.classList.contains('grid-bg-overlay') ||
        target.id === 'zoom-panned-container-inner'
      ) {
        setIsPanning(true);
        setPanStart({ x: e.clientX, y: e.clientY });
        panOffsetStartRef.current = panOffset;
        e.preventDefault();
        e.stopPropagation();
      }
    }
  };

  // Track mouse coordinates in logical workspace coordinate space
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!panelRef.current) return;
    const rect = panelRef.current.getBoundingClientRect();
    const clientXRel = e.clientX - rect.left;
    const clientYRel = e.clientY - rect.top;
    setMousePos({
      x: (clientXRel - panOffset.x) / scale,
      y: (clientYRel - panOffset.y) / scale,
    });
  };

  // Snapping math for absolute positions
  const getComponentTopY = (rail: Rail, def: ComponentDef) => {
    return rail.y + rail.height / 2 - def.height / 2;
  };

  const getPinAbsCoords = (mcId: string, pinId: string) => {
    const mc = mountedComponents.find((c) => c.id === mcId);
    if (!mc) return { x: 0, y: 0 };
    const def = componentDefs.find((d) => d.id === mc.componentDefId);
    const rail = rails.find((r) => r.id === mc.railId);
    if (!def || !rail) return { x: 0, y: 0 };

    const leftX = rail.x + mc.x;
    const topY = getComponentTopY(rail, def);

    const pin = def.pins.find((p) => p.id === pinId);
    if (!pin) return { x: 0, y: 0 };

    const px = leftX + (pin.x / 100) * def.width;
    const py = topY + (pin.y / 100) * def.height;

    return { x: px, y: py };
  };

  // Handles Pin Clicks in Wiring Mode
  const handlePinClick = (e: React.MouseEvent, compId: string, pinId: string) => {
    e.stopPropagation();
    if (activeMode !== 'wire') return;

    if (!wireStart) {
      // Begin drawing wire
      setWireStart({ compId, pinId });
    } else {
      // Connect second endpoint
      if (wireStart.compId === compId && wireStart.pinId === pinId) {
        // Cancel if same pin is clicked twice
        setWireStart(null);
        return;
      }

      onAddWire({
        fromComponentId: wireStart.compId,
        fromPinId: wireStart.pinId,
        toComponentId: compId,
        toPinId: pinId,
        color: wireColor,
        thickness: wireThickness,
      });
      setWireStart(null);
    }
  };

  // Simple Direct bezier curve (used when no ducts are available)
  const getDirectBezierPath = (x1: number, y1: number, x2: number, y2: number) => {
    const cpY1 = y1 < y2 ? y1 - 40 : y1 + 40;
    const cpY2 = y2 < y1 ? y2 - 40 : y2 + 40;
    return `M ${x1} ${y1} C ${x1} ${cpY1}, ${x2} ${cpY2}, ${x2} ${y2}`;
  };

  // Algorithmic Orthogonal Routing through Cable Ducts
  const getDuctRoutedPath = (
    x1: number, y1: number, 
    x2: number, y2: number,
    fromCompId?: string, fromPinId?: string,
    toCompId?: string, toPinId?: string
  ) => {
    const hDucts = wireDucts.filter(d => d.type === 'horizontal');
    const vDucts = wireDucts.filter(d => d.type === 'vertical');

    if (hDucts.length === 0) {
      return getDirectBezierPath(x1, y1, x2, y2);
    }

    // Determine if start pin is in upper or lower half of component
    let isTop1 = y1 < 300; // default fallback
    if (fromCompId && fromPinId && mountedComponents.length > 0) {
      const mc = mountedComponents.find(c => c.id === fromCompId);
      if (mc) {
        const def = componentDefs.find(d => d.id === mc.componentDefId);
        if (def) {
          const pin = def.pins.find(p => p.id === fromPinId || p.name === fromPinId);
          if (pin) {
            isTop1 = pin.y <= 50;
          }
        }
      }
    } else if (rails.length > 0) {
      // Fallback: Decide based on the closest DIN rail center axis
      let closestRail1 = rails[0];
      let minRailDist1 = Infinity;
      rails.forEach((r) => {
        const dist = Math.abs(r.y + r.height / 2 - y1);
        if (dist < minRailDist1) {
          minRailDist1 = dist;
          closestRail1 = r;
        }
      });
      isTop1 = closestRail1 ? (y1 < closestRail1.y + closestRail1.height / 2) : (y1 < 300);
    }

    let dStart = hDucts[0];
    if (isTop1) {
      // Find horizontal ducts above the start pin
      const above = hDucts.filter(d => (d.y + d.height/2) < y1);
      if (above.length > 0) {
        // Pick the closest one above (index 0 after sorting closest to furthest)
        above.sort((a, b) => (b.y + b.height/2) - (a.y + a.height/2));
        dStart = above[0];
      } else {
        // Fallback to mathematically closest horizontal duct
        hDucts.sort((a, b) => Math.abs(a.y + a.height/2 - y1) - Math.abs(b.y + b.height/2 - y1));
        dStart = hDucts[0];
      }
    } else {
      // Find horizontal ducts below the start pin
      const below = hDucts.filter(d => (d.y + d.height/2) > y1);
      if (below.length > 0) {
        // Pick the closest one below
        below.sort((a, b) => (a.y + a.height/2) - (b.y + b.height/2));
        dStart = below[0];
      } else {
        // Fallback to closest horizontal duct
        hDucts.sort((a, b) => Math.abs(a.y + a.height/2 - y1) - Math.abs(b.y + b.height/2 - y1));
        dStart = hDucts[0];
      }
    }

    // Determine if end pin is in upper or lower half of component
    let isTop2 = y2 < 300; // default fallback
    if (toCompId && toPinId && mountedComponents.length > 0) {
      const mc = mountedComponents.find(c => c.id === toCompId);
      if (mc) {
        const def = componentDefs.find(d => d.id === mc.componentDefId);
        if (def) {
          const pin = def.pins.find(p => p.id === toPinId || p.name === toPinId);
          if (pin) {
            isTop2 = pin.y <= 50;
          }
        }
      }
    } else if (rails.length > 0) {
      let closestRail2 = rails[0];
      let minRailDist2 = Infinity;
      rails.forEach((r) => {
        const dist = Math.abs(r.y + r.height / 2 - y2);
        if (dist < minRailDist2) {
          minRailDist2 = dist;
          closestRail2 = r;
        }
      });
      isTop2 = closestRail2 ? (y2 < closestRail2.y + closestRail2.height / 2) : (y2 < 300);
    }

    let dEnd = hDucts[0];
    if (isTop2) {
      // Find horizontal ducts above the end pin
      const above = hDucts.filter(d => (d.y + d.height/2) < y2);
      if (above.length > 0) {
        above.sort((a, b) => (b.y + b.height/2) - (a.y + a.height/2));
        dEnd = above[0];
      } else {
        hDucts.sort((a, b) => Math.abs(a.y + a.height/2 - y2) - Math.abs(b.y + b.height/2 - y2));
        dEnd = hDucts[0];
      }
    } else {
      // Find horizontal ducts below the end pin
      const below = hDucts.filter(d => (d.y + d.height/2) > y2);
      if (below.length > 0) {
        below.sort((a, b) => (a.y + a.height/2) - (b.y + b.height/2));
        dEnd = below[0];
      } else {
        hDucts.sort((a, b) => Math.abs(a.y + a.height/2 - y2) - Math.abs(b.y + b.height/2 - y2));
        dEnd = hDucts[0];
      }
    }

    const cy1 = dStart.y + dStart.height / 2;
    const cy2 = dEnd.y + dEnd.height / 2;

    // Case 1: Same horizontal duct
    if (dStart.id === dEnd.id) {
      return `M ${x1} ${y1} L ${x1} ${cy1} L ${x2} ${cy1} L ${x2} ${y2}`;
    }

    // Case 2: Different horizontal ducts, find a vertical duct to run through
    if (vDucts.length > 0) {
      // Sort vertical ducts by most optimal total length route
      let bestVDuct = vDucts[0];
      let minTotalDist = Infinity;
      vDucts.forEach((vd) => {
        const cxv = vd.x + vd.width / 2;
        // Total horizontal detour cost
        const costVal = Math.abs(cxv - x1) + Math.abs(cxv - x2);
        if (costVal < minTotalDist) {
          minTotalDist = costVal;
          bestVDuct = vd;
        }
      });
      const transitX = bestVDuct.x + bestVDuct.width / 2;

      return `M ${x1} ${y1} L ${x1} ${cy1} L ${transitX} ${cy1} L ${transitX} ${cy2} L ${x2} ${cy2} L ${x2} ${y2}`;
    }

    // Case 3: No vertical ducts fallback (standard step orthogonal)
    return `M ${x1} ${y1} L ${x1} ${cy1} L ${x2} ${cy1} L ${x2} ${cy2} L ${x2} ${y2}`;
  };

  // Component Slide handlers in mounting mode
  const handleCompMouseDown = (e: React.MouseEvent, mcId: string) => {
    if (activeMode !== 'mount') return;
    e.stopPropagation();
    onSelectComponent(mcId);

    const mc = mountedComponents.find((c) => c.id === mcId);
    if (!mc || !panelRef.current) return;

    setDraggingCompId(mcId);
    const rect = panelRef.current.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left - panOffset.x) / scale;
    setDragOffset(mouseX - mc.x);
  };

  // Handles Rail Selection & Dragging in Design Mode
  const handleRailMouseDown = (e: React.MouseEvent, railId: string) => {
    if (activeMode !== 'rails') return;
    e.stopPropagation();
    onSelectRail(railId);
    onSelectDuct(null);
    onSelectComponent(null);

    const rail = rails.find((r) => r.id === railId);
    if (!rail || !panelRef.current) return;

    const rect = panelRef.current.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left - panOffset.x) / scale;
    const mouseY = (e.clientY - rect.top - panOffset.y) / scale;
    setDraggingEntity({
      type: 'rail',
      id: railId,
      offsetX: mouseX - rail.x,
      offsetY: mouseY - rail.y,
    });
  };

  // Handles Cable Channel (Duct) Selection & Dragging in Design Mode
  const handleDuctMouseDown = (e: React.MouseEvent, ductId: string) => {
    if (activeMode !== 'rails') return;
    e.stopPropagation();
    onSelectDuct(ductId);
    onSelectRail(null);
    onSelectComponent(null);

    const duct = wireDucts.find((d) => d.id === ductId);
    if (!duct || !panelRef.current) return;

    const rect = panelRef.current.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left - panOffset.x) / scale;
    const mouseY = (e.clientY - rect.top - panOffset.y) / scale;
    setDraggingEntity({
      type: 'duct',
      id: ductId,
      offsetX: mouseX - duct.x,
      offsetY: mouseY - duct.y,
    });
  };

  useEffect(() => {
    const handleMouseUp = () => {
      if (isPanning) {
        setIsPanning(false);
      }
      if (draggingCompId || draggingEntity) {
        if (onDragEnd) onDragEnd();
        // Mark that we just finished dragging to prevent background click event deselection
        justDraggedRef.current = true;
        setTimeout(() => {
          justDraggedRef.current = false;
        }, 150);
      }
      if (draggingCompId) setDraggingCompId(null);
      if (draggingEntity) setDraggingEntity(null);
    };

    const handleMouseMoveGlobal = (e: MouseEvent) => {
      if (isPanning) {
        const dx = e.clientX - panStart.x;
        const dy = e.clientY - panStart.y;
        setPanOffset({
          x: panOffsetStartRef.current.x + dx,
          y: panOffsetStartRef.current.y + dy,
        });
        return;
      }

      if (!panelRef.current) return;
      const rect = panelRef.current.getBoundingClientRect();
      const mouseX = (e.clientX - rect.left - panOffset.x) / scale;
      const mouseY = (e.clientY - rect.top - panOffset.y) / scale;

      // Handle Component slider dragging
      if (draggingCompId) {
        const mc = mountedComponents.find((c) => c.id === draggingCompId);
        if (!mc) return;

        const def = componentDefs.find((d) => d.id === mc.componentDefId);
        const rail = rails.find((r) => r.id === mc.railId);
        if (!rail || !def) return;

        const newX = Math.max(10, Math.min(rail.width - def.width - 10, mouseX - dragOffset));
        const updated = mountedComponents.map((c) => {
          if (c.id === draggingCompId) {
            return { ...c, x: newX };
          }
          return c;
        });
        onUpdateMounted(updated);
        return;
      }

      // Handle Rail or Cable Channel dragging
      if (draggingEntity) {
        if (draggingEntity.type === 'rail') {
          const rail = rails.find((r) => r.id === draggingEntity.id);
          if (!rail) return;
          const newX = Math.max(5, Math.min(panelWidth - rail.width - 5, mouseX - draggingEntity.offsetX));
          const newY = Math.max(5, Math.min(panelHeight - rail.height - 5, mouseY - draggingEntity.offsetY));
          
          const updated = rails.map((r) => {
            if (r.id === draggingEntity.id) {
              return { ...r, x: newX, y: newY };
            }
            return r;
          });
          onUpdateRails(updated);
        } else if (draggingEntity.type === 'duct') {
          const duct = wireDucts.find((d) => d.id === draggingEntity.id);
          if (!duct) return;
          const newX = Math.max(5, Math.min(panelWidth - duct.width - 5, mouseX - draggingEntity.offsetX));
          const newY = Math.max(5, Math.min(panelHeight - duct.height - 5, mouseY - draggingEntity.offsetY));

          const updated = wireDucts.map((d) => {
            if (d.id === draggingEntity.id) {
              return { ...d, x: newX, y: newY };
            }
            return d;
          });
          onUpdateWireDucts(updated);
        }
      }
    };

    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMoveGlobal);
    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMoveGlobal);
    };
  }, [draggingCompId, dragOffset, draggingEntity, mountedComponents, rails, wireDucts, componentDefs, isPanning, panStart, panOffset, scale, panelWidth, panelHeight]);

  // Check if a terminal point belongs to active guide instruction to flash them
  const isPinTargetHighlight = (mcCode: string, pinName: string) => {
    if (!selectedStepTarget) return false;
    const { fromComp, fromPin, toComp, toPin } = selectedStepTarget;
    return (
      (mcCode === fromComp && pinName === fromPin) ||
      (mcCode === toComp && pinName === toPin)
    );
  };

  return (
    <div
      ref={panelRef}
      id="main-panel-board-frame"
      onWheel={handleWheel}
      onMouseDown={handleOuterMouseDown}
      onMouseMove={handleMouseMove}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => {
        if (justDraggedRef.current) return;
        
        // Only deselect if clicking directly on a canvas background container, framing, or SVG overlay
        const target = e.target as HTMLElement;
        const isBackground = 
          target.id === 'main-panel-board-frame' ||
          target.id === 'main-grid-background-svg' ||
          target.classList.contains('grid-bg-overlay') ||
          target.id === 'zoom-panned-container-inner';
          
        if (isBackground) {
          onSelectComponent(null);
          onSelectRail(null);
          onSelectDuct(null);
          if (wireStart) setWireStart(null);
        }
      }}
      className={`${
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[#F1F5F9] p-4 flex flex-col'
          : 'relative w-full overflow-hidden bg-slate-100 border border-slate-205 rounded-2xl shadow-sm'
      } select-none transition-all ${
        isPanning ? 'cursor-grabbing border-blue-400 ring-2 ring-blue-500/15' : 'cursor-grab hover:shadow-md'
      }`}
      style={{
        height: isFullscreen ? '100vh' : '595px',
        backgroundImage: 'radial-gradient(#e2e8f0 1.2px, transparent 1.2px)',
        backgroundSize: '24px 24px'
      }}
    >
      {/* Zoomed & Panned Content Wrapper div */}
      <div
        id="zoom-panned-container-outer"
        className="absolute inset-0 origin-top-left"
        style={{
          transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${scale})`,
          width: `${panelWidth}px`,
          height: `${panelHeight}px`,
          pointerEvents: 'none'
        }}
      >
        <div 
          id="zoom-panned-container-inner" 
          className="w-full h-full relative pointer-events-auto grid-bg-overlay border-3 border-dashed border-slate-300 rounded-3xl bg-slate-50 shadow-inner"
          style={{
            backgroundImage: 'radial-gradient(#cbd5e1 1.6px, transparent 1.6px)',
            backgroundSize: '24px 24px'
          }}
        >
          
          {/* 1. Behind Overlay: Wire Ducts (Kablo Kanalları) */}
          {wireDucts.map((dct) => {
            const isSelected = selectedDuctId === dct.id;
            return (
              <React.Fragment key={dct.id}>
                <div
                  onMouseDown={(e) => handleDuctMouseDown(e, dct.id)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectDuct(dct.id);
                    onSelectRail(null);
                    onSelectComponent(null);
                  }}
                  className={`absolute bg-slate-300/90 border transition-all ${
                    isSelected && activeMode === 'rails'
                      ? 'border-blue-500 ring-4 ring-blue-500/30 z-20 shadow-lg scale-[1.01]'
                      : 'border-slate-400 shadow-3xs'
                  } overflow-hidden flex items-center justify-center`}
                  style={{
                    left: `${dct.x}px`,
                    top: `${dct.y}px`,
                    width: `${dct.width}px`,
                    height: `${dct.height}px`,
                    borderRadius: '3px',
                    cursor: activeMode === 'rails' ? 'move' : 'default',
                  }}
                >
                  {/* Render real-looking cabinet duct slats (gray slotted stripes) */}
                  <div
                    className={`w-full h-full opacity-35 ${
                      dct.type === 'horizontal' 
                        ? 'bg-[linear-gradient(90deg,transparent_55%,#94a3b8_55%,#94a3b8_65%,transparent_65%)] bg-[size:11px_100%]' 
                        : 'bg-[linear-gradient(0deg,transparent_55%,#94a3b8_55%,#94a3b8_65%,transparent_65%)] bg-[size:100%_11px]'
                    }`}
                  />
                  {dct.type === 'horizontal' ? (
                    <span className="absolute text-[8px] font-mono font-bold tracking-widest text-slate-600 uppercase pointer-events-none opacity-80">H-Kanal</span>
                  ) : (
                    <span className="absolute text-[8px] font-mono font-bold tracking-widest text-slate-600 uppercase pointer-events-none rotate-90 whitespace-nowrap opacity-80">V-Kanal</span>
                  )}
                </div>
                
                {/* Delete button in rails designer mode */}
                {activeMode === 'rails' && isSelected && (
                  <button
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onRemoveDuct) onRemoveDuct(dct.id);
                    }}
                    className="absolute bg-red-600 hover:bg-red-500 text-white p-1.5 rounded-lg shadow-lg hover:scale-105 active:scale-95 transition-all text-[10px] font-bold flex items-center space-x-1 z-40 cursor-pointer"
                    style={{
                      left: `${dct.x + dct.width / 2}px`,
                      top: `${Math.max(5, dct.y - 35)}px`,
                      transform: 'translateX(-50%)',
                    }}
                  >
                    <Trash2 size={12} />
                    <span>Kanalı Sil</span>
                  </button>
                )}
              </React.Fragment>
            );
          })}

          {/* 2. DIN Rails (DIN Rayları) */}
          {rails.map((rail) => {
            const isSelected = selectedRailId === rail.id;
            return (
              <React.Fragment key={rail.id}>
                <div
                  onMouseDown={(e) => handleRailMouseDown(e, rail.id)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectRail(rail.id);
                    onSelectDuct(null);
                    onSelectComponent(null);
                  }}
                  className={`absolute bg-gradient-to-b from-slate-450 via-slate-200 to-slate-450 border-y transition-all ${
                    isSelected && activeMode === 'rails'
                      ? 'border-2 border-blue-550 ring-4 ring-blue-500/30 z-20 shadow-lg scale-[1.015]'
                      : 'border-slate-500 shadow-md shadow-black/35'
                  } flex items-center`}
                  style={{
                    left: `${rail.x}px`,
                    top: `${rail.y}px`,
                    width: `${rail.width}px`,
                    height: `${rail.height}px`,
                    cursor: activeMode === 'rails' ? 'move' : 'default',
                  }}
                >
                  {/* Slidings metal cutouts pattern in real DIN Rails */}
                  <div className="w-full h-full bg-[linear-gradient(90deg,transparent_45%,#475569_45%,#475569_55%,transparent_55%)] bg-[size:18px_100%] opacity-35 flex items-center justify-between px-2.5 pointer-events-none">
                    <span className="text-[9px] font-mono font-bold text-slate-800 select-none">DIN-RAY {rail.name}</span>
                    <GripHorizontal size={13} className="text-slate-800 opacity-40 animate-pulse" />
                  </div>
                </div>

                {/* Delete button in rails designer mode */}
                {activeMode === 'rails' && isSelected && (
                  <button
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveRail(rail.id);
                    }}
                    className="absolute bg-red-650 hover:bg-red-600 text-white p-1.5 rounded-lg shadow-lg hover:scale-105 active:scale-95 transition-all text-[10px] font-bold flex items-center space-x-1 z-40 cursor-pointer"
                    style={{
                      left: `${rail.x + rail.width / 2}px`,
                      top: `${Math.max(5, rail.y - 35)}px`,
                      transform: 'translateX(-50%)',
                    }}
                  >
                    <Trash2 size={12} />
                    <span>Rayı Sil</span>
                  </button>
                )}
              </React.Fragment>
            );
          })}

          {/* 3. Mid layer: Mounted Components on Rails */}
          {mountedComponents.map((mc) => {
            const def = componentDefs.find((d) => d.id === mc.componentDefId);
            const rail = rails.find((r) => r.id === mc.railId);
            if (!def || !rail) return null;

            const leftX = rail.x + mc.x;
            const topY = getComponentTopY(rail, def);
            const isSelected = selectedComponentId === mc.id;

            return (
              <div
                key={mc.id}
                id={`mounted-comp-${mc.id}`}
                onMouseDown={(e) => handleCompMouseDown(e, mc.id)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectComponent(mc.id);
                  onSelectRail(null);
                  onSelectDuct(null);
                }}
                className={`absolute transition-shadow duration-155 ${
                  activeMode === 'mount' ? 'hover:scale-[1.01] hover:brightness-105 z-20 cursor-move' : 'z-10'
                }`}
                style={{
                  left: `${leftX}px`,
                  top: `${topY}px`,
                }}
              >
                <ComponentRenderer
                  def={def}
                  isSelected={isSelected}
                  isDragging={draggingCompId === mc.id}
                  showLabels={activeMode === 'wire'}
                />

                {/* Interactive wiring terminals / pins */}
                {activeMode === 'wire' &&
                  def.pins.map((pin) => {
                    const px = (pin.x / 100) * def.width;
                    const py = (pin.y / 100) * def.height;
                    const isNodeActive = activeNodes.includes(`${mc.id}_${pin.id}`);
                    const isSelectedStep = isPinTargetHighlight(def.code, pin.id) || isPinTargetHighlight(def.code, pin.name);

                    return (
                      <button
                        key={pin.id}
                        title={`${def.code}.${pin.name}`}
                        onMouseDown={(e) => e.stopPropagation()} // Stop bubbling to prevent pan dragging
                        onClick={(e) => handlePinClick(e, mc.id, pin.id)}
                        className="absolute w-5 h-5 -ml-2.5 -mt-2.5 flex items-center justify-center group focus:outline-none"
                        style={{ left: `${px}px`, top: `${py}px`, zIndex: 40 }}
                      >
                        {isNodeActive && (
                          <span className="absolute animate-ping inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
                        )}

                        {isSelectedStep && (
                          <span className="absolute animate-bounce inline-flex h-6 w-6 rounded-full border-2 border-emerald-400 bg-emerald-500/10" />
                        )}

                        <div
                          className={`w-3 h-3 rounded-full border shadow transition-all duration-150 ${
                            isNodeActive
                              ? 'bg-red-500 border-yellow-300 scale-110 shadow-md shadow-red-300/40'
                              : isSelectedStep
                              ? 'bg-emerald-550 border-white scale-110 shadow-md shadow-emerald-400/40 animate-pulse'
                              : 'bg-slate-50 border-slate-400 scale-90 group-hover:scale-120 group-hover:bg-blue-600 group-hover:border-white shadow-3xs'
                          }`}
                        />
                        
                        <span className="absolute -top-5 scale-0 group-hover:scale-100 bg-slate-900 border border-slate-800 text-[8px] font-mono text-white py-0.5 px-1 rounded shadow-md whitespace-nowrap pointer-events-none z-50">
                          {pin.name} {isNodeActive ? '🔋 ENERJİLİ' : ''}
                        </span>
                      </button>
                    );
                  })}

                {/* Delete/Uninstall buttons in mount mode */}
                {activeMode === 'mount' && isSelected && (
                  <button
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateMounted(mountedComponents.filter((c) => c.id !== mc.id));
                      onSelectComponent(null);
                    }}
                    id={`delete-mounted-${mc.id}`}
                    className="absolute -top-9 left-1/2 -translate-x-1/2 bg-red-600 hover:bg-red-500 text-white p-1.5 rounded-lg shadow-lg hover:scale-105 active:scale-95 transition-all text-[11px] font-bold flex items-center space-x-1 z-30"
                  >
                    <Trash2 size={12} />
                    <span>Montajı Sök</span>
                  </button>
                )}
              </div>
            );
          })}

          {/* 4. Top layer: Interactive SVG routing curves */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-30">
            {/* Established wires */}
            {wires.map((w) => {
              const start = getPinAbsCoords(w.fromComponentId, w.fromPinId);
              const end = getPinAbsCoords(w.toComponentId, w.toPinId);

              if (!start.x || !end.x) return null;

              const wirePath = useDuctRouting
                ? getDuctRoutedPath(start.x, start.y, end.x, end.y, w.fromComponentId, w.fromPinId, w.toComponentId, w.toPinId)
                : getDirectBezierPath(start.x, start.y, end.x, end.y);

              const isNode1Active = activeNodes.includes(`${w.fromComponentId}_${w.fromPinId}`);
              const isNode2Active = activeNodes.includes(`${w.toComponentId}_${w.toPinId}`);
              const isWireEnergized = isNode1Active && isNode2Active;

              return (
                <g key={w.id} className="pointer-events-auto group">
                  {/* Thick transparent base path for easier mouse hover selection to delete */}
                  <path
                    d={wirePath}
                    stroke="transparent"
                    strokeWidth={14}
                    fill="none"
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveWire(w.id);
                    }}
                  >
                    <title>{`Kablo Kesiti: ${w.crossSection || '1.50 mm²'}`}</title>
                  </path>

                  {/* Real wire line */}
                  <path
                    d={wirePath}
                    stroke={w.color}
                    strokeWidth={w.thickness}
                    fill="none"
                    strokeLinecap="round"
                    className="transition-all duration-200"
                  >
                    <title>{`Kablo Kesiti: ${w.crossSection || '1.50 mm²'}`}</title>
                  </path>

                  {/* Active energized neon pulse trail */}
                  {isWireEnergized && (
                    <path
                      d={wirePath}
                      stroke="#ef4444"
                      strokeWidth={w.thickness - 0.4}
                      strokeDasharray="10 16"
                      strokeLinecap="round"
                      fill="none"
                      style={{
                        animation: 'dash-flow 1.2s linear infinite'
                      }}
                    />
                  )}

                  {/* Floating Delete Badge on center point of line */}
                  <circle
                    cx={(start.x + end.x) / 2}
                    cy={(start.y + end.y) / 2}
                    r={10}
                    fill="#dc2626"
                    className="opacity-0 group-hover:opacity-100 cursor-pointer duration-150 shadow-md"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveWire(w.id);
                    }}
                  />
                  <path
                    d={`M ${(start.x + end.x) / 2 - 4} ${(start.y + end.y) / 2 - 4} L ${(start.x + end.x) / 2 + 4} ${(
                      start.y + end.y
                    ) / 2 + 4} M ${(start.x + end.x) / 2 + 4} ${(start.y + end.y) / 2 - 4} L ${(
                      start.x + end.x
                    ) / 2 - 4} ${(start.y + end.y) / 2 + 4}`}
                    stroke="#ffffff"
                    strokeWidth={2}
                    className="opacity-0 group-hover:opacity-100 pointer-events-none duration-150"
                  />
                </g>
              );
            })}

            {/* Temporary wire drafting preview trace */}
            {wireStart && (() => {
              const start = getPinAbsCoords(wireStart.compId, wireStart.pinId);
              if (!start.x) return null;

              const tempPath = useDuctRouting
                ? getDuctRoutedPath(start.x, start.y, mousePos.x, mousePos.y, wireStart.compId, wireStart.pinId)
                : getDirectBezierPath(start.x, start.y, mousePos.x, mousePos.y);

              return (
                <path
                  d={tempPath}
                  stroke={wireColor}
                  strokeWidth={wireThickness}
                  strokeDasharray="4 4"
                  fill="none"
                  className="animate-pulse"
                />
              );
            })()}
          </svg>

        </div>
      </div>

      {/* 5. Figma-style overlay Floating Zoom controls (Fixed size, not zoomed) */}
      <div className="absolute bottom-4 right-4 flex items-center bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-slate-205 shadow-xl gap-2 pointer-events-auto z-45">
        <button
          onClick={(e) => { e.stopPropagation(); handleZoomOut(); }}
          className="p-1.5 hover:bg-slate-100 rounded-xl text-slate-500 hover:text-blue-600 active:scale-90 transition-all cursor-pointer"
          title="Uzaklaştır"
        >
          <ZoomOut size={14} />
        </button>
        <span className="text-[10.5px] font-mono font-extrabold text-slate-700 select-none min-w-[36px] text-center">
          {Math.round(scale * 100)}%
        </span>
        <button
          onClick={(e) => { e.stopPropagation(); handleZoomIn(); }}
          className="p-1.5 hover:bg-slate-100 rounded-xl text-slate-500 hover:text-blue-600 active:scale-90 transition-all cursor-pointer"
          title="Yakınlaştır"
        >
          <ZoomIn size={14} />
        </button>
        <div className="h-4 w-[1px] bg-slate-200 mx-0.5" />
        <button
          onClick={(e) => { e.stopPropagation(); handleZoomReset(); }}
          className="p-1.5 hover:bg-slate-100 rounded-xl text-slate-550 hover:text-blue-600 active:scale-90 transition-all cursor-pointer flex items-center justify-center"
          title="Görünümü Ortala (%100)"
        >
          <Maximize size={12} />
        </button>
      </div>

      {/* Floating Instructions/Status Mode overlay inside Canvas */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-slate-200 pointer-events-auto z-40 shadow-xs">
        <div className="flex items-center space-x-2 text-xs">
          <Cable size={14} className="text-blue-600" />
          <span className="text-slate-700 font-medium font-sans">İşlem Modu:</span>
          {activeMode === 'rails' && (
            <span className="px-2 py-0.5 bg-blue-50 text-blue-600 font-bold rounded-lg border border-blue-105">
              PANO TASARIMI (Raylar & Kanallar)
            </span>
          )}
          {activeMode === 'mount' && (
            <span className="px-2 py-0.5 bg-purple-50 text-purple-600 font-bold rounded-lg border border-purple-105">
              MALZEME MONTAJI (DIN Rayına Yerleşim)
            </span>
          )}
          {activeMode === 'wire' && (
            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 font-bold rounded-lg border border-emerald-105">
              KABLOLAMA (İnteraktif Terminal Bağlantısı)
            </span>
          )}
        </div>

        <div className="flex items-center space-x-4">
          {activeMode === 'wire' && wireStart && (
            <div className="flex items-center space-x-1.5 text-xs text-blue-700">
              <span className="font-mono bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded font-bold">
                {
                  (() => {
                    const comp = mountedComponents.find((c) => c.id === wireStart.compId);
                    const def = componentDefs.find((d) => d.id === comp?.componentDefId);
                    return `${def?.code || ''}.${def?.pins.find((p) => p.id === wireStart.pinId)?.name || ''}`;
                  })()
                }
              </span>
              <ArrowRight size={10} className="text-slate-400" />
              <span className="animate-pulse font-medium text-slate-500">Bağlamak için ikinci vida noktasını seçin...</span>
            </div>
          )}

          {activeMode === 'mount' && (
            <p className="text-[10.5px] text-slate-500 font-medium">
              Malzemeleri ray üzerinde süzmek için basılı tutup sürükleyin. Yakınlaştırmak için mouse tekerleğini kullanın.
            </p>
          )}

          {activeMode === 'rails' && (
            <p className="text-[10.5px] text-slate-500 font-medium">
              Ölçülerini değiştirmek için sağ menüden ayarları yapın. Taşıma için Ray/Kanalı tutup sürükleyin.
            </p>
          )}

          {/* Fullscreen Mode Toggle Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsFullscreen(!isFullscreen);
            }}
            id="fullscreen-mode-toggle"
            className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-xl text-xs font-bold transition-all hover:scale-[1.02] active:scale-95 cursor-pointer select-none ${
              isFullscreen
                ? 'bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
            title={isFullscreen ? "Normal ekrana dön" : "Geniş çalışma alanında kablolama yapmak için tam ekrana geçin"}
          >
            {isFullscreen ? <Minimize size={13} /> : <Maximize size={13} />}
            <span>{isFullscreen ? 'Tam Ekrandan Çık' : 'Tam Ekran'}</span>
          </button>
        </div>
      </div>

      <style>{`
        @keyframes dash-flow {
          to {
            stroke-dashoffset: -20px;
          }
        }
      `}</style>
    </div>
  );
};
