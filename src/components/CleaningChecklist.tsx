import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, ChevronDown, ClipboardCheck } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { useTranslation } from '../translations';

export default function CleaningChecklist() {
  const { lang = 'de' } = useParams<{ lang: string }>();
  const { t } = useTranslation(lang);
  const [activePkg, setActivePkg] = useState<string>('A');

  const checklistData = t.data.checklist as Record<string, any[]>;
  const packages = t.data.packages;

  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-brand-blue rounded-full text-xs font-bold uppercase tracking-widest mb-6">
            <ClipboardCheck size={16} />
            {lang === 'pt' ? 'Lista de Serviços' : 'Leistungsverzeichnis'}
          </div>
          <h2 className="font-display text-4xl font-bold text-brand-dark mb-4">{lang === 'pt' ? 'O que exatamente fazemos' : 'Was wir genau tun'}</h2>
          <p className="text-brand-gray max-w-2xl mx-auto">
            {lang === 'pt' ? 'Transparência é importante para nós. Aqui você encontra a lista detalhada de todas as tarefas incluídas em nossos pacotes.' : 'Transparenz ist uns wichtig. Hier finden Sie die detaillierte Liste aller Aufgaben, die in unseren Paketen enthalten sind.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Package Selector */}
          <div className="lg:col-span-4 space-y-4">
            {packages.map((pkg) => (
              <button
                key={pkg.id}
                onClick={() => setActivePkg(pkg.id)}
                className={`w-full text-left p-6 rounded-3xl border-2 transition-all ${
                  activePkg === pkg.id 
                    ? 'border-brand-blue bg-blue-50/50 shadow-lg shadow-blue-100' 
                    : 'border-slate-100 hover:border-slate-200 bg-white'
                }`}
              >
                <div className="flex justify-between items-center mb-2">
                  <span className={`text-xs font-bold uppercase tracking-widest ${activePkg === pkg.id ? 'text-brand-blue' : 'text-brand-gray'}`}>
                    {lang === 'pt' ? 'Pacote' : 'Paket'} {pkg.id}
                  </span>
                  {activePkg === pkg.id && <CheckCircle2 size={18} className="text-brand-blue" />}
                </div>
                <h3 className="font-display font-bold text-lg text-brand-dark">{pkg.name}</h3>
                <p className="text-sm text-brand-gray mt-2 leading-relaxed">{pkg.description}</p>
              </button>
            ))}
          </div>

          {/* Checklist Display */}
          <div className="lg:col-span-8">
            <div className="bg-slate-50 rounded-[2.5rem] p-8 md:p-12 border border-slate-100">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePkg}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex items-center gap-4 mb-10">
                    <div className="w-12 h-12 bg-brand-blue text-white rounded-2xl flex items-center justify-center font-display font-bold text-xl">
                      {activePkg}
                    </div>
                    <div>
                      <h3 className="font-display text-2xl font-bold text-brand-dark">{lang === 'pt' ? 'Checklist Pacote' : 'Checkliste Paket'} {activePkg}</h3>
                      <p className="text-sm text-brand-gray">{lang === 'pt' ? 'Visão detalhada das tarefas' : 'Detaillierte Aufgabenübersicht'}</p>
                    </div>
                  </div>

                  <div className="space-y-10">
                    {checklistData[activePkg]?.map((category, idx) => (
                      <div key={idx}>
                        <h4 className="text-xs font-bold text-brand-gray uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
                          <span className="w-8 h-[1px] bg-slate-200"></span>
                          {category.category}
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                          {category.tasks.map((task, tIdx) => (
                            <div key={tIdx} className="flex items-start gap-2 group">
                              <span className="text-brand-blue font-bold mt-0.5">—</span>
                              <span className="text-brand-dark text-sm leading-relaxed">{task}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-12 pt-10 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="space-y-2">
                      <p className="text-sm text-brand-gray italic">
                        {lang === 'pt' ? '* Todo o trabalho é realizado com produtos e equipamentos profissionais.' : '* Alle Arbeiten werden mit professionellen Reinigungsmitteln und Geräten durchgeführt.'}
                      </p>
                      <p className="text-xs text-red-500 font-bold bg-red-50 px-3 py-1 rounded-lg inline-block">
                        {lang === 'pt' ? '⚠️ Importante: Para limpeza da área de lixo e pátio interno (remoção de lodo), o edifício deve fornecer água.' : '⚠️ Wichtig: Für Müllplatz- & Innenhofreinigung (Lodo-Entfernung) muss bauseits Wasser gestellt werden.'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
