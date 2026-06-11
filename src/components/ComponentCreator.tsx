import React, { useState, useRef } from 'react';
import { ComponentDef, Pin } from '../types';
import { Plus, Trash2, Upload, Crosshair, ArrowLeft, Check, HelpCircle } from 'lucide-react';

interface ComponentCreatorProps {
  onSave: (newComp: ComponentDef) => void;
  onCancel: () => void;
  editingComponent?: ComponentDef | null;
}

export const ComponentCreator: React.FC<ComponentCreatorProps> = ({ onSave, onCancel, editingComponent }) => {
  const [name, setName] = useState(editingComponent?.name ?? 'Özel Parça');
  const [code, setCode] = useState(editingComponent?.code ?? 'KM2');
  const [description, setDescription] = useState(editingComponent?.description ?? '');
  const [category, setCategory] = useState<ComponentDef['category']>(editingComponent?.category ?? 'contactor');
  const [width, setWidth] = useState(editingComponent?.width ?? 100);
  const [height, setHeight] = useState(editingComponent?.height ?? 140);
  const [imageUrl, setImageUrl] = useState<string>(editingComponent?.imageUrl ?? '');
  const [pins, setPins] = useState<Pin[]>(editingComponent?.pins ?? []);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  // For adding a new pin on click
  const [newPinName, setNewPinName] = useState('');
  const [newPinType, setNewPinType] = useState<Pin['type']>('control');
  const [newPinPos, setNewPinPos] = useState({ x: 50, y: 50 });
  const [activePinForm, setActivePinForm] = useState(false);

  const imageContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImageUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImageUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current || !imageUrl) return;

    // Don't register click if clicking on an existing pin to drag
    const target = e.target as HTMLElement;
    if (target.closest('.pin-element')) return;

    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);

    setNewPinPos({ x, y });
    const autoLabel = `V${pins.length + 1}`;
    setNewPinName(autoLabel);
    setActivePinForm(true);
  };

  const addPin = () => {
    if (!newPinName.trim()) return;

    const labelPos: Pin['labelPosition'] = 
      newPinPos.x < 30 ? 'right' :
      newPinPos.x > 70 ? 'left' :
      newPinPos.y < 30 ? 'bottom' : 'top';

    const newPin: Pin = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: newPinName.trim(),
      x: newPinPos.x,
      y: newPinPos.y,
      type: newPinType,
      labelPosition: labelPos
    };

    setPins([...pins, newPin]);
    setActivePinForm(false);
    setNewPinName('');
  };

  const removePin = (pinId: string) => {
    setPins(pins.filter(p => p.id !== pinId));
    if (selectedPinId === pinId) setSelectedPinId(null);
  };

  const handleSave = () => {
    if (!name.trim() || !code.trim()) {
      alert('Lütfen komponent adı ve kodunu doldurunuz.');
      return;
    }
    if (!imageUrl) {
      alert('Lütfen elemanın görselini (2 boyutlu fotoğrafını) yükleyiniz veya sürükleyip bırakınız.');
      return;
    }

    const newComp: ComponentDef = {
      id: editingComponent?.id ?? `custom_${Date.now()}`,
      name: name.trim(),
      code: code.trim().toUpperCase(),
      description: description.trim(),
      category,
      width,
      height,
      pins,
      imageUrl,
    };

    onSave(newComp);
  };

  return (
    <div id="component-creator-view" className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 text-slate-800 overflow-hidden max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
        <div className="flex items-center space-x-3">
          <button
            onClick={onCancel}
            id="back-to-workspace"
            className="p-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 hover:text-slate-850 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
              <Crosshair className="text-blue-600" size={20} />
              {editingComponent ? 'Komponent Düzenleme Modülü' : 'Yeni Komponent Tanımlama Modülü'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Görüntü seçin ve üzerine tıklayarak elektriksel kablo bağlantı vidalarını (nokta) işaretleyin.
            </p>
          </div>
        </div>
        <button
          onClick={handleSave}
          id="save-new-component"
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold shadow-md shadow-blue-600/10 active:scale-95 transition-all flex items-center space-x-2 cursor-pointer"
        >
          <Check size={16} />
          <span>Kitaplığa Kaydet</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form parameters */}
        <div className="lg:col-span-12 xl:col-span-5 space-y-5">
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4 shadow-3xs">
            <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-200 pb-2">Komponent Bilgileri</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">* Komponent Adı</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-blue-600 font-medium"
                  placeholder="Örn: 30A Kontaktör"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">* Kod / Sembol</label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-blue-600 font-semibold font-mono"
                  placeholder="Örn: KM2"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ComponentDef['category'])}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-blue-600 font-medium"
              >
                <option value="contactor">Kontaktör (Contactor)</option>
                <option value="breaker">Sigorta / Şalter (Breaker)</option>
                <option value="button">Kumanda Butonu (Button)</option>
                <option value="relay">Yardımcı Röle (Relay)</option>
                <option value="terminal">Ray Klemens Bloğu (Terminal)</option>
                <option value="power_supply">Güç Kaynağı (Power Supply)</option>
                <option value="other">Diğer / Özel (Other)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Kısa Açıklama</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-blue-600 resize-none font-medium"
                placeholder="Bu parça kumanda panomuzda ne yapacak?"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Genişlik (px)</label>
                <input
                  type="number"
                  min="40"
                  max="200"
                  value={width}
                  onChange={(e) => setWidth(Math.max(40, parseInt(e.target.value) || 0))}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-blue-600 font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Yükseklik (px)</label>
                <input
                  type="number"
                  min="60"
                  max="300"
                  value={height}
                  onChange={(e) => setHeight(Math.max(60, parseInt(e.target.value) || 0))}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-blue-600 font-medium"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3 shadow-3xs">
            <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-200 pb-2 flex justify-between items-center">
              <span>Bağlantı Terminalleri ({pins.length})</span>
              <span className="text-[10px] text-slate-400 font-normal">Sıfırlamak için hepsini silin</span>
            </h3>

            {pins.length === 0 ? (
              <div className="text-center py-6 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">
                Resim yükleyin ve üzerine tıklayarak kablolama yapılacak klemens veya vida noktaları ekleyin!
              </div>
            ) : (
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-2 custom-scrollbar">
                {pins.map((p, index) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between bg-white border border-slate-200 rounded-lg p-2 hover:border-slate-300 duration-100 shadow-3xs"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="w-5 h-5 bg-blue-50 text-blue-600 font-mono font-bold text-[9px] flex items-center justify-center rounded-full border border-blue-105">
                        {index + 1}
                      </span>
                      <div>
                        <span className="text-sm font-bold text-slate-800 font-mono">{p.name}</span>
                        <span className="text-[9px] text-slate-400 ml-2 uppercase">({p.type})</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-[9px] text-slate-400">X:{p.x}% Y:{p.y}%</span>
                      <button
                        onClick={() => removePin(p.id)}
                        className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded transition-colors cursor-pointer"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Image View for Clicking Terminal points */}
        <div className="lg:col-span-12 xl:col-span-7 flex flex-col space-y-4">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col items-center justify-center shadow-3xs">
            
            {/* Template Images / Upload Button Selector */}
            <div className="w-full flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4 bg-white p-3.5 rounded-xl border border-slate-200 shadow-3xs">
              <span className="text-xs text-slate-550 truncate font-semibold">
                {imageUrl ? "✓ Görsel yüklendi. Görsele tıklayarak vida deliklerini (bağlantı noktalarını) yerleştirin." : "Önce elektrik elemanının görselini sürükleyin veya seçin."}
              </span>
              <div className="flex items-center gap-2 flex-shrink-0">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 bg-blue-650 hover:bg-blue-600 text-white rounded-lg text-xs font-bold flex items-center space-x-1 transition-all shadow-3xs cursor-pointer animate-pulse"
                >
                  <Upload size={12} />
                  <span>{imageUrl ? "Görseli Değiştir" : "Fotoğraf Yükle"}</span>
                </button>
                {imageUrl && (
                  <button
                    onClick={() => {
                      setImageUrl('');
                      setPins([]);
                    }}
                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg text-xs font-bold transition-all shadow-3xs cursor-pointer"
                  >
                    Temizle
                  </button>
                )}
              </div>
            </div>

            {/* Interactive Image Pointer Board */}
            <div className="flex flex-col items-center py-6 w-full relative">
              <div className="mb-3 text-center">
                <span className="text-xs py-1.5 px-3 bg-blue-50 text-blue-600 border border-blue-105 rounded-full font-semibold inline-block">
                  {imageUrl ? "Alet görselinin üzerine tıklayarak bağlantı vidası / nokta tanımlayın." : "Yüklenen görsel burada interaktif klemense dönüşecektir."}
                </span>
              </div>

              <div
                ref={imageContainerRef}
                onClick={handleContainerClick}
                className={`relative border-2 border-dashed ${isDragActive ? 'border-blue-500 bg-blue-50/50' : 'border-slate-350 bg-slate-50'} rounded-2xl overflow-hidden shadow-xs flex flex-col items-center justify-center select-none transition-all duration-150 p-6 text-center`}
                style={{
                  width: imageUrl ? `${width * 1.8}px` : '100%',
                  height: imageUrl ? `${height * 1.8}px` : '320px',
                  cursor: imageUrl ? 'crosshair' : 'pointer',
                  backgroundImage: imageUrl ? 'radial-gradient(#e2e8f0 1.5px, transparent 1.5px)' : 'none',
                  backgroundSize: '16px 16px'
                }}
                onDragOver={handleDrag}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
              >
                {imageUrl ? (
                  <>
                    {/* Embedded component background definition visual */}
                    <img
                      src={imageUrl}
                      alt="Alet Tanımlama Şablonu"
                      className="w-full h-full object-fill pointer-events-none opacity-95"
                      referrerPolicy="no-referrer"
                    />

                    {/* Drawn Points on Image */}
                    {pins.map((p, index) => (
                      <div
                        key={p.id}
                        className="pin-element absolute w-6 h-6 -ml-3 -mt-3 flex items-center justify-center"
                        style={{ left: `${p.x}%`, top: `${p.y}%` }}
                      >
                        <div className="w-4 h-4 bg-blue-600 border-2 border-white rounded-full flex items-center justify-center shadow-md cursor-pointer relative group hover:scale-110 transition-transform">
                          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-850 text-[9px] px-1.5 py-0.5 text-white border border-slate-700 rounded-md font-mono font-bold whitespace-nowrap opacity-100 shadow z-20">
                            {p.name}
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Marker placement ghost line or dialog inside screen if active */}
                    {activePinForm && (
                      <div
                        className="absolute bg-white border border-slate-200 p-3 rounded-xl shadow-xl space-y-2 z-10 w-48 text-slate-800 select-all"
                        style={{
                          left: `${Math.min(newPinPos.x, 60)}%`,
                          top: `${Math.min(newPinPos.y, 70)}%`
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <h4 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase flex items-center justify-between">
                          <span>Yeni Klemens Ekle</span>
                          <span className="text-blue-600 font-mono">X:{newPinPos.x}% Y:{newPinPos.y}%</span>
                        </h4>
                        
                        <div>
                          <label className="block text-[9px] text-slate-500 mb-0.5 font-medium">Terminal Etiketi (A1, N, 2 vb.)</label>
                          <input
                            type="text"
                            value={newPinName}
                            onChange={(e) => setNewPinName(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded px-1.5 py-1 text-xs text-slate-850 uppercase font-semibold focus:outline-none focus:border-blue-600"
                            autoFocus
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] text-slate-500 mb-0.5 font-medium">Terminal Sınıfı</label>
                          <select
                            value={newPinType}
                            onChange={(e) => setNewPinType(e.target.value as Pin['type'])}
                            className="w-full bg-slate-50 border border-slate-200 rounded px-1.5 py-1 text-xs text-slate-805 font-semibold"
                          >
                            <option value="control">Kumanda Ucu (Line)</option>
                            <option value="power">Güç Faz Ucu (Power L/T)</option>
                            <option value="coil">Bobin Girişi (A1/A2)</option>
                            <option value="contact">Yardımcı Kontak (NO/NC)</option>
                            <option value="earth">Toprak (PE)</option>
                          </select>
                        </div>

                        <div className="flex items-center space-x-2 pt-1">
                          <button
                            onClick={addPin}
                            className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs py-1 rounded shadow-3xs cursor-pointer"
                          >
                            Konumu Al
                          </button>
                          <button
                            onClick={() => setActivePinForm(false)}
                            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] py-1 rounded cursor-pointer"
                          >
                            Vazgeç
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center p-8 pointer-events-none">
                    <Upload size={38} className="text-blue-600 mb-3" />
                    <span className="text-sm font-bold text-slate-700">Eleman Görselini Bırakın veya Seçin</span>
                    <p className="text-xs text-slate-450 mt-1 max-w-xs leading-relaxed">
                      Lütfen buraya cihazın 2 boyutlu fotoğrafını sürükleyip bırakın ya da yukarıdaki butondan bir dosya seçin.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
