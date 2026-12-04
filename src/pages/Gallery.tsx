import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../translations';

interface ComparisonProps {
  before: string;
  after: string;
  title: string;
  description: string;
  category: string;
  beforeType?: string;
  afterType?: string;
}

interface GalleryProject {
  category: string;
  title: string;
  description: string;
  after: string;
  before: string;
  afterType?: string;
  beforeType?: string;
}

interface GalleryApiItem {
  category?: string;
  title?: string;
  description?: string;
  after_url?: string;
  before_url?: string;
  after_type?: string;
  before_type?: string;
}

const isLocalHost = typeof window !== 'undefined' && 
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const API_BASE_URL = isLocalHost && import.meta.env.VITE_API_URL
  ? (import.meta.env.VITE_API_URL as string).replace(/\/$/, '')
  : '';

const defaultProjects: (GalleryProject & { titlePt?: string; descriptionPt?: string; titleIt?: string; descriptionIt?: string; categoryPt?: string; categoryIt?: string })[] = [
  {
    category: 'Teppichreinigung',
    categoryPt: 'Tapetes & Sofás',
    categoryIt: 'Tappeti & Divani',
    title: 'Teppich- & Polsterreinigung',
    titlePt: 'Limpeza de Tapetes & Estofados',
    titleIt: 'Pulizia Tappeti & Divani',
    description: 'Umfassende Tiefenreinigung von Teppichen und Polstermöbeln. Fleckenentfernung und Faserpflege mit moderner Saugextraktion.',
    descriptionPt: 'Limpeza profunda de tapetes, carpetes e estofados. Remoção de manchas e cuidado com as fibras através de extração por sucção.',
    descriptionIt: 'Pulizia profonda di tappeti e divani. Rimozione delle macchie e igienizzazione profonda con macchinari professionali.',
    after: '/image/tapetelimpodois.jpg',
    before:'/image/tapetesujo.jpg',
    afterType: 'image',
    beforeType: 'image',
  },
  {
    category: 'Wohnungsreinigung',
    categoryPt: 'Apartment / Casa',
    categoryIt: 'Appartamento / Casa',
    title: 'Wohnung- & Hausreinigung',
    titlePt: 'Limpeza de Apartamento & Casa',
    titleIt: 'Pulizia Appartamento & Casa',
    description: 'Gründliche Grundreinigung von Wohnräumen. Perfekte Sauberkeit und Pflege für Bad, Küche und alle Böden.',
    descriptionPt: 'Limpeza profunda completa de apartamentos e casas. Higiene impecável para cozinha, casa de banho e pavimentos.',
    descriptionIt: 'Pulizia profonda completa di appartamenti e case. Igiene perfetta per bagni, cucine e pavimenti.',
    after: '/image/mesaarrumada.jpeg',
    before:'/image/mesasuja.jpg',
    afterType: 'image',
    beforeType: 'image',
  },
  {
    category: 'Fensterreinigung',
    categoryPt: 'Janelas & Vidros',
    categoryIt: 'Vetri & Finestre',
    title: 'Streifenfreie Fensterreinigung',
    titlePt: 'Limpeza de Janelas & Vidros',
    titleIt: 'Pulizia Vetri & Finestre',
    description: 'Professionelle Reinigung von Fenstern und Glasflächen inklusive Rahmen für einen kristallklaren Ausblick.',
    descriptionPt: 'Limpeza profissional de janelas e vidros, incluindo caixilhos, garantindo uma transparência perfeita.',
    descriptionIt: 'Pulizia professionale di vetri e finestre per una trasparenza perfetta e senza aloni.',
    after:'/image/janelalimpa.jpg',
    before:'/image/janelasuja.jpg',
    afterType: 'image',
    beforeType: 'image',
  },
  {
    category: 'Treppenhausreinigung',
    categoryPt: 'Limpeza de Escadas',
    categoryIt: 'Pulizia Scale',
    title: 'Reinigung der Mülltonnenanlage',
    titlePt: 'Limpeza do Abrigo de Contentores',
    titleIt: 'Pulizia Area Cassonetti',
    description: 'Gründliche Reinigung der Mülltonnenanlage für ein gepflegtes Erscheinungsbild.',
    descriptionPt: 'Limpeza profunda de zona de lixo para uma apresentação cuidada e higiénica.',
    descriptionIt: 'Pulizia profonda dell\'area rifiuti per una presentazione curata e igienica.',
    after: '/image/mull4.jpeg',
    before: '/image/555.jpeg',
    afterType: 'image',
    beforeType: 'image',
  },
  {
    category: 'Grünanlagen',
    categoryPt: 'Limpeza de Cave',
    categoryIt: 'Pulizia Cantina',
    title: 'Kellerreinigung (Gemeinschaftsbereich)',
    titlePt: 'Limpeza de Caves (Área Comum)',
    titleIt: 'Pulizia Cantine (Area Comune)',
    description: 'Professionelle Reinigung von Gemeinschaftsbereichen.',
    descriptionPt: 'Limpeza profissional de caves e espaços comuns.',
    descriptionIt: 'Pulizia professionale di cantine e spazi comuni.',
    after: '/image/nachherkeller.jpeg',
    before: '/image/voherkeller.jpeg',
    afterType: 'image',
    beforeType: 'image',
  },
  {
    category: 'Spezialreinigung',
    categoryPt: 'Limpeza Especial exterior',
    categoryIt: 'Pulizia Speciale',
    title: 'Unkrautentfernung im Außenbereich / auf Gehwegen',
    titlePt: 'Remoção de ervas daninhas no exterior / calçadas',
    titleIt: 'Rimozione erbacce all\'esterno / marciapiedi',
    description: 'Saubere Gehwege und Außenflächen.',
    descriptionPt: 'Calçadas e superfícies exteriores limpas.',
    descriptionIt: 'Marciapiedi e superfici esterne pulite e ordinate.',
    after:'/image/calcadalimpa.jpg',
    before:'/image/calcadaantes.jpeg',
    afterType: 'image',
    beforeType: 'image',
  },
  {
    category: 'Büroreinigung',
    categoryPt: 'Limpeza de Escritórios',
    categoryIt: 'Pulizia Uffici',
    title: 'Reinigung der Eingangstür aus Glas',
    titlePt: 'Limpeza da porta de vidro de entrada',
    titleIt: 'Pulizia della porta a vetri d\'ingresso',
    description: 'Streifenfreie Glasreinigung.',
    descriptionPt: 'Limpeza de vidros sem marcas ou manchas.',
    descriptionIt: 'Pulizia dei vetri perfetta e senza aloni.',
    after: '/image/turnach.jpeg',
    before: '/image/porta.png',
    afterType: 'image',
    beforeType: 'image',
  },
];

