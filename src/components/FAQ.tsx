import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Minus, HelpCircle } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { useTranslation } from '../translations';

export default function FAQ() {
  const { lang = 'de' } = useParams<{ lang: string }>();
  const { t } = useTranslation(lang);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqData = t.data.faq;

  return (
    <section className="py-24 bg-brand-light">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-brand-blue rounded-full text-xs font-bold uppercase tracking-widest mb-6">
            <HelpCircle size={16} />
            {lang === 'pt' ? 'Perguntas Frequentes' : 'Häufige Fragen'}
          </div>
          <h2 className="font-display text-4xl font-bold text-brand-dark mb-4">{lang === 'pt' ? 'FAQ - Tudo o que você precisa saber' : 'FAQ - Alles was Sie wissen müssen'}</h2>
          <p className="text-brand-gray">
            {lang === 'pt' ? 'Aqui você encontra respostas para as perguntas mais frequentes sobre nossos serviços.' : 'Hier finden Sie Antworten auf die am häufigsten gestellten Fragen zu unseren Dienstleistungen.'}
          </p>
        </div>

        <div className="space-y-4">
          {faqData.map((faq, index) => (
            <div 
              key={index} 
              className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm transition-all hover:shadow-md"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full flex items-center justify-between p-6 text-left"
              >
                <span className="font-bold text-brand-dark pr-8">{faq.question}</span>
                <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${openIndex === index ? 'bg-brand-blue text-white' : 'bg-slate-50 text-slate-400'}`}>
                  {openIndex === index ? <Minus size={18} /> : <Plus size={18} />}
                </div>
              </button>
              
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-6 pb-6 text-brand-gray text-sm leading-relaxed border-t border-slate-50 pt-4">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
