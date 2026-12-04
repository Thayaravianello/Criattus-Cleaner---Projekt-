import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FamilyEntry, FamilyExpense, FamilyBenefit, FamilyPlanning, FamilyGoal, FamilyLoan, FamilyReservePlan, FamilyAlterationLog, ExpenseTemplate } from './types';
import { COMPANY_INFO } from '../../constants';

// Value formatter
export const formatValue = (num: number) => {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(num);
};

// Date formatter
export const formatDateString = (isoStr: string) => {
  if (!isoStr) return '—';
  const clean = isoStr.substring(0, 10);
  const parts = clean.split('-');
  if (parts.length === 3) {
    return `${parts[2]}.${parts[1]}.${parts[0]}`;
  }
  return isoStr;
};

// Helper: Setup Header style mimicking the 'Vertrag' layout
function drawHeader(doc: jsPDF, title: string, subtitle: string) {
  // 1. Top Accent Bar (Brand Blue)
  doc.setFillColor(0, 119, 255); // brandBlue [0, 119, 255]
  doc.rect(0, 0, 210, 15, 'F');
  
  // 2. Company Logo or fallback placeholder
  try {
    doc.addImage('/logo.png', 'PNG', 20, 18, 45, 18);
  } catch (e) {
    console.warn("Logo could not be added to PDF:", e);
  }

  // 3. Right-aligned Company Details
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42); // brandDark [15, 23, 42]
  doc.text(COMPANY_INFO.name, 190, 30, { align: 'right' });
  
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139); // brandGray [100, 116, 139]
  doc.text(COMPANY_INFO.address, 190, 35, { align: 'right' });
  doc.text(`${COMPANY_INFO.phone} | ${COMPANY_INFO.email}`, 190, 39, { align: 'right' });

  // 4. Line at y=50 separating header and document body
  doc.setDrawColor(226, 232, 240); // borderGray [226, 232, 240]
  doc.line(20, 50, 190, 50);

  // 5. Document Specific Title (below the line, starting at y=65)
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42); // brandDark
  doc.text(title.toUpperCase(), 20, 65);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139); // brandGray
  doc.text(subtitle, 20, 71);
}

// Helper: Setup Footer mimicking the 'Vertrag' layout
function addFooter(doc: jsPDF, lang: 'PT' | 'DE' | 'IT' = 'DE') {
  const pageCount = (doc as any).internal.getNumberOfPages();
  const textMap = {
    PT: { page: "Página", of: "de" },
    DE: { page: "Seite", of: "von" },
    IT: { page: "Pagina", of: "di" }
  };
  const t = textMap[lang] || textMap.DE;
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(180, 180, 180);
    doc.text(`${COMPANY_INFO.name} | ${COMPANY_INFO.email} | ${t.page} ${i} ${t.of} ${pageCount}`, 105, 292, { align: 'center' });
  }
}

// Helper: Draw Metadata Block aligning nicely to the contract margins (x:20, x:120)
function drawMetadata(doc: jsPDF, labelLeft: string, valLeft: string, labelRight?: string, valRight?: string) {
  doc.setTextColor(100, 116, 139); // Slate-500
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(labelLeft, 20, 80);
  doc.setTextColor(15, 23, 42); // Slate-900 / brandDark
  doc.setFont('helvetica', 'bold');
  doc.text(valLeft, 20, 85);

  if (labelRight && valRight) {
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.text(labelRight, 120, 80);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.text(valRight, 120, 85);
  }
}

// 1. GENERATE ENTRIES PDF (INDEPENDENTE)
export function generateEntriesPdf(entries: FamilyEntry[], month: string, year: string, lang: 'PT' | 'DE' | 'IT') {
  const doc = new jsPDF();
  const total = entries.reduce((acc, curr) => acc + curr.brutto, 0);

  const titles = {
    PT: { title: "Relatório de Entradas (Receitas)", sub: "Controle Pessoal e Organização Financeira", month: "Mês/Ano", date: "Geração", total: "Total de Entradas", headers: [["Data", "Pessoa", "Tipo", "Categoria", "Brutto", "Netto", "Status"]] },
    DE: { title: "Einnahmenbericht", sub: "Persönliche Finanzkontrolle & Ausgabenverwaltung", month: "Monat/Jahr", date: "Erstellt am", total: "Gesamteinnahmen", headers: [["Datum", "Person", "Art", "Kategorie", "Brutto", "Netto", "Status"]] },
    IT: { title: "Report delle Entrate", sub: "Controllo e Organizzazione Finanziaria", month: "Mese/Anno", date: "Generato", total: "Entrate Totali", headers: [["Data", "Persona", "Tipo", "Categoria", "Lordo", "Netto", "Stato"]] }
  };
  const t = titles[lang];

  drawHeader(doc, t.title, t.sub);
  drawMetadata(doc, `${t.month}: ${month}/${year}`, `${t.total}: ${formatValue(total)}`, t.date, formatDateString(new Date().toISOString()));

  const rows = entries.map(e => [
    formatDateString(e.date),
    e.person_name,
    e.type,
    e.category,
    formatValue(e.brutto),
    formatValue(e.netto),
    e.status
  ]);

  autoTable(doc, {
    startY: 92,
    head: t.headers,
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [0, 119, 255], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 20, right: 20 }
  });

  addFooter(doc, lang);
  doc.save(`Family_Entries_${month}_${year}.pdf`);
}

// 2. GENERATE EXPENSES PDF (INDEPENDENTE)
export function generateExpensesPdf(expenses: FamilyExpense[], month: string, year: string, lang: 'PT' | 'DE' | 'IT') {
  const doc = new jsPDF();
  const total = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  const titles = {
    PT: { title: "Relatório de Despesas", sub: "Organização Familiar de Custos e Gastos", month: "Mês/Ano", date: "Geração", total: "Total de Despesas", headers: [["Data", "Tipo", "Categoria", "Descrição", "Valor", "Pagamento", "Status"]] },
    DE: { title: "Ausgabenaufsichtsbericht", sub: "Familienkosten & Haushaltsplanung", month: "Monat/Jahr", date: "Erstellt am", total: "Gesamtausgaben", headers: [["Datum", "Typ", "Kategorie", "Beschreibung", "Betrag", "Zahlungsart", "Status"]] },
    IT: { title: "Report Spese e Costi", sub: "Spese del budget familiare", month: "Mese/Anno", date: "Generato", total: "Spese Totali", headers: [["Data", "Tipo", "Categoria", "Descrizione", "Importo", "Pagamento", "Stato"]] }
  };
  const t = titles[lang];

  drawHeader(doc, t.title, t.sub);
  drawMetadata(doc, `${t.month}: ${month}/${year}`, `${t.total}: ${formatValue(total)}`, t.date, formatDateString(new Date().toISOString()));

  const rows = expenses.map(ex => [
    formatDateString(ex.date),
    ex.expense_type === 'fixed' ? (lang === 'PT' ? 'Fixa' : lang === 'DE' ? 'Fix' : 'Fissa') : (lang === 'PT' ? 'Variável' : lang === 'DE' ? 'Variabel' : 'Variabile'),
    ex.category,
    ex.description,
    formatValue(ex.amount),
    ex.payment_method,
    ex.status
  ]);

  autoTable(doc, {
    startY: 92,
    head: t.headers,
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [244, 63, 94], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 20, right: 20 }
  });

  addFooter(doc, lang);
  doc.save(`Family_Expenses_${month}_${year}.pdf`);
}