const ComparisonCard: React.FC<ComparisonProps> = ({
  before,
  after,
  title,
  description,
  category,
  beforeType = 'image',
  afterType = 'image',
}) => {
  const [sliderPos, setSliderPos] = useState(50);

  const handleMove = (
    e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;

    const percent = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(0, Math.min(100, percent)));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 flex flex-col gap-4"
    >
      <div className="flex items-center justify-between">
        <span className="px-3 py-1 rounded-full bg-blue-50 text-brand-blue text-[10px] font-bold uppercase tracking-wider">
          {category}
        </span>
      </div>

      <div
        className="relative h-64 md:h-80 w-full rounded-2xl overflow-hidden cursor-ew-resize select-none"
        onMouseMove={(e) => e.buttons === 1 && handleMove(e)}
        onMouseDown={handleMove}
        onTouchMove={handleMove}
      >
        {afterType === 'video' ? (
          <video
            src={after}
            className="absolute inset-0 w-full h-full object-cover"
            autoPlay
            muted
            loop
            playsInline
          />
        ) : (
          <img
            src={after}
            alt={`${title} Nachher`}
            className="absolute inset-0 w-full h-full object-cover"
            loading="lazy"
          />
        )}

        <div className="absolute top-2 right-2 text-white bg-black/60 px-2 py-1 rounded text-xs z-20">
          Nachher
        </div>

        <div
          className="absolute inset-0 overflow-hidden border-r-2 border-white z-10"
          style={{ width: `${sliderPos}%` }}
        >
          {beforeType === 'video' ? (
            <video
              src={before}
              className="absolute inset-0 h-full object-cover"
              style={{
                width: `${sliderPos > 0 ? 100 / (sliderPos / 100) : 100}%`,
                maxWidth: 'none',
              }}
              autoPlay
              muted
              loop
              playsInline
            />
          ) : (
            <img
              src={before}
              alt={`${title} Vorher`}
              className="absolute inset-0 h-full object-cover"
              style={{
                width: `${sliderPos > 0 ? 100 / (sliderPos / 100) : 100}%`,
                maxWidth: 'none',
              }}
              loading="lazy"
            />
          )}

          <div className="absolute top-2 left-2 text-white bg-black/60 px-2 py-1 rounded text-xs">
            Vorher
          </div>
        </div>

        <div
          className="absolute top-0 bottom-0 w-1 bg-white z-30"
          style={{ left: `${sliderPos}%` }}
        >
          <div className="w-8 h-8 bg-brand-blue rounded-full flex items-center justify-center text-white absolute top-1/2 -translate-y-1/2 -translate-x-1/2 shadow-lg">
            <ChevronLeft size={12} />
            <ChevronRight size={12} />
          </div>
        </div>
      </div>

      <div className="px-2 pb-2">
        <h3 className="font-display font-bold text-xl mb-2 text-brand-dark">
          {title}
        </h3>
        <p className="text-brand-gray text-sm leading-relaxed">
          {description}
        </p>
      </div>
    </motion.div>
  );
};

