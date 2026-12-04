import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Image, Play, X, Sliders, CheckCircle2, Video } from 'lucide-react';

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

export default function FooterGallery() {
  const [items, setItems] = useState<FooterGalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<FooterGalleryItem | null>(null);
  
  const currentLang = localStorage.getItem('lang') || 'de';

  useEffect(() => {
    const fetchItems = async () => {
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
    fetchItems();
  }, []);

  return (
    <section className="py-20 bg-slate-900 border-t border-slate-800 text-white relative overflow-hidden">
      {/* Background soft ambient lights */}
      <div className="absolute top-1/4 right-0 w-80 h-80 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header Title */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-4 border border-blue-500/15">
            <Image size={14} className="animate-pulse" />
            <span>{currentLang === 'pt' ? "Galeria Médias" : "Unsere Arbeit im Fokus"}</span>
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-black tracking-tight mb-4">
            {currentLang === 'pt' 
              ? "Galeria de Fotos & Vídeos" 
              : "Impressionen unserer Reinigungsarbeiten"}
          </h2>
          <p className="text-slate-400 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
            {currentLang === 'pt'
              ? "Veja em detalhe as nossas intervenções e a qualidade dos nossos serviços de limpeza de estofados (sofás, cadeiras), carpetes e fachadas."
              : "Erleben Sie unsere Leistungen in hochauflösenden Bildern und Videos. Ein Einblick in unsere präzise Reinigung von Sofas, Stühlen, Teppichen und anspruchsvollen Projekten."}
          </p>
        </div>

        {/* Dynamic Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item, index) => (
            <motion.div
              key={item.id || `gallery-item-${index}`}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              onClick={() => setSelectedItem(item)}
              className="group cursor-pointer bg-slate-800/40 rounded-[2rem] p-3 border border-slate-800 hover:border-blue-500/30 hover:bg-slate-800/80 transition-all duration-300 relative overflow-hidden"
            >
              {/* Media Container */}
              <div className="relative h-56 rounded-[1.5rem] overflow-hidden bg-slate-950 flex items-center justify-center">
                {item.type === 'video' ? (
                  <>
                    <video
                      src={item.url}
                      className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                      muted
                      loop
                      playsInline
                      autoPlay
                    />
                    <div className="absolute inset-0 bg-slate-950/20 backdrop-blur-[1px] group-hover:backdrop-blur-none transition-all flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-blue-600/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-blue-500 transition-all duration-300">
                        <Play size={20} fill="currentColor" className="ml-1" />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <img
                      src={item.url}
                      alt={item.title}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-start p-4">
                      <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md">
                        <Image size={16} />
                      </div>
                    </div>
                  </>
                )}

                {/* Badge Type */}
                <span className="absolute top-4 right-4 px-2.5 py-1 rounded-lg bg-slate-900/80 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1">
                  {item.type === 'video' ? (
                    <>
                      <Video size={12} className="text-blue-400" />
                      <span>Video</span>
                    </>
                  ) : (
                    <>
                      <Image size={12} className="text-emerald-400" />
                      <span>Photo</span>
                    </>
                  )}
                </span>
              </div>

              {/* Title & Description Info */}
              <div className="p-3">
                <h3 className="font-bold text-sm text-slate-100 group-hover:text-blue-400 transition-colors truncate">
                  {item.title}
                </h3>
                <p className="text-slate-400 text-xs mt-1 line-clamp-2 leading-relaxed">
                  {item.description || (currentLang === 'pt' ? "Qualidade garantida em cada detalhe de limpeza." : "Hochwertige Qualität bis ins kleinste Detail.")}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Lightbox / Immersive Full-screen view */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] bg-slate-950/95 backdrop-blur-xl flex flex-col items-center justify-center p-4 md:p-8"
            onClick={() => setSelectedItem(null)}
          >
            {/* Close Button */}
            <button
              onClick={() => setSelectedItem(null)}
              className="absolute top-6 right-6 p-3 bg-white/10 text-white hover:bg-white/20 transition-all rounded-full z-50 hover:rotate-90 duration-300"
            >
              <X size={24} />
            </button>

            {/* Content Container */}
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="max-w-4xl w-full bg-slate-900 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Media Display */}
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

              {/* Text Info */}
              <div className="p-6 md:p-8 bg-slate-900 border-t border-slate-800">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <span className="px-3 py-1 bg-blue-600/20 text-blue-400 text-xs font-bold uppercase tracking-wider rounded-lg border border-blue-500/10">
                    {selectedItem.type === 'video' ? 'Video' : 'Foto'}
                  </span>
                  <span className="text-slate-500 text-xs">Criattus Solutions Quality</span>
                </div>
                <h3 className="font-display font-black text-xl md:text-2xl text-white">
                  {selectedItem.title}
                </h3>
                <p className="text-slate-400 text-sm md:text-base mt-2 leading-relaxed">
                  {selectedItem.description}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
