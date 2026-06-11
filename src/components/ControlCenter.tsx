import React, { useState } from 'react';
import { ComponentDef, Rail, MountedComponent, Wire, GuideRecipe, GuideStep, WireDuct } from '../types';
import { DEFAULT_COMPONENTS, RECIPES } from '../data/predefinedComponents';
import { SimulationState } from './SimulationLogic';
import {
  ListPlus,
  Compass,
  Zap,
  Hammer,
  RotateCcw,
  Sparkles,
  Layers,
  CirclePlay,
  Play,
  FileCode,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  XCircle,
  Cable,
  ArrowRight,
  Trash2,
  Edit2,
} from 'lucide-react';

interface ControlCenterProps {
  componentDefs: ComponentDef[];
  rails: Rail[];
  mountedComponents: MountedComponent[];
  wires: Wire[];
  activeMode: 'rails' | 'mount' | 'wire';
  onChangeMode: (mode: 'rails' | 'mount' | 'wire') => void;
  // Rails modification
  onAddRail: () => void;
  onRemoveRail: (railId: string) => void;
  onUpdateRailHeight: (railId: string, h: number) => void;
  onUpdateRailWidth: (railId: string, w: number) => void;
  // Mounting
  onMountComponent: (compDefId: string, railId: string) => void;
  onClearMounts: () => void;
  // Custom creator redirect
  onCreateComponentClick: () => void;
  onEditComponentClick?: (comp: ComponentDef) => void;
  onDeleteComponentDef?: (id: string) => void;
  // Wiring options
  wireColor: string;
  setWireColor: (c: string) => void;
  wireThickness: number;
  setWireThickness: (t: number) => void;
  wireCrossSection?: string;
  setWireCrossSection?: (s: string) => void;
  useDuctRouting: boolean;
  setUseDuctRouting: (u: boolean) => void;
  onClearWires: () => void;
  // Guide step tracking
  activeRecipeId: string;
  setActiveRecipeId: (id: string) => void;
  currentStepIndex: number;
  setCurrentStepIndex: (index: number) => void;
  onAutoDrawWires: (recipe: GuideRecipe) => void;
  // Simulator triggers
  simState: SimulationState;
  breakerOn: boolean;
  setBreakerOn: (b: boolean) => void;
  stopBtnPressed: boolean;
  setStopBtnPressed: (s: boolean) => void;
  startBtnPressed: boolean;
  setStartBtnPressed: (s: boolean) => void;

  // New customizable channels & rails support:
  wireDucts: WireDuct[];
  onAddDuct: (type: 'horizontal' | 'vertical') => void;
  onRemoveDuct: (id: string) => void;
  selectedRailId: string | null;
  selectedDuctId: string | null;
  onSelectRail: (id: string | null) => void;
  onSelectDuct: (id: string | null) => void;
  onUpdateRail: (rail: Rail) => void;
  onUpdateDuct: (duct: WireDuct) => void;

  // Panel Workspace sizes:
  panelWidth: number;
  panelHeight: number;
  onUpdatePanelWidth: (w: number) => void;
  onUpdatePanelHeight: (h: number) => void;
}