export default function Gallery() {
  const [projects, setProjects] = useState<GalleryProject[]>(defaultProjects);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [visible, setVisible] = useState(6);

  const [currentLang] = useState(localStorage.getItem('lang') || 'de');
  const { t } = useTranslation(currentLang);

  const categories = [
    { id: 'all', de: 'Alle', pt: 'Todos', it: 'Tutti' },
    { id: 'teppich', de: 'Teppiche & Polster', pt: 'Tapetes & Sofás', it: 'Tappeti & Divani' },
    { id: 'wohnung', de: 'Wohnungen & Häuser', pt: 'Apartamentos & Casas', it: 'Appartamenti & Case' },
    { id: 'fenster', de: 'Fenster & Glas', pt: 'Janelas & Vidros', it: 'Finestre & Vetri' },
    { id: 'gewerbe', de: 'Gewerbe & Außen', pt: 'Comercial & Exterior', it: 'Commerciale & Esterno' },
  ];

  const galleryEndpoint = useMemo(() => {
    return `${API_BASE_URL}/api/gallery`;
  }, []);

  useEffect(() => {
    const loadGallery = async () => {
      if (!galleryEndpoint) {
        setProjects(defaultProjects);
        return;
      }

      try {
        const res = await fetch(galleryEndpoint, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
          },
        });

        if (!res.ok) {
          throw new Error(`Failed to load gallery: ${res.status}`);
        }

        const data: GalleryApiItem[] = await res.json();

        if (!Array.isArray(data) || data.length === 0) {
          setProjects(defaultProjects);
          return;
        }

        const mappedProjects: GalleryProject[] = data
          .filter((item) => item.before_url && item.after_url)
          .map((item) => ({
            category: item.category || 'Reinigung',
            title: item.title || 'Projekt',
            description:
              item.description ||
              'Professionelles Vorher-Nachher-Ergebnis unserer Reinigungsarbeiten.',
            after: item.after_url as string,
            before: item.before_url as string,
            afterType: item.after_type || 'image',
            beforeType: item.before_type || 'image',
          }));

        if (mappedProjects.length === 0) {
          setProjects(defaultProjects);
          return;
        }

        setProjects([...mappedProjects, ...defaultProjects]);
      } catch (err) {
        console.error('Gallery fallback activated:', err);
        setProjects(defaultProjects);
      }
    };

    loadGallery();
  }, [galleryEndpoint]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'all') return projects;
    return projects.filter((project) => {
      const cat = project.category.toLowerCase();
      const selCat = selectedCategory.toLowerCase();

      if (selCat === 'teppich') {
        return cat.includes('teppich') || cat.includes('polster') || cat.includes('tapete') || cat.includes('sofá') || cat.includes('sofa');
      }
      if (selCat === 'wohnung') {
        return cat.includes('wohnung') || cat.includes('haus') || cat.includes('apartment') || cat.includes('casa');
      }
      if (selCat === 'fenster') {
        return cat.includes('fenster') || cat.includes('glass') || cat.includes('glas') || cat.includes('janela') || cat.includes('vetri');
      }
      if (selCat === 'gewerbe') {
        return cat.includes('treppen') || cat.includes('grün') || cat.includes('keller') || cat.includes('spezial') || cat.includes('büro') || cat.includes('escada') || cat.includes('esquadrias');
      }
      return true;
    });
  }, [projects, selectedCategory]);

  return (
    <div className="pt-20 bg-gray-50 min-h-screen animate-fade-in">
      <section className="bg-white py-20 text-center border-b border-slate-100">
        <div className="max-w-3xl mx-auto px-4">
          <div className="inline-flex items-center gap-2 mb-4 text-brand-blue px-3 py-1 rounded-full bg-brand-blue/10 text-xs font-bold uppercase tracking-wider">
            <ImageIcon size={16} />
            <span>{currentLang === 'pt' ? 'Galeria' : t.common.gallery}</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-bold mb-4 text-brand-dark font-display tracking-tight">
            {currentLang === 'pt' ? 'Galeria de Antes & Depois' : 'Vorher & Nachher Galerie'}
          </h1>

          <p className="text-gray-500 text-lg leading-relaxed max-w-2xl mx-auto">
            {currentLang === 'pt' 
              ? 'Imagens dizem mais do que palavras. Descubra a qualidade visível dos nossos serviços profissionais de limpeza.'
              : 'Bilder sagen mehr als Worte. Entdecken Sie die sichtbare Qualität unserer professionellen Reinigungsservices.'}
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          {/* Categories Tab Filter */}
          <div className="flex flex-wrap justify-center gap-2 md:gap-3 mb-12">
            {categories.map((cat) => {
              const label = currentLang === 'pt' ? cat.pt : currentLang === 'it' ? cat.it : cat.de;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setVisible(6);
                  }}
                  className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all duration-300 shadow-sm border cursor-pointer ${
                    isActive
                      ? 'bg-brand-blue border-brand-blue text-white'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {filteredProjects.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-100 shadow-sm max-w-md mx-auto">
              <p className="text-slate-400 text-sm">
                {currentLang === 'pt' 
                  ? 'Nenhum projeto encontrado nesta categoria.' 
                  : 'Keine Projekte in dieser Kategorie gefunden.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
              {filteredProjects.slice(0, visible).map((project: any, i) => {
                let title = project.title;
                let description = project.description;
                let category = project.category;
                
                if (currentLang === 'pt') {
                  if (project.titlePt) title = project.titlePt;
                  if (project.descriptionPt) description = project.descriptionPt;
                  if (project.categoryPt) category = project.categoryPt;
                } else if (currentLang === 'it') {
                  if (project.titleIt) title = project.titleIt;
                  if (project.descriptionIt) description = project.descriptionIt;
                  if (project.categoryIt) category = project.categoryIt;
                }

                return (
                  <ComparisonCard
                    key={`${project.title}-${i}`}
                    before={project.before}
                    after={project.after}
                    title={title}
                    description={description}
                    category={category}
                    beforeType={project.beforeType}
                    afterType={project.afterType}
                  />
                );
              })}
            </div>
          )}

          {visible < filteredProjects.length && (
            <div className="text-center mt-12">
              <button
                onClick={() => setVisible((v) => v + 4)}
                className="inline-flex items-center gap-2 px-8 py-4 bg-white border border-slate-200 rounded-xl font-bold text-brand-dark hover:bg-slate-50 transition-all shadow-sm cursor-pointer"
              >
                {currentLang === 'pt' ? 'Carregar mais projetos' : 'Mehr Projekte laden'}
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-white text-center">
        <div className="max-w-7xl mx-auto px-4">
          <div className="bg-brand-blue rounded-[3rem] p-8 md:p-16 text-white relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full -ml-24 -mb-24"></div>

            <div className="relative z-10">
              <h2 className="text-3xl md:text-5xl font-bold mb-8">
                {currentLang === 'pt' ? 'Convencido com os nossos resultados?' : 'Überzeugt von unseren Ergebnissen?'}
              </h2>

              <p className="text-blue-100 text-lg mb-10 max-w-2xl mx-auto">
                {currentLang === 'pt'
                  ? 'Fale connosco hoje e descubra o que podemos fazer pela sua propriedade. Obtenha agora uma proposta gratuita.'
                  : 'Lassen Sie uns gemeinsam besprechen, was wir für Ihre Immobilie tun können. Erhalten Sie jetzt ein unverbindliches Angebot.'}
              </p>

              <Link
                to="/sofort-angebot"
                className="bg-white text-brand-blue px-6 py-3 rounded-lg inline-flex items-center font-bold hover:bg-slate-100 transition-colors shadow-xl"
              >
                {t.common.quote_btn}
                <ArrowRight className="ml-2" size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