// 3. GENERATE EXPENSE TEMPLATES PDF (INDEPENDENTE)
export function generateTemplatesPdf(templates: ExpenseTemplate[], lang: 'PT' | 'DE' | 'IT') {
  const doc = new jsPDF();

  const titles = {
    PT: { title: "Modelos de Despesas Recorrentes", sub: "Modelos predefinidos para agilizar lançamentos", date: "Geração", total: "Modelos Ativos", headers: [["Nome do Modelo", "Categoria", "Valor Padrão", "Método de Pagamento"]] },
    DE: { title: "Vorlage für wiederkehrende Ausgaben", sub: "Standardmodelle für schnelle Finanzbuchungen", date: "Erstellt am", total: "Aktive Vorlagen", headers: [["Vorlagenname", "Kategorie", "Standardbetrag", "Standard-Zahlungsart"]] },
    IT: { title: "Modelli di Spesa Ricorrente", sub: "Modelli preimpostati per inserimenti rapidi", date: "Generato", total: "Modelli Attivi", headers: [["Nome Modello", "Categoria", "Importo Predefinito", "Metodo Pagamento"]] }
  };
  const t = titles[lang];

  drawHeader(doc, t.title, t.sub);
  drawMetadata(doc, `${t.total}: ${templates.length}`, "", t.date, formatDateString(new Date().toISOString()));

  const rows = templates.map(temp => [
    temp.name,
    temp.category,
    formatValue(temp.defaultAmount),
    temp.defaultPaymentMethod
  ]);

  autoTable(doc, {
    startY: 92,
    head: t.headers,
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 20, right: 20 }
  });

  addFooter(doc, lang);
  doc.save(`Family_Expense_Templates.pdf`);
}

// 4. GENERATE BENEFITS PDF (INDEPENDENTE)
export function generateBenefitsPdf(benefits: FamilyBenefit[], lang: 'PT' | 'DE' | 'IT') {
  const doc = new jsPDF();

  const titles = {
    PT: { title: "Relatório de Benefícios & Direitos", sub: "Auxílios, abonos e apoios financeiros familiares", date: "Geração", total: "Total de Benefícios registrados", headers: [["Benefício", "Pessoa Relacionada", "Valor Previsto", "Valor Recebido", "Frequência", "Status"]] },
    DE: { title: "Sozialleistungen & Erstattungsbericht", sub: "Kindergeld, Elterngeld und andere Hilfen", date: "Erstellt am", total: "Registrierte Leistungen", headers: [["Leistung", "Bezugsperson", "Geplant", "Erhalten", "Häufigkeit", "Status"]] },
    IT: { title: "Report Benefici e Detrazioni Familiari", sub: "Sussidi, assegni familiari e rimborsi", date: "Generato", total: "Benefici Registrati", headers: [["Beneficio", "Persona Coinvolta", "Previsto", "Ricevuto", "Frequenza", "Stato"]] }
  };
  const t = titles[lang];

  drawHeader(doc, t.title, t.sub);
  drawMetadata(doc, `${t.total}: ${benefits.length}`, "", t.date, formatDateString(new Date().toISOString()));

  const rows = benefits.map(b => [
    b.name,
    b.person_related,
    formatValue(b.expected_amount),
    formatValue(b.received_amount),
    b.frequency,
    b.status
  ]);

  autoTable(doc, {
    startY: 92,
    head: t.headers,
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [14, 116, 144], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 20, right: 20 }
  });

  addFooter(doc, lang);
  doc.save(`Family_Benefits_Report.pdf`);
}

// 5. GENERATE PLANNING LIMITS PDF (INDEPENDENTE)
export function generatePlanningPdf(planning: FamilyPlanning | undefined, month: string, year: string, lang: 'PT' | 'DE' | 'IT') {
  const doc = new jsPDF();

  const titles = {
    PT: { title: "Orçamento Limite Planejado", sub: "Metas de tetos e limites de despesa por categoria", date: "Geração", month: "Mês/Ano" },
    DE: { title: "Geplante Budget-Limits", sub: "Ausgabenobergrenzen nach Kategorien", date: "Erstellt am", month: "Monat/Jahr" },
    IT: { title: "Limiti Spesa Pianificati", sub: "Tetti massimi di spesa per categoria", date: "Generato", month: "Mese/Anno" }
  };
  const t = titles[lang];

  drawHeader(doc, t.title, t.sub);
  drawMetadata(doc, `${t.month}: ${month}/${year}`, "", t.date, formatDateString(new Date().toISOString()));

  if (!planning) {
    doc.setFontSize(11);
    doc.setTextColor(100, 116, 139);
    doc.text("Nenhum planejamento registrado para este período.", 20, 100);
    addFooter(doc, lang);
    doc.save(`Family_Planning_${month}_${year}.pdf`);
    return;
  }

  const limitHeaders = [["Categoria Limite", "Valor Planejado (€)"]];
  const limitRows = [
    ["Receita Prevista (Einnahmen Soll)", formatValue(planning.expected_income)],
    ["Despesa Prevista (Ausgaben Soll)", formatValue(planning.expected_expense)],
    ["Despesas Variáveis Gerais", formatValue(planning.variable_expense_limit || 0)],
    ["Supermercado (Supermarkt)", formatValue(planning.supermarket_limit || 0)],
    ["Lazer / Compras (Freizeit)", formatValue(planning.leisure_limit || 0)],
    ["Transporte / Combustível", formatValue(planning.transport_limit || 0)],
    ["Crianças / Família", formatValue(planning.family_kids_limit || 0)]
  ];

  autoTable(doc, {
    startY: 92,
    head: limitHeaders,
    body: limitRows,
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 20, right: 20 }
  });

  addFooter(doc, lang);
  doc.save(`Family_Planning_Limits_${month}_${year}.pdf`);
}

// 6. GENERATE GOALS PDF (INDEPENDENTE)
export function generateGoalsPdf(goals: FamilyGoal[], lang: 'PT' | 'DE' | 'IT') {
  const doc = new jsPDF();

  const titles = {
    PT: { title: "Relatório de Metas Financeiras", sub: "Objetivos de curto/médio prazo e poupança", date: "Geração", total: "Metas Ativas", headers: [["Nome da Meta", "Valor Alvo (€)", "Valor Guardado (€)", "Progresso (%)"]] },
    DE: { title: "Finanzielle Ziele", sub: "Sparziele und kurz-/mittelfristige Träume", date: "Erstellt am", total: "Aktive Sparziele", headers: [["Zielname", "Zielbetrag (€)", "Gesparter Betrag (€)", "Fortschritt (%)"]] },
    IT: { title: "Obiettivi Finanziari", sub: "Piani di risparmio e traguardi monetari", date: "Generato", total: "Obiettivi Attivi", headers: [["Nome Obiettivo", "Importo Target (€)", "Importo Risparmiato (€)", "Progresso (%)"]] }
  };
  const t = titles[lang];

  drawHeader(doc, t.title, t.sub);
  drawMetadata(doc, `${t.total}: ${goals.length}`, "", t.date, formatDateString(new Date().toISOString()));

  const rows = goals.map(g => {
    const progress = Math.min(100, Math.floor((g.saved_amount / (g.target_amount || 1)) * 100));
    return [
      g.name,
      formatValue(g.target_amount),
      formatValue(g.saved_amount),
      `${progress}%`
    ];
  });

  autoTable(doc, {
    startY: 92,
    head: t.headers,
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [219, 234, 254] },
    margin: { left: 20, right: 20 }
  });

  addFooter(doc, lang);
  doc.save(`Family_Goals_Report.pdf`);
}

