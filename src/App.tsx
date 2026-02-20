import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  Upload, 
  Palette, 
  FileText, 
  Library, 
  Settings,
  ChevronRight,
  Menu,
  X,
  Plus,
  Search,
  Filter,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertCircle,
  Image as ImageIcon,
  Loader2,
  Trash2,
  Eye,
  RefreshCw,
  Check,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeProductImage, generateProductContent, generatePartialContent } from './services/geminiService';
import { Product, ViewType, Preset } from './types';

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all duration-200 ${
      active 
        ? 'bg-helvetica-black text-white font-medium' 
        : 'text-zinc-500 hover:bg-zinc-100 hover:text-helvetica-black'
    }`}
  >
    <Icon size={18} />
    <span className="font-display uppercase tracking-wider text-[10px]">{label}</span>
  </button>
);

const Card = ({ children, className = "", ...props }: { children: React.ReactNode, className?: string, [key: string]: any }) => (
  <div className={`bg-white border border-zinc-200 p-6 ${className}`} {...props}>
    {children}
  </div>
);

const Badge = ({ children, variant = 'default' }: { children: React.ReactNode, variant?: 'default' | 'success' | 'warning' }) => {
  const styles = {
    default: 'bg-zinc-100 text-zinc-600',
    success: 'bg-emerald-50 text-emerald-600',
    warning: 'bg-amber-50 text-amber-600',
  };
  return (
    <span className={`px-2 py-0.5 text-[10px] uppercase tracking-widest font-display ${styles[variant]}`}>
      {children}
    </span>
  );
};

// --- Main App ---

export default function App() {
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [presets, setPresets] = useState<Preset[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    fetchProducts();
    fetchPresets();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error("Failed to fetch products", err);
    }
  };

  const fetchPresets = async () => {
    try {
      const res = await fetch('/api/presets');
      const data = await res.json();
      if (data.length === 0) {
        // Add default presets
        const defaults = [
          {
            id: 'preset-krakatau',
            name: 'KRAKATAU Technical',
            description: 'High-contrast technical layout with detailed feature icons and grid structure.',
            config: {
              typography: 'JetBrains Mono',
              primaryColor: '#0A0A0A',
              layout: 'technical',
              features: [{ icon: 'shield', label: 'Protection' }, { icon: 'wind', label: 'Windproof' }]
            }
          },
          {
            id: 'preset-minimal',
            name: 'Editorial Minimal',
            description: 'Clean, whitespace-focused layout with large typography and focus on narrative.',
            config: {
              typography: 'Inter',
              primaryColor: '#F5F5F5',
              layout: 'minimal',
              features: [{ icon: 'feather', label: 'Lightweight' }]
            }
          },
          {
            id: 'preset-urban',
            name: 'Urban Performance',
            description: 'Dynamic mix of lifestyle imagery and technical specifications for city running.',
            config: {
              typography: 'Space Grotesk',
              primaryColor: '#E11D48',
              layout: 'urban',
              features: [{ icon: 'map-pin', label: 'Urban' }]
            }
          }
        ];
        for (const p of defaults) {
          await fetch('/api/presets', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(p)
          });
        }
        const refreshed = await fetch('/api/presets');
        setPresets(await refreshed.json());
      } else {
        setPresets(data);
      }
    } catch (err) {
      console.error("Failed to fetch presets", err);
    }
  };

  const renderView = () => {
    switch (activeView) {
      case 'dashboard': return <DashboardView products={products} onNavigate={setActiveView} />;
      case 'products': return <ProductsView products={products} onSelect={setSelectedProduct} onNavigate={setActiveView} />;
      case 'upload': return <UploadView onComplete={() => { fetchProducts(); setActiveView('products'); }} />;
      case 'pages': return <PagesView products={products} />;
      case 'styles': return <StylesView presets={presets} onRefresh={fetchPresets} />;
      case 'catalog': return <CatalogView products={products} />;
      default: return <div className="flex items-center justify-center h-full text-zinc-400 font-display uppercase text-xs tracking-widest">Coming Soon</div>;
    }
  };

  return (
    <div className="flex h-screen bg-helvetica-white overflow-hidden">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 240 : 80 }}
        className="bg-white border-r border-zinc-200 flex flex-col z-20"
      >
        <div className="p-6 flex items-center justify-between">
          <AnimatePresence mode="wait">
            {isSidebarOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="font-display font-bold text-xl tracking-tighter"
              >
                HELVETICA<span className="text-helvetica-accent">.</span>
              </motion.div>
            )}
          </AnimatePresence>
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-zinc-100 rounded">
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 mt-4">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeView === 'dashboard'} onClick={() => setActiveView('dashboard')} />
          <SidebarItem icon={Package} label="Products" active={activeView === 'products'} onClick={() => setActiveView('products')} />
          <SidebarItem icon={Upload} label="Upload" active={activeView === 'upload'} onClick={() => setActiveView('upload')} />
          <SidebarItem icon={Palette} label="Styles" active={activeView === 'styles'} onClick={() => setActiveView('styles')} />
          <SidebarItem icon={FileText} label="Generated Pages" active={activeView === 'pages'} onClick={() => setActiveView('pages')} />
          <SidebarItem icon={Library} label="Catalog" active={activeView === 'catalog'} onClick={() => setActiveView('catalog')} />
        </nav>

        <div className="p-4 border-t border-zinc-100">
          <SidebarItem icon={Settings} label="Settings" active={activeView === 'settings'} onClick={() => setActiveView('settings')} />
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative">
        <header className="sticky top-0 z-10 bg-helvetica-white/80 backdrop-blur-sm border-bottom border-zinc-200 px-8 py-4 flex items-center justify-between">
          <h2 className="font-display uppercase tracking-[0.2em] text-xs font-semibold text-zinc-500">
            {activeView}
          </h2>
          <div className="flex items-center gap-4">
            <button className="p-2 text-zinc-400 hover:text-helvetica-black transition-colors">
              <Search size={18} />
            </button>
            <div className="w-8 h-8 bg-helvetica-black rounded-full flex items-center justify-center text-white text-[10px] font-bold">
              AD
            </div>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto">
          {renderView()}
        </div>
      </main>

      {/* Product Detail Overlay */}
      <AnimatePresence>
        {selectedProduct && (
          <ProductDetailOverlay 
            product={selectedProduct} 
            onClose={() => setSelectedProduct(null)} 
            onRefresh={fetchProducts}
            presets={presets}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Sub-Views ---

function DashboardView({ products, onNavigate }: { products: Product[], onNavigate: (v: ViewType) => void }) {
  const stats = [
    { label: 'Total Products', value: products.length, icon: Package },
    { label: 'Generated Pages', value: products.filter(p => p.status === 'published').length, icon: FileText },
    { label: 'Pending Analysis', value: products.filter(p => p.status === 'draft').length, icon: Clock },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-display uppercase tracking-widest text-zinc-400 mb-1">{stat.label}</p>
              <p className="text-3xl font-display font-bold">{stat.value}</p>
            </div>
            <div className="p-3 bg-zinc-50 text-zinc-400">
              <stat.icon size={24} />
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display uppercase tracking-widest text-xs font-bold">Recent Products</h3>
            <button onClick={() => onNavigate('products')} className="text-[10px] font-display uppercase tracking-widest text-zinc-400 hover:text-helvetica-black flex items-center gap-1">
              View All <ChevronRight size={12} />
            </button>
          </div>
          <div className="space-y-4">
            {products.slice(0, 5).map(product => (
              <div key={product.id} className="flex items-center gap-4 p-3 hover:bg-zinc-50 transition-colors cursor-pointer group">
                <div className="w-12 h-12 bg-zinc-100 overflow-hidden">
                  {product.images?.[0] && <img src={product.images[0].url} className="w-full h-full object-cover" alt="" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{product.name}</p>
                  <p className="text-[10px] text-zinc-400 uppercase tracking-wider">{product.type}</p>
                </div>
                <Badge variant={product.status === 'published' ? 'success' : 'default'}>{product.status}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="bg-helvetica-black text-white flex flex-col justify-center items-center text-center p-12 space-y-6">
          <div className="w-16 h-16 border border-white/20 flex items-center justify-center">
            <Plus size={32} />
          </div>
          <div className="space-y-2">
            <h3 className="font-display text-xl uppercase tracking-widest font-bold">New Collection?</h3>
            <p className="text-zinc-400 text-sm max-w-xs">Upload your latest product shots and let HELVETICA Studio handle the rest.</p>
          </div>
          <button onClick={() => onNavigate('upload')} className="btn-secondary !border-white !text-white hover:!bg-white hover:!text-helvetica-black">
            Start Upload
          </button>
        </Card>
      </div>
    </div>
  );
}

function ProductsView({ products, onSelect, onNavigate }: { products: Product[], onSelect: (p: Product) => void, onNavigate: (v: ViewType) => void }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
            <input 
              type="text" 
              placeholder="Search products..." 
              className="pl-10 pr-4 py-2 bg-white border border-zinc-200 text-sm focus:outline-none focus:border-helvetica-black w-64"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-zinc-200 text-xs font-display uppercase tracking-widest hover:bg-zinc-50">
            <Filter size={14} /> Filter
          </button>
        </div>
        <button onClick={() => onNavigate('upload')} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Product
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map(product => (
          <motion.div 
            layoutId={product.id}
            key={product.id} 
            onClick={() => onSelect(product)}
            className="group cursor-pointer"
          >
            <div className="aspect-[3/4] bg-zinc-100 overflow-hidden relative mb-3 flex items-center justify-center">
              {product.images?.[0] ? (
                <img src={product.images[0].url} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" alt="" />
              ) : (
                <div className="flex flex-col items-center gap-2 text-zinc-300">
                  <ImageIcon size={48} strokeWidth={1} />
                  <span className="text-[8px] font-display uppercase tracking-widest">No Image</span>
                </div>
              )}
              <div className="absolute top-4 left-4">
                <Badge variant={product.status === 'published' ? 'success' : 'default'}>{product.status}</Badge>
              </div>
            </div>
            <h4 className="font-display font-bold uppercase tracking-wider text-sm mb-1">{product.name}</h4>
            <p className="text-[10px] text-zinc-400 uppercase tracking-widest">{product.type}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function UploadView({ onComplete }: { onComplete: () => void }) {
  const [files, setFiles] = useState<File[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const processUpload = async () => {
    setAnalyzing(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const base64 = await fileToBase64(file);
        
        // 1. Analyze Image
        const analysis = await analyzeProductImage(base64);
        
        // 2. Save to DB
        const productId = crypto.randomUUID();
        await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: productId,
            ...analysis,
            materials: analysis.materials.join(', '),
            colors: analysis.colors.join(', '),
            images: [{ id: crypto.randomUUID(), url: base64 }]
          })
        });

        // 3. Generate Content
        const content = await generateProductContent(analysis);
        await fetch('/api/generated-content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: crypto.randomUUID(),
            product_id: productId,
            type: 'ecommerce',
            content: content.ecommerce
          })
        });
        await fetch('/api/generated-content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: crypto.randomUUID(),
            product_id: productId,
            type: 'lookbook',
            content: content.lookbook
          })
        });

        setProgress(((i + 1) / files.length) * 100);
      }
      onComplete();
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setAnalyzing(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  return (
    <div className="max-w-2xl mx-auto py-12">
      <Card className="border-dashed border-2 border-zinc-200 p-12 text-center space-y-6">
        {analyzing ? (
          <div className="space-y-6">
            <div className="flex justify-center">
              <Loader2 className="animate-spin text-helvetica-accent" size={48} />
            </div>
            <div className="space-y-2">
              <h3 className="font-display uppercase tracking-widest font-bold">Analyzing Images...</h3>
              <p className="text-zinc-400 text-sm">Our AI is extracting product details and generating content.</p>
            </div>
            <div className="w-full bg-zinc-100 h-1 overflow-hidden">
              <motion.div 
                className="bg-helvetica-black h-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : (
          <>
            <div className="flex justify-center">
              <div className="w-20 h-20 bg-zinc-50 flex items-center justify-center text-zinc-300">
                <Upload size={32} />
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="font-display uppercase tracking-widest font-bold">Upload Product Images</h3>
              <p className="text-zinc-400 text-sm">Drag and drop your high-res product shots here.</p>
            </div>
            <input 
              type="file" 
              multiple 
              onChange={handleFileChange}
              className="hidden" 
              id="file-upload" 
            />
            <label 
              htmlFor="file-upload"
              className="btn-secondary inline-block cursor-pointer"
            >
              Select Files
            </label>
            {files.length > 0 && (
              <div className="pt-6 space-y-4">
                <div className="text-xs font-display uppercase tracking-widest text-zinc-400">
                  {files.length} files selected
                </div>
                <button onClick={processUpload} className="btn-primary w-full">
                  Start Analysis
                </button>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}

function PagesView({ products }: { products: Product[] }) {
  const [selectedType, setSelectedType] = useState<'ecommerce' | 'lookbook'>('ecommerce');

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-center gap-4">
        <button 
          onClick={() => setSelectedType('ecommerce')}
          className={`px-6 py-2 font-display uppercase tracking-widest text-[10px] border-b-2 transition-all ${selectedType === 'ecommerce' ? 'border-helvetica-black text-helvetica-black' : 'border-transparent text-zinc-400'}`}
        >
          E-Commerce Pages
        </button>
        <button 
          onClick={() => setSelectedType('lookbook')}
          className={`px-6 py-2 font-display uppercase tracking-widest text-[10px] border-b-2 transition-all ${selectedType === 'lookbook' ? 'border-helvetica-black text-helvetica-black' : 'border-transparent text-zinc-400'}`}
        >
          Lookbook Pages
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {products.map(product => {
          const contentEntry = product.content?.find(c => c.type === selectedType);
          if (!contentEntry) return null;
          const content = JSON.parse(contentEntry.content);

          return (
            <Card key={`${product.id}-${selectedType}`} className="group relative overflow-hidden">
              <div className="aspect-video bg-zinc-100 mb-6 overflow-hidden">
                <img src={product.images?.[0]?.url} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt="" />
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Badge>{selectedType}</Badge>
                  <span className="text-[10px] text-zinc-400 font-display uppercase tracking-widest">{product.name}</span>
                </div>
                <h3 className="font-display font-bold text-lg uppercase tracking-wider">
                  {selectedType === 'ecommerce' ? content.name : content.title}
                </h3>
                <p className="text-sm text-zinc-500 line-clamp-2">
                  {selectedType === 'ecommerce' ? content.description : content.narrative}
                </p>
                <div className="pt-4 flex items-center gap-4">
                  <button className="text-[10px] font-display uppercase tracking-widest font-bold flex items-center gap-1 hover:text-helvetica-accent transition-colors">
                    <Eye size={14} /> Preview
                  </button>
                  <button className="text-[10px] font-display uppercase tracking-widest font-bold flex items-center gap-1 hover:text-helvetica-accent transition-colors">
                    <Download size={14} /> Export
                  </button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function StylesView({ presets, onRefresh }: { presets: Preset[], onRefresh: () => void }) {
  const [isCreating, setIsCreating] = useState(false);
  const [newPreset, setNewPreset] = useState<Partial<Preset>>({
    name: '',
    description: '',
    config: {
      typography: 'Space Grotesk',
      primaryColor: '#0A0A0A',
      layout: 'technical',
      features: []
    }
  });

  const handleCreate = async () => {
    await fetch('/api/presets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: crypto.randomUUID(),
        ...newPreset
      })
    });
    setIsCreating(false);
    onRefresh();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/presets/${id}`, { method: 'DELETE' });
    onRefresh();
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h3 className="font-display uppercase tracking-widest text-xs font-bold">Brand Presets & Styles</h3>
        <button onClick={() => setIsCreating(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> New Preset
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {presets.map(preset => (
          <Card key={preset.id} className="space-y-4 group relative">
            <button 
              onClick={() => handleDelete(preset.id)}
              className="absolute top-4 right-4 p-2 text-zinc-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 size={14} />
            </button>
            <div className="space-y-1">
              <h4 className="font-display font-bold uppercase tracking-wider text-sm">{preset.name}</h4>
              <p className="text-xs text-zinc-500">{preset.description}</p>
            </div>
            <div className="pt-4 border-t border-zinc-100 flex flex-wrap gap-2">
              <Badge>{preset.config.layout}</Badge>
              <Badge>{preset.config.typography}</Badge>
              <div className="w-4 h-4 rounded-full border border-zinc-200" style={{ backgroundColor: preset.config.primaryColor }} />
            </div>
            <div className="space-y-2">
              <p className="text-[10px] font-display uppercase tracking-widest text-zinc-400">Features Included</p>
              <div className="flex flex-wrap gap-1">
                {preset.config.features.map((f, i) => (
                  <span key={i} className="text-[9px] px-2 py-0.5 bg-zinc-50 border border-zinc-100 uppercase tracking-tighter">
                    {f.label}
                  </span>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <AnimatePresence>
        {isCreating && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white p-8 max-w-md w-full space-y-6"
            >
              <h3 className="font-display font-bold uppercase tracking-widest text-sm">Create New Style Preset</h3>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-display uppercase tracking-widest text-zinc-400">Preset Name</label>
                  <input 
                    type="text" 
                    value={newPreset.name}
                    onChange={e => setNewPreset({ ...newPreset, name: e.target.value })}
                    className="w-full border border-zinc-200 p-2 text-sm focus:outline-none focus:border-helvetica-black"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-display uppercase tracking-widest text-zinc-400">Description</label>
                  <textarea 
                    value={newPreset.description}
                    onChange={e => setNewPreset({ ...newPreset, description: e.target.value })}
                    className="w-full border border-zinc-200 p-2 text-sm focus:outline-none focus:border-helvetica-black h-20"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-display uppercase tracking-widest text-zinc-400">Layout</label>
                    <select 
                      value={newPreset.config?.layout}
                      onChange={e => setNewPreset({ ...newPreset, config: { ...newPreset.config!, layout: e.target.value as any } })}
                      className="w-full border border-zinc-200 p-2 text-sm focus:outline-none focus:border-helvetica-black"
                    >
                      <option value="technical">Technical Grid</option>
                      <option value="minimal">Minimal Editorial</option>
                      <option value="urban">Urban Performance</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-display uppercase tracking-widest text-zinc-400">Primary Color</label>
                    <input 
                      type="color" 
                      value={newPreset.config?.primaryColor}
                      onChange={e => setNewPreset({ ...newPreset, config: { ...newPreset.config!, primaryColor: e.target.value } })}
                      className="w-full h-10 border border-zinc-200 p-1"
                    />
                  </div>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button onClick={() => setIsCreating(false)} className="btn-secondary flex-1">Cancel</button>
                <button onClick={handleCreate} className="btn-primary flex-1">Create Preset</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CatalogView({ products }: { products: Product[] }) {
  return (
    <div className="space-y-12">
      <div className="text-center space-y-4">
        <h3 className="text-5xl font-display font-bold uppercase tracking-tighter">HELVETICA CATALOG</h3>
        <p className="text-zinc-400 font-display uppercase tracking-[0.3em] text-[10px]">Performance Precision Excellence</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
        {products.filter(p => p.status === 'published').map(product => (
          <div key={product.id} className="space-y-6 group">
            <div className="aspect-[3/4] bg-zinc-100 overflow-hidden relative">
              <img src={product.images?.[0]?.url} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                <button className="bg-white text-helvetica-black px-6 py-2 font-display uppercase tracking-widest text-[10px] font-bold">View Product</button>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-display font-bold uppercase tracking-widest text-sm">{product.name}</h4>
                <span className="text-xs font-mono">€129.00</span>
              </div>
              <p className="text-[10px] text-zinc-400 uppercase tracking-widest">{product.type} / {product.usage}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProductDetailOverlay({ product, onClose, onRefresh, presets }: { product: Product, onClose: () => void, onRefresh: () => void, presets: Preset[] }) {
  const [activeTab, setActiveTab] = useState<'details' | 'style' | 'ecommerce' | 'lookbook'>('details');
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);

  const selectedPreset = presets.find(p => p.id === selectedPresetId);

  const handleApplyPreset = async (presetId: string) => {
    setSelectedPresetId(presetId);
    const preset = presets.find(p => p.id === presetId);
    if (preset) {
      try {
        await fetch(`/api/products/${product.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ style: preset.name })
        });
        onRefresh();
      } catch (err) {
        console.error("Failed to update product style", err);
      }
    }
  };

  const ecommerceContent = product.content?.find(c => c.type === 'ecommerce');
  const lookbookContent = product.content?.find(c => c.type === 'lookbook');

  const handleRegenerate = async (section?: 'ecommerce' | 'lookbook') => {
    setIsRegenerating(true);
    try {
      const selectedPreset = presets.find(p => p.id === selectedPresetId);
      const context = selectedPreset ? `Apply the style preset: ${selectedPreset.name} (${selectedPreset.description}). Layout: ${selectedPreset.config.layout}. ` : '';

      if (!section) {
        // Regenerate everything
        const content = await generateProductContent({ ...product, styleContext: context });
        await Promise.all([
          fetch('/api/generated-content', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              id: ecommerceContent?.id || crypto.randomUUID(),
              product_id: product.id,
              type: 'ecommerce',
              content: content.ecommerce
            })
          }),
          fetch('/api/generated-content', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              id: lookbookContent?.id || crypto.randomUUID(),
              product_id: product.id,
              type: 'lookbook',
              content: content.lookbook
            })
          })
        ]);
      } else {
        // Regenerate specific section
        const content = await generatePartialContent({ ...product, styleContext: context }, section);
        const existingId = section === 'ecommerce' ? ecommerceContent?.id : lookbookContent?.id;
        await fetch('/api/generated-content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: existingId || crypto.randomUUID(),
            product_id: product.id,
            type: section,
            content: content
          })
        });
      }
      onRefresh();
    } catch (err) {
      console.error("Regeneration failed", err);
    } finally {
      setIsRegenerating(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div 
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="w-full max-w-4xl h-full bg-white shadow-2xl flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={onClose} className="p-2 hover:bg-zinc-100 rounded">
              <X size={20} />
            </button>
            <h2 className="font-display font-bold uppercase tracking-widest text-sm">{product.name}</h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-zinc-50 border border-zinc-200 p-1">
              <button 
                onClick={() => handleRegenerate()}
                disabled={isRegenerating}
                title="Regenerate All"
                className="p-2 text-zinc-400 hover:text-helvetica-black disabled:opacity-50 transition-colors"
              >
                <RefreshCw size={14} className={isRegenerating ? 'animate-spin' : ''} />
              </button>
              <div className="w-px h-4 bg-zinc-200 mx-1" />
              <button 
                onClick={() => handleRegenerate('ecommerce')}
                disabled={isRegenerating}
                className="px-3 py-1 text-[9px] font-display uppercase tracking-widest text-zinc-500 hover:text-helvetica-black disabled:opacity-50 transition-colors"
              >
                E-Comm
              </button>
              <button 
                onClick={() => handleRegenerate('lookbook')}
                disabled={isRegenerating}
                className="px-3 py-1 text-[9px] font-display uppercase tracking-widest text-zinc-500 hover:text-helvetica-black disabled:opacity-50 transition-colors"
              >
                Lookbook
              </button>
            </div>
            <button className="btn-primary !py-2 !px-4">
              Publish
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 h-full">
            {/* Left: Visuals */}
            <div className="bg-zinc-50 p-8 space-y-6">
              <div className="aspect-[3/4] bg-white shadow-lg overflow-hidden">
                <img src={product.images?.[0]?.url} className="w-full h-full object-cover" alt="" />
              </div>
              <div className="grid grid-cols-4 gap-4">
                {product.images?.map(img => (
                  <div key={img.id} className="aspect-square bg-white shadow-sm overflow-hidden border-2 border-transparent hover:border-helvetica-black cursor-pointer">
                    <img src={img.url} className="w-full h-full object-cover" alt="" />
                  </div>
                ))}
                <button className="aspect-square border-2 border-dashed border-zinc-200 flex items-center justify-center text-zinc-300 hover:text-zinc-500 hover:border-zinc-400">
                  <Plus size={24} />
                </button>
              </div>
            </div>

            {/* Right: Content */}
            <div className="p-8 flex flex-col">
              <div className="flex items-center gap-6 border-b border-zinc-100 mb-8">
                <button 
                  onClick={() => setActiveTab('details')}
                  className={`pb-4 text-[10px] font-display uppercase tracking-widest border-b-2 transition-all ${activeTab === 'details' ? 'border-helvetica-black text-helvetica-black' : 'border-transparent text-zinc-400'}`}
                >
                  Analysis
                </button>
                <button 
                  onClick={() => setActiveTab('style')}
                  className={`pb-4 text-[10px] font-display uppercase tracking-widest border-b-2 transition-all ${activeTab === 'style' ? 'border-helvetica-black text-helvetica-black' : 'border-transparent text-zinc-400'}`}
                >
                  Style
                </button>
                <button 
                  onClick={() => setActiveTab('ecommerce')}
                  className={`pb-4 text-[10px] font-display uppercase tracking-widest border-b-2 transition-all ${activeTab === 'ecommerce' ? 'border-helvetica-black text-helvetica-black' : 'border-transparent text-zinc-400'}`}
                >
                  E-Commerce
                </button>
                <button 
                  onClick={() => setActiveTab('lookbook')}
                  className={`pb-4 text-[10px] font-display uppercase tracking-widest border-b-2 transition-all ${activeTab === 'lookbook' ? 'border-helvetica-black text-helvetica-black' : 'border-transparent text-zinc-400'}`}
                >
                  Lookbook
                </button>
              </div>

              <div className="flex-1">
                {activeTab === 'details' && (
                  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
                    <div className="grid grid-cols-2 gap-6">
                      <DetailField label="Type" value={product.type} />
                      <DetailField label="Style" value={product.style} />
                      <DetailField label="Seasonality" value={product.seasonality} />
                      <DetailField label="Usage" value={product.usage} />
                    </div>
                    <DetailField label="Materials" value={product.materials} />
                    <DetailField label="Colors" value={product.colors} />
                  </div>
                )}

                {activeTab === 'style' && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                    <p className="text-[10px] font-display uppercase tracking-widest text-zinc-400">Select Style Preset</p>
                    <div className="grid grid-cols-1 gap-3">
                      {presets.map(preset => (
                        <button 
                          key={preset.id}
                          onClick={() => handleApplyPreset(preset.id)}
                          className={`p-4 border text-left transition-all ${selectedPresetId === preset.id ? 'border-helvetica-black bg-zinc-50' : 'border-zinc-100 hover:border-zinc-200'}`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-display font-bold uppercase tracking-wider text-[10px]">{preset.name}</span>
                            {selectedPresetId === preset.id && <Check size={12} className="text-helvetica-accent" />}
                          </div>
                          <p className="text-[10px] text-zinc-500 line-clamp-1">{preset.description}</p>
                        </button>
                      ))}
                      {presets.length === 0 && (
                        <div className="p-8 text-center border border-dashed border-zinc-200">
                          <p className="text-[10px] font-display uppercase tracking-widest text-zinc-400">No presets found</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'ecommerce' && ecommerceContent && (
                  <div 
                    className="space-y-8 animate-in fade-in slide-in-from-bottom-2"
                    style={{ fontFamily: selectedPreset?.config.typography || 'inherit' }}
                  >
                    {(() => {
                      const content = JSON.parse(ecommerceContent.content);
                      return (
                        <>
                          <div className="space-y-2">
                            <h3 className="text-2xl font-bold uppercase tracking-tight">{content.name}</h3>
                            <p 
                              className="font-display uppercase tracking-[0.2em] text-[10px] font-bold"
                              style={{ color: selectedPreset?.config.primaryColor || 'var(--color-helvetica-accent)' }}
                            >
                              {content.tagline}
                            </p>
                          </div>
                          <p className="text-zinc-500 text-sm leading-relaxed">{content.description}</p>
                          
                          <div className="space-y-6 pt-6 border-t border-zinc-100">
                            <h4 className="font-display uppercase tracking-widest text-xs font-bold">Technical Specs</h4>
                            <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                              <SpecList label="Sizes" items={content.specs.sizes} />
                              <SpecList label="Colors" items={content.specs.colors} />
                              <SpecList label="Materials" items={content.specs.materials} />
                              <SpecList label="Key Features" items={content.specs.features} />
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}

                {activeTab === 'lookbook' && lookbookContent && (
                  <div 
                    className="space-y-8 animate-in fade-in slide-in-from-bottom-2"
                    style={{ fontFamily: selectedPreset?.config.typography || 'inherit' }}
                  >
                    {(() => {
                      const content = JSON.parse(lookbookContent.content);
                      return (
                        <>
                          <h3 
                            className="text-4xl font-bold uppercase tracking-tighter leading-none"
                            style={{ color: selectedPreset?.config.primaryColor || 'inherit' }}
                          >
                            {content.title}
                          </h3>
                          <div 
                            className="w-12 h-1" 
                            style={{ backgroundColor: selectedPreset?.config.primaryColor || 'var(--color-helvetica-black)' }}
                          />
                          <p className="text-zinc-500 text-lg font-serif italic leading-relaxed">{content.narrative}</p>
                          <div className="pt-12">
                            <div className="border border-zinc-200 p-8 text-center space-y-4">
                              <p className="text-[10px] font-display uppercase tracking-widest text-zinc-400">Editorial Layout Preview</p>
                              <div className="flex justify-center gap-2">
                                <div className="w-8 h-8 bg-zinc-100" />
                                <div className="w-16 h-8 bg-zinc-100" />
                                <div className="w-8 h-8 bg-zinc-100" />
                              </div>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function DetailField({ label, value }: { label: string, value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] font-display uppercase tracking-widest text-zinc-400">{label}</p>
      <p className="text-sm font-medium">{value}</p>
    </div>
  );
}

function SpecList({ label, items }: { label: string, items: string[] }) {
  return (
    <div className="space-y-2">
      <p className="text-[10px] font-display uppercase tracking-widest text-zinc-400">{label}</p>
      <div className="flex flex-wrap gap-1">
        {items.map((item, i) => (
          <span key={i} className="text-[10px] px-2 py-1 bg-zinc-50 border border-zinc-100">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
