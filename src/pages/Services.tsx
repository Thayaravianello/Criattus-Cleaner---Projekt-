import React from 'react';
import { motion } from 'motion/react';
import { 
  Layers, 
  Grid, 
  TreePine, 
  Snowflake, 
  Trash2, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  ClipboardCheck, 
  Search, 
  Smartphone,
  Check,
  Home,
  BedDouble,
  Briefcase,
  HeartPulse,
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import CleaningChecklist from '../components/CleaningChecklist';
import FAQ from '../components/FAQ';
import { useTranslation } from '../translations';

export default function Services() {
  const { t } = useTranslation('de');

  const services = [
    {
      title: t.services.service_1_title,
      desc: t.services.service_1_desc,
      icon: <Layers size={24} />,
      img: '/image/treppenhaus.png'
    },
    {
      title: t.services.service_2_title,
      desc: t.services.service_2_desc,
      icon: <Grid size={24} />,
      img: '/image/fenster.png'
    },
    {
      title: t.services.service_3_title,
      desc: t.services.service_3_desc,
      icon: <TreePine size={24} />,
      img: '/image/calcada.png'
    },
    {
      title: t.services.service_4_title,
      desc: t.services.service_4_desc,
      icon: <Snowflake size={24} />,
      img: '/image/winterreinigung.png'
    },
    {
      title: t.services.service_5_title,
      desc: t.services.service_5_desc,
      icon: <BedDouble size={24} />,
      img: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80'
    },
    {
      title: t.services.service_6_title,
      desc: t.services.service_6_desc,
      icon: <Home size={24} />,
      img: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80'
    },
    {
      title: t.services.service_7_title,
      desc: t.services.service_7_desc,
      icon: <Briefcase size={24} />,
      img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80'
    },
    {
      title: t.services.service_8_title,
      desc: t.services.service_8_desc,
      icon: <HeartPulse size={24} />,
      img: 'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&w=800&q=80'
    },
    {
      title: t.services.service_9_title,
      desc: t.services.service_9_desc,
      icon: <Sparkles size={24} />,
      img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80'
    }
  ];

  return (
    <div className="pt-24 md:pt-32 pb-16 md:pb-24 bg-brand-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="mb-12 md:mb-20 pt-8 lg:pt-0">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <h1 className="font-display text-5xl md:text-6xl font-bold text-brand-dark mb-6">
              {t.services.hero_title}
            </h1>
            <p className="text-lg text-brand-gray leading-relaxed">
              {t.services.hero_desc}
            </p>
          </motion.div>
        </div>

        {/* Banner CTA */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="bg-brand-blue rounded-[2rem] md:rounded-[2.5rem] p-8 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8 md:gap-12 mb-16 md:mb-24 shadow-[0_40px_80px_rgba(0,119,255,0.2)] relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32 transition-transform duration-700 group-hover:scale-110" />
          <div className="relative z-10 text-white">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 font-display leading-tight">{t.services.cta_title}</h2>
            <p className="text-blue-100 text-lg opacity-90">{t.services.cta_desc}</p>
          </div>
          <Link
            to="/kontakt"
            className="relative z-10 bg-white text-brand-blue px-10 py-5 rounded-2xl font-bold text-lg hover:shadow-2xl transition-all shrink-0 active:scale-95"
          >
            {t.services.cta_btn}
          </Link>
        </motion.div>

        {/* Service Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-32">
          {services.map((service, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group bg-white/70 backdrop-blur-sm rounded-[2.5rem] overflow-hidden border border-white/60 shadow-[0_10px_40px_rgba(0,0,0,0.02)] hover:shadow-[0_40px_80px_rgba(0,0,0,0.08)] hover:bg-white transition-all duration-500 flex flex-col"
            >
              <div className="h-56 overflow-hidden">
                <img 
                  src={service.img} 
                  alt={service.title} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-6 md:p-8 flex flex-col flex-1">
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-brand-blue">{service.icon}</div>
                  <h3 className="font-display font-bold text-xl">{service.title}</h3>
                </div>
                <p className="text-brand-gray text-sm leading-relaxed flex-1">
                  {service.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Detailed Checklist Section */}
        <CleaningChecklist />

        {/* FAQ Section */}
        <FAQ />

        {/* Quality Assurance Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div className="space-y-12">
            <div>
              <span className="text-brand-blue font-bold text-xs uppercase tracking-widest mb-4 block">{t.services.qa_badge}</span>
              <h2 className="font-display text-4xl font-bold mb-6">{t.services.qa_title}</h2>
              <p className="text-brand-gray leading-relaxed">
                {t.services.qa_desc}
              </p>
            </div>

            <div className="space-y-8">
              {[
                {
                  icon: <ClipboardCheck className="text-brand-blue" />,
                  title: t.services.qa_features[0].title,
                  desc: t.services.qa_features[0].desc
                },
                {
                  icon: <Search className="text-brand-blue" />,
                  title: t.services.qa_features[1].title,
                  desc: t.services.qa_features[1].desc
                },
                {
                  icon: <Smartphone className="text-brand-blue" />,
                  title: t.services.qa_features[2].title,
                  desc: t.services.qa_features[2].desc
                }
              ].map((item, i) => (
                <div key={i} className="flex gap-6">
                  <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-1">{item.title}</h4>
                    <p className="text-brand-gray text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <button className="bg-brand-dark text-white px-8 py-4 rounded-xl font-bold hover:bg-slate-800 transition-all">
              {t.services.qa_btn}
            </button>
          </div>

          <div className="relative">
            {/* Tablet Mockup */}
            <div className="bg-white rounded-[2.5rem] p-4 shadow-2xl border border-slate-200 relative z-10">
              <div className="bg-slate-50 rounded-[2rem] overflow-hidden border border-slate-100 aspect-[4/3] p-8">
                <div className="flex justify-between items-center mb-8">
                  <div className="w-32 h-4 bg-slate-200 rounded-full"></div>
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                    <Check size={16} />
                  </div>
                </div>
                <div className="space-y-6">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex items-center gap-4">
                      <div className="w-6 h-6 rounded border-2 border-brand-blue flex items-center justify-center text-brand-blue bg-white">
                        <Check size={12} />
                      </div>
                      <div className="flex-1 h-3 bg-slate-200 rounded-full"></div>
                    </div>
                  ))}
                  <div className="flex items-center gap-4 opacity-40">
                    <div className="w-6 h-6 rounded border-2 border-slate-300 bg-white"></div>
                    <div className="flex-1 h-3 bg-slate-200 rounded-full"></div>
                  </div>
                </div>
                
                <div className="mt-12 flex gap-4">
                  <div className="w-24 h-8 bg-brand-blue rounded-lg"></div>
                  <div className="w-24 h-8 bg-slate-200 rounded-lg"></div>
                </div>
              </div>
            </div>
            
            {/* Floating Badge */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute -bottom-6 -right-6 bg-white p-4 rounded-2xl shadow-xl border border-slate-100 z-20 flex items-center gap-3"
            >
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                <ShieldCheck size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-brand-dark">Geprüft</p>
                <p className="text-[10px] text-brand-gray">Heute, 08:30 Uhr</p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