// 7. GENERATE LOANS PDF (INDEPENDENTE)
export function generateLoansPdf(loans: FamilyLoan[], lang: 'PT' | 'DE' | 'IT') {
  const doc = new jsPDF();

  const totalRemaining = loans.reduce((acc, l) => {
    const ratio = Math.min(1, l.paid_installments / (l.total_installments || 1));
    return acc + (l.total_amount * (1 - ratio));
  }, 0);

  const titles = {
    PT: { title: "Relatório de Empréstimos & Dívidas", sub: "Gerenciamento de obrigações, parcelas e saldos devedores", date: "Geração", total: "Dívida Restante Total", headers: [["Descrição", "Credor/Devedor", "Categoria", "Valor Total (€)", "Pagas/Totais", "Mensalidade (€)", "Dívida Restante (€)"]] },
    DE: { title: "Kredit- & Schuldenbericht", sub: "Übersicht über Bankkredite, Raten und Restforderungen", date: "Erstellt am", total: "Gesamte Restschuld", headers: [["Bezeichnung", "Gläubiger/Schuldner", "Kategorie", "Gesamtbetrag (€)", "Bezahlt/Gesamt", "Monatsrate (€)", "Restschuld (€)"]] },
    IT: { title: "Report Prestiti & Debiti", sub: "Controllo finanziario degli obblighi finanziari e rateizzazioni", date: "Generato", total: "Debito Residuo Totale", headers: [["Descrizione", "Creditore/Debitore", "Categoria", "Valore Totale (€)", "Pagate/Totali", "Rata Mensile (€)", "Debito Residuo (€)"]] }
  };
  const t = titles[lang];

  drawHeader(doc, t.title, t.sub);
  drawMetadata(doc, `${t.total}: ${formatValue(totalRemaining)}`, `${lang === 'PT' ? 'Quantidade' : 'Menge'}: ${loans.length}`, t.date, formatDateString(new Date().toISOString()));

  const rows = loans.map(l => {
    const ratio = Math.min(1, l.paid_installments / (l.total_installments || 1));
    const remaining = l.total_amount * (1 - ratio);
    return [
      l.description,
      l.borrower_or_lender || '—',
      l.category || 'Empréstimo',
      formatValue(l.total_amount),
      `${l.paid_installments}/${l.total_installments}`,
      formatValue(l.monthly_payment || 0),
      formatValue(remaining)
    ];
  });

  autoTable(doc, {
    startY: 92,
    head: t.headers,
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [225, 29, 72], textColor: [255, 255, 255] }, // rose-600 colored header
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 20, right: 20 }
  });

  addFooter(doc, lang);
  doc.save(`Family_Loans_Debts.pdf`);
}

// 8. GENERATE RESERVE PLANS PDF (INDEPENDENTE)
export function generateReservePlansPdf(reservePlans: FamilyReservePlan[], lang: 'PT' | 'DE' | 'IT') {
  const doc = new jsPDF();

  const totalSaved = reservePlans.reduce((acc, p) => acc + p.current_saved, 0);
  const totalTarget = reservePlans.reduce((acc, p) => acc + p.target_amount, 0);

  const titles = {
    PT: { title: "Modelos de Projetos de Reserva", sub: "Carteiras estruturadas para compra de imóveis, foodtruck, viagens", date: "Geração", total: "Total Acumulado", headers: [["Nome do Projeto", "Categoria", "Valor Alvo (€)", "Valor Guardado (€)", "Plano Mensal (€)", "Data de Alvo"]] },
    DE: { title: "Kaufplanungs- & Reservemodelle", sub: "Strukturierte Sparpläne für Immobilien, Foodtruck, Reisen", date: "Erstellt am", total: "Gesamt Ersparnisse", headers: [["Projektname", "Kategorie", "Zielbetrag (€)", "Gespart (€)", "Monatliche Rate (€)", "Zieldatum"]] },
    IT: { title: "Modelli di Riserva e Progetti", sub: "Risparmio mirato per acquisti grandi (casa, foodtruck, viaggi)", date: "Generato", total: "Risparmio Totale", headers: [["Nome Progetto", "Categoria", "Importo Target (€)", "Risparmiato (€)", "Rata Mensile (€)", "Data Target"]] }
  };
  const t = titles[lang];

  drawHeader(doc, t.title, t.sub);
  drawMetadata(doc, `${t.total}: ${formatValue(totalSaved)} (de ${formatValue(totalTarget)})`, `${lang === 'PT' ? 'Projetos' : 'Projekte'}: ${reservePlans.length}`, t.date, formatDateString(new Date().toISOString()));

  const rows = reservePlans.map(p => [
    p.name,
    p.category === 'house' ? 'Casa / Imóvel' : p.category === 'foodtruck' ? 'Foodtruck' : p.category === 'trip' ? 'Viagem' : 'Geral',
    formatValue(p.target_amount),
    formatValue(p.current_saved),
    formatValue(p.monthly_contribution || 0),
    formatDateString(p.target_date || '')
  ]);

  autoTable(doc, {
    startY: 92,
    head: t.headers,
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255] }, // indigo colored header
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 20, right: 20 }
  });

  addFooter(doc, lang);
  doc.save(`Family_Reserve_Plans.pdf`);
}

// 9. GENERATE LOGS PDF (INDEPENDENTE)
export function generateLogsPdf(logs: FamilyAlterationLog[], lang: 'PT' | 'DE' | 'IT') {
  const doc = new jsPDF();

  const titles = {
    PT: { title: "Histórico de Alterações e Auditoria", sub: "Log de modificações no orçamento familiar", date: "Geração", headers: [["Data/Hora", "Ação", "Entidade", "Descrição"]] },
    DE: { title: "Änderungsprotokoll & Audit", sub: "Protokollierung aller Änderungen am Familienbudget", date: "Erstellt am", headers: [["Uhrzeit", "Aktion", "Typ", "Beschreibung"]] },
    IT: { title: "Registro delle Modifiche e Audit", sub: "Log delle modifiche del budget familiare", date: "Generato", headers: [["Data/Ora", "Azione", "Tipo", "Descrizione"]] }
  };
  const t = titles[lang];

  drawHeader(doc, t.title, t.sub);
  drawMetadata(doc, `Total logs: ${logs.length}`, "", t.date, formatDateString(new Date().toISOString()));

  const rows = logs.slice(0, 100).map(log => [
    formatDateString(log.timestamp),
    log.action.toUpperCase(),
    log.entityType || '—',
    log.description
  ]);

  autoTable(doc, {
    startY: 92,
    head: t.headers,
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [71, 85, 105], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 20, right: 20 }
  });

  addFooter(doc, lang);
  doc.save(`Family_Budget_Changelogs.pdf`);
}

