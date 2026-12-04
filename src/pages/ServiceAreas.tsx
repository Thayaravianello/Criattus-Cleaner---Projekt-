import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { MapPin, Navigation, Map as MapIcon, CheckCircle2, ArrowRight } from 'lucide-react';
import { SERVICE_AREAS as DEFAULT_AREAS } from '../constants';
import { useTranslation } from '../translations';
import { fetchAPI } from '../lib/api';

export default function ServiceAreas() {
  const [currentLang] = useState(localStorage.getItem('lang') || 'de');
  const { t } = useTranslation(currentLang);
  const [areas, setAreas] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const mapRef = useRef<HTMLDivElement>(null);
  const [leafletLoaded, setLeafletLoaded] = useState(false);

  useEffect(() => {
    fetchAPI('/api/service-areas')
      .then(data => {
        if (data && data.length > 0) {
          setAreas(data);
        } else {
          setAreas(DEFAULT_AREAS);
        }
      })
      .catch(err => {
        console.error(err);
        setAreas(DEFAULT_AREAS);
      })
      .finally(() => setIsLoading(false));
  }, []);

  // Set up Leaflet map scripts
  useEffect(() => {
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    if ((window as any).L) {
      setLeafletLoaded(true);
    } else {
      const existingScript = document.getElementById('leaflet-js');
      if (!existingScript) {
        const script = document.createElement('script');
        script.id = 'leaflet-js';
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = () => setLeafletLoaded(true);
        document.head.appendChild(script);
      } else {
        const interval = setInterval(() => {
          if ((window as any).L) {
            setLeafletLoaded(true);
            clearInterval(interval);
          }
        }, 100);
        return () => clearInterval(interval);
      }
    }
  }, []);

  // Initialize Leaflet map
  useEffect(() => {
    if (!leafletLoaded || !mapRef.current) return;

    const L = (window as any).L;
    if (!L) return;

    const center: [number, number] = [50.880, 12.083];

    const container = mapRef.current;
    const map = L.map(container, {
      center: center,
      zoom: 11,
      zoomControl: true,
      scrollWheelZoom: false
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    // 15 km Radius Circle
    const circle = L.circle(center, {
      color: '#2563eb', 
      fillColor: '#3b82f6',
      fillOpacity: 0.15,
      radius: 15000, 
      weight: 3,
      dashArray: '6, 8'
    }).addTo(map);

    circle.bindPopup(`
      <div style="font-family: sans-serif; text-align: center; padding: 4px;">
        <h4 style="margin: 0 0 4px 0; color: #1e3a8a; font-weight: bold;">15 km Einsatz-Radius</h4>
        <p style="margin: 0; font-size: 11px; color: #475569;">Wir bedienen die gesamte markierte Zone um Gera vollumfänglich.</p>
      </div>
    `);

    const marker = L.marker(center).addTo(map);
    marker.bindPopup(`
      <div style="font-family: sans-serif; text-align: center; padding: 4px;">
        <h4 style="margin: 0 0 4px 0; color: #1e3a8a; font-weight: bold;">Gera (Zentrum)</h4>
        <p style="margin: 0; font-size: 11px; color: #475569;">Hier sind wir zuhause – und im Umkreis von bis zu 15 km!</p>
      </div>
    `).openPopup();

    return () => {
      map.remove();
    };
  }, [leafletLoaded]);

  const localizedTitle = currentLang === 'pt' 
    ? "Áreas de Atuação e Raio de Serviço" 
    : "Wo wir für Sie da sind";

  const localizedDesc = currentLang === 'pt'
    ? "Atendemos propriedades em Gera e arredores. Além do perímetro urbano principal, prestamos os nossos serviços num raio estendido de até 15 km ao redor de Gera."
    : "Wir betreuen Objekte in Gera und Umgebung. Neben dem Kerngebiet Gera erbringen wir alle Leistungen im erweiterten Kreis von bis zu 15 km Serviceradius.";

  return (
    <div className="pt-32 pb-24 bg-brand-light min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-brand-blue rounded-full text-xs font-bold uppercase tracking-widest mb-6">
            <Navigation size={16} />
            {currentLang === 'pt' ? 'Área de Atendimento' : t.common.service_areas}
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-brand-dark mb-4">{localizedTitle}</h1>
          <p className="text-brand-gray max-w-2xl mx-auto leading-relaxed text-sm md:text-base">
            {localizedDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-16">
          {/* Interactive List */}
          <div className="lg:col-span-8 grid gap-6 grid-cols-1">
            {/* Districts Grid */}
            <div className={`grid gap-6 ${areas.length === 1 ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
              {areas.map((area, index) => (
                <motion.div
                  key={area.city}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group h-full flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-4 mb-4 md:mb-6">
                      <div className="w-12 h-12 bg-blue-50 text-brand-blue rounded-2xl flex items-center justify-center group-hover:bg-brand-blue group-hover:text-white transition-colors">
                        <MapPin size={24} />
                      </div>
                      <h2 className="font-display text-2xl font-bold text-brand-dark">{area.city} (Kernstadt)</h2>
                    </div>
                    
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-brand-gray uppercase tracking-widest mb-2">Stadtteile & Bezirke</p>
                      <div className="flex flex-wrap gap-2">
                        {area.neighborhoods.map((n: string) => (
                          <span key={n} className="px-3 py-1 bg-slate-50 text-slate-600 rounded-full text-xs font-medium border border-slate-100">
                            {n}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Surrounding Towns in 15km Radius */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group"
            >
              <div className="flex items-center gap-4 mb-4 md:mb-6">
                <div className="w-12 h-12 bg-blue-50 text-brand-blue rounded-2xl flex items-center justify-center group-hover:bg-brand-blue group-hover:text-white transition-colors">
                  <Navigation size={24} />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-brand-dark">
                    {currentLang === 'pt' ? 'Cidades e Municípios vizinhos (Raio de 15 km)' : 'Umliegende Orte im 15 km Service-Radius'}
                  </h2>
                  <p className="text-xs text-brand-gray mt-1">
                    {currentLang === 'pt' ? 'Atendimento integral nas áreas adjacentes a Gera' : 'Zusätzliches aktives Einzugsgebiet der Criattus Solutions'}
                  </p>
                </div>
              </div>
              
              <div className="space-y-4">
                <p className="text-xs font-bold text-brand-gray uppercase tracking-widest leading-relaxed">
                  {currentLang === 'pt' 
                    ? 'Cobrimos de modo integral todas as seguintes localidades:' 
                    : 'Wir betreuen Sie schnell und zuverlässig in folgenden umliegenden Regionen:'}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    "Bad Köstritz",
                    "Ronneburg",
                    "Weida",
                    "Münchenbernsdorf",
                    "Kraftsdorf",
                    "Wünschendorf/Elster",
                    "Brahmenau",
                    "Schwaara",
                    "Zedlitz"
                  ].map((town) => (
                    <div key={town} className="px-3 py-2.5 bg-slate-50 text-slate-700 rounded-xl text-xs font-bold border border-slate-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-brand-blue shrink-0" />
                      <span className="truncate">{town}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                    {currentLang === 'pt' 
                      ? '✓ Atendimento garantido para toda a zona delineada no mapa interativo' 
                      : '✓ Zuverlässiger Service garantiert für den gesamten blau markierten Umkreis'}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Map Placeholder / Info */}
          <div className="lg:col-span-4">
            <div className="sticky top-32 space-y-8">
              <div className="bg-brand-dark text-white p-8 md:p-10 rounded-[2.5rem] shadow-xl relative overflow-hidden">
                <div className="relative z-10">
                  <MapIcon size={40} className="text-brand-blue mb-6" />
                  <h3 className="font-display text-2xl font-bold mb-4">
                    {currentLang === 'pt' ? 'Sua localidade não está aqui?' : 'Ihr Ort ist nicht dabei?'}
                  </h3>
                  <p className="text-slate-300 text-sm leading-relaxed mb-8">
                    {currentLang === 'pt'
                      ? 'Estamos ampliando constantemente nossa cobertura de atendimento. Diga-nos sua localidade, teremos todo o prazer em ajudar!'
                      : 'Wir erweitern stetig unseren Radius. Kontaktieren Sie uns einfach, auch wenn Ihr Wohnort nicht explizit aufgeführt ist. Oft finden wir eine Lösung!'}
                  </p>
                  <Link 
                    to="/kontakt"
                    className="w-full bg-brand-blue text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                  >
                    {currentLang === 'pt' ? 'Fazer uma Consulta' : 'Anfrage stellen'}
                    <ArrowRight size={18} />
                  </Link>
                </div>
                {/* Decorative background circle */}
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-brand-blue/20 rounded-full blur-3xl"></div>
              </div>

              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                <h4 className="font-bold text-lg mb-6">
                  {currentLang === 'pt' ? 'Vantagens Regionais' : 'Warum wir?'}
                </h4>
                <ul className="space-y-4">
                  {(currentLang === 'pt' 
                    ? [
                        "Caminhos de viagem curtos",
                        "Pessoal local especializado",
                        "Tempo de resposta ágil",
                        "Forte vínculo regional"
                      ]
                    : [
                        "Kurze Anfahrtswege",
                        "Ortskundiges Personal",
                        "Schnelle Reaktionszeiten",
                        "Regionale Verbundenheit"
                      ]
                  ).map((item) => (
                    <li key={item} className="flex items-center gap-3 text-sm text-brand-gray">
                      <CheckCircle2 size={18} className="text-green-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Map Section */}
        <div className="mt-20">
          <div className="text-center mb-10">
            <h3 className="font-display text-3xl font-bold text-brand-dark mb-4">
              {currentLang === 'pt' ? 'Nosso Mapa de Atendimento em Gera' : 'Unser Einsatzgebiet in Gera & Umgebung'}
            </h3>
            <p className="text-brand-gray">
              {currentLang === 'pt'
                ? 'Consulte o círculo interativo que delimita os 15 km de raio ao redor de Gera.'
                : 'Sehen Sie sich den interaktiven Umkreis unseres kompetenten 15-km-Servicegebiets an.'}
            </p>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white p-4 rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden h-[500px] relative"
          >
            <div ref={mapRef} className="w-full h-full rounded-[2rem] z-0" />
            
            {/* Legend Overlay */}
            <div className="absolute top-8 left-8 z-[1000] bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-slate-100 shadow-lg max-w-[280px]">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-pulse" />
                <span className="font-bold text-xs uppercase tracking-wider text-brand-dark">
                  {currentLang === 'pt' ? 'Atendimento de 15 km' : '15 km Servicegebiet'}
                </span>
              </div>
              <p className="text-xs text-brand-gray leading-relaxed font-medium">
                {currentLang === 'pt' 
                  ? 'O círculo azul representa nosso raio de deslocamento rápido a partir do nosso centro operacional.' 
                  : 'Der blaue Kreis stellt unseren Radius für maximale Schnelligkeit und kurze Anfahrten ab Gera dar.'}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
