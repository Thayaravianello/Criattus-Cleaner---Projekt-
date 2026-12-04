import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, ShieldCheck, Clock, Star, MessageCircle, Calculator, Play, PlayCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../translations';
import { COMPANY_INFO } from '../constants';

export default function Home() {
  const { t } = useTranslation('de');
  const [currentSlide, setCurrentSlide] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(false);

  const slides = [
    '/image/nicholasethay1.jpeg', // Professional Cleaner
    '/image/nicholasethay2.jpeg', // Modern Staircase
    '/image/nicholasethay4.jpeg', // Office Cleaning
  ];

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const homeServices = [
    ...(t.data.packages || []).slice(0, 3).map((pkg, i) => ({
      name: pkg.name,
      description: pkg.description,
      img: [
        '/image/treppenhaus.png',
        '/image/eingang.png',
        '/image/fenster.png',
      ][i]
    })),
    {
      name: t.services.service_2_title,
      description: t.services.service_2_desc,
      img: '/image/fenster.png'
    },
    {
      name: t.services.service_3_title,
      description: t.services.service_3_desc,
      img: '/image/calcada.png'
    },
    {
      name: t.services.service_4_title,
      description: t.services.service_4_desc,
      img: '/image/winterreinigung.png'
    },
    {
      name: t.services.service_5_title,
      description: t.services.service_5_desc,
      img: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: t.services.service_6_title,
      description: t.services.service_6_desc,
      img: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: t.services.service_7_title,
      description: t.services.service_7_desc,
      img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: t.services.service_8_title,
      description: t.services.service_8_desc,
      img: 'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: t.services.service_9_title,
      description: t.services.service_9_desc,
      img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80'
    }
  ];

  return (
    <div className="overflow-hidden bg-brand-light">
      {/* Hero Section */}
      <section className="relative min-h-[85vh] md:min-h-screen flex items-center pt-24 pb-12 md:py-24">
        <div className="absolute inset-0 z-0">
          <video
            src=""
            className="absolute inset-0 w-full h-full object-cover"
            autoPlay
            muted
            loop
            playsInline
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-dark/85 via-brand-dark/50 to-transparent"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full text-center">
          <div className="max-w-3xl mx-auto text-white">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="font-display text-2xl xs:text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] mb-6 sm:mb-8 text-white">
                {t.common.hero_title}
              </h1>
              
              <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 mb-8 sm:mb-12">
                <Link
                  to="/sofort-angebot"
                  className="bg-brand-blue text-white px-6 sm:px-10 py-4 sm:py-5 rounded-2xl font-bold text-base sm:text-lg hover:bg-blue-600 transition-all shadow-[0_20px_40px_rgba(0,119,255,0.2)] hover:shadow-[0_20px_40px_rgba(0,119,255,0.3)] flex items-center justify-center gap-2 group active:scale-95"
                >
                  {t.common.quote_btn}
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </Link>
                <a
                  href={`https://wa.me/${COMPANY_INFO.whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white/10 backdrop-blur-xl border border-white/20 text-white px-6 sm:px-10 py-4 sm:py-5 rounded-2xl font-bold text-base sm:text-lg hover:bg-white/20 transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                  <MessageCircle size={20} className="text-green-400" /> {t.common.whatsapp_btn}
                </a>
              </div>

              <div className="flex flex-col xs:flex-row flex-wrap justify-center items-center gap-4 xs:gap-6">
                <Link to="/termin-buchung" className="flex items-center gap-2 text-sm font-medium hover:text-brand-blue transition-colors">
                  <CheckCircle2 size={18} className="text-green-400" />
                  <span>{t.common.free_visit}</span>
                </Link>
                <div className="flex items-center gap-2 text-sm font-medium">
                  <CheckCircle2 size={18} className="text-green-400" />
                  <span>{t.common.no_obligation}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Why Us */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 md:mb-20">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">{t.home.advantages_title}</h2>
            <p className="text-brand-gray max-w-2xl mx-auto px-4">
              {t.home.advantages_subtitle}
            </p>
          </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  icon: <Clock className="text-brand-blue" size={32} />,
                  title: t.home.feature_1_title,
                  desc: t.home.feature_1_desc
                },
                {
                  icon: <ShieldCheck className="text-brand-blue" size={32} />,
                  title: t.home.feature_2_title,
                  desc: t.home.feature_2_desc,
                  link: true
                },
                {
                  icon: <MessageCircle className="text-brand-blue" size={32} />,
                  title: t.home.feature_3_title,
                  desc: t.home.feature_3_desc
                }
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  whileHover={{ y: -10 }}
                  className="bg-white/70 backdrop-blur-sm p-8 sm:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.02)] border border-white/60 flex flex-col hover:bg-white hover:shadow-[0_20px_60px_rgba(0,0,0,0.05)] transition-all duration-500"
                >
                  <div className="mb-6 bg-blue-50 w-16 h-16 rounded-2xl flex items-center justify-center">{feature.icon}</div>
                  <h3 className="font-display font-bold text-xl mb-4">{feature.title}</h3>
                  <p className="text-brand-gray text-sm leading-relaxed mb-6 flex-1">{feature.desc}</p>
                  {feature.link && (
                    <Link to="/leistungen" className="text-brand-blue font-bold text-xs flex items-center gap-2 hover:underline">
                      {t.common.learn_more} <ArrowRight size={14} />
                    </Link>
                  )}
                </motion.div>
              ))}
            </div>
        </div>
      </section>

      {/* Video Tour Section */}
      <section className="py-16 md:py-24 bg-brand-dark relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <img 
            src="https://images.unsplash.com/photo-1581578731548-c64695cc6958?auto=format&fit=crop&q=80&w=2000" 
            className="w-full h-full object-cover"
            alt="Background"
          />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-block px-3 py-1 bg-brand-blue/20 text-brand-blue rounded-full text-[10px] font-bold uppercase tracking-widest mb-6">
                {t.home.video_badge}
              </span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-6 md:mb-8 leading-tight">
                {t.home.video_title.split('experts')[0]} <br />
                <span className="text-brand-blue">{t.home.video_title.includes('experts') ? 'experts' : ''} {t.home.video_title.split('experts')[1] || t.home.video_title}</span>
              </h2>
              <p className="text-slate-300 text-lg mb-10 leading-relaxed">
                {t.home.video_desc}
              </p>
              
              <ul className="space-y-4 mb-10">
                {t.home.video_features.map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-200">
                    <div className="w-5 h-5 bg-brand-blue/20 rounded-full flex items-center justify-center text-brand-blue">
                      <CheckCircle2 size={14} />
                    </div>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative group cursor-pointer"
              onClick={() => setIsPlaying(true)}
            >
              <div className="aspect-video bg-slate-900 rounded-3xl md:rounded-[3rem] overflow-hidden border border-white/10 shadow-[0_40px_80px_rgba(0,0,0,0.3)] relative group/video transition-all duration-500 hover:scale-[1.02]">
                {!isPlaying ? (
                  <>
                    <img 
                      src="/image/videotumbnail.jpeg" 
                      className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
                      alt="Video Thumbnail"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-20 h-20 bg-brand-blue text-white rounded-full flex items-center justify-center shadow-2xl shadow-brand-blue/40 group-hover:scale-110 transition-all duration-300">
                        <Play size={32} fill="currentColor" />
                      </div>
                    </div>
                    
                    {/* Video Info Overlay */}
                    <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end">
                      <div className="text-white">
                        <p className="text-xs font-bold uppercase tracking-widest opacity-60 mb-1">Dauer</p>
                        <p className="font-display font-bold">0:30 Min</p>
                      </div>
                      <div className="px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white text-xs font-bold">
                        HD 1080p
                      </div>
                    </div>
                  </>
                ) : (
                  <video 
                    src="/videos/Criattusolutionvideo.mp4" 
                    className="w-full h-full object-cover"
                    autoPlay 
                    controls
                    onEnded={() => setIsPlaying(false)}
                  />
                )}
              </div>
              
              {/* Decorative Elements */}
              <div className="absolute -top-6 -right-6 w-24 h-24 bg-brand-blue rounded-full blur-3xl opacity-20"></div>
              <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-brand-blue rounded-full blur-3xl opacity-20"></div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Services Preview */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
            <div>
              <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">{t.home.services_preview_title}</h2>
              <p className="text-brand-gray">{t.home.services_preview_subtitle}</p>
            </div>
            <Link to="/leistungen" className="text-brand-blue font-bold flex items-center gap-2 hover:underline">
              {t.common.view_all} <ArrowRight size={18} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {homeServices.map((service, i) => (
              <div key={i} className="group bg-white/70 backdrop-blur-sm rounded-[2.5rem] overflow-hidden border border-white/60 shadow-[0_10px_40px_rgba(0,0,0,0.02)] hover:shadow-[0_40px_80px_rgba(0,0,0,0.08)] hover:bg-white transition-all duration-500">
                <div className="h-64 overflow-hidden">
                  <img 
                    src={service.img} 
                    alt={service.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-8">
                  <h3 className="font-display font-bold text-xl mb-4">{service.name}</h3>
                  <p className="text-brand-gray text-sm mb-6 leading-relaxed">{service.description}</p>
                  <Link to="/sofort-angebot" className="text-brand-blue font-bold text-sm flex items-center gap-1">
                    {t.common.learn_more} <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Calculator Teaser */}
      <section className="py-12 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-brand-blue rounded-[2.5rem] md:rounded-[4rem] p-8 md:p-20 relative overflow-hidden flex flex-col lg:flex-row items-center gap-12 shadow-[0_40px_80px_rgba(0,119,255,0.25)]">
            <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
              <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-[100px] -ml-48 -mt-48" />
              <div className="absolute bottom-0 right-0 w-96 h-96 bg-brand-accent rounded-full blur-[100px] -mr-48 -mb-48" />
            </div>
            <div className="relative z-10 flex-1 text-white">
              <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-[10px] font-bold uppercase tracking-wider mb-6">
                {t.home.calculator_badge}
              </span>
              <h2 className="font-display text-4xl md:text-5xl font-bold mb-8">
                {t.home.calculator_title}
              </h2>
              <p className="text-blue-100 text-lg mb-12 max-w-xl">
                {t.home.calculator_desc}
              </p>
              <Link
                to="/sofort-angebot"
                className="bg-white text-brand-blue px-10 py-5 rounded-xl font-bold text-lg hover:bg-slate-50 transition-all inline-block"
              >
                {t.common.calculate_price}
              </Link>
            </div>
            
            <div className="relative z-10 w-full max-w-md">
              <div className="bg-white rounded-3xl p-8 shadow-2xl transform rotate-3">
                <div className="flex justify-between items-center mb-8 border-b pb-4">
                  <span className="font-bold text-brand-dark">Angebot #204</span>
                  <span className="text-xs text-brand-gray">Heute</span>
                </div>
                <div className="space-y-4 mb-8">
                  <div className="h-2 bg-slate-100 rounded-full w-3/4"></div>
                  <div className="h-2 bg-slate-100 rounded-full w-1/2"></div>
                  <div className="h-2 bg-slate-100 rounded-full w-5/6"></div>
                </div>
                <div className="flex justify-between items-end pt-4 border-t border-slate-100">
                  <span className="text-brand-gray text-sm">Total</span>
                  <span className="text-3xl font-display font-bold text-brand-blue">250,00€</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-center mb-12 md:mb-20">{t.home.testimonials_title}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {[
              {
                name: 'Thomas Müller',
                role: 'Hausverwalter, Gera',
                text: 'Sehr zuverlässiges Team. Die Treppenhausreinigung in unserem Mehrfamilienhaus wird immer pünktlich und gründlich erledigt.'
              },
              {
                name: 'Sabine Weber',
                role: 'Eigentümerin',
                text: 'Endlich eine Firma, bei der man nicht hinterhertelefonieren muss. Die Kommunikation per WhatsApp ist super einfach.'
              },
              {
                name: 'Michael Klein',
                role: 'Geschäftsinhaber',
                text: 'Faire Preise und top Qualität bei der Glasreinigung. Unsere Schaufenster sehen wieder aus wie neu.'
              }
            ].map((review, i) => (
              <div key={i} className="bg-white/60 backdrop-blur-sm p-8 md:p-12 rounded-[2rem] md:rounded-[2.5rem] border border-white/60 shadow-[0_10px_40px_rgba(0,0,0,0.02)] hover:bg-white hover:shadow-[0_20px_60px_rgba(0,0,0,0.05)] transition-all duration-500">
                <div className="flex gap-1 text-amber-400 mb-8">
                  {[...Array(5)].map((_, i) => <Star key={i} size={18} fill="currentColor" />)}
                </div>
                <p className="text-brand-gray italic mb-10 leading-relaxed text-lg">"{review.text}"</p>
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 bg-slate-200 rounded-2xl overflow-hidden ring-4 ring-white shadow-sm">
                    <img src={`https://i.pravatar.cc/150?u=${review.name}`} alt={review.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p className="font-display font-bold text-brand-dark text-lg">{review.name}</p>
                    <p className="text-xs text-brand-gray font-medium uppercase tracking-wider">{review.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Media Section */}
      <section className="relative py-16 md:py-24 bg-white overflow-hidden border-t border-slate-50">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] sm:w-[500px] h-[300px] bg-emerald-400/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10 flex flex-col items-center">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-5 py-2 bg-[#D1F9E6] text-[#0EA76A] rounded-full text-xs font-black tracking-widest uppercase mb-6"
          >
            Die Criattus Erfahrung
          </motion.div>
          
          <motion.h2 
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.05 }}
            className="text-3xl sm:text-4xl md:text-5xl font-display font-black tracking-tight text-slate-950 mb-6 leading-[1.1]"
          >
            Folgen Sie uns in den sozialen Medien.
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-[#64748B] text-sm sm:text-base leading-relaxed max-w-2xl text-center font-medium mb-8"
          >
            Werden Sie Teil unserer exklusiven Community. Erleben Sie faszinierende Reinigungsmomente, exklusive Einblicke hinter die Kulissen und die transformative Magie unserer Arbeit Tag für Tag live!
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <a 
              id="home_instagram_btn"
              href="https://www.instagram.com/criattus_cleaner/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-black hover:bg-slate-900 border border-black hover:border-slate-900 text-white font-bold py-3.5 px-8 rounded-xl text-xs sm:text-sm transition-all shadow-md active:scale-95"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
              </svg>
              Auf Instagram folgen
            </a>
            <a 
              id="home_tiktok_btn"
              href="https://www.tiktok.com/@criattus.cleanergbr" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold py-3.5 px-8 rounded-xl text-xs sm:text-sm transition-all shadow-xs active:scale-95"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.54-4.06-1.42-.45-.33-.87-.73-1.24-1.16v6.33c0 1.2-.21 2.45-.79 3.49-1.13 2.05-3.4 3.25-5.71 3.25-1.72 0-3.44-.66-4.66-1.87-1.82-1.81-2.18-4.73-1.04-6.9 1.07-2.04 3.32-3.28 5.62-3.1 1.08.08 2.11.53 2.9 1.27l-.02-11.05z" />
              </svg>
              TikTok ansehen
            </a>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