// ==================== 10. GENERATE EXQUISITE PDF REPORT WITH ABSOLUTELY EVERYTHING (TUDO) ====================
export function generateFamilyPdfReport(
  entries: FamilyEntry[],
  expenses: FamilyExpense[],
  benefits: FamilyBenefit[],
  planning: FamilyPlanning | undefined,
  goals: FamilyGoal[],
  loans: FamilyLoan[],
  reservePlans: FamilyReservePlan[],
  month: string,
  year: string,
  lang: 'PT' | 'DE' | 'IT'
) {
  const doc = new jsPDF();
  
  const headers = {
    PT: {
      title: "Relatório de Orçamento Familiar COMPLETO",
      sub: "Azure Ethos - Controle Pessoal e Organização Financeira Integrada",
      monthLabel: "Mês/Ano",
      dateLabel: "Data de Geração",
      tot_ent: "Total de Entradas",
      tot_exp: "Total de Despesas",
      net_bal: "Saldo Líquido",
      ex_bal: "Saldo Previsto",
      goals_met: "Meta Atingida (%)",
      t_ent_title: "1. Lançamento de Entradas",
      t_exp_title: "2. Lançamento de Despesas",
      t_ben_title: "3. Lançamento de Benefícios",
      t_goals_title: "4. Metas Financeiras Ativas",
      t_loans_title: "5. Controle de Empréstimos & Dívidas",
      t_reserves_title: "6. Modelos de Projetos e Reservas"
    },
    DE: {
      title: "VOLLSTÄNDIGER Familienbudgetbericht",
      sub: "Azure Ethos - Integrierte persönliche Finanzkontrolle & Ausgaben",
      monthLabel: "Monat/Jahr",
      dateLabel: "Erstellungsdatum",
      tot_ent: "Gesamteinnahmen",
      tot_exp: "Gesamtausgaben",
      net_bal: "Netto-Saldo",
      ex_bal: "Geplanter Saldo",
      goals_met: "Ziel erreicht (%)",
      t_ent_title: "1. Einnahmenaufstellung",
      t_exp_title: "2. Ausgabenaufstellung",
      t_ben_title: "3. Sozialleistungen & Erstattungen",
      t_goals_title: "4. Aktive Sparziele",
      t_loans_title: "5. Kredite & Schuldenverwaltung",
      t_reserves_title: "6. Reserveplanungen & Investitionen"
    },
    IT: {
      title: "Report COMPLETO di Budget Familiare",
      sub: "Azure Ethos - Gestione e Controllo Finanziario Familiare",
      monthLabel: "Mese/Anno",
      dateLabel: "Data di Generazione",
      tot_ent: "Entrate Totali",
      tot_exp: "Spese Totali",
      net_bal: "Saldo Netto",
      ex_bal: "Saldo Previsto",
      goals_met: "Obiettivo raggiunto (%)",
      t_ent_title: "1. Dettaglio Entrate",
      t_exp_title: "2. Dettaglio Spese",
      t_ben_title: "3. Benefici / Diritti",
      t_goals_title: "4. Obiettivi Finanziari Attivi",
      t_loans_title: "5. Prestiti & Debiti",
      t_reserves_title: "6. Modelli di Riserva"
    }
  };

  const currentLang = headers[lang];

  // Standardized elegant header and metadata block
  drawHeader(doc, currentLang.title, currentLang.sub);
  drawMetadata(doc, `${currentLang.monthLabel}: ${month}/${year}`, "", `${currentLang.dateLabel}`, formatDateString(new Date().toISOString()));

  // Calculations
  const totalEntries = entries.reduce((acc, curr) => acc + curr.brutto, 0);
  const totalExpenses = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const netBalance = totalEntries - totalExpenses;
  
  // Highlight cards starting at y=92
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(20, 92, 53, 22, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(currentLang.tot_ent, 24, 98);
  doc.setFontSize(11);
  doc.setTextColor(16, 185, 129); // emerald-500
  doc.text(formatValue(totalEntries), 24, 107);

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(78, 92, 53, 22, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(currentLang.tot_exp, 82, 98);
  doc.setFontSize(11);
  doc.setTextColor(239, 68, 68); // rose-500
  doc.text(formatValue(totalExpenses), 82, 107);

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(137, 92, 53, 22, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(currentLang.net_bal, 141, 98);
  doc.setFontSize(11);
  doc.setTextColor(netBalance >= 0 ? 16 : 239, netBalance >= 0 ? 185 : 68, netBalance >= 0 ? 129 : 68);
  doc.text(formatValue(netBalance), 141, 107);

  // 1. ENTRIES TABLE
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(currentLang.t_ent_title, 20, 126);

  const entriesHeaders = lang === 'PT' 
    ? [["Data", "Pessoa", "Tipo", "Categoria", "Brutto", "Netto", "Status"]]
    : lang === 'DE'
    ? [["Datum", "Person", "Art", "Kategorie", "Brutto", "Netto", "Status"]]
    : [["Data", "Persona", "Tipo", "Categoria", "Lordo", "Netto", "Stato"]];

  const entriesRows = entries.map(e => [
    formatDateString(e.date),
    e.person_name,
    e.type,
    e.category,
    formatValue(e.brutto),
    formatValue(e.netto),
    e.status
  ]);

  autoTable(doc, {
    startY: 130,
    head: entriesHeaders,
    body: entriesRows,
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 8.5 },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [250, 250, 250] },
    margin: { left: 20, right: 20 }
  });

  // 2. EXPENSES TABLE
  let lastY = (doc as any).lastAutoTable.finalY + 12;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(currentLang.t_exp_title, 20, lastY);

  const expensesHeaders = lang === 'PT'
    ? [["Data", "Tipo", "Categoria", "Descrição", "Valor", "Pagamento", "Status"]]
    : lang === 'DE'
    ? [["Datum", "Typ", "Kategorie", "Beschreibung", "Betrag", "Zahlungsart", "Status"]]
    : [["Data", "Tipo", "Categoria", "Descrizione", "Importo", "Pagamento", "Stato"]];

  const expensesRows = expenses.map(ex => [
    formatDateString(ex.date),
    ex.expense_type === 'fixed' ? (lang === 'PT' ? 'Fixa' : lang === 'DE' ? 'Fix' : 'Fissa') : (lang === 'PT' ? 'Variável' : lang === 'DE' ? 'Variabel' : 'Variabile'),
    ex.category,
    ex.description,
    formatValue(ex.amount),
    ex.payment_method,
    ex.status
  ]);

  autoTable(doc, {
    startY: lastY + 4,
    head: expensesHeaders,
    body: expensesRows,
    theme: 'grid',
    headStyles: { fillColor: [244, 63, 94], textColor: [255, 255, 255], fontSize: 8.5 },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [250, 250, 250] },
    margin: { left: 20, right: 20 }
  });

  // 3. BENEFITS TABLE
  lastY = (doc as any).lastAutoTable.finalY + 12;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(currentLang.t_ben_title, 20, lastY);

  const benefitsHeaders = lang === 'PT'
    ? [["Benefício", "Pessoa Relacionada", "Valor Previsto", "Valor Recebido", "Frequência", "Status"]]
    : lang === 'DE'
    ? [["Leistung", "Bezugsperson", "Geplant", "Erhalten", "Häufigkeit", "Status"]]
    : [["Beneficio", "Persona Coinvolta", "Previsto", "Ricevuto", "Frequenza", "Stato"]];

  const benefitsRows = benefits.map(b => [
    b.name,
    b.person_related,
    formatValue(b.expected_amount),
    formatValue(b.received_amount),
    b.frequency,
    b.status
  ]);

  autoTable(doc, {
    startY: lastY + 4,
    head: benefitsHeaders,
    body: benefitsRows,
    theme: 'grid',
    headStyles: { fillColor: [14, 116, 144], textColor: [255, 255, 255], fontSize: 8.5 },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [250, 250, 250] },
    margin: { left: 20, right: 20 }
  });

  // 4. GOALS TABLE
  lastY = (doc as any).lastAutoTable.finalY + 12;
  if (lastY > 240) {
    doc.addPage();
    lastY = 20;
  }
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(currentLang.t_goals_title, 20, lastY);

  const goalsHeaders = lang === 'PT'
    ? [["Meta", "Valor Alvo (€)", "Valor Guardado (€)", "Progresso (%)"]]
    : lang === 'DE'
    ? [["Zielname", "Zielbetrag (€)", "Gespart (€)", "Fortschritt (%)"]]
    : [["Obiettivo", "Target (€)", "Risparmiato (€)", "Progresso (%)"]];

  const goalsRows = goals.map(g => {
    const progress = Math.min(100, Math.floor((g.saved_amount / (g.target_amount || 1)) * 100));
    return [
      g.name,
      formatValue(g.target_amount),
      formatValue(g.saved_amount),
      `${progress}%`
    ];
  });

  autoTable(doc, {
    startY: lastY + 4,
    head: goalsHeaders,
    body: goalsRows,
    theme: 'grid',
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 8.5 },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [250, 250, 250] },
    margin: { left: 20, right: 20 }
  });

  // 5. LOANS TABLE
  lastY = (doc as any).lastAutoTable.finalY + 12;
  if (lastY > 240) {
    doc.addPage();
    lastY = 20;
  }
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(currentLang.t_loans_title, 20, lastY);

  const loansHeaders = lang === 'PT'
    ? [["Descrição", "Credor/Devedor", "Valor Total (€)", "Pagas/Totais", "Mensalidade (€)", "Saldo Devedor (€)"]]
    : lang === 'DE'
    ? [["Bezeichnung", "Gläubiger/Schuldner", "Gesamt (€)", "Bezahlt/Gesamt", "Monatsrate (€)", "Restschuld (€)"]]
    : [["Descrizione", "Creditore/Debitore", "Totale (€)", "Pagate/Totali", "Rata Mensile (€)", "Residuo (€)"]];

  const loansRows = loans.map(l => {
    const ratio = Math.min(1, l.paid_installments / (l.total_installments || 1));
    const remaining = l.total_amount * (1 - ratio);
    return [
      l.description,
      l.borrower_or_lender || '—',
      formatValue(l.total_amount),
      `${l.paid_installments}/${l.total_installments}`,
      formatValue(l.monthly_payment || 0),
      formatValue(remaining)
    ];
  });

  autoTable(doc, {
    startY: lastY + 4,
    head: loansHeaders,
    body: loansRows,
    theme: 'grid',
    headStyles: { fillColor: [225, 29, 72], textColor: [255, 255, 255], fontSize: 8.5 },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [250, 250, 250] },
    margin: { left: 20, right: 20 }
  });

  // 6. RESERVE PLANS TABLE
  lastY = (doc as any).lastAutoTable.finalY + 12;
  if (lastY > 240) {
    doc.addPage();
    lastY = 20;
  }
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(currentLang.t_reserves_title, 20, lastY);

  const reserveHeaders = lang === 'PT'
    ? [["Nome do Projeto", "Categoria", "Valor Alvo (€)", "Valor Guardado (€)", "Plano Mensal (€)", "Data de Alvo"]]
    : lang === 'DE'
    ? [["Projektname", "Kategorie", "Zielbetrag (€)", "Gespart (€)", "Monatsrate (€)", "Zieldatum"]]
    : [["Nome Progetto", "Categoria", "Importo Target (€)", "Risparmiato (€)", "Mensilità (€)", "Data Target"]];

  const reserveRows = reservePlans.map(p => [
    p.name,
    p.category === 'house' ? 'Casa / Imóvel' : p.category === 'foodtruck' ? 'Foodtruck' : p.category === 'trip' ? 'Viagem' : 'Geral',
    formatValue(p.target_amount),
    formatValue(p.current_saved),
    formatValue(p.monthly_contribution || 0),
    formatDateString(p.target_date || '')
  ]);

  autoTable(doc, {
    startY: lastY + 4,
    head: reserveHeaders,
    body: reserveRows,
    theme: 'grid',
    headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255], fontSize: 8.5 },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [250, 250, 250] },
    margin: { left: 20, right: 20 }
  });

  addFooter(doc, lang);

  // Save PDF file
  const filename = lang === 'PT'
    ? `Orcamento_Familiar_COMPLETO_${month}_${year}.pdf`
    : lang === 'DE'
    ? `Familienbudget_KOMPLETT_${month}_${year}.pdf`
    : `Budget_Familiare_COMPLETO_${month}_${year}.pdf`;

  doc.save(filename);
}

