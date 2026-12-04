import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Image, Play, X, Video, Eye, Grid, LayoutList, RefreshCw, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface FooterGalleryItem {
  id?: string;
  title: string;
  description: string;
  url: string;
  type: 'image' | 'video';
  created_at?: string;
}

const defaultItems: FooterGalleryItem[] = [
  {
    title: "Sofa Tiefenreinigung",
    description: "Fasertiefe Reinigung eines Polstersofas inklusive Fleckenentfernung und Geruchsneutralisierung.",
    url: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80",
    type: "image"
  },
  {
    title: "Teppich Shampoonierung",
    description: "Werterhalt und Hygiene für Hochflor-Teppiche mit modernen Sprühextraktionsverfahren.",
    url: "https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=800&q=80",
    type: "image"
  },
  {
    title: "Stuhlpolster Auffrischung",
    description: "Professionelle Beseitigung von hartnäckigen Kaffee- und Schmutzflecken auf Bürostühlen.",
    url: "https://images.unsplash.com/photo-1563453392212-326f5e854473?auto=format&fit=crop&w=800&q=80",
    type: "image"
  },
  {
    title: "Sessel und Kissen Desinfektion",
    description: "Schonende Reinigung von empfindlichen Polsterstoffen für private und gewerbliche Kunden.",
    url: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80",
    type: "image"
  }
];

