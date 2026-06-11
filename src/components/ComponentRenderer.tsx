import React from 'react';
import { ComponentDef } from '../types';

interface ComponentRendererProps {
  def: ComponentDef;
  isDragging?: boolean;
  isSelected?: boolean;
  scale?: number;
  showLabels?: boolean;
}

export const ComponentRenderer: React.FC<ComponentRendererProps> = ({
  def,
  isDragging = false,
  isSelected = false,
  scale = 1,
  showLabels = true,
}) => {
  const { width, height, svgType, name, code, color = '#3b82f6' } = def;

  // Render direct beautiful custom vector SVGs for built-in industrial electrical parts
  const renderSVGContent = () => {
    switch (svgType) {
      case 'breaker_3p':
        return (
          <g>
            {/* Main enclosure body */}
            <rect width={width} height={height} rx={4} fill="#e5e7eb" stroke="#9ca3af" strokeWidth={2} />
            <rect x={4} y={4} width={width - 8} height={20} rx={2} fill="#d1d5db" />
            <text x={width / 2} y={18} fill="#374151" fontSize={10} fontWeight="bold" textAnchor="middle" fontFamily="monospace">
              {code} 400V
            </text>
            
            {/* Terminal screws top */}
            <circle cx={20} cy={15} r={8} fill="#4b5563" stroke="#1f2937" strokeWidth={1} />
            <circle cx={20} cy={15} r={3} fill="#d1d5db" />
            <path d="M 17 15 L 23 15 M 20 12 L 20 18" stroke="#1f2937" strokeWidth={1.5} />
            
            <circle cx={50} cy={15} r={8} fill="#4b5563" stroke="#1f2937" strokeWidth={1} />
            <circle cx={50} cy={15} r={3} fill="#d1d5db" />
            <path d="M 47 15 L 53 15 M 50 12 L 50 18" stroke="#1f2937" strokeWidth={1.5} />
            
            <circle cx={80} cy={15} r={8} fill="#4b5563" stroke="#1f2937" strokeWidth={1} />
            <circle cx={80} cy={15} r={3} fill="#d1d5db" />
            <path d="M 77 15 L 83 15 M 80 12 L 80 18" stroke="#1f2937" strokeWidth={1.5} />

            {/* Orange toggle switches */}
            <rect x={12} y={45} width={16} height={50} rx={2} fill="#ea580c" stroke="#9a3412" strokeWidth={1} />
            <rect x={42} y={45} width={16} height={50} rx={2} fill="#ea580c" stroke="#9a3412" strokeWidth={1} />
            <rect x={72} y={45} width={16} height={50} rx={2} fill="#ea580c" stroke="#9a3412" strokeWidth={1} />
            
            {/* Connecting bar for 3 phases */}
            <rect x={10} y={65} width={width - 20} height={8} fill="#1f2937" rx={1} />
            
            {/* Indication state ON/OFF */}
            <rect x={12} y={30} width={16} height={10} rx={1} fill="#22c55e" />
            <text x={20} y={38} fill="#ffffff" fontSize={7} fontWeight="bold" textAnchor="middle">I</text>
            <rect x={42} y={30} width={16} height={10} rx={1} fill="#22c55e" />
            <text x={50} y={38} fill="#ffffff" fontSize={7} fontWeight="bold" textAnchor="middle">I</text>
            <rect x={72} y={30} width={16} height={10} rx={1} fill="#22c55e" />
            <text x={80} y={38} fill="#ffffff" fontSize={7} fontWeight="bold" textAnchor="middle">I</text>

            {/* Terminal screws bottom */}
            <circle cx={20} cy={125} r={8} fill="#4b5563" stroke="#1f2937" strokeWidth={1} />
            <circle cx={20} cy={125} r={3} fill="#d1d5db" />
            <path d="M 17 125 L 23 125 M 20 122 L 20 128" stroke="#1f2937" strokeWidth={1.5} />
            
            <circle cx={50} cy={125} r={8} fill="#4b5563" stroke="#1f2937" strokeWidth={1} />
            <circle cx={50} cy={125} r={3} fill="#d1d5db" />
            <path d="M 47 125 L 53 125 M 50 122 L 50 128" stroke="#1f2937" strokeWidth={1.5} />
            
            <circle cx={80} cy={125} r={8} fill="#4b5563" stroke="#1f2937" strokeWidth={1} />
            <circle cx={80} cy={125} r={3} fill="#d1d5db" />
            <path d="M 77 125 L 83 125 M 80 122 L 80 128" stroke="#1f2937" strokeWidth={1.5} />
            
            {/* Labels */}
            <text x={20} y={11} fill="#6b7280" fontSize={7} fontWeight="bold" textAnchor="middle">1/L1</text>
            <text x={50} y={11} fill="#6b7280" fontSize={7} fontWeight="bold" textAnchor="middle">3/L2</text>
            <text x={80} y={11} fill="#6b7280" fontSize={7} fontWeight="bold" textAnchor="middle">5/L3</text>
            <text x={20} y={135} fill="#6b7280" fontSize={7} fontWeight="bold" textAnchor="middle">2/T1</text>
            <text x={50} y={135} fill="#6b7280" fontSize={7} fontWeight="bold" textAnchor="middle">4/T2</text>
            <text x={80} y={135} fill="#6b7280" fontSize={7} fontWeight="bold" textAnchor="middle">6/T3</text>
          </g>
        );

      case 'breaker_1p':
        return (
          <g>
            {/* Single phase modular breaker */}
            <rect width={width} height={height} rx={4} fill="#e5e7eb" stroke="#9ca3af" strokeWidth={2} />
            <rect x={3} y={4} width={width - 6} height={20} rx={1} fill="#d1d5db" />
            <text x={width / 2} y={18} fill="#374151" fontSize={9} fontWeight="bold" textAnchor="middle" fontFamily="monospace">
              {code}
            </text>

            {/* Terminal screw top */}
            <circle cx={width / 2} cy={20} r={8} fill="#4b5563" stroke="#1f2937" strokeWidth={1} />
            <circle cx={width / 2} cy={20} r={3} fill="#d1d5db" />
            <path d="M 12 20 L 24 20 M 18 17 L 18 23" stroke="#1f2937" strokeWidth={1.5} />

            {/* Orange toggle switch */}
            <rect x={10} y={45} width={16} height={50} rx={2} fill="#ca8a04" stroke="#854d0e" strokeWidth={1} />
            
            {/* ON block */}
            <rect x={10} y={32} width={16} height={10} rx={1} fill="#22c55e" />
            <text x={18} y={40} fill="#ffffff" fontSize={7} fontWeight="bold" textAnchor="middle">I</text>

            {/* Terminal screw bottom */}
            <circle cx={width / 2} cy={120} r={8} fill="#4b5563" stroke="#1f2937" strokeWidth={1} />
            <circle cx={width / 2} cy={120} r={3} fill="#d1d5db" />
            <path d="M 12 120 L 24 120 M 18 117 L 18 123" stroke="#1f2937" strokeWidth={1.5} />
            
            <text x={width / 2} y={11} fill="#6b7280" fontSize={7} fontWeight="bold" textAnchor="middle">Giriş 1</text>
            <text x={width / 2} y={136} fill="#6b7280" fontSize={7} fontWeight="bold" textAnchor="middle">Çıkış 2</text>
          </g>
        );

      case 'contactor':
        return (
          <g>
            {/* Contactor body */}
            <rect width={width} height={height} rx={6} fill="#1e293b" stroke="#475569" strokeWidth={2.5} />
            <rect x={6} y={6} width={width - 12} height={30} rx={3} fill="#334155" />
            
            {/* Logo/Code */}
            <text x={width / 2} y={24} fill="#f1f5f9" fontSize={11} fontWeight="bold" textAnchor="middle" fontFamily="monospace">
              {code} (KM)
            </text>
            
            {/* Central contact carrier window (orange block that pulls down inside) */}
            <rect x={width / 2 - 12} y={43} width={24} height={24} fill="#475569" stroke="#64748b" rx={2} />
            <polygon points="35,53 47,53 41,59" fill="#f97316" />
            <text x={width / 2} y={61} fill="#94a3b8" fontSize={7} textAnchor="middle">PULL</text>

            {/* Terminal Layout */}
            {/* Power screws Top (L1, L2, L3) */}
            <circle cx={18} cy={15} r={7} fill="#d1d5db" stroke="#374151" />
            <path d="M 15 15 L 21 15" stroke="#374151" strokeWidth={1.5} />
            
            <circle cx={43} cy={15} r={7} fill="#d1d5db" stroke="#374151" />
            <path d="M 40 15 L 46 15" stroke="#374151" strokeWidth={1.5} />
            
            <circle cx={68} cy={15} r={7} fill="#d1d5db" stroke="#374151" />
            <path d="M 65 15 L 71 15" stroke="#374151" strokeWidth={1.5} />

            {/* Coil A1 screw (high color match) */}
            <circle cx={68} cy={45} r={7} fill="#fb7185" stroke="#be123c" />
            <path d="M 65 45 L 71 45" stroke="#be123c" strokeWidth={1.5} />
            <text x={68} y={36} fill="#fda4af" fontSize={7} textAnchor="middle" fontWeight="bold">A1</text>

            {/* Coil A2 screw */}
            <circle cx={68} cy={85} r={7} fill="#fb7185" stroke="#be123c" />
            <path d="M 65 85 L 71 85" stroke="#be123c" strokeWidth={1.5} />
            <text x={68} y={97} fill="#fda4af" fontSize={7} textAnchor="middle" fontWeight="bold">A2</text>

            {/* Auxiliary 13 NO Screw */}
            <circle cx={18} cy={45} r={7} fill="#fed7aa" stroke="#c2410c" />
            <path d="M 15 45 L 21 45" stroke="#c2410c" strokeWidth={1.5} />
            <text x={18} y={36} fill="#fdba74" fontSize={7} textAnchor="middle" fontWeight="bold">13</text>

            {/* Auxiliary 14 NO Screw */}
            <circle cx={18} cy={85} r={7} fill="#fed7aa" stroke="#c2410c" />
            <path d="M 15 85 L 21 85" stroke="#c2410c" strokeWidth={1.5} />
            <text x={18} y={97} fill="#fdba74" fontSize={7} textAnchor="middle" fontWeight="bold">14</text>

            {/* Power screws Bottom (T1, T2, T3) */}
            <circle cx={18} cy={115} r={7} fill="#d1d5db" stroke="#374151" />
            <path d="M 15 115 L 21 115" stroke="#374151" strokeWidth={1.5} />
            
            <circle cx={43} cy={115} r={7} fill="#d1d5db" stroke="#374151" />
            <path d="M 40 115 L 46 115" stroke="#374151" strokeWidth={1.5} />
            
            <circle cx={68} cy={115} r={7} fill="#d1d5db" stroke="#374151" />
            <path d="M 65 115 L 71 115" stroke="#374151" strokeWidth={1.5} />

            <text x={18} y={7} fill="#94a3b8" fontSize={6} textAnchor="middle">1/L1</text>
            <text x={43} y={7} fill="#94a3b8" fontSize={6} textAnchor="middle">3/L2</text>
            <text x={68} y={7} fill="#94a3b8" fontSize={6} textAnchor="middle">5/L3</text>
            <text x={18} y={127} fill="#94a3b8" fontSize={6} textAnchor="middle">2/T1</text>
            <text x={43} y={127} fill="#94a3b8" fontSize={6} textAnchor="middle">4/T2</text>
            <text x={68} y={127} fill="#94a3b8" fontSize={6} textAnchor="middle">6/T3</text>
          </g>
        );

      case 'relay':
        return (
          <g>
            {/* Transparent relay body look */}
            <rect width={width} height={height} rx={4} fill="#0d9488" fillOpacity={0.15} stroke="#0f766e" strokeWidth={2} />
            <rect x={2} y={2} width={width - 4} height={height - 4} rx={3} fill="#14b8a6" fillOpacity={0.1} />
            
            {/* Inner copper winding details (coil mockup) */}
            <rect x={10} y={25} width={width - 20} height={35} rx={2} fill="#ea580c" fillOpacity={0.8} stroke="#c2410c" />
            <path d="M 12 30 Q 18 20 25 30 T 35 30 T 45 30" stroke="#fef08a" strokeWidth={1.5} fill="none" />
            <path d="M 12 40 Q 18 30 25 40 T 35 40 T 45 40" stroke="#fef08a" strokeWidth={1.5} fill="none" />
            <path d="M 12 50 Q 18 40 25 50 T 35 50 T 45 50" stroke="#fef08a" strokeWidth={1.5} fill="none" />
            
            <text x={width / 2} y={15} fill="#ffffff" fontSize={10} fontWeight="bold" textAnchor="middle" fontFamily="monospace">
              {code}
            </text>

            {/* Coil screw top */}
            <circle cx={12} cy={18} r={5} fill="#e5e7eb" stroke="#1f2937" />
            <circle cx={33} cy={18} r={5} fill="#e5e7eb" stroke="#1f2937" />
            
            {/* Middle screws */}
            <circle cx={12} cy={60} r={5} fill="#e5e7eb" stroke="#1f2937" />
            <circle cx={33} cy={60} r={5} fill="#e5e7eb" stroke="#1f2937" />

            {/* Bottom screws */}
            <circle cx={12} cy={102} r={5} fill="#e5e7eb" stroke="#1f2937" />
            <circle cx={33} cy={102} r={5} fill="#e5e7eb" stroke="#1f2937" />

            <text x={12} y={27} fill="#115e59" fontSize={6} textAnchor="middle">13</text>
            <text x={33} y={27} fill="#115e59" fontSize={6} textAnchor="middle">14</text>
            <text x={12} y={70} fill="#115e59" fontSize={6} textAnchor="middle">9</text>
            <text x={33} y={70} fill="#115e59" fontSize={6} textAnchor="middle">12</text>
            <text x={12} y={112} fill="#115e59" fontSize={6} textAnchor="middle">5</text>
            <text x={33} y={112} fill="#115e59" fontSize={6} textAnchor="middle">1</text>
          </g>
        );

      case 'stop_button':
        return (
          <g>
            {/* Mushroom-style Emergency/Stop button housing */}
            <rect width={width} height={height} rx={8} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth={2} />
            <circle cx={width / 2} cy={43} r={28} fill="#ea580c" /> {/* Yellow/Orange ring boundary */}
            <circle cx={width / 2} cy={43} r={22} fill="#ef4444" stroke="#b91c1c" strokeWidth={2} />
            <text x={width / 2} y={48} fill="#ffffff" fontSize={12} fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
              STOP
            </text>

            {/* NC connection box underneath block */}
            <rect x={15} y={75} width={40} height={20} rx={2} fill="#16a34a" />
            <text x={width / 2} y={87} fill="#ffffff" fontSize={8} fontWeight="bold" textAnchor="middle">NC BLOCK</text>
            
            {/* Screws */}
            <circle cx={18} cy={50} r={5} fill="#cbd5e1" stroke="#374151" />
            <circle cx={52} cy={50} r={5} fill="#cbd5e1" stroke="#374151" />

            {/* Pin name labels */}
            <text x={18} y={62} fill="#1e293b" fontSize={7} textAnchor="middle">1 NC</text>
            <text x={52} y={62} fill="#1e293b" fontSize={7} textAnchor="middle">2 NC</text>
          </g>
        );

      case 'start_button':
        return (
          <g>
            {/* Green Push Start button housing */}
            <rect width={width} height={height} rx={8} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth={2} />
            <circle cx={width / 2} cy={43} r={24} fill="#334155" /> {/* Black outer bezel */}
            <circle cx={width / 2} cy={43} r={19} fill="#22c55e" stroke="#15803d" strokeWidth={2} />
            <text x={width / 2} y={48} fill="#ffffff" fontSize={11} fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
              START
            </text>

            {/* NO connection box underneath block */}
            <rect x={15} y={75} width={40} height={20} rx={2} fill="#dc2626" />
            <text x={width / 2} y={87} fill="#ffffff" fontSize={8} fontWeight="bold" textAnchor="middle">NO BLOCK</text>

            {/* Screws */}
            <circle cx={18} cy={50} r={5} fill="#cbd5e1" stroke="#374151" />
            <circle cx={52} cy={50} r={5} fill="#cbd5e1" stroke="#374151" />

            {/* Pin name labels */}
            <text x={18} y={62} fill="#1e293b" fontSize={7} textAnchor="middle">3 NO</text>
            <text x={52} y={62} fill="#1e293b" fontSize={7} textAnchor="middle">4 NO</text>
          </g>
        );

      case 'terminal_set':
        return (
          <g>
            {/* Industrial DIN Terminal Set */}
            <rect width={width} height={height} rx={2} fill="#4b5563" stroke="#1f2937" strokeWidth={1} />
            
            {/* Modular terminal separators */}
            <line x1={width * 0.35} y1={2} x2={width * 0.35} y2={height - 2} stroke="#374151" strokeWidth={1} />
            <line x1={width * 0.7} y1={2} x2={width * 0.7} y2={height - 2} stroke="#374151" strokeWidth={1} />

            {/* Screws top */}
            <circle cx={10} cy={16} r={4} fill="#9ca3af" stroke="#111827" />
            <circle cx={25} cy={16} r={4} fill="#9ca3af" stroke="#111827" />
            <circle cx={40} cy={16} r={4} fill="#854d0e" stroke="#111827" /> {/* Ground yellow/brown */}

            {/* Screws bottom */}
            <circle cx={10} cy={94} r={4} fill="#9ca3af" stroke="#111827" />
            <circle cx={25} cy={94} r={4} fill="#9ca3af" stroke="#111827" />
            <circle cx={40} cy={94} r={4} fill="#854d0e" stroke="#111827" />

            <text x={10} y={40} fill="#f1f5f9" fontSize={7} textAnchor="middle">L</text>
            <text x={25} y={40} fill="#f1f5f9" fontSize={7} textAnchor="middle">N</text>
            <text x={40} y={40} fill="#fcd34d" fontSize={6} textAnchor="middle">PE</text>

            <rect x={2} y={50} width={width - 4} height={10} fill="#1f2937" rx={1} />
            <text x={width / 2} y={58} fill="#9ca3af" fontSize={6} textAnchor="middle" fontFamily="monospace">X1</text>
          </g>
        );

      case 'power_supply':
        return (
          <g>
            {/* Regulated metal industrial power supply casing */}
            <rect width={width} height={height} rx={3} fill="#475569" stroke="#1e293b" strokeWidth={2} />
            <rect x={5} y={25} width={width - 10} height={75} fill="#334155" rx={1} />
            
            {/* Ventilation grid holes */}
            {Array.from({ length: 6 }).map((_, r) => (
              <g key={r}>
                {Array.from({ length: 7 }).map((_, c) => (
                  <circle key={c} cx={12 + c * 9} cy={35 + r * 11} r={1.5} fill="#1e293b" />
                ))}
              </g>
            ))}

            {/* Voltage trim potentiometer & Green LED */}
            <circle cx={55} cy={110} r={3} fill="#22c55e" stroke="#15803d" />
            <text x={63} y={112} fill="#22c55e" fontSize={5} fontWeight="bold">DC OK</text>
            
            <circle cx={15} cy={110} r={4} fill="#fbbf24" stroke="#b45309" />
            <text x={15} y={105} fill="#94a3b8" fontSize={5} textAnchor="middle">+V ADJ</text>

            {/* Label */}
            <rect x={4} y={4} width={width - 8} height={15} rx={1} fill="#1e293b" />
            <text x={width / 2} y={14} fill="#f8fafc" fontSize={7} fontWeight="bold" textAnchor="middle">
              220V AC ➔ 24V DC
            </text>

            {/* AC Terminals (Top) */}
            <circle cx={20} cy={16} r={5} fill="#9ca3af" stroke="#111827" />
            <circle cx={40} cy={16} r={5} fill="#9ca3af" stroke="#111827" />
            <circle cx={60} cy={16} r={5} fill="#ca8a04" stroke="#111827" />
            
            <text x={20} y={24} fill="#e2e8f0" fontSize={5} textAnchor="middle">L</text>
            <text x={40} y={24} fill="#e2e8f0" fontSize={5} textAnchor="middle">N</text>
            <text x={60} y={24} fill="#fde047" fontSize={5} textAnchor="middle">PE</text>

            {/* DC Terminals (Bottom) */}
            <circle cx={24} cy={114} r={5} fill="#9ca3af" stroke="#111827" />
            <circle cx={56} cy={114} r={5} fill="#9ca3af" stroke="#111827" />
            
            <text x={24} y={122} fill="#e2e8f0" fontSize={5} textAnchor="middle">+V</text>
            <text x={56} y={122} fill="#e2e8f0" fontSize={5} textAnchor="middle">-V</text>
          </g>
        );

      default:
        // Generic container fallback for custom components or unspecified templates
        return (
          <g>
            <rect width={width} height={height} rx={6} fill={color} fillOpacity={0.15} stroke={color} strokeWidth={2.5} />
            <rect x={2} y={2} width={width - 4} height={height - 4} rx={4} fill="#ffffff" fillOpacity={0.85} />
            
            {/* Display code and name */}
            <rect x={4} y={4} width={width - 8} height={20} rx={2} fill={color} />
            <text x={width / 2} y={17} fill="#ffffff" fontSize={11} fontWeight="bold" textAnchor="middle">
              {code}
            </text>

            <foreignObject x={4} y={28} width={width - 8} height={height - 35}>
              <div className="w-full h-full flex flex-col items-center justify-center p-1 text-center select-none overflow-hidden">
                <span className="text-[9px] font-bold text-gray-800 leading-tight block truncate w-full">
                  {name}
                </span>
                <span className="text-[8px] text-gray-400 mt-1 block">
                  {def.pins.length} Terminal
                </span>
              </div>
            </foreignObject>

            {/* Custom component upload image helper background if present */}
            {def.imageUrl && (
              <image href={def.imageUrl} x={4} y={28} width={width - 8} height={height - 35} preserveAspectRatio="xMidYMid meet" />
            )}

            {/* Draw default terminal screws visual representations */}
            {def.pins.map((p) => {
              const px = (p.x / 100) * width;
              const py = (p.y / 100) * height;
              return (
                <g key={p.id}>
                  <circle cx={px} cy={py} r={5} fill="#4b5563" stroke="#111827" strokeWidth={1} />
                  <circle cx={px} cy={py} r={1.5} fill="#f3f4f6" />
                </g>
              );
            })}
          </g>
        );
    }
  };

  return (
    <div
      id={`comp-render-${def.id}`}
      className={`relative select-none ${isDragging ? 'opacity-70 cursor-grabbing' : 'cursor-grab'} ${
        isSelected ? 'ring-2 ring-primary ring-offset-2' : ''
      } transition-shadow duration-150`}
      style={{
        width: `${width * scale}px`,
        height: `${height * scale}px`,
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${width} ${height}`}
        style={{ display: 'block' }}
      >
        {renderSVGContent()}
        
        {/* Draw Connection Terminals Hoverable/Trigger Overlays on top */}
        {def.pins.map((pin) => {
          const px = (pin.x / 100) * width;
          const py = (pin.y / 100) * height;
          return (
            <g key={pin.id}>
              {/* Terminal connection halo / glowing dot indicator */}
              <circle
                cx={px}
                cy={py}
                r={6}
                fill="transparent"
                stroke="#6366f1"
                strokeWidth={1.5}
                strokeDasharray="1 1"
                className="hover:stroke-indigo-400 duration-100"
              />
              {showLabels && (
                <text
                  x={
                    pin.labelPosition === 'left' ? px - 8 :
                    pin.labelPosition === 'right' ? px + 8 : px
                  }
                  y={
                    pin.labelPosition === 'top' ? py - 8 :
                    pin.labelPosition === 'bottom' ? py + 10 : py + 3
                  }
                  textAnchor={
                    pin.labelPosition === 'left' ? 'end' :
                    pin.labelPosition === 'right' ? 'start' : 'middle'
                  }
                  fill="#475569"
                  fontSize={6.5}
                  fontWeight="600"
                  fontFamily="sans-serif"
                >
                  {pin.name}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