// 11. EXPORT EXCEL-COMPATIBLE XML/HTML file
export function exportToExcel(
  entries: FamilyEntry[],
  expenses: FamilyExpense[],
  benefits: FamilyBenefit[],
  month: string,
  year: string,
  lang: 'PT' | 'DE' | 'IT'
) {
  let content = `<html><head><meta charset='utf-8'></head><body>`;
  content += `<h2>${lang === 'PT' ? 'Orçamento Familiar' : lang === 'DE' ? 'Familienbudget' : 'Budget Familiare'} - ${month}/${year}</h2>`;
  
  // ENTRIES TAB
  content += `<h3>${lang === 'PT' ? 'Entradas' : lang === 'DE' ? 'Einnahmen' : 'Entrate'}</h3>`;
  content += `<table border='1'><tr><th>Data</th><th>Pessoa/Person</th><th>Tipo</th><th>Categoria</th><th>Netto</th><th>Brutto</th><th>Status</th></tr>`;
  entries.forEach(e => {
    content += `<tr><td>${formatDateString(e.date)}</td><td>${e.person_name}</td><td>${e.type}</td><td>${e.category}</td><td>${e.netto}</td><td>${e.brutto}</td><td>${e.status}</td></tr>`;
  });
  content += `</table><br/>`;

  // EXPENSES TAB
  content += `<h3>${lang === 'PT' ? 'Despesas' : lang === 'DE' ? 'Ausgaben' : 'Spese'}</h3>`;
  content += `<table border='1'><tr><th>Data</th><th>Tipo</th><th>Categoria</th><th>Descrição</th><th>Valor</th><th>Pagamento</th><th>Status</th></tr>`;
  expenses.forEach(ex => {
    content += `<tr><td>${formatDateString(ex.date)}</td><td>${ex.expense_type}</td><td>${ex.category}</td><td>${ex.description}</td><td>${ex.amount}</td><td>${ex.payment_method}</td><td>${ex.status}</td></tr>`;
  });
  content += `</table><br/>`;

  // BENEFITS TAB
  content += `<h3>${lang === 'PT' ? 'Benefícios' : lang === 'DE' ? 'Leistungen' : 'Benefici'}</h3>`;
  content += `<table border='1'><tr><th>Nome</th><th>Pessoa</th><th>Previsto</th><th>Recebido</th><th>Status</th></tr>`;
  benefits.forEach(b => {
    content += `<tr><td>${b.name}</td><td>${b.person_related}</td><td>${b.expected_amount}</td><td>${b.received_amount}</td><td>${b.status}</td></tr>`;
  });
  content += `</table></body></html>`;

  const blob = new Blob([content], { type: 'application/vnd.ms-excel' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = lang === 'PT' ? `Orcamento_${month}_${year}.xls` : lang === 'DE' ? `Familienbudget_${month}_${year}.xls` : `Budget_Familiare_${month}_${year}.xls`;
  a.click();
  URL.revokeObjectURL(url);
}

// 12. EXPORT CSV FILE
export function exportToCsv(data: any[], filename: string) {
  if (data.length === 0) return;
  const headers = Object.keys(data[0]).join(',');
  const rows = data.map(item => {
    return Object.values(item).map(v => {
      const stringVal = String(v).replace(/"/g, '""');
      return stringVal.includes(',') ? `"${stringVal}"` : stringVal;
    }).join(',');
  }).join('\n');

  const csvContent = `${headers}\n${rows}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// 13. GENERATE ADVANCED MULTI-MONTH CONSOLIDATED PDF WITH CHARTS
export function generateMultiMonthReport(
  entries: FamilyEntry[],
  expenses: FamilyExpense[],
  benefits: FamilyBenefit[],
  plannings: FamilyPlanning[],
  goals: FamilyGoal[],
  loans: FamilyLoan[],
  reservePlans: FamilyReservePlan[],
  selectedMonths: string[], // e.g. ["01", "02", "03"]
  selectedYear: string,
  lang: 'PT' | 'DE' | 'IT',
  includeCharts: boolean = true
) {
  const doc = new jsPDF();
  
  const translations = {
    PT: {
      title: 'Consolidado Multi-Meses & Gráficos',
      sub: 'Azure Ethos - Relatório Avançado e Análise de Tendências',
      perfTitle: 'Gráficos e Desempenho do Período',
      inflow: 'Entradas',
      outflow: 'Despesas',
      balance: 'Meta Líquida',
      totalInflows: 'Injeção de Caixa Total',
      totalOutflows: 'Controle de Custos Total',
      netSavings: 'Poupança Líquida Total',
      avgMonth: 'Média Mensal',
      monthLabels: {
        '01': 'Jan', '02': 'Fev', '03': 'Mar', '04': 'Abr', '05': 'Mai', '06': 'Jun',
        '07': 'Jul', '08': 'Ago', '09': 'Set', '10': 'Out', '11': 'Nov', '12': 'Dez'
      },
      t_ent_title: "1. Lançamentos de Entradas Históricas",
      t_exp_title: "2. Detalhamento Coletivo de Despesas",
      t_ben_title: "3. Benefícios Recebidos Consolidados",
      t_goals_title: "4. Status de Metas Financeiras",
      t_loans_title: "5. Situação do Endividamento Ativo",
      t_reserves_title: "6. Projetos de Reservas Ativas"
    },
    DE: {
      title: 'Konsolidierter Multi-Monatsbericht & Grafiken',
      sub: 'Azure Ethos - Erweiterte Berichterstattung und Trendanalyse',
      perfTitle: 'Leistung und Diagramme der Periode',
      inflow: 'Einnahmen',
      outflow: 'Ausgaben',
      balance: 'Netto',
      totalInflows: 'Gesamteinnahmen',
      totalOutflows: 'Gesamtausgaben',
      netSavings: 'Gesamte Nettoersparnis',
      avgMonth: 'Monatlicher Durchschnitt',
      monthLabels: {
        '01': 'Jan', '02': 'Feb', '03': 'Mär', '04': 'Apr', '05': 'Mai', '06': 'Jun',
        '07': 'Jul', '08': 'Aug', '09': 'Sep', '10': 'Okt', '11': 'Nov', '12': 'Dez'
      },
      t_ent_title: "1. Konsolidierte Einnahmen",
      t_exp_title: "2. Kollektive Ausgabenaufstellung",
      t_ben_title: "3. Erhaltene Sozialleistungen",
      t_goals_title: "4. Status der Sparziele",
      t_loans_title: "5. Aktive Kreditschulden-Übersicht",
      t_reserves_title: "6. Aktive Reserve- und Investitionsplanungen"
    },
    IT: {
      title: 'Rapporto Consolidato Multi-Mese & Grafici',
      sub: 'Azure Ethos - Analisi Avanzata e Trend Finanziario',
      perfTitle: 'Andamento Grafici e Prestazione del Periodo',
      inflow: 'Entrate',
      outflow: 'Spese',
      balance: 'Saldo',
      totalInflows: 'Entrate Totali Periodo',
      totalOutflows: 'Spese Totali Periodo',
      netSavings: 'Risparmio Netto Periodo',
      avgMonth: 'Media Mensile',
      monthLabels: {
        '01': 'Gen', '02': 'Feb', '03': 'Mar', '04': 'Apr', '05': 'Mag', '06': 'Giu',
        '07': 'Lug', '08': 'Ago', '09': 'Set', '10': 'Ott', '11': 'Nov', '12': 'Dic'
      },
      t_ent_title: "1. Dettaglio Entrate Consolidato",
      t_exp_title: "2. Dettaglio Spese Collettivo",
      t_ben_title: "3. Benefici Ricevuti",
      t_goals_title: "4. Stato Obiettivi Attivi",
      t_loans_title: "5. Gestione Prestiti e Debiti",
      t_reserves_title: "6. Piani di Riserva Attivi"
    }
  };

  const currentT = translations[lang] || translations.PT;

  // 1. Filter items falling into selected range of months & year
  const filteredEntries = entries.filter(e => {
    const p = e.date.split('-');
    return p[0] === selectedYear && selectedMonths.includes(p[1]);
  });
  const filteredExpenses = expenses.filter(ex => {
    const p = ex.date.split('-');
    return p[0] === selectedYear && selectedMonths.includes(p[1]);
  });
  const filteredBenefits = benefits.filter(b => {
    const p = b.received_date?.split('-');
    return b.status === 'Recebido' && p && p[0] === selectedYear && selectedMonths.includes(p[1]);
  });

  // Calculate totals
  const aggInflows = filteredEntries.reduce((sum, e) => sum + e.brutto, 0);
  const aggOutflows = filteredExpenses.reduce((sum, ex) => sum + ex.amount, 0);
  const aggregateNet = aggInflows - aggOutflows;

  // Standardized elegant header and metadata block
  const monthLabelsSorted = [...selectedMonths].sort().map(m => currentT.monthLabels[m as keyof typeof currentT.monthLabels] || m).join(', ');
  drawHeader(doc, currentT.title, currentT.sub);
  drawMetadata(doc, `${lang === 'PT' ? 'Meses Filtrados' : lang === 'DE' ? 'Monate' : 'Mesi'}: ${monthLabelsSorted} (${selectedYear})`, "", `${lang === 'PT' ? 'Geração' : 'Erstellung'}`, formatDateString(new Date().toISOString()));

  // Stats boxes starting at y=92
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(20, 92, 53, 22, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(115, 125, 140);
  doc.text(currentT.totalInflows, 24, 98);
  doc.setFontSize(11);
  doc.setTextColor(16, 185, 129); // emerald
  doc.text(formatValue(aggInflows), 24, 107);

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(78, 92, 53, 22, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(115, 125, 140);
  doc.text(currentT.totalOutflows, 82, 98);
  doc.setFontSize(11);
  doc.setTextColor(239, 68, 68); // rose
  doc.text(formatValue(aggOutflows), 82, 107);

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(137, 92, 53, 22, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(115, 125, 140);
  doc.text(currentT.netSavings, 141, 98);
  doc.setFontSize(11);
  doc.setTextColor(aggregateNet >= 0 ? 16 : 239, aggregateNet >= 0 ? 185 : 68, aggregateNet >= 0 ? 129 : 68);
  doc.text(formatValue(aggregateNet), 141, 107);

  let lastY = 120;

  // ----------------------------------------------------
  // DRAW GRAPHICAL CHART IN PDF
  // ----------------------------------------------------
  if (includeCharts && selectedMonths.length > 0) {
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(currentT.perfTitle, 14, lastY);

    // Chart dimensions
    const chartX = 25;
    const chartY = lastY + 36;
    const chartHeight = 25;
    const chartWidth = 160;

    // Build data array for each selected month
    const monthlyData = selectedMonths.map(m => {
      const monthInflows = filteredEntries.filter(e => e.date.split('-')[1] === m).reduce((s, e) => s + e.brutto, 0);
      const monthOutflows = filteredExpenses.filter(e => e.date.split('-')[1] === m).reduce((s, e) => s + e.amount, 0);
      const monthlyNet = monthInflows - monthOutflows;
      return {
        month: m,
        label: currentT.monthLabels[m as keyof typeof currentT.monthLabels] || m,
        inflow: monthInflows,
        outflow: monthOutflows,
        net: monthlyNet
      };
    }).sort((a,b) => a.month.localeCompare(b.month));

    // Find max value to calibrate bar heights
    const maxVal = Math.max(...monthlyData.map(d => Math.max(d.inflow, d.outflow, 1)));

    // Draw baseline and axes
    doc.setDrawColor(203, 213, 225); // slate-300
    doc.setLineWidth(0.4);
    doc.line(chartX - 3, chartY, chartX + chartWidth, chartY); // X baseline

    // Legend
    doc.setFillColor(16, 185, 129); // emerald
    doc.rect(130, lastY + 2, 3, 3, 'F');
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.text(currentT.inflow, 135, lastY + 4.5);

    doc.setFillColor(239, 68, 68); // rose
    doc.rect(165, lastY + 2, 3, 3, 'F');
    doc.text(currentT.outflow, 170, lastY + 4.5);

    // Draw individual columns/bars for each month
    const gap = chartWidth / monthlyData.length;
    const barWidth = Math.max(2, Math.min(12, gap * 0.3));

    monthlyData.forEach((d, idx) => {
      const colX = chartX + idx * gap + (gap - barWidth * 2) / 3;

      // Heights
      const inflowHeight = (d.inflow / maxVal) * chartHeight;
      const outflowHeight = (d.outflow / maxVal) * chartHeight;

      // Inflow Bar (Left side) - Emerald
      doc.setFillColor(16, 185, 129);
      if (inflowHeight > 0) {
        doc.rect(colX, chartY - inflowHeight, barWidth, inflowHeight, 'F');
      }

      // Outflow Bar (Right side) - Rose
      doc.setFillColor(239, 68, 68);
      if (outflowHeight > 0) {
        doc.rect(colX + barWidth + 0.5, chartY - outflowHeight, barWidth, outflowHeight, 'F');
      }

      // Draw Month Label
      doc.setTextColor(71, 85, 105);
      doc.setFontSize(7);
      doc.setFont('helvetica', 'bold');
      doc.text(d.label, colX + (barWidth / 2), chartY + 4.5, { align: 'center' });
    });

    lastY = chartY + 12;
  }

  // ----------------------------------------------------
  // CONSOLIDATED MULTI-MONTH PERFORMANCE METRICS TABLE
  // ----------------------------------------------------
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(lang === 'PT' ? 'Tabela: Comparativo Mensal Consolidado' : lang === 'DE' ? 'Tabelle: Konsolidierter Monatsvergleich' : 'Tabella: Confronto Mensile Consolidato', 20, lastY);

  const compHeaders = lang === 'PT'
    ? [['Mês/Ano', 'Total de Entradas', 'Total de Despesas', 'Economia Líquida', 'Desempenho']]
    : lang === 'DE'
    ? [['Monat/Jahr', 'Gesamteinnahmen', 'Gesamtausgaben', 'Nettoersparnis', 'Leistung']]
    : [['Mese/Anno', 'Entrate Totali', 'Spese Totali', 'Risparmio Netto', 'Performance']];

  // Map comparison rows (sorted chronologically)
  const monthListSorted = [...selectedMonths].sort();
  const compRows = monthListSorted.map(m => {
    const monthInflows = filteredEntries.filter(e => e.date.split('-')[1] === m).reduce((s, e) => s + e.brutto, 0);
    const monthOutflows = filteredExpenses.filter(e => e.date.split('-')[1] === m).reduce((s, e) => s + e.amount, 0);
    const monthlyNet = monthInflows - monthOutflows;
    const perfText = monthlyNet >= 0 
      ? (lang === 'PT' ? 'Superávit 👍' : lang === 'DE' ? 'Überschuss 👍' : 'Superavit 👍') 
      : (lang === 'PT' ? 'Déficit ⚠️' : lang === 'DE' ? 'Defizit ⚠️' : 'Deficit ⚠️');
    return [
      `${m}/${selectedYear}`,
      formatValue(monthInflows),
      formatValue(monthOutflows),
      formatValue(monthlyNet),
      perfText
    ];
  });

  autoTable(doc, {
    startY: lastY + 3,
    head: compHeaders,
    body: compRows,
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 8.5 },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 20, right: 20 }
  });

  lastY = (doc as any).lastAutoTable.finalY + 12;

  // Check page overflow
  if (lastY > 215) {
    doc.addPage();
    lastY = 20;
  }

  // 2. CONSOLIDATED ENTRIES
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(currentT.t_ent_title, 20, lastY);

  const entHeaders = lang === 'PT'
    ? [['Data', 'Pessoa', 'Tipo', 'Categoria', 'Lançamento', 'Brutto', 'Status']]
    : lang === 'DE'
    ? [['Datum', 'Person', 'Typ', 'Kategorie', 'Beschreibung', 'Brutto', 'Status']]
    : [['Data', 'Persona', 'Tipo', 'Categoria', 'Descrizione', 'Lordo', 'Stato']];

  // Sorted items chronologically
  const entRows = filteredEntries.sort((a,b) => a.date.localeCompare(b.date)).map(e => [
    formatDateString(e.date),
    e.person_name,
    e.type,
    e.category,
    e.description || '—',
    formatValue(e.brutto),
    e.status
  ]);

  autoTable(doc, {
    startY: lastY + 3,
    head: entHeaders,
    body: entRows,
    theme: 'grid',
    headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontSize: 8 },
    bodyStyles: { fontSize: 7.5 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 20, right: 20 }
  });

  lastY = (doc as any).lastAutoTable.finalY + 12;

  // Check page overflow
  if (lastY > 215) {
    doc.addPage();
    lastY = 20;
  }

  // 3. CONSOLIDATED EXPENSES
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(currentT.t_exp_title, 20, lastY);

  const expHeaders = lang === 'PT'
    ? [['Data', 'Tipo', 'Categoria', 'Descrição', 'Quem Gasta', 'Método', 'Valor (€)', 'Status']]
    : lang === 'DE'
    ? [['Datum', 'Art', 'Kategorie', 'Beschreibung', 'Verantwortlich', 'Zahlart', 'Betrag (€)', 'Status']]
    : [['Data', 'Tipo', 'Categoria', 'Descrizione', 'Responsabile', 'Metodo', 'Importo (€)', 'Stato']];

  const expRows = filteredExpenses.sort((a,b) => a.date.localeCompare(b.date)).map(ex => [
    formatDateString(ex.date),
    ex.expense_type === 'fixed' ? (lang === 'PT' ? 'Fixo' : 'Fix') : (lang === 'PT' ? 'Var' : 'Var'),
    ex.category,
    ex.description,
    ex.person_responsible,
    ex.payment_method,
    formatValue(ex.amount),
    ex.status
  ]);

  autoTable(doc, {
    startY: lastY + 3,
    head: expHeaders,
    body: expRows,
    theme: 'grid',
    headStyles: { fillColor: [225, 29, 72], textColor: [255, 255, 255], fontSize: 8 },
    bodyStyles: { fontSize: 7.5 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 20, right: 20 }
  });

  lastY = (doc as any).lastAutoTable.finalY + 12;

  // Check page overflow
  if (lastY > 215) {
    doc.addPage();
    lastY = 20;
  }

  // 4. CONSOLIDATED LOANS
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(currentT.t_loans_title, 20, lastY);

  const loansHeaders = lang === 'PT'
    ? [["Descrição", "Credor/Devedor", "Valor Total (€)", "Pagas/Totais", "Mensalidade (€)", "Saldo Devedor (€)"]]
    : lang === 'DE'
    ? [["Bezeichnung", "Gläubiger/Schuldner", "Gesamt (€)", "Bezahlt/Gesamt", "Monatsrate (€)", "Restschuld (€)"]]
    : [["Descrizione", "Creditore/Debitore", "Totale (€)", "Pagate/Totali", "Rata Mensile (€)", "Residuo (€)"]];

  const loansRows = loans.map(l => {
    const dynamicExpensesPaid = expenses.filter(e => 
      (e.loan_id === l.id || (e.description?.toLowerCase().trim() === l.description?.toLowerCase().trim() && (e.category === 'Empréstimo' || e.category === 'Dívidas' || e.expense_type === 'fixed'))) &&
      (e.status === 'Pago' || e.status === 'Paid')
    ).length;

    const computedPaidInstallments = Math.max(l.paid_installments || 0, dynamicExpensesPaid);
    const ratioPrice = Math.min(1, computedPaidInstallments / (l.total_installments || 1));
    const remaining = l.total_amount * (1 - ratioPrice);

    return [
      l.description,
      l.borrower_or_lender || '—',
      formatValue(l.total_amount),
      `${computedPaidInstallments}/${l.total_installments}`,
      formatValue(l.monthly_payment || 0),
      formatValue(remaining)
    ];
  });

  autoTable(doc, {
    startY: lastY + 3,
    head: loansHeaders,
    body: loansRows,
    theme: 'grid',
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 8 },
    bodyStyles: { fontSize: 7.5 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 20, right: 20 }
  });

  addFooter(doc, lang);

  // Save the report with correct name
  const namePhrase = lang === 'PT' ? 'Consolidado_MultiMeses' : lang === 'DE' ? 'Konsolidierter_Mehrlagericht' : 'Consolidato_MultiMese';
  doc.save(`${namePhrase}_${selectedYear}.pdf`);
}

// 12. GENERATE DETAILED PAYMENT STATUS REPORT (PAID, UNPAID, PENDING)
export function generatePaymentStatusPdf(
  expenses: FamilyExpense[],
  month: string,
  year: string,
  filterType: 'all' | 'paid' | 'unpaid',
  lang: 'PT' | 'DE' | 'IT'
) {
  const doc = new jsPDF();
  
  const totalAmount = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const paidAmount = expenses.filter(e => e.status === 'Pago').reduce((acc, curr) => acc + curr.amount, 0);
  const unpaidAmount = expenses.filter(e => e.status !== 'Pago').reduce((acc, curr) => acc + curr.amount, 0);

  const titles = {
    PT: {
      title: filterType === 'paid' ? "Relatório de Despesas PAGAS" : filterType === 'unpaid' ? "Relatório de Despesas SEM PAGAR / PENDENTES" : "Relatório de Pagamentos e Despesas",
      sub: "Controle e Rastreabilidade de Status de Pagamento Familiar",
      month: "Mês/Ano",
      date: "Data de Geração",
      tot_general: "Total das Despesas Filtradas",
      tot_paid: "Total Pago",
      tot_unpaid: "Total Sem Pagar / Pendente",
      headers: [["Data", "Tipo", "Categoria", "Descrição", "Valor", "Pagamento", "Status"]]
    },
    DE: {
      title: filterType === 'paid' ? "Bericht über BEZAHLTE Ausgaben" : filterType === 'unpaid' ? "Bericht über OFFENE / AUSSTEHENDE Ausgaben" : "Zahlungskontroll- und Ausgabenbericht",
      sub: "Kontrolle und Verfolgung des familiären Zahlungsstatus",
      month: "Monat/Jahr",
      date: "Erstellt am",
      tot_general: "Gefilterte Ausgaben Gesamt",
      tot_paid: "Gesamt Bezahlt",
      tot_unpaid: "Gesamt Offen / Ausstehend",
      headers: [["Datum", "Typ", "Kategorie", "Beschreibung", "Betrag", "Zahlungsart", "Status"]]
    },
    IT: {
      title: filterType === 'paid' ? "Report Spese PAGATE" : filterType === 'unpaid' ? "Report Spese NON PAGATE / PENDENTI" : "Report Controllo Pagamenti e Spese",
      sub: "Controllo e tracciamento dello stato dei pagamenti familiari",
      month: "Mese/Anno",
      date: "Generato il",
      tot_general: "Totale Spese Filtrate",
      tot_paid: "Totale Pagato",
      tot_unpaid: "Totale Non Pagato / Pendente",
      headers: [["Data", "Tipo", "Categoria", "Descrizione", "Importo", "Pagamento", "Stato"]]
    }
  };
  
  const t = titles[lang] || titles.PT;

  drawHeader(doc, t.title, t.sub);
  
  drawMetadata(
    doc, 
    `${t.month}: ${month}/${year}`, 
    `${t.tot_general}: ${formatValue(totalAmount)}`, 
    t.date, 
    formatDateString(new Date().toISOString())
  );

  // 3 mini boxes below metadata
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(20, 95, 53, 18, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(t.tot_paid, 24, 100);
  doc.setFontSize(10);
  doc.setTextColor(16, 185, 129); // Green
  doc.text(formatValue(paidAmount), 24, 108);

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(78, 95, 53, 18, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(t.tot_unpaid, 82, 100);
  doc.setFontSize(10);
  doc.setTextColor(239, 68, 68); // Red
  doc.text(formatValue(unpaidAmount), 82, 108);

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(136, 95, 54, 18, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  const statusLabel = lang === 'PT' ? 'Status Filtrado' : lang === 'DE' ? 'Gefilterter Status' : 'Stato Filtrato';
  doc.text(statusLabel, 140, 100);
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59); // Slate-800
  const activeFilterName = filterType === 'paid' 
    ? (lang === 'PT' ? 'PAGAS' : lang === 'DE' ? 'BEZAHLT' : 'PAGATE') 
    : filterType === 'unpaid' 
    ? (lang === 'PT' ? 'SEM PAGAR / PENDENTE' : lang === 'DE' ? 'OFFEN / AUSSTEHEND' : 'NON PAGATE / PENDENTI')
    : (lang === 'PT' ? 'TODAS AS DESPESAS' : lang === 'DE' ? 'ALLE AUSGABEN' : 'TUTTE LE SPESE');
  doc.text(activeFilterName, 140, 108);

  const rows = expenses.map(ex => [
    formatDateString(ex.date),
    ex.expense_type === 'fixed' ? (lang === 'PT' ? 'Fixa' : lang === 'DE' ? 'Fix' : 'Fissa') : (lang === 'PT' ? 'Variável' : lang === 'DE' ? 'Variabel' : 'Variabile'),
    ex.category,
    ex.description,
    formatValue(ex.amount),
    ex.payment_method,
    ex.status
  ]);

  autoTable(doc, {
    startY: 120,
    head: t.headers,
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 20, right: 20 },
    didParseCell: function(data) {
      if (data.section === 'body' && data.column.index === 6) {
        const val = data.cell.raw;
        if (val === 'Pago' || val === 'Paid') {
          data.cell.styles.textColor = [16, 185, 129];
          data.cell.styles.fontStyle = 'bold';
        } else {
          data.cell.styles.textColor = [239, 68, 68];
          data.cell.styles.fontStyle = 'bold';
        }
      }
    }
  });

  addFooter(doc, lang);
  doc.save(`Family_Payments_${filterType}_${month}_${year}.pdf`);
}