export default function FooterGalleryClone() {
  const [items, setItems] = useState<FooterGalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<FooterGalleryItem | null>(null);
  
  // Custom interactive controls for testing views
  const [filter, setFilter] = useState<'all' | 'image' | 'video'>('all');
  const [viewMode, setViewMode] = useState<'grid-compact' | 'grid-relaxed' | 'list'>('grid-relaxed');
  const [cardZoom, setCardZoom] = useState<'normal' | 'zoomed'>('normal');

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/footer-gallery');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setItems(data);
        } else {
          setItems(defaultItems);
        }
      } else {
        setItems(defaultItems);
      }
    } catch (err) {
      console.error('Failed to load footer gallery:', err);
      setItems(defaultItems);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const filteredItems = items.filter(item => {
    if (filter === 'all') return true;
    return item.type === filter;
  });

  return (
    <div className="pt-24 bg-slate-950 min-h-screen text-slate-100 selection:bg-blue-600 selection:text-white pb-20">
      {/* Background soft lighting glows */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 left-0 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Info Banner & Custom Headings */}
        <div className="mb-12 p-6 bg-slate-900/60 border border-slate-800 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-black uppercase tracking-wider">
              <Sparkles size={12} className="animate-spin duration-1000" />
              <span>Visualizador Exclusivo / Live Preview</span>
            </span>
            <h1 className="font-display font-black text-2xl md:text-3xl text-white tracking-tight mt-2">
              Visualização da Galeria do Site (Footer-Galerie)
            </h1>
            <p className="text-slate-400 text-xs md:text-sm leading-relaxed max-w-2xl">
              Aqui você pode acompanhar fielmente a exibição das fotos e vídeos da galeria do rodapé ativo da sua página de forma idêntica à do site principal. Filtre por mídias, mude de visualizações e faça testes rápidos.
            </p>
          </div>
          
          <div className="flex flex-wrap gap-2 shrink-0">
            <button 
              onClick={fetchItems} 
              className="px-4 py-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 border border-slate-700/50 cursor-pointer"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Atualizar Dados (Fetch)
            </button>
            <Link 
              to="/" 
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md hover:shadow-blue-500/10 cursor-pointer"
            >
              Ir para o Site →
            </Link>
          </div>
        </div>

        {/* Filters and View controls Toolbar */}
        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-between gap-4 mb-8 bg-slate-900/40 p-4 rounded-2xl border border-slate-800/80">
          {/* Tab Filter */}
          <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 w-full sm:w-auto">
            <button
              onClick={() => setFilter('all')}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                filter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }`}
            >
              Todas Mídias ({items.length})
            </button>
            <button
              onClick={() => setFilter('image')}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                filter === 'image'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }`}
            >
              <Image size={12} />
              Imagens ({items.filter(i => i.type === 'image').length})
            </button>
            <button
              onClick={() => setFilter('video')}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                filter === 'video'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }`}
            >
              <Video size={12} />
              Vídeos ({items.filter(i => i.type === 'video').length})
            </button>
          </div>

          {/* Configuration options */}
          <div className="flex items-center gap-4 justify-between w-full sm:w-auto shrink-0">
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
              <button
                onClick={() => setViewMode('grid-relaxed')}
                title="Relaxed Grid"
                className={`p-2 rounded text-xs transition-all ${viewMode === 'grid-relaxed' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                <Grid size={15} />
              </button>
              <button
                onClick={() => setViewMode('grid-compact')}
                title="Compact Grid"
                className={`p-2 rounded text-xs transition-all ${viewMode === 'grid-compact' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                <LayoutList size={15} />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-500 text-[11px] font-bold uppercase tracking-wider">Hover-Zoom:</span>
              <button
                onClick={() => setCardZoom(prev => prev === 'normal' ? 'zoomed' : 'normal')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all ${
                  cardZoom === 'zoomed' 
                    ? 'border-blue-500/50 bg-blue-500/10 text-blue-400' 
                    : 'border-slate-850 bg-slate-900/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cardZoom === 'zoomed' ? "Ativado" : "Desativado"}
              </button>
            </div>
          </div>
        </div>

        {/* Main Grid View */}
        {loading ? (
          <div className="py-32 flex flex-col items-center justify-center gap-4">
            <RefreshCw className="animate-spin text-blue-500" size={32} />
            <p className="text-slate-400 text-sm">Buscando mídias da galeria...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-24 text-center bg-slate-900/20 border border-slate-800/80 rounded-[2.5rem] p-8 max-w-xl mx-auto">
            <Eye size={40} className="text-slate-600 mx-auto mb-4" />
            <h3 className="text-white font-bold text-lg">Sem registros encontrados</h3>
            <p className="text-slate-400 text-sm mt-2 leading-relaxed">
              Não há mídias cadastradas para o filtro selecionado. Adicione novas mídias na plataforma ou alterne o filtro.
            </p>
          </div>
        ) : (
          <div className={`grid gap-6 ${
            viewMode === 'grid-relaxed' 
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' 
              : viewMode === 'grid-compact' 
              ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5' 
              : 'grid-cols-1'
          }`}>
            {filteredItems.map((item, index) => (
              <motion.div
                key={item.id || `clone-item-${index}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                onClick={() => setSelectedItem(item)}
                className="group cursor-pointer bg-slate-900/70 rounded-[1.8rem] p-3 border border-slate-800/80 hover:border-blue-500/30 hover:bg-slate-900 transition-all duration-300 relative overflow-hidden"
              >
                {/* Image / Video preview */}
                <div className={`relative ${viewMode === 'grid-compact' ? 'h-40' : 'h-52'} rounded-[1.4rem] overflow-hidden bg-slate-950 flex items-center justify-center`}>
                  {item.type === 'video' ? (
                    <>
                      <video
                        src={item.url}
                        className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity"
                        muted
                        loop
                        playsInline
                        autoPlay
                      />
                      <div className="absolute inset-0 bg-slate-950/20 flex items-center justify-center">
                        <div className="w-10 h-10 rounded-full bg-blue-600/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-blue-500 transition-all duration-350">
                          <Play size={16} fill="currentColor" className="ml-0.5" />
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <img
                        src={item.url}
                        alt={item.title}
                        className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 ${cardZoom === 'zoomed' ? 'group-hover:scale-110' : ''}`}
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-start p-3">
                        <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md">
                          <Image size={14} />
                        </div>
                      </div>
                    </>
                  )}

                  {/* Badges on picture */}
                  <span className="absolute top-3 right-3 px-2 py-0.5.5 rounded-md bg-slate-950/80 backdrop-blur-md text-[9px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1 border border-slate-800/50">
                    {item.type === 'video' ? (
                      <>
                        <Video size={10} className="text-blue-400" />
                        <span>Video</span>
                      </>
                    ) : (
                      <>
                        <Image size={10} className="text-emerald-400" />
                        <span>Foto</span>
                      </>
                    )}
                  </span>
                </div>

                {/* Info and content */}
                <div className="p-3">
                  <h3 className="font-bold text-xs md:text-sm text-slate-100 group-hover:text-blue-400 transition-colors truncate">
                    {item.title}
                  </h3>
                  <p className="text-slate-400 text-[11px] mt-1 line-clamp-2 leading-relaxed">
                    {item.description || "Suas fotos de rodapé com qualidade premium."}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Educational details */}
        <div className="mt-16 p-8 bg-slate-900/30 rounded-3xl border border-slate-800/80">
          <h2 className="text-lg font-bold text-white mb-4">Informações Importantes sobre as Fotos</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs leading-relaxed text-slate-400">
            <div className="space-y-3">
              <h3 className="font-bold text-slate-200">🇩🇪 Funktionsweise der Footer-Galerie</h3>
              <p>
                Diese Galerie ist so konzipiert, dass sie direkt Daten vom Server über den Endpoint <code className="text-blue-400 bg-slate-950 px-1 py-0.5 rounded">/api/footer-gallery</code> liest. Wenn Sie neue Dateien dort ablegen, werden sie automatisch auf allen Seiten der Website oben vor dem Footer geladen. Falls keine Elemente geladen werden können, werden elegante Fallback-Bilder für Teppiche, Sofas und Stühle angezeigt.
              </p>
            </div>
            <div className="space-y-3">
              <h3 className="font-bold text-slate-200">🇵🇹 Como funcionam os uploads</h3>
              <p>
                Cada foto ou vídeo enviado é armazenado no banco de dados e as mídias aparecem em sequência. Esta página funciona como um espelho idêntico para que você valide as transições de imagens, testes de reprodução de vídeo auto-play (silenciados para compatibilidade com navegadores) e encaixes de tela.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Full screen Lightbox view */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] bg-slate-950/98 backdrop-blur-xl flex flex-col items-center justify-center p-4 md:p-8"
            onClick={() => setSelectedItem(null)}
          >
            {/* Close */}
            <button
              onClick={() => setSelectedItem(null)}
              className="absolute top-6 right-6 p-3 bg-slate-900 text-white hover:bg-slate-800 transition-all rounded-full z-50 hover:rotate-90 duration-300"
            >
              <X size={24} />
            </button>

            {/* Content box */}
            <motion.div
              initial={{ scale: 0.92, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 15 }}
              className="max-w-4xl w-full bg-slate-900 border border-slate-850 rounded-[2.5rem] overflow-hidden shadow-2xl relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Actual media elements */}
              <div className="relative bg-black aspect-video max-h-[60vh] flex items-center justify-center">
                {selectedItem.type === 'video' ? (
                  <video
                    src={selectedItem.url}
                    className="w-full h-full object-contain"
                    controls
                    autoPlay
                    playsInline
                  />
                ) : (
                  <img
                    src={selectedItem.url}
                    alt={selectedItem.title}
                    className="w-full h-full object-contain"
                  />
                )}
              </div>

              {/* Text metadata */}
              <div className="p-6 md:p-8 bg-slate-900 border-t border-slate-800">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <span className="px-3 py-1 bg-blue-600/20 text-blue-400 text-xs font-bold uppercase tracking-wider rounded-lg border border-blue-500/10">
                    {selectedItem.type === 'video' ? 'Video' : 'Foto'}
                  </span>
                  <span className="text-slate-500 text-xs">Exibição de Qualidade Fiel</span>
                </div>
                <h3 className="font-display font-black text-xl md:text-2xl text-white">
                  {selectedItem.title}
                </h3>
                <p className="text-slate-400 text-xs md:text-sm mt-2 leading-relaxed">
                  {selectedItem.description}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