export const ControlCenter: React.FC<ControlCenterProps> = ({
  componentDefs,
  rails,
  mountedComponents,
  wires,
  activeMode,
  onChangeMode,
  onAddRail,
  onRemoveRail,
  onUpdateRailHeight,
  onUpdateRailWidth,
  onMountComponent,
  onClearMounts,
  onCreateComponentClick,
  wireColor,
  setWireColor,
  wireThickness,
  setWireThickness,
  useDuctRouting,
  setUseDuctRouting,
  onClearWires,
  activeRecipeId,
  setActiveRecipeId,
  currentStepIndex,
  setCurrentStepIndex,
  onAutoDrawWires,
  simState,
  breakerOn,
  setBreakerOn,
  stopBtnPressed,
  setStopBtnPressed,
  startBtnPressed,
  setStartBtnPressed,

  wireDucts,
  onAddDuct,
  onRemoveDuct,
  selectedRailId,
  selectedDuctId,
  onSelectRail,
  onSelectDuct,
  onUpdateRail,
  onUpdateDuct,
  onEditComponentClick,
  onDeleteComponentDef,
  panelWidth,
  panelHeight,
  onUpdatePanelWidth,
  onUpdatePanelHeight,
  wireCrossSection,
  setWireCrossSection,
}) => {
  const [activeTab, setActiveTab] = useState<'inventory' | 'tutorial' | 'simulation'>('inventory');

  const selectedRecipe = RECIPES.find((r) => r.id === activeRecipeId);
  const currentStep: GuideStep | undefined = selectedRecipe?.steps[currentStepIndex];

  // Helper colors for wiring selectors
  const COLORS = [
    { name: 'Siyah (F-L1)', hex: '#1e293b' },
    { name: 'Kırmızı (Y-Faz/Kumanda)', hex: '#ef4444' },
    { name: 'Mavi (N-Nötr)', hex: '#3b82f6' },
    { name: 'Sarı/Yeşil (PE-Toprak)', hex: '#eab308' },
    { name: 'Kahverengi (Kontrol)', hex: '#78350f' },
    { name: 'Turuncu (Sinyal)', hex: '#f97316' },
  ];

  const categoriesTurkishMap: Record<string, string> = {
    contactor: 'Kontaktörler',
    breaker: 'Sigortalar / Otomatlar',
    button: 'Kumanda Butonları',
    relay: 'Yardımcı Röleler',
    terminal: 'Ray Klemensler',
    power_supply: 'Güç Kaynakları',
    other: 'Diğer Elemanlar',
  };

  return (
    <div id="control-workbench-panel" className="bg-white border border-slate-200 rounded-2xl p-5 text-slate-800 flex flex-col h-full shadow-sm">
      
      {/* 3 Step Progress Wizard Indicator Header */}
      <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-50 rounded-xl border border-slate-200 text-center mb-6 shadow-3xs">
        <button
          onClick={() => onChangeMode('rails')}
          id="mode-tab-rails"
          className={`py-2 px-1 text-xs font-bold rounded-lg transition-all flex flex-col items-center justify-center space-y-1 ${
            activeMode === 'rails'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
          }`}
        >
          <Hammer size={16} />
          <span>1. Ray Yerleşimi</span>
        </button>
        <button
          onClick={() => onChangeMode('mount')}
          id="mode-tab-mount"
          className={`py-2 px-1 text-xs font-bold rounded-lg transition-all flex flex-col items-center justify-center space-y-1 ${
            activeMode === 'mount'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
          }`}
        >
          <Layers size={16} />
          <span>2. Cihaz Montajı</span>
        </button>
        <button
          onClick={() => onChangeMode('wire')}
          id="mode-tab-wire"
          className={`py-2 px-1 text-xs font-bold rounded-lg transition-all flex flex-col items-center justify-center space-y-1 ${
            activeMode === 'wire'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
          }`}
        >
          <Cable size={16} />
          <span>3. Kablolama / Sim</span>
        </button>
      </div>

      {/* Internal Tabs selectors */}
      <div className="flex border-b border-slate-200 mb-4 text-xs font-semibold font-sans">
        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex-1 pb-2 border-b-2 text-center transition-all ${
            activeTab === 'inventory'
              ? 'border-blue-600 text-blue-600 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Malzeme Dolabı
        </button>
        <button
          onClick={() => setActiveTab('tutorial')}
          className={`flex-1 pb-2 border-b-2 text-center transition-all ${
            activeTab === 'tutorial'
              ? 'border-blue-600 text-blue-600 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Kılavuz &amp; Eğitim
        </button>
        <button
          onClick={() => setActiveTab('simulation')}
          className={`flex-1 pb-2 border-b-2 text-center transition-all ${
            activeTab === 'simulation'
              ? 'border-blue-600 text-blue-600 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Canlı Simülasyon
        </button>
      </div>

      {/* Tab Contents */}
      <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar space-y-4">
        
        {/* TAB 1: Inventory & Component list */}
        {activeTab === 'inventory' && (
          <div className="space-y-4">
            
            {/* Context Actions based on Mode */}
            {activeMode === 'rails' && (
              <div className="bg-blue-50/50 border border-blue-100 p-3.5 rounded-xl space-y-3">
                <span className="text-xs font-bold text-blue-600 block tracking-wider uppercase">Pano & Izgara Yerleşimi</span>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  DIN raylarını ve plastik kablo kanallarını (yatay/dikey) yerleştirin. Kanalları ve rayları pencerelerinde basılı tutup canlı sürükleyebilir veya aşağıdan ölçülerini değiştirebilirsiniz.
                </p>

                {/* Cabinet / Workspace Size Settings */}
                <div className="bg-white border border-slate-200 p-3 rounded-xl shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">Çalışma Alanı (Pano) Boyutları</span>
                    <span className="text-[9px] font-bold text-blue-600 font-mono">Genişlik × Yükseklik</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center space-x-1 bg-slate-50 border border-slate-200 rounded px-2 py-1">
                      <span className="text-slate-450 font-bold">G:</span>
                      <input
                        type="number"
                        min="500"
                        max="3000"
                        value={panelWidth}
                        onChange={(e) => onUpdatePanelWidth(Math.max(500, Math.min(3000, Number(e.target.value) || 1000)))}
                        className="w-full bg-transparent border-0 p-0 text-slate-800 font-semibold focus:outline-none focus:ring-0 text-center font-mono"
                        title="Maksimum Pano Genişliği (500px - 3000px)"
                      />
                      <span className="text-slate-400 text-[10px]">px</span>
                    </div>
                    <div className="flex items-center space-x-1 bg-slate-50 border border-slate-200 rounded px-2 py-1">
                      <span className="text-slate-450 font-bold">Y:</span>
                      <input
                        type="number"
                        min="400"
                        max="2000"
                        value={panelHeight}
                        onChange={(e) => onUpdatePanelHeight(Math.max(400, Math.min(2000, Number(e.target.value) || 750)))}
                        className="w-full bg-transparent border-0 p-0 text-slate-800 font-semibold focus:outline-none focus:ring-0 text-center font-mono"
                        title="Maksimum Pano Yüksekliği (400px - 2000px)"
                      />
                      <span className="text-slate-400 text-[10px]">px</span>
                    </div>
                  </div>
                  <p className="text-[9.5px] text-slate-400 text-center leading-normal">
                    Farklı pano boyutları tanımlayın. Eleman ve raylar bu sınırlar içinde tutulacaktır.
                  </p>
                </div>

                {/* Selected Element Property Inspector */}
                <div className="bg-white border border-slate-200 p-3 rounded-xl shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">Seçili Eleman Detayları</span>
                    {selectedRailId && (
                      <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-mono font-bold text-slate-700">Seçili: Ray</span>
                    )}
                    {selectedDuctId && (
                      <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-mono font-bold text-slate-700">Seçili: Kanal</span>
                    )}
                    {!selectedRailId && !selectedDuctId && (
                      <span className="text-[10px] text-slate-400 italic">Ekranda bir ray veya kanala tıklayın</span>
                    )}
                  </div>

                  {selectedRailId && (() => {
                    const rail = rails.find(r => r.id === selectedRailId);
                    if (!rail) return null;
                    return (
                      <div className="space-y-2 text-xs">
                        <div>
                          <label className="block text-[10px] text-slate-500 font-bold mb-1">Pozisyon (X ve Y Ekseni)</label>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="flex items-center space-x-1">
                              <span className="text-slate-400">X:</span>
                              <input
                                type="number"
                                min="10"
                                max="2800"
                                value={Math.round(rail.x)}
                                onChange={(e) => onUpdateRail({ ...rail, x: Number(e.target.value) })}
                                className="w-full bg-slate-50 border border-slate-200 rounded px-1.5 py-1"
                              />
                            </div>
                            <div className="flex items-center space-x-1">
                              <span className="text-slate-400">Y:</span>
                              <input
                                type="number"
                                min="10"
                                max="1850"
                                value={Math.round(rail.y)}
                                onChange={(e) => onUpdateRail({ ...rail, y: Number(e.target.value) })}
                                className="w-full bg-slate-50 border border-slate-200 rounded px-1.5 py-1"
                              />
                            </div>
                          </div>
                          <div className="mt-1">
                            <input
                              type="range"
                              min="10"
                              max="1850"
                              value={rail.y}
                              onChange={(e) => onUpdateRail({ ...rail, y: Number(e.target.value) })}
                              className="w-full accent-blue-600 h-1 rounded bg-slate-205"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-500 font-bold mb-1">Ebatlar (Genişlik × Kalınlık)</label>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="flex items-center space-x-1">
                              <span className="text-slate-400">G:</span>
                              <input
                                type="number"
                                min="100"
                                max="2800"
                                value={Math.round(rail.width)}
                                onChange={(e) => onUpdateRail({ ...rail, width: Number(e.target.value) })}
                                className="w-full bg-slate-50 border border-slate-200 rounded px-1.5 py-1"
                              />
                            </div>
                            <div className="flex items-center space-x-1">
                              <span className="text-slate-400">Y:</span>
                              <input
                                type="number"
                                min="10"
                                max="80"
                                value={Math.round(rail.height)}
                                onChange={(e) => onUpdateRail({ ...rail, height: Number(e.target.value) })}
                                className="w-full bg-slate-50 border border-slate-200 rounded px-1.5 py-1"
                              />
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            if (rails.length > 1) {
                              onRemoveRail(rail.id);
                              onSelectRail(null);
                            }
                          }}
                          disabled={rails.length <= 1}
                          className="w-full py-1.5 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-lg border border-red-200 transition-all text-[11px] disabled:opacity-50"
                        >
                          Seçili DIN Rayını Sil
                        </button>
                      </div>
                    );
                  })()}

                  {selectedDuctId && (() => {
                    const duct = wireDucts.find(d => d.id === selectedDuctId);
                    if (!duct) return null;
                    return (
                      <div className="space-y-2 text-xs">
                        <div>
                          <label className="block text-[10px] text-slate-500 font-bold mb-1">Pozisyon (X ve Y Ekseni)</label>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="flex items-center space-x-1">
                              <span className="text-slate-400">X:</span>
                              <input
                                type="number"
                                min="10"
                                max="2800"
                                value={Math.round(duct.x)}
                                onChange={(e) => onUpdateDuct({ ...duct, x: Number(e.target.value) })}
                                className="w-full bg-slate-50 border border-slate-200 rounded px-1.5 py-1"
                              />
                            </div>
                            <div className="flex items-center space-x-1">
                              <span className="text-slate-400">Y:</span>
                              <input
                                type="number"
                                min="10"
                                max="1850"
                                value={Math.round(duct.y)}
                                onChange={(e) => onUpdateDuct({ ...duct, y: Number(e.target.value) })}
                                className="w-full bg-slate-50 border border-slate-200 rounded px-1.5 py-1"
                              />
                            </div>
                          </div>
                          <div className="mt-1">
                            <input
                              type="range"
                              min="10"
                              max="1850"
                              value={duct.y}
                              onChange={(e) => onUpdateDuct({ ...duct, y: Number(e.target.value) })}
                              className="w-full accent-blue-600 h-1 rounded bg-slate-200"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-500 font-bold mb-1">Kanal Ebatları</label>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="flex items-center space-x-1">
                              <span className="text-slate-400">G:</span>
                              <input
                                type="number"
                                min="16"
                                max="2800"
                                value={Math.round(duct.width)}
                                onChange={(e) => onUpdateDuct({ ...duct, width: Number(e.target.value) })}
                                className="w-full bg-slate-50 border border-slate-200 rounded px-1.5 py-1"
                              />
                            </div>
                            <div className="flex items-center space-x-1">
                              <span className="text-slate-400">Y:</span>
                              <input
                                type="number"
                                min="10"
                                max="150"
                                value={Math.round(duct.height)}
                                onChange={(e) => onUpdateDuct({ ...duct, height: Number(e.target.value) })}
                                className="w-full bg-slate-50 border border-slate-200 rounded px-1.5 py-1"
                              />
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            onRemoveDuct(duct.id);
                            onSelectDuct(null);
                          }}
                          className="w-full py-1.5 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-lg border border-red-200 transition-all text-[11px]"
                        >
                          Seçili Kablo Kanalını Sil
                        </button>
                      </div>
                    );
                  })()}
                </div>

                {/* Insertion Utilities */}
                <span className="text-[10px] font-bold text-slate-500 block">PANEL ELEMANI EKLEME</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={onAddRail}
                    className="py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl active:scale-[0.98] transition-all shadow-xs flex flex-col items-center justify-center space-y-1"
                  >
                    <span>+ DIN Rayı Ekle</span>
                  </button>
                  <div className="flex flex-col space-y-1.5">
                    <button
                      onClick={() => onAddDuct('horizontal')}
                      className="py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-medium text-[10px] rounded-lg active:scale-95 transition-all text-center"
                    >
                      + Yatay Kablo Kanalı
                    </button>
                    <button
                      onClick={() => onAddDuct('vertical')}
                      className="py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-medium text-[10px] rounded-lg active:scale-95 transition-all text-center"
                    >
                      + Dikey Kablo Kanalı
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* General component category segments */}
            <div className="flex items-center justify-between pb-1 border-b border-slate-200 bg-white">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Malzeme Kütüphanesi</span>
              <button
                onClick={onCreateComponentClick}
                id="create-custom-component-trigger"
                className="text-[10px] font-bold py-1 px-2.5 bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-600 hover:text-white rounded-lg transition-all flex items-center space-x-1 shadow-3xs cursor-pointer focus:outline-none"
              >
                <ListPlus size={11} />
                <span>Kendin Parça Tanımla TR</span>
              </button>
            </div>

            {componentDefs.length === 0 ? (
              <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-200 text-center space-y-3 shadow-3xs mt-2">
                <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                  Kütüphanenizde henüz elektrik elemanı bulunmamaktadır. Lütfen kendi elemanlarınızı tanımlayarak başlayın!
                </p>
                <button
                  onClick={onCreateComponentClick}
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-600/10 active:scale-95 transition-all inline-flex items-center space-x-1.5 cursor-pointer"
                >
                  <ListPlus size={13} />
                  <span>İlk Elemanımı Tanımla</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3.5 mt-2">
                {(['breaker', 'contactor', 'relay', 'button', 'terminal', 'power_supply', 'other'] as const).map((cat) => {
                  const cats = componentDefs.filter((d) => d.category === cat);
                  if (cats.length === 0) return null;

                  return (
                    <div key={cat} className="space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block pl-1">
                        {categoriesTurkishMap[cat] || cat}
                      </span>
                      <div className="grid grid-cols-1 gap-2">
                        {cats.map((p) => {
                          return (
                            <div
                              key={p.id}
                              className="bg-slate-50 p-2.5 rounded-xl border border-slate-201 hover:border-slate-300 transition-all flex items-center justify-between group"
                            >
                              <div className="flex items-center space-x-3 overflow-hidden">
                                {/* Small vector preview container block */}
                                <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center border border-slate-200 text-slate-500 font-mono font-bold text-[10px] flex-shrink-0 shadow-3xs">
                                  {p.code}
                                </div>
                                <div className="overflow-hidden">
                                  <h4 className="text-xs font-bold text-slate-800 truncate">{p.name}</h4>
                                  <span className="text-[9px] text-slate-500 font-mono leading-none block mt-0.5">{p.pins.length} Vida Bağlantı Noktası</span>
                                </div>
                              </div>

                              <div className="flex-shrink-0 flex items-center space-x-1.5">
                                {/* Edit option */}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onEditComponentClick?.(p);
                                  }}
                                  id={`edit-comp-def-${p.id}`}
                                  className="p-1.5 hover:bg-slate-200 text-slate-500 hover:text-blue-600 rounded-lg transition-colors cursor-pointer"
                                  title="Cihaz Bağlantı Noktası veya Ölçülerini Düzenle"
                                >
                                  <Edit2 size={13} />
                                </button>

                                {/* Delete option */}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteComponentDef?.(p.id);
                                  }}
                                  id={`delete-comp-def-${p.id}`}
                                  className="p-1.5 hover:bg-rose-50 hover:text-rose-600 text-slate-400 rounded-lg transition-colors cursor-pointer"
                                  title="Cihazı Kütüphaneden Tamamen Sil"
                                >
                                  <Trash2 size={13} />
                                </button>

                                {activeMode === 'mount' && (
                                  <select
                                    id={`mount-select-rail-${p.id}`}
                                    onChange={(e) => {
                                      const railId = e.target.value;
                                      if (railId) {
                                        onMountComponent(p.id, railId);
                                        e.target.value = ''; // Reset UI selection
                                      }
                                    }}
                                    className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-bold text-blue-600 cursor-pointer focus:outline-none"
                                  >
                                    <option value="">Raya Tak...</option>
                                    {rails.map((r) => (
                                      <option key={r.id} value={r.id}>
                                        DIN Rayı {r.name}
                                      </option>
                                    ))}
                                  </select>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {mountedComponents.length > 0 && (
              <div className="pt-2">
                <button
                  onClick={onClearMounts}
                  id="reset-cabinet-mounts"
                  className="w-full text-center py-2 bg-slate-50 hover:bg-red-50 text-slate-500 hover:text-red-600 text-xs rounded-xl border border-slate-200 transition-colors font-semibold"
                >
                  Panoyu Temizle (Montajları Sök)
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Guide & Tutorial Circuits */}
        {activeTab === 'tutorial' && (
          <div className="space-y-4">
            
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Mevcut Eğitim Devresi Seçin</label>
              <select
                id="select-training-circuit"
                value={activeRecipeId}
                onChange={(e) => {
                  setActiveRecipeId(e.target.value);
                  setCurrentStepIndex(0);
                }}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-blue-600 font-medium"
              >
                {RECIPES.map((rec) => (
                  <option key={rec.id} value={rec.id}>
                    {rec.title}
                  </option>
                ))}
              </select>
            </div>

            {selectedRecipe && (
              <div className="bg-slate-50 p-4 border border-slate-200 rounded-xl space-y-3 shadow-3xs">
                <div className="flex items-start justify-between">
                  <h3 className="text-xs font-bold text-blue-600">{selectedRecipe.title}</h3>
                  <span className="text-[9px] bg-blue-50 text-blue-600 font-bold px-2 py-0.5 rounded border border-blue-105">
                    Kılavuz
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed font-normal">{selectedRecipe.description}</p>
                
                {/* Circuit Auto-wire Helper for quick simulator checkout */}
                <div className="flex space-x-2 pt-1.5 border-t border-slate-250 mt-2">
                  <button
                    onClick={() => onAutoDrawWires(selectedRecipe)}
                    id="auto-wiring-trigger"
                    className="flex-1 bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white border border-blue-200 text-[10px] font-bold py-1.5 rounded-lg transition-all flex items-center justify-center space-x-1 shadow-3xs"
                    title="Kablolamayı otomatik yapar böylece canlı simülasyonu anında test edebilirsiniz."
                  >
                    <Sparkles size={11} />
                    <span>Otomatik Kablo Çek (Sim için)</span>
                  </button>
                  <button
                    onClick={onClearWires}
                    id="clear-all-wires"
                    className="px-2.5 bg-white hover:bg-red-50 text-slate-500 hover:text-red-600 border border-slate-200 text-[10px] py-1.5 rounded-lg transition-colors"
                    title="Bütün kabloları söker."
                  >
                    Kabloları Sök
                  </button>
                </div>
              </div>
            )}

            {/* Verification of mounts required in virtual cabinet to run this circuit */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-[11px] space-y-1.5">
              <span className="font-bold text-slate-400 block pb-1 border-b border-slate-200 text-[10px] uppercase tracking-wider">Gerekli Malzemeler Kabin Durumu</span>
              
              {/* Check F2, SB1, SB2, KM1, X1 are present on DIN Rails */}
              {['F2', 'SB1', 'SB2', 'KM1', 'X1'].map((code) => {
                const isMounted = mountedComponents.some((mc) => {
                  const def = componentDefs.find((d) => d.id === mc.componentDefId);
                  return def?.code === code;
                });

                return (
                  <div key={code} className="flex items-center justify-between py-0.5">
                    <span className="font-mono text-slate-600 font-medium">{code} {code === 'F2' ? '(Kumanda Sigortası)' : code === 'SB1' ? '(Stop Butonu)' : code === 'SB2' ? '(Start Butonu)' : code === 'KM1' ? '(Kontaktör)' : '(Klemens X1)'}</span>
                    {isMounted ? (
                      <span className="text-[9px] font-bold text-emerald-600 flex items-center space-x-1">
                        <CheckCircle2 size={10} /> <span>Raya Montajlı</span>
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold text-amber-600 flex items-center space-x-1 cursor-pointer hover:underline" onClick={() => {
                        // Auto mount helper
                        if (rails.length === 0) {
                          alert('Lütfen önce tasarım modundan en az bir adet DIN Rayı ekleyiniz.');
                          return;
                        }
                        const d = componentDefs.find(item => item.code === code);
                        if (d) onMountComponent(d.id, rails[0].id);
                      }}>
                        <AlertCircle size={10} /> <span>{rails.length > 0 ? 'Raya Yerleştirin (Click)' : 'DIN Rayı Eklemelisiniz'}</span>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Wiring Step Guide */}
            {selectedRecipe && (
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                  Adım Adım Kablolama Sırası ({currentStepIndex + 1} / {selectedRecipe.steps.length})
                </span>

                {currentStep ? (
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 relative overflow-hidden shadow-xs">
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500" />
                    <div className="pl-2">
                      <span className="text-[9px] font-bold text-emerald-600 block tracking-wider uppercase mb-1">Şu Anda Yapılacak Bağlantı</span>
                      <p className="text-xs text-slate-800 font-semibold leading-relaxed">{currentStep.instruction}</p>
                      
                      {/* Connection Highlight Badge */}
                      <div className="flex items-center space-x-1.5 font-mono text-[10px] bg-slate-50 border border-slate-150 p-2 rounded-lg text-blue-700 mt-2">
                        <span className="bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200 text-blue-800 font-bold">
                          {currentStep.fromComponentCode}.{currentStep.fromPinName}
                        </span>
                        <ArrowRight size={12} className="text-slate-400" />
                        <span className="bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200 text-blue-800 font-bold">
                          {currentStep.toComponentCode}.{currentStep.toPinName}
                        </span>
                      </div>

                      {/* Guide hint */}
                      <p className="text-[10px] text-slate-500 leading-relaxed mt-2.5 italic border-l border-slate-200 pl-2">
                        💡 İpucu: {currentStep.hint}
                      </p>
                    </div>

                    <div className="flex items-center space-x-2 pt-2 border-t border-slate-150 pl-2">
                      <button
                        onClick={() => setCurrentStepIndex(Math.max(0, currentStepIndex - 1))}
                        disabled={currentStepIndex === 0}
                        className="py-1 px-3 bg-slate-50 border border-slate-200 text-[10px] rounded hover:bg-slate-100 text-slate-600 disabled:opacity-30 disabled:pointer-events-none transition-colors font-medium"
                      >
                        Önceki Adım
                      </button>
                      <button
                        onClick={() => setCurrentStepIndex(Math.min(selectedRecipe.steps.length - 1, currentStepIndex + 1))}
                        disabled={currentStepIndex === selectedRecipe.steps.length - 1}
                        className="py-1 px-3 bg-blue-600 font-bold text-[10px] rounded hover:bg-blue-500 text-white disabled:opacity-30 disabled:pointer-events-none transition-colors shadow-3xs"
                      >
                        Sonraki Adım
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 text-xs">
                    Öğretici tamamlandı! Şimdi canlandırma butonuna basın.
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Active Live Circuit Simulation Panel */}
        {activeTab === 'simulation' && (
          <div className="space-y-4">
            
            <div className="bg-slate-50 p-4 border border-slate-200 rounded-xl text-xs space-y-3 shadow-3xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Zap className={simState.isPowerOn ? 'text-amber-500 animate-pulse' : 'text-slate-400'} size={15} />
                  Simülasyon Paneli
                </span>
                <span className={`px-2 py-0.5 text-[9px] font-bold rounded ${
                  simState.isPowerOn ? 'bg-red-50 text-red-600 animate-pulse border border-red-200' : 'bg-slate-100 text-slate-400'
                }`}>
                  {simState.isPowerOn ? '⚡ GERİLİM VAR' : '💤 GERİLİM YOK'}
                </span>
              </div>
              <p className="text-[10.5px] text-slate-500 leading-relaxed font-normal">
                Devrenizin doğru çalışıp çalışmadığını test etmek için önce Sigortayı (F2) açın, ardından Start butonuna basarak kontaktörü enerjileyin!
              </p>
            </div>

            {/* Live interactive switches/toggles of simulation right inside sidebar */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-150 pb-2.5">
                <span className="text-xs font-bold text-slate-800">Kumanda Devresi Kumandaları</span>
                <span className="text-[9px] text-slate-400 font-normal">Tıkla ve sürükle</span>
              </div>

              {/* 1. Circuit Breaker F2 switch toggle */}
              <div id="sim-control-breaker" className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Kumanda Sigortası (F2 1P)</span>
                  <span className="text-[10px] text-slate-450 font-mono">Enerji akış kapısı</span>
                </div>
                <button
                  onClick={() => setBreakerOn(!breakerOn)}
                  className={`p-1 rounded-xl transition-colors ${breakerOn ? 'text-emerald-650' : 'text-slate-400'}`}
                >
                  {breakerOn ? (
                    <div className="flex items-center space-x-1.5 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                      <span className="text-[9px] font-bold text-emerald-700">AÇIK (ON)</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg">
                      <span className="text-[9px] font-bold text-slate-450">KAPALI (OFF)</span>
                    </div>
                  )}
                </button>
              </div>

              {/* 2. Interactive Red NC STOP Button SB1 */}
              <div id="sim-control-stop" className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Acil Stop Butonu (SB1)</span>
                  <span className="text-[10px] text-slate-450 font-mono">Kapalı Kontak NC</span>
                </div>
                <button
                  onMouseDown={() => setStopBtnPressed(true)}
                  onMouseUp={() => setStopBtnPressed(false)}
                  onTouchStart={() => setStopBtnPressed(true)}
                  onTouchEnd={() => setStopBtnPressed(false)}
                  className={`w-12 h-12 rounded-full border-2 border-red-700 bg-red-600 active:bg-red-850 flex items-center justify-center shadow-lg font-bold text-[9px] font-sans text-white select-none active:scale-95 duration-70 transition-all ${
                    stopBtnPressed ? 'brightness-75 translate-y-0.5 shadow-none' : 'shadow-red-600/30'
                  }`}
                >
                  STOP
                </button>
              </div>

              {/* 3. Interactive Green NO START Button SB2 */}
              <div id="sim-control-start" className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Yeşil Start Butonu (SB2)</span>
                  <span className="text-[10px] text-slate-450 font-mono">Açık Kontak NO</span>
                </div>
                <button
                  onMouseDown={() => setStartBtnPressed(true)}
                  onMouseUp={() => setStartBtnPressed(false)}
                  onTouchStart={() => setStartBtnPressed(true)}
                  onTouchEnd={() => setStartBtnPressed(false)}
                  className={`w-12 h-12 rounded-full border-2 border-emerald-700 bg-emerald-500 active:bg-emerald-750 flex items-center justify-center shadow-lg font-bold text-[9px] font-sans text-white select-none active:scale-95 duration-70 transition-all ${
                    startBtnPressed ? 'brightness-75 translate-y-0.5 shadow-none' : 'shadow-emerald-500/30'
                  }`}
                >
                  START
                </button>
              </div>
            </div>

            {/* Virtual physical outcomes of current electric flow: Motor or Indicator led! */}
            <div id="sim-outcomes-board" className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4 shadow-3xs">
              <span className="text-xs font-bold text-slate-500 block border-b border-slate-200 pb-2">Kabin Dışı Fiziksel Eleman Gözlemi</span>
              
              <div className="flex flex-col items-center justify-center py-4 bg-white border border-slate-200 rounded-xl space-y-4 shadow-3xs">
                
                {/* 3-phase electric motor drawing */}
                <div className="relative flex flex-col items-center justify-center">
                  <span className="text-[9px] font-mono font-bold text-slate-400 mb-2">3-FAZLI AC MOTOR</span>
                  
                  {/* Motor housing circle */}
                  <div className="w-20 h-20 rounded-full bg-slate-100 border-4 border-slate-350 flex items-center justify-center relative shadow-inner">
                    
                    {/* Ventilator shaft fin blades that spinnies */}
                    <svg
                      width="60"
                      height="60"
                      viewBox="0 0 60 60"
                      style={{
                        transform: simState.isContactor1Active ? 'rotate(360deg)' : 'none',
                        transition: simState.isContactor1Active ? 'transform 0.4s linear infinite' : 'transform 1.5s ease-out'
                      }}
                      className={simState.isContactor1Active ? 'animate-[spin_0.8s_linear_infinite]' : ''}
                    >
                      <circle cx="30" cy="30" r="4" fill="#64748b" />
                      {/* Blades */}
                      <path d="M 27 6 L 33 6 L 33 26 L 27 26 Z" fill="#94a3b8" />
                      <path d="M 27 34 L 33 34 L 33 54 L 27 54 Z" fill="#94a3b8" />
                      <path d="M 6 27 L 6 33 L 26 33 L 26 27 Z" fill="#94a3b8" />
                      <path d="M 34 27 L 34 33 L 54 33 L 54 27 Z" fill="#94a3b8" />
                    </svg>

                    {/* Copper coils glow background inside motor */}
                    {simState.isContactor1Active && (
                      <span className="absolute inset-0 rounded-full border border-red-500/20 bg-red-500/5 animate-pulse" />
                    )}
                  </div>

                  {simState.isContactor1Active ? (
                    <span className="text-[10px] text-emerald-600 font-bold mt-2 animate-pulse">⚡ MOTOR DÖNÜYOR (RUN)</span>
                  ) : (
                    <span className="text-[10px] text-slate-400 mt-2 font-semibold">💤 SESSİZ (STOP)</span>
                  )}
                </div>

                {/* Coil physical status lights */}
                <div className="grid grid-cols-2 gap-4 w-full px-4">
                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 flex flex-col items-center shadow-3xs">
                    <span className="text-[8px] text-slate-400 font-bold">KM1 KONTAKTÖR</span>
                    <div className={`w-3.5 h-3.5 rounded-full border border-slate-300 mt-1.5 ${
                      simState.isContactor1Active ? 'bg-emerald-500 shadow-md shadow-emerald-500/50 border-emerald-600' : 'bg-slate-300'
                    }`} />
                    <span className="text-[9px] text-slate-500 font-mono mt-1 font-semibold">
                      {simState.isContactor1Active ? 'ÇEKİLİ COIL' : 'SERBEST'}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 flex flex-col items-center shadow-3xs">
                    <span className="text-[8px] text-slate-400 font-bold">KA1 RÖLE</span>
                    <div className={`w-3.5 h-3.5 rounded-full border border-slate-300 mt-1.5 ${
                      simState.isRelay1Active ? 'bg-orange-500 shadow-md shadow-orange-500/50 border-orange-600' : 'bg-slate-300'
                    }`} />
                    <span className="text-[9px] text-slate-500 font-mono mt-1 font-semibold">
                      {simState.isRelay1Active ? 'ÇEKİLİ' : 'SERBEST'}
                    </span>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}
      </div>

      {/* Floating global controls box for wiring options if in Wiring Mode */}
      {activeMode === 'wire' && (
        <div className="mt-4 pt-4 border-t border-slate-200 space-y-3.5 bg-slate-50/70 p-3 rounded-xl border border-slate-150 shadow-3xs">
          <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block">Kablo Seçenekleri ve Düzenleri</span>
          
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-550 font-medium">Örümcek Ağını Engelle (Kanallarla Kablola)</span>
            <button
              onClick={() => setUseDuctRouting(!useDuctRouting)}
              className={`p-1 hover:bg-slate-100 rounded transition-colors ${useDuctRouting ? 'text-blue-600' : 'text-slate-400'}`}
              title="Kablo kanallarının içinden geçen profesyonel panocu dizimini aktif eder."
            >
              {useDuctRouting ? <div className="text-xs py-1 px-2.5 bg-emerald-50 border border-emerald-250 text-emerald-600 rounded-lg font-bold">KANAL AKTİF</div> : <div className="text-xs py-1 px-2.5 bg-white border border-slate-200 text-slate-550 rounded-lg font-bold">DÜZ / SERBEST</div>}
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-[9px] text-slate-400 uppercase">Kablo Rengi</label>
              <span className="text-[9px] text-slate-500 font-mono bg-white px-1.5 py-0.5 border border-slate-200 rounded">
                {COLORS.find(c => c.hex === wireColor)?.name.split(' (')[0] || 'Seçili'}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-1">
              {COLORS.map((c) => (
                <button
                  key={c.name}
                  onClick={() => setWireColor(c.hex)}
                  className={`h-6 rounded-md border cursor-pointer transition-all hover:scale-105 ${
                    wireColor === c.hex ? 'ring-2 ring-blue-600 ring-offset-1 border-white shadow-xs scale-105' : 'border-slate-300'
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1.5 pt-1.5 border-t border-slate-200/60">
            <label className="block text-[9px] text-slate-400 uppercase">Kablo Kesiti ( mm² ) / Visual Thickness</label>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { label: '0.75 mm²', thickness: 1.5, labelName: '0.75 lik', desc: 'Kumanda & Sinyal Kablosu' },
                { label: '1.5 mm²', thickness: 2.5, labelName: '1.5 lik', desc: 'Standart Faz Kontrolü' },
                { label: '2.5 mm²', thickness: 3.6, labelName: '2.5 lik', desc: 'Güç Kontak Bağlantıları' },
                { label: '4.0 mm²', thickness: 5.0, labelName: '4 lük', desc: 'Ana Besleme Girişleri' },
              ].map((g) => {
                const isSelected = wireThickness === g.thickness;
                return (
                  <button
                    key={g.label}
                    onClick={() => {
                      setWireThickness(g.thickness);
                      if (setWireCrossSection) setWireCrossSection(g.label);
                    }}
                    className={`py-2 px-1 rounded-xl text-[10px] font-bold border transition-all cursor-pointer text-center flex flex-col items-center justify-center space-y-0.5 ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm font-extrabold scale-102'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 hover:border-slate-350'
                    }`}
                    title={g.desc}
                  >
                    <span>{g.labelName}</span>
                    <span className="text-[7.5px] opacity-75">{g.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
