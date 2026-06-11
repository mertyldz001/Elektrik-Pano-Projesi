import React, { useState, useEffect, useRef } from 'react';
import { ComponentDef, Rail, MountedComponent, Wire, GuideRecipe, WireDuct } from './types';
import { DEFAULT_COMPONENTS, RECIPES } from './data/predefinedComponents';
import { PanelCanvas } from './components/PanelCanvas';
import { ControlCenter } from './components/ControlCenter';
import { ComponentCreator } from './components/ComponentCreator';
import { resolveCircuit } from './components/SimulationLogic';
import {
  Sparkles,
  RotateCcw,
  Zap,
  Hammer,
  Layers,
  HelpCircle,
  FileCode2,
  Cpu,
  BookmarkCheck,
  CheckCircle,
  Undo,
  Redo,
} from 'lucide-react';

export default function App() {
  const [viewMode, setViewMode] = useState<'workspace' | 'creator'>('workspace');

  // Core visual state registers
  const [componentDefs, setComponentDefs] = useState<ComponentDef[]>(() => {
    const cached = localStorage.getItem('panel_component_defs');
    return cached ? JSON.parse(cached) : DEFAULT_COMPONENTS;
  });

  const [rails, setRails] = useState<Rail[]>(() => {
    const cached = localStorage.getItem('panel_rails');
    return cached ? JSON.parse(cached) : [
      { id: 'rail_1', name: 'A', y: 140, x: 50, width: 740, height: 35 },
      { id: 'rail_2', name: 'B', y: 310, x: 50, width: 740, height: 35 },
      { id: 'rail_3', name: 'C', y: 460, x: 50, width: 740, height: 35 },
    ];
  });

  const [mountedComponents, setMountedComponents] = useState<MountedComponent[]>(() => {
    const cached = localStorage.getItem('panel_mounted_components');
    return cached ? JSON.parse(cached) : [];
  });

  const [wires, setWires] = useState<Wire[]>(() => {
    const cached = localStorage.getItem('panel_wires');
    return cached ? JSON.parse(cached) : [];
  });

  // Customizable grid cable channels State
  const [wireDucts, setWireDucts] = useState<WireDuct[]>(() => {
    const cached = localStorage.getItem('panel_wire_ducts');
    return cached ? JSON.parse(cached) : [
      { id: 'duct_top', type: 'horizontal', x: 20, y: 20, width: 800, height: 24 },
      { id: 'duct_mid1', type: 'horizontal', x: 20, y: 210, width: 800, height: 28 },
      { id: 'duct_mid2', type: 'horizontal', x: 20, y: 380, width: 800, height: 28 },
      { id: 'duct_bottom', type: 'horizontal', x: 20, y: 535, width: 800, height: 24 },
      { id: 'duct_left', type: 'vertical', x: 20, y: 20, width: 24, height: 539 },
      { id: 'duct_right', type: 'vertical', x: 796, y: 20, width: 24, height: 539 },
    ];
  });

  // Highlight and modify selection tracking
  const [selectedRailId, setSelectedRailId] = useState<string | null>(null);
  const [selectedDuctId, setSelectedDuctId] = useState<string | null>(null);

  // Undo/Redo historical snapshots stack
  const [history, setHistory] = useState<{
    rails: Rail[];
    mountedComponents: MountedComponent[];
    wires: Wire[];
    wireDucts: WireDuct[];
  }[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Editor and Routing choices
  const [activeMode, setActiveMode] = useState<'rails' | 'mount' | 'wire'>('wire');
  const [wireColor, setWireColor] = useState('#ef4444'); // red control phase by default
  const [wireThickness, setWireThickness] = useState(2.5);
  const [wireCrossSection, setWireCrossSection] = useState('1.50 mm²');
  const [useDuctRouting, setUseDuctRouting] = useState(true);

  // Active step wiring guides tutorial tracking
  const [activeRecipeId, setActiveRecipeId] = useState<string>('start_stop_latch');
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);

  // Simulation parameters for virtual electricity run
  const [breakerOn, setBreakerOn] = useState(false);
  const [stopBtnPressed, setStopBtnPressed] = useState(false);
  const [startBtnPressed, setStartBtnPressed] = useState(false);

  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);

  // Customizable Panel Dimensions Configuration:
  const [panelWidth, setPanelWidth] = useState<number>(() => {
    const cached = localStorage.getItem('panel_width');
    return cached ? Number(cached) : 1200;
  });
  const [panelHeight, setPanelHeight] = useState<number>(() => {
    const cached = localStorage.getItem('panel_height');
    return cached ? Number(cached) : 800;
  });

  // Current editing state for Custom Component library
  const [editingComponentDef, setEditingComponentDef] = useState<ComponentDef | null>(null);

  // Sync state to localstorage for reliability
  useEffect(() => {
    localStorage.setItem('panel_width', String(panelWidth));
  }, [panelWidth]);

  useEffect(() => {
    localStorage.setItem('panel_height', String(panelHeight));
  }, [panelHeight]);

  useEffect(() => {
    localStorage.setItem('panel_component_defs', JSON.stringify(componentDefs));
  }, [componentDefs]);

  useEffect(() => {
    localStorage.setItem('panel_rails', JSON.stringify(rails));
  }, [rails]);

  useEffect(() => {
    localStorage.setItem('panel_mounted_components', JSON.stringify(mountedComponents));
  }, [mountedComponents]);

  useEffect(() => {
    localStorage.setItem('panel_wires', JSON.stringify(wires));
  }, [wires]);

  useEffect(() => {
    localStorage.setItem('panel_wire_ducts', JSON.stringify(wireDucts));
  }, [wireDucts]);

  // Unified snapshot recorder for undo/redo stack
  const recordSnapshot = (
    r = rails,
    m = mountedComponents,
    w = wires,
    d = wireDucts
  ) => {
    const snapshot = JSON.parse(JSON.stringify({ rails: r, mountedComponents: m, wires: w, wireDucts: d }));
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(snapshot);
    if (newHistory.length > 50) {
      newHistory.shift();
    }
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  // Record initial state on load
  useEffect(() => {
    if (history.length === 0 && rails.length > 0) {
      const snapshot = JSON.parse(JSON.stringify({ rails, mountedComponents, wires, wireDucts }));
      setHistory([snapshot]);
      setHistoryIndex(0);
    }
  }, [rails, mountedComponents, wires, wireDucts, history]);

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      const snapshot = history[prevIndex];
      setRails(snapshot.rails);
      setMountedComponents(snapshot.mountedComponents);
      setWires(snapshot.wires);
      setWireDucts(snapshot.wireDucts);
      setHistoryIndex(prevIndex);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      const snapshot = history[nextIndex];
      setRails(snapshot.rails);
      setMountedComponents(snapshot.mountedComponents);
      setWires(snapshot.wires);
      setWireDucts(snapshot.wireDucts);
      setHistoryIndex(nextIndex);
    }
  };

  // Electrical Simulation Fixed-Point Evaluator
  const simState = resolveCircuit(
    mountedComponents,
    componentDefs,
    wires,
    breakerOn,
    stopBtnPressed,
    startBtnPressed
  );

  // Auto step validation on wiring changes
  useEffect(() => {
    const recipe = RECIPES.find((r) => r.id === activeRecipeId);
    if (!recipe) return;
    const currentStep = recipe.steps[currentStepIndex];
    if (!currentStep) return;

    // Search if matching wire is drawn connecting source to destination
    const stepCompleted = wires.some((w) => {
      // Find components code
      const fromComp = mountedComponents.find((c) => c.id === w.fromComponentId);
      const fromDef = componentDefs.find((d) => d.id === fromComp?.componentDefId);
      const toComp = mountedComponents.find((c) => c.id === w.toComponentId);
      const toDef = componentDefs.find((d) => d.id === toComp?.componentDefId);

      const fPin = fromDef?.pins.find((p) => p.id === w.fromPinId);
      const tPin = toDef?.pins.find((p) => p.id === w.toPinId);

      // Verify either orientation (bidirectional wire)
      const forwardMatch =
        fromDef?.code === currentStep.fromComponentCode &&
        (fPin?.name === currentStep.fromPinName || fPin?.id === currentStep.fromPinName) &&
        toDef?.code === currentStep.toComponentCode &&
        (tPin?.name === currentStep.toPinName || tPin?.id === currentStep.toPinName);

      const backwardMatch =
        toDef?.code === currentStep.fromComponentCode &&
        (tPin?.name === currentStep.fromPinName || tPin?.id === currentStep.fromPinName) &&
        fromDef?.code === currentStep.toComponentCode &&
        (fPin?.name === currentStep.toPinName || fPin?.id === currentStep.toPinName);

      return forwardMatch || backwardMatch;
    });

    if (stepCompleted) {
      if (currentStepIndex < recipe.steps.length - 1) {
        // Automatically advance to the next step
        setCurrentStepIndex((prev) => prev + 1);
      } else {
        // Complete the tutorial circuit
        setCurrentStepIndex(recipe.steps.length);
      }
    }
  }, [wires, activeRecipeId, currentStepIndex, mountedComponents, componentDefs]);

  // Handlers
  const handleAddRail = () => {
    const maxName = rails.reduce((max, r) => (parseInt(r.name) > max ? parseInt(r.name) : max), 0);
    const newY = rails.length > 0 ? Math.min(500, rails[rails.length - 1].y + 90) : 250;

    const newRail: Rail = {
      id: `rail_${Date.now()}`,
      name: String(maxName + 1),
      y: newY,
      x: 50,
      width: 740,
      height: 35,
    };
    const updated = [...rails, newRail];
    setRails(updated);
    setSelectedRailId(newRail.id);
    setSelectedDuctId(null);
    recordSnapshot(updated, mountedComponents, wires, wireDucts);
  };

  const handleRemoveRail = (railId: string) => {
    const updatedRails = rails.filter((r) => r.id !== railId);
    const updatedMounts = mountedComponents.filter((mc) => mc.railId !== railId);
    setRails(updatedRails);
    setMountedComponents(updatedMounts);
    if (selectedRailId === railId) setSelectedRailId(null);
    recordSnapshot(updatedRails, updatedMounts, wires, wireDucts);
  };

  const handleUpdateRail = (updatedRail: Rail) => {
    const updated = rails.map((r) => (r.id === updatedRail.id ? updatedRail : r));
    setRails(updated);
  };

  const handleAddDuct = (type: 'horizontal' | 'vertical') => {
    const newId = `duct_${Date.now()}`;
    // Position nicely offset from existing ducts to avoid overlapping
    const count = wireDucts.filter(d => d.type === type).length;
    const newDuct: WireDuct = {
      id: newId,
      type,
      x: type === 'horizontal' ? 30 : Math.min(800, 120 + count * 160),
      y: type === 'horizontal' ? Math.min(550, 80 + count * 140) : 20,
      width: type === 'horizontal' ? 740 : 25,
      height: type === 'horizontal' ? 25 : 535,
    };
    const updated = [...wireDucts, newDuct];
    setWireDucts(updated);
    setSelectedDuctId(newId);
    setSelectedRailId(null);
    recordSnapshot(rails, mountedComponents, wires, updated);
  };

  const handleRemoveDuct = (ductId: string) => {
    const updated = wireDucts.filter(d => d.id !== ductId);
    setWireDucts(updated);
    if (selectedDuctId === ductId) setSelectedDuctId(null);
    recordSnapshot(rails, mountedComponents, wires, updated);
  };

  const handleUpdateDuct = (updatedDuct: WireDuct) => {
    const updated = wireDucts.map(d => d.id === updatedDuct.id ? updatedDuct : d);
    setWireDucts(updated);
  };

  const handleMountComponent = (compDefId: string, railId: string) => {
    const def = componentDefs.find((d) => d.id === compDefId);
    if (!def) return;

    // Place adjacent horizontally inline along the targets DIN rail slots
    const sameRail = mountedComponents.filter((c) => c.railId === railId);
    let rightmostX = 15;
    sameRail.forEach((c) => {
      const d = componentDefs.find((item) => item.id === c.componentDefId);
      if (d) {
        const farX = c.x + d.width + 12;
        if (farX > rightmostX) rightmostX = farX;
      }
    });

    const newMounted: MountedComponent = {
      id: `mount_${Date.now()}`,
      componentDefId: compDefId,
      railId: railId,
      x: rightmostX,
    };

    const updated = [...mountedComponents, newMounted];
    setMountedComponents(updated);
    recordSnapshot(rails, updated, wires, wireDucts);
  };

  const handleAddWire = (newWire: Omit<Wire, 'id'>) => {
    const wire: Wire = {
      ...newWire,
      crossSection: wireCrossSection,
      id: `wire_${Date.now()}`,
    };
    const updated = [...wires, wire];
    setWires(updated);
    recordSnapshot(rails, mountedComponents, updated, wireDucts);
  };

  const handleRemoveWire = (wireId: string) => {
    const updated = wires.filter((w) => w.id !== wireId);
    setWires(updated);
    // Reset guide pointer index if wires removed to let user repeat
    setCurrentStepIndex(0);
    recordSnapshot(rails, mountedComponents, updated, wireDucts);
  };

  const handleCustomComponentSave = (newComp: ComponentDef) => {
    const exists = componentDefs.some((d) => d.id === newComp.id);
    let updated: ComponentDef[];
    if (exists) {
      updated = componentDefs.map((d) => (d.id === newComp.id ? newComp : d));
    } else {
      updated = [...componentDefs, newComp];
    }
    setComponentDefs(updated);
    setEditingComponentDef(null);
    setViewMode('workspace');
  };

  const handleEditComponentClick = (comp: ComponentDef) => {
    setEditingComponentDef(comp);
    setViewMode('creator');
  };

  const handleDeleteComponentDef = (id: string) => {
    // Prevent deleting default components critical for tutorials
    const isPredefined = DEFAULT_COMPONENTS.some((d) => d.id === id);
    if (isPredefined) {
      alert('Eğitim ve senaryolarda kullanılan varsayılan sistem elemanları silinemez.');
      return;
    }

    if (confirm('Bu komponent kütüphaneden kalıcı olarak silinecektir. Bu parça ile yapılan tüm montajlar ve bunlara bağlı kablolar da sökülecektir. Onaylıyor musunuz?')) {
      // 1. Remove from componentdefs
      setComponentDefs(componentDefs.filter((d) => d.id !== id));
      // 2. Remove all mounted components of this type
      const remainingMounts = mountedComponents.filter((mc) => mc.componentDefId !== id);
      setMountedComponents(remainingMounts);
      // 3. Keep track of what we removed to clean up wires
      const removedMcIds = mountedComponents
        .filter((mc) => mc.componentDefId === id)
        .map((mc) => mc.id);
      if (removedMcIds.length > 0) {
        setWires((prevWires) =>
          prevWires.filter(
            (w) =>
              !removedMcIds.includes(w.fromComponentId) &&
              !removedMcIds.includes(w.toComponentId)
          )
        );
      }
      setSelectedComponentId(null);
      recordSnapshot(rails, remainingMounts, wires.filter(w => !removedMcIds.includes(w.fromComponentId) && !removedMcIds.includes(w.toComponentId)), wireDucts);
    }
  };

  // Drag operations finalize
  const handleDragEnd = () => {
    recordSnapshot(rails, mountedComponents, wires, wireDucts);
  };

  const handleClearMountsAndReset = () => {
    if (confirm('Panodaki bütün monteli parçaları ve kabloları sökmek istediğinizden emin misiniz?')) {
      setMountedComponents([]);
      setWires([]);
      setCurrentStepIndex(0);
      recordSnapshot(rails, [], [], wireDucts);
    }
  };

  const handleClearWiresOnly = () => {
    if (confirm('Panodaki bütün çekilen kabloları sökmek istiyor musunuz?')) {
      setWires([]);
      setCurrentStepIndex(0);
      recordSnapshot(rails, mountedComponents, [], wireDucts);
    }
  };

  // Clear everything completely (rails, ducts, mounted components, wires)
  const handlePanelReset = () => {
    if (confirm('Panodaki bütün rayları, kablo kanallarını, monteli kompanentleri ve kabloları temizleyip boş sayfa açmak istediğinizden emin misiniz?')) {
      setRails([]);
      setMountedComponents([]);
      setWires([]);
      setWireDucts([]);
      setCurrentStepIndex(0);
      setSelectedRailId(null);
      setSelectedDuctId(null);
      recordSnapshot([], [], [], []);
    }
  };

  // Auto Drag Wires Recipe Auto-placement System (Solves exact logical routes)
  const handleAutoDrawWires = (recipe: GuideRecipe) => {
    if (rails.length === 0) {
      alert('Otomatik kablo bağlantısı çizilebilmesi için öncelikle en az bir adet DIN Rayı eklemiş olmalısınız.');
      return;
    }
    // 1. Ensure all requested components are mounted. If missing, auto-place them!
    const updatedMounts = [...mountedComponents];
    const designPinsToWire: Omit<Wire, 'id'>[] = [];

    // Find or mount the modules
    const resolveOrMount = (code: string, defId: string) => {
      const existing = updatedMounts.find((mc) => {
        const def = componentDefs.find((d) => d.id === mc.componentDefId);
        return def?.code === code;
      });
      if (existing) return existing.id;

      // Auto mount on rail
      const targetRailId = rails[0].id; // Place on Rail A
      const def = componentDefs.find((d) => d.id === defId);
      if (!def) return '';

      // Find position spacing
      const sameRail = updatedMounts.filter((c) => c.railId === targetRailId);
      let newX = 20;
      sameRail.forEach((mc) => {
        const d = componentDefs.find((item) => item.id === mc.componentDefId);
        if (d) newX = Math.max(newX, mc.x + d.width + 15);
      });

      const newId = `mount_auto_${Date.now()}-${code}`;
      updatedMounts.push({
        id: newId,
        componentDefId: defId,
        railId: targetRailId,
        x: newX,
      });
      return newId;
    };

    // Auto mount the standard circuit modules
    const f2Id = resolveOrMount('F2', 'breaker_1p');
    const sb1Id = resolveOrMount('SB1', 'stop_button');
    const sb2Id = resolveOrMount('SB2', 'start_button');
    const km1Id = resolveOrMount('KM1', 'contactor_standard');
    const x1Id = resolveOrMount('X1', 'terminal_block_set');

    if (recipe.id === 'relay_self_holding') {
      resolveOrMount('KA1', 'relay_8pin');
    }

    // Connect wires matching step logic
    recipe.steps.forEach((step) => {
      const getCompByCode = (code: string) => {
        const inst = updatedMounts.find((mc) => {
          const def = componentDefs.find((d) => d.id === mc.componentDefId);
          return def?.code === code;
        });
        return inst;
      };

      const fromInst = getCompByCode(step.fromComponentCode);
      const toInst = getCompByCode(step.toComponentCode);

      if (!fromInst || !toInst) return;

      const fromDef = componentDefs.find((d) => d.id === fromInst.componentDefId);
      const toDef = componentDefs.find((d) => d.id === toInst.componentDefId);

      const fromPin = fromDef?.pins.find((p) => p.name === step.fromPinName || p.id === step.fromPinName);
      const toPin = toDef?.pins.find((p) => p.name === step.toPinName || p.id === step.toPinName);

      if (fromPin && toPin) {
        designPinsToWire.push({
          fromComponentId: fromInst.id,
          fromPinId: fromPin.id,
          toComponentId: toInst.id,
          toPinId: toPin.id,
          color: step.id === 6 ? '#3b82f6' : '#ef4444', 
          thickness: 2.5,
        });
      }
    });

    setMountedComponents(updatedMounts);
    const newWiresList = designPinsToWire.map((w, index) => ({
      ...w,
      id: `wire_auto_${Date.now()}-${index}`,
    }));
    setWires(newWiresList);
    setCurrentStepIndex(recipe.steps.length); // complete steps instantly
    recordSnapshot(rails, updatedMounts, newWiresList, wireDucts);
  };

  // Prepare specific target parameters to display flashing overlays on active guide step pins
  const getSelectedStepTarget = () => {
    const rec = RECIPES.find((r) => r.id === activeRecipeId);
    const step = rec?.steps[currentStepIndex];
    if (!step) return null;
    return {
      fromComp: step.fromComponentCode,
      fromPin: step.fromPinName,
      toComp: step.toComponentCode,
      toPin: step.toPinName,
    };
  };

  // Simple clean developer diagnostic reset
  const handleFullReset = () => {
    if (confirm('Bütün verileri ilk varsayılan şablona döndürmek istiyor musunuz?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col font-sans select-none antialiased">
      
      {/* Visual Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/10">
            <Cpu className="text-white" size={20} />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
              Elektrik Panosu Tasarım ve Kablolama Simülatörü
              <span className="text-[10px] bg-blue-50 text-blue-600 border border-blue-200 px-2.5 py-0.5 rounded-full font-bold">
                EĞİTİM MODÜLÜ
              </span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Sıfır bilgi ile adım adım DIN ray montajı, panel dizaynı ve interaktif terminal kablolama simülasyonu.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            className="flex items-center space-x-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:hover:bg-slate-100 disabled:text-slate-400 rounded-xl text-xs font-semibold text-slate-700 transition-colors border border-slate-200 cursor-pointer disabled:cursor-not-allowed"
            title="Geri Al (Undo)"
          >
            <Undo size={14} />
            <span>Geri Al</span>
          </button>
          
          <button
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            className="flex items-center space-x-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:hover:bg-slate-100 disabled:text-slate-400 rounded-xl text-xs font-semibold text-slate-700 transition-colors border border-slate-200 cursor-pointer disabled:cursor-not-allowed"
            title="İleri Al (Redo)"
          >
            <Redo size={14} />
            <span>İleri Al</span>
          </button>

          <button
            onClick={handlePanelReset}
            id="global-restart-app"
            className="flex items-center space-x-1.5 px-3 py-2 bg-red-50 hover:bg-red-100 hover:text-red-700 text-red-600 rounded-xl text-xs font-bold transition-all border border-red-200 cursor-pointer hover:scale-[1.02] active:scale-95"
            title="Uygulamayı sıfırdan başlatır."
          >
            <RotateCcw size={14} />
            <span>Sıfırla</span>
          </button>
        </div>
      </header>

      {/* Main Sandbox Frame view */}
      {viewMode === 'creator' ? (
        <main className="flex-1 p-6 flex items-center justify-center bg-[#F8FAFC]">
          <div className="w-full max-w-5xl">
            <ComponentCreator
              onSave={handleCustomComponentSave}
              onCancel={() => {
                setEditingComponentDef(null);
                setViewMode('workspace');
              }}
              editingComponent={editingComponentDef}
            />
          </div>
        </main>
      ) : (
        <main className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch overflow-hidden">
          
          {/* Main Workspace Left column: The Interactive visual boards */}
          <div className="lg:col-span-8 flex flex-col space-y-4">
            
            {/* Upper quick helper details summary */}
            <div className="flex items-center justify-between bg-white border border-slate-200 p-3.5 rounded-xl text-xs text-slate-600 shadow-sm">
              <div className="flex items-center space-x-2">
                <BookmarkCheck size={14} className="text-blue-600" />
                <span>Panodaki Ray Sayısı: <strong className="text-slate-900">{rails.length}</strong></span>
                <span className="text-slate-300">|</span>
                <span>Cihaz Montajı: <strong className="text-slate-900">{mountedComponents.length}</strong></span>
                <span className="text-slate-300">|</span>
                <span>Bağlantı Kablosu: <strong className="text-slate-900">{wires.length}</strong></span>
              </div>
              
              <div className="flex items-center space-x-4">
                <span className="text-[10px] text-slate-500 font-medium">
                  {wires.length > 0 && simState.isContactor1Active ? '🔋 Kumanda devresi tam enerjili!' : '💤 Devrenizi kablolayıp test moduna alın.'}
                </span>
              </div>
            </div>

            {/* Interactive Panel Board */}
            <PanelCanvas
              rails={rails}
              mountedComponents={mountedComponents}
              componentDefs={componentDefs}
              wires={wires}
              activeMode={activeMode}
              wireColor={wireColor}
              wireThickness={wireThickness}
              useDuctRouting={useDuctRouting}
              activeNodes={simState.activeNodes}
              selectedStepTarget={getSelectedStepTarget()}
              onAddWire={handleAddWire}
              onRemoveWire={handleRemoveWire}
              onUpdateRails={setRails}
              onUpdateMounted={setMountedComponents}
              onSelectComponent={setSelectedComponentId}
              selectedComponentId={selectedComponentId}

              wireDucts={wireDucts}
              onUpdateWireDucts={setWireDucts}
              selectedRailId={selectedRailId}
              selectedDuctId={selectedDuctId}
              onSelectRail={setSelectedRailId}
              onSelectDuct={setSelectedDuctId}
              onRemoveRail={handleRemoveRail}
              onRemoveDuct={handleRemoveDuct}
              onDragEnd={handleDragEnd}
              panelWidth={panelWidth}
              panelHeight={panelHeight}
            />

            {/* Micro layout instruction hint cards for beginners based on active Tab step */}
            <div className="bg-white border border-slate-200 p-4.5 rounded-xl flex items-start gap-4 shadow-sm">
              <div className="p-2 ml-1 bg-blue-50 text-blue-600 border border-blue-100 rounded-lg flex-shrink-0 mt-0.5">
                <HelpCircle size={18} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 mb-1">Elektrik Kumanda Kablolamasının Sırrı: "Kişisel Güvenlik ve Enerji Döngüsü"</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed font-normal">
                  Elektrik panosu dizerken ilk kural: Kumanda sigortasından çıkan elektrik (Faz) önce acil durumlarda akımı kesebilmek adına <strong>Stop Butonunun NC (Normalde Kapalı)</strong> kontağından geçerek <strong>Start Butonuna</strong> gelir. Start butonuna paralel bağladığımız kontaktörün <strong>13-14 (NO Açık Kontak)</strong> bacakları ise, start butonundan elimizi çektiğimizde akımın kontaktör üzerinden sızarak akmaya devam etmesini sağlar. Buna <strong>Mühürleme (Latch)</strong> denir.
                </p>
              </div>
            </div>
          </div>

          {/* Workbench Controls columns right inside sidebar */}
          <div className="lg:col-span-4 h-full">
            <ControlCenter
              componentDefs={componentDefs}
              rails={rails}
              mountedComponents={mountedComponents}
              wires={wires}
              activeMode={activeMode}
              onChangeMode={setActiveMode}
              onAddRail={handleAddRail}
              onRemoveRail={handleRemoveRail}
              onUpdateRailHeight={() => {}}
              onUpdateRailWidth={() => {}}
              onMountComponent={handleMountComponent}
              onClearMounts={handleClearMountsAndReset}
              onCreateComponentClick={() => setViewMode('creator')}
              wireColor={wireColor}
              setWireColor={setWireColor}
              wireThickness={wireThickness}
              setWireThickness={setWireThickness}
              wireCrossSection={wireCrossSection}
              setWireCrossSection={setWireCrossSection}
              useDuctRouting={useDuctRouting}
              setUseDuctRouting={setUseDuctRouting}
              onClearWires={handleClearWiresOnly}
              activeRecipeId={activeRecipeId}
              setActiveRecipeId={setActiveRecipeId}
              currentStepIndex={currentStepIndex}
              setCurrentStepIndex={setCurrentStepIndex}
              onAutoDrawWires={handleAutoDrawWires}
              simState={simState}
              breakerOn={breakerOn}
              setBreakerOn={setBreakerOn}
              stopBtnPressed={stopBtnPressed}
              setStopBtnPressed={setStopBtnPressed}
              startBtnPressed={startBtnPressed}
              setStartBtnPressed={setStartBtnPressed}

              wireDucts={wireDucts}
              onAddDuct={handleAddDuct}
              onRemoveDuct={handleRemoveDuct}
              selectedRailId={selectedRailId}
              selectedDuctId={selectedDuctId}
              onSelectRail={setSelectedRailId}
              onSelectDuct={setSelectedDuctId}
              onUpdateRail={handleUpdateRail}
              onUpdateDuct={handleUpdateDuct}
              onEditComponentClick={handleEditComponentClick}
              onDeleteComponentDef={handleDeleteComponentDef}
              panelWidth={panelWidth}
              panelHeight={panelHeight}
              onUpdatePanelWidth={setPanelWidth}
              onUpdatePanelHeight={setPanelHeight}
            />
          </div>

        </main>
      )}

      {/* Footer bar */}
      <footer className="bg-white border-t border-slate-250 px-6 py-3.5 flex items-center justify-between text-[11px] text-slate-500 shadow-xs">
        <div>
          <span>Elektrik Panocu Laboratuvarı v2.0 - Yerel depolama aktif.</span>
        </div>
        <div>
          <span>İnteraktif SVG ve Vektör Kumanda Malzemeleri</span>
        </div>
      </footer>
    </div>
  );
}
