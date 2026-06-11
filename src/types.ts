export interface Pin {
  id: string;
  name: string;
  x: number; // percentage (0 to 100) from left
  y: number; // percentage (0 to 100) from top
  labelPosition?: 'top' | 'bottom' | 'left' | 'right';
  type?: 'power' | 'control' | 'coil' | 'contact' | 'earth';
}

export interface ComponentDef {
  id: string;
  name: string;
  code: string; // e.g., KM1, Q1, SB1
  description: string;
  category: 'contactor' | 'breaker' | 'button' | 'relay' | 'terminal' | 'power_supply' | 'other';
  width: number; // visual width px
  height: number; // visual height px
  pins: Pin[];
  imageUrl?: string; // custom uploaded image data-url
  svgType?: string; // built-in custom SVG renderer key
  color?: string; // accent color if svg rendering is used
}

export interface Rail {
  id: string;
  name: string;
  y: number; // visual Y position on panel (px or %)
  x: number; // visual X coordinate start (px or %)
  width: number; // physical length (px)
  height: number; // height (px, typically 40px for DIN rail)
}

export interface MountedComponent {
  id: string;
  componentDefId: string;
  railId: string;
  x: number; // horizontal offset position along the rail (px)
}

export interface Wire {
  id: string;
  fromComponentId: string;
  fromPinId: string;
  toComponentId: string;
  toPinId: string;
  color: string; // hex or tailwind text-color
  thickness: number;
  label?: string;
  crossSection?: string; // e.g. "1.50 mm²" or "2.50 mm²"
}

export interface GuideStep {
  id: number;
  fromComponentCode: string; // e.g. "Q1" or "SB1"
  fromPinName: string;      // e.g. "2" or "NC1"
  toComponentCode: string;   // e.g. "SB2" or "A1"
  toPinName: string;         // e.g. "1" or "13"
  instruction: string;       // Turkish description of what to do
  hint: string;              // additional details
}

export interface GuideRecipe {
  id: string;
  title: string;
  description: string;
  steps: GuideStep[];
  circuitDiagramUrl?: string; // visual helper or generated diagram
}

export interface WireDuct {
  id: string;
  type: 'horizontal' | 'vertical';
  x: number;
  y: number;
  width: number;
  height: number;
}
