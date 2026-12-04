import React, { useState, useEffect } from 'react';
import { 
  Plus, Trash2, Edit, Save, X, Download, Printer, Repeat, Check, Search,
  CheckCircle2, Wallet, Receipt, Calendar, TrendingUp, AlertTriangle, 
  Info, CalendarRange, Lock, Unlock, History, ArrowRightLeft, Sparkles, FolderOpen, Heart
} from 'lucide-react';
import { translations } from './family/translations';
import { FamilyEntry, FamilyExpense, FamilyBenefit, FamilyPlanning, FamilyGoal, FamilyAlterationLog, BudgetAlert, ExpenseTemplate, FamilyLoan, FamilyReservePlan } from './family/types';
import { CompareBarChart, CategoryPieChart, TrendLineChart } from './family/charts';
import { 
  generateFamilyPdfReport, 
  generateEntriesPdf, 
  generateExpensesPdf, 
  generateTemplatesPdf, 
  generateBenefitsPdf, 
  generatePlanningPdf, 
  generateGoalsPdf, 
  generateLoansPdf, 
  generateReservePlansPdf, 
  generateLogsPdf,
  generateMultiMonthReport,
  generatePaymentStatusPdf,
  exportToExcel, 
  exportToCsv, 
  formatValue, 
  formatDateString 
} from './family/pdf';

// Preset lists as requested
const PRESET_ENTRY_TYPES = [
  "Meu salário", "Salário do meu marido", "Kindergeld", "Elterngeld", "Arbeitslosengeld",
  "Bürgergeld", "Wohngeld", "Reembolso", "Extra", "Presente", "Ajuda familiar",
  "Venda", "Freelance", "Bônus", "Restituição de imposto", "Outro"
];
const PRESET_ENTRY_CATEGORIES = [
  "Salário", "Benefício", "Extra", "Reembolso", "Ajuda", "Receita eventual", "Receita pública", "Receita privada"
];
const PRESET_ENTRY_STATUS = ["Recebido", "Previsto", "Pendente", "Parcialmente recebido", "Cancelado"];

const PRESET_EXP_FIXED = [
  "Aluguel", "Internet", "Celular", "Luz", "Água", "Aquecimento", "Seguro casa", "Seguro saúde",
  "Seguro dentário", "Seguro advogado", "Seguro carro", "Parcelas fixas", "Escola", "Creche",
  "Assinaturas", "Transporte", "Alimentação fixa", "Academia", "TV/streaming", "Outro"
];
const PRESET_EXP_VAR = [
  "Supermercado", "Farmácia", "Roupas", "Lazer", "Restaurante", "Combustível", "Reparos",
  "Presentes", "Criança", "Emergência", "Material escolar", "Médico", "Viagem", "Beleza", "Outro"
];
const PRESET_EXP_STATUS = ["Pago", "Pendente", "A vencer", "Parcialmente pago", "Cancelado"];
const PRESET_PAY_METHODS = ["Dinheiro", "Cartão", "Transferência", "Débito automático", "PayPal", "Outro"];

const PRESET_BENEFITS = [
  "Kindergeld", "Elterngeld", "Arbeitslosengeld", "Bürgergeld", "Wohngeld", "Kinderzuschlag",
  "Reembolso de imposto", "Apoio escolar", "Auxílio alimentação", "Abono", "Reembolso médico",
  "Outros benefícios públicos", "Outros benefícios privados"
];
const PRESET_BENEFIT_STATUS = ["Recebido", "Previsto", "Em análise", "Pendente", "Negado", "Encerrado"];
const PRESET_FREQ = ["Mensal", "Quinzenal", "Semanal", "Única", "Anual"];

const PRESET_GOAL_CATEGORIES = ["Reserva de emergência", "Viagem", "Curso", "Casa", "Carro", "Filho", "Dívidas", "Saúde", "Investimento", "Outro"];

export default function AdminFamilyBudget() {
  const [lang, setLang] = useState<'PT' | 'DE' | 'IT'>('PT');
  const [activeSubTab, setActiveSubTab] = useState<string>('overview');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  
  // Real backend state
  const [entries, setEntries] = useState<FamilyEntry[]>([]);
  const [expenses, setExpenses] = useState<FamilyExpense[]>([]);
  const [benefits, setBenefits] = useState<FamilyBenefit[]>([]);
  const [plannings, setPlannings] = useState<FamilyPlanning[]>([]);
  const [goals, setGoals] = useState<FamilyGoal[]>([]);
  const [loans, setLoans] = useState<FamilyLoan[]>([]);
  const [reservePlans, setReservePlans] = useState<FamilyReservePlan[]>([]);
  const [alterationLogs, setAlterationLogs] = useState<FamilyAlterationLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Loans modal & state
  const [isLoanModalOpen, setIsLoanModalOpen] = useState(false);
  const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null);
  const [loanForm, setLoanForm] = useState<Omit<FamilyLoan, 'id'>>({
    description: '',
    total_amount: 0,
    total_installments: 12,
    paid_installments: 0,
    monthly_payment: 0,
    borrower_or_lender: '',
    category: 'Empréstimo',
    notes: ''
  });

  // Reserve plans modal & state
  const [isReserveModalOpen, setIsReserveModalOpen] = useState(false);
  const [selectedReserveId, setSelectedReserveId] = useState<string | null>(null);
  const [reserveForm, setReserveForm] = useState<Omit<FamilyReservePlan, 'id'>>({
    name: '',
    target_amount: 0,
    current_saved: 0,
    monthly_contribution: 0,
    category: 'house',
    target_date: '',
    notes: ''
  });
  
  // 1. Expense Templates (Modelos de Despesa/Vorlagen)
  const [expenseTemplates, setExpenseTemplates] = useState<ExpenseTemplate[]>([]);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [templateForm, setTemplateForm] = useState<Omit<ExpenseTemplate, 'id'>>({
    name: '',
    category: 'Supermercado',
    defaultAmount: 0,
    defaultPaymentMethod: 'Cartão',
    defaultResponsiblePerson: '',
    defaultDueDay: 10,
    isRecurring: false,
    frequency: 'monthly',
    notes: '',
    usageCount: 0
  });

  // Toggle in expense form path: "Salvar como modelo"
  const [saveAsTemplate, setSaveAsTemplate] = useState(false);

  // 2. Month Copy Modal State
  const [isCopyModalOpen, setIsCopyModalOpen] = useState(false);
  const [copySourceMonth, setCopySourceMonth] = useState('');
  const [copySourceYear, setCopySourceYear] = useState('');
  
  // Checklist options for copying
  const [copyOptions, setCopyOptions] = useState({
    copyFixed: true,
    copyVariable: true,
    copyPending: false,
    copyEntries: true,
    copyBenefits: true,
    copyGoals: false,
    copyPlannings: true,
    statusMode: 'keep' as 'keep' | 'due' | 'pending' | 'paid',
    duplicationMode: 'skip' as 'skip' | 'force' | 'replace'
  });

  // Source Items found for manual selection under checklist
  const [sourceExpenses, setSourceExpenses] = useState<FamilyExpense[]>([]);
  const [sourceEntries, setSourceEntries] = useState<FamilyEntry[]>([]);
  const [sourceBenefits, setSourceBenefits] = useState<FamilyBenefit[]>([]);
  
  // Checklist selections
  const [selectedSourceExpenseIds, setSelectedSourceExpenseIds] = useState<string[]>([]);
  const [selectedSourceEntryIds, setSelectedSourceEntryIds] = useState<string[]>([]);
  const [selectedSourceBenefitIds, setSelectedSourceBenefitIds] = useState<string[]>([]);

  // Bulk deletion states in current month view
  const [bulkSelectedEntryIds, setBulkSelectedEntryIds] = useState<string[]>([]);
  const [bulkSelectedExpenseIds, setBulkSelectedExpenseIds] = useState<string[]>([]);

  // 3. Autocomplete UI focus state
  const [descSuggestions, setDescSuggestions] = useState<any[]>([]);
  const [showSuggestionsList, setShowSuggestionsList] = useState(false);

  // Custom alerts states
  const [alerts, setAlerts] = useState<BudgetAlert[]>([]);
  const [isAlertsExpanded, setIsAlertsExpanded] = useState(false);
  const [dismissedAlertKeys, setDismissedAlertKeys] = useState<string[]>(() => {
    const saved = localStorage.getItem('dismissed_budget_alert_keys');
    try {
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('dismissed_budget_alert_keys', JSON.stringify(dismissedAlertKeys));
  }, [dismissedAlertKeys]);

  // Month & Year Filter
  const currentYear = new Date().getFullYear().toString();
  const currentMonth = (new Date().getMonth() + 1).toString().padStart(2, '0');
  const [activeMonthFilter, setActiveMonthFilter] = useState<string>(currentMonth);
  const [activeYearFilter, setActiveYearFilter] = useState<string>(currentYear);

  // Clear bulk selection when filter or subtab changes
  useEffect(() => {
    setBulkSelectedEntryIds([]);
    setBulkSelectedExpenseIds([]);
  }, [activeMonthFilter, activeYearFilter, activeSubTab]);

  // Filter lists by people / categories
  const [personFilter, setPersonFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expenseStatusFilter, setExpenseStatusFilter] = useState<string>('all');
  const [entriesSearch, setEntriesSearch] = useState<string>('');
  const [expensesSearch, setExpensesSearch] = useState<string>('');
  const [entriesSort, setEntriesSort] = useState<string>('date-asc');
  const [expensesSort, setExpensesSort] = useState<string>('date-asc');

  // Modal dialog states
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isBenefitModalOpen, setIsBenefitModalOpen] = useState(false);
  const [isPlanningModalOpen, setIsPlanningModalOpen] = useState(false);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);

  // Selected item structures for edit
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [selectedExpenseId, setSelectedExpenseId] = useState<string | null>(null);
  const [selectedBenefitId, setSelectedBenefitId] = useState<string | null>(null);
  const [selectedPlanningId, setSelectedPlanningId] = useState<string | null>(null);
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);

  // Form Fields State
  const [entryForm, setEntryForm] = useState<Omit<FamilyEntry, 'id'>>({
    date: new Date().toISOString().substring(0, 10),
    type: 'Meu salário',
    person_name: '',
    category: 'Salário',
    description: '',
    netto: 0,
    brutto: 0,
    origin: '',
    status: 'Recebido',
    expected_date: new Date().toISOString().substring(0, 10),
    received_date: new Date().toISOString().substring(0, 10),
    notes: ''
  });

  const [expenseForm, setExpenseForm] = useState<Omit<FamilyExpense, 'id'>>({
    date: new Date().toISOString().substring(0, 10),
    expense_type: 'variable',
    category: 'Supermercado',
    description: '',
    amount: 0,
    person_responsible: '',
    payment_method: 'Cartão',
    status: 'Pago',
    due_date: new Date().toISOString().substring(0, 10),
    paid_date: new Date().toISOString().substring(0, 10),
    notes: '',
    recurring: false,
    loan_id: ''
  });

  const [benefitForm, setBenefitForm] = useState<Omit<FamilyBenefit, 'id'>>({
    name: 'Kindergeld',
    person_related: '',
    expected_amount: 250,
    received_amount: 0,
    expected_date: new Date().toISOString().substring(0, 10),
    received_date: new Date().toISOString().substring(0, 10),
    frequency: 'Mensal',
    status: 'Previsto',
    payer_org: 'Familienkasse',
    notes: ''
  });

  // States for advanced multi-month consolidation PDF & chart downloads
  const [isMultiMonthModalOpen, setIsMultiMonthModalOpen] = useState(false);
  const [selectedMonthsForConsolidation, setSelectedMonthsForConsolidation] = useState<string[]>([
    '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'
  ]);
  const [includeChartsInConsolidation, setIncludeChartsInConsolidation] = useState(true);

  const [planningForm, setPlanningForm] = useState<Omit<FamilyPlanning, 'id'>>({
    month: currentMonth,
    year: currentYear,
    expected_income: 0,
    expected_expense: 0,
    expected_savings: 0,
    savings_goal: 0,
    variable_expense_limit: 0,
    supermarket_limit: 0,
    leisure_limit: 0,
    transport_limit: 0,
    family_kids_limit: 0,
    notes: '',
    is_closed: false
  });

  const [goalForm, setGoalForm] = useState<Omit<FamilyGoal, 'id'>>({
    name: '',
    target_amount: 0,
    saved_amount: 0,
    deadline: new Date().toISOString().substring(0, 10),
    category: 'Reserva de emergência',
    priority: 'medium'
  });

  // Load UI Translations
  const t = translations[lang];

  // Helper auth headers
  const getHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_admin_placeholder_token'}`
  });

  // Fetch all backend data
  const loadData = async () => {
    setIsLoading(true);
    try {
      const headers = getHeaders();
      const [entriesRes, expRes, benRes, planRes, goalRes, logRes, tempRes, loanRes, reserveRes] = await Promise.all([
        fetch('/api/admin/family-entries', { headers }),
        fetch('/api/admin/family-expenses', { headers }),
        fetch('/api/admin/family-benefits', { headers }),
        fetch('/api/admin/family-plannings', { headers }),
        fetch('/api/admin/family-goals', { headers }),
        fetch('/api/admin/family-alteration-logs', { headers }),
        fetch('/api/admin/family-expense-templates', { headers }),
        fetch('/api/admin/family-loans', { headers }),
        fetch('/api/admin/family-reserve-plans', { headers })
      ]);

      if (entriesRes.ok) setEntries(await entriesRes.json());
      if (expRes.ok) setExpenses(await expRes.json());
      if (benRes.ok) setBenefits(await benRes.json());
      if (planRes.ok) setPlannings(await planRes.json());
      if (goalRes.ok) setGoals(await goalRes.json());
      if (logRes.ok) setAlterationLogs(await logRes.json());
      if (tempRes.ok) setExpenseTemplates(await tempRes.json());
      if (loanRes.ok) setLoans(await loanRes.json());
      if (reserveRes.ok) setReservePlans(await reserveRes.json());
    } catch (err) {
      console.error("Error loading family budget database maps: ", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // custom formats & helper routines for alerts
  function formatEuro(value: number) {
    return new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR"
    }).format(value);
  }

  function formatGermanDate(dateStr: string) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}.${parts[1]}.${parts[0]}`;
    }
    return dateStr;
  }

  function getTodayNoTime() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function parseDateNoTime(dateStr: string) {
    if (!dateStr) return new Date();
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      d.setHours(0,0,0,0);
      return d;
    }
    const d = new Date(dateStr);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function daysDiff(dateA: Date, dateB: Date) {
    const timeDiff = dateA.getTime() - dateB.getTime();
    return Math.round(timeDiff / (1000 * 60 * 60 * 24));
  }

  function deduplicateAlerts(list: BudgetAlert[]): BudgetAlert[] {
    const map = new Map<string, BudgetAlert>();
    list.forEach(item => {
      if (!map.has(item.alertKey)) {
        map.set(item.alertKey, item);
      }
    });
    return Array.from(map.values());
  }

  function generateBudgetAlerts(params: {
    selectedMonth: string;
    selectedYear: string;
    expenses: FamilyExpense[];
    entries: FamilyEntry[];
    benefits: FamilyBenefit[];
    plannings: FamilyPlanning[];
    goals: FamilyGoal[];
  }): BudgetAlert[] {
    const list: BudgetAlert[] = [];
    const today = getTodayNoTime();

    const currentMonthExp = params.expenses.filter(e => {
      const parts = e.date?.split('-');
      return parts && parts[0] === params.selectedYear && parts[1] === params.selectedMonth;
    });

    const currentMonthEnt = params.entries.filter(e => {
      const parts = e.date?.split('-');
      return parts && parts[0] === params.selectedYear && parts[1] === params.selectedMonth;
    });

    const currentMonthBen = params.benefits.filter(b => {
      const parts = (b.expected_date || b.received_date)?.split('-');
      return parts && parts[0] === params.selectedYear && parts[1] === params.selectedMonth;
    });

    const currPlanning = params.plannings.find(p => p.month === params.selectedMonth && p.year === params.selectedYear);

    const totalIn = currentMonthEnt.reduce((sum, item) => sum + item.brutto, 0);
    const totalOut = currentMonthExp.reduce((sum, item) => sum + item.amount, 0);
    const netSaving = totalIn - totalOut;

    // 1. Conta vencendo em breve / 2. Conta atrasada / 3. Conta pendente / 14. Conta recorrente vencendo em breve
    currentMonthExp.forEach(e => {
      if (e.status !== 'Pago' && e.due_date) {
        const dueDateObj = parseDateNoTime(e.due_date);
        const diff = daysDiff(dueDateObj, today);

        if (diff < 0) {
          const key = `overdue_expense-${e.id}_${e.due_date}_${params.selectedMonth}_${params.selectedYear}`;
          list.push({
            id: `alert-overdue-${e.id}`,
            alertKey: key,
            type: 'overdue',
            severity: 'critical',
            title: lang === 'PT' ? 'Conta atrasada' : lang === 'DE' ? 'Überfällige Rechnung' : 'Spesa scaduta',
            message: lang === 'PT'
              ? `Conta atrasada: ${e.category} (${e.description || ''}) — ${formatEuro(e.amount)} (Venceu em ${formatGermanDate(e.due_date)})`
              : lang === 'DE'
                ? `Überfällige Rechnung: ${e.category} (${e.description || ''}) — ${formatEuro(e.amount)} (Fällig am ${formatGermanDate(e.due_date)})`
                : `Spesa scaduta: ${e.category} (${e.description || ''}) — ${formatEuro(e.amount)} (Scaduta il ${formatGermanDate(e.due_date)})`,
            amount: e.amount,
            relatedItemId: e.id,
            relatedItemType: 'expense',
            month: parseInt(params.selectedMonth),
            year: parseInt(params.selectedYear),
            dueDate: e.due_date,
            createdAt: new Date().toISOString(),
            dismissible: true
          });
        } else if (diff >= 0 && diff <= 3) {
          const isRecur = e.recurring;
          const typeStr = isRecur ? 'recurring-due-soon' : 'due-soon';
          const key = `${typeStr}_expense-${e.id}_${e.due_date}_${params.selectedMonth}_${params.selectedYear}`;

          const ptTitle = isRecur ? 'Conta recorrente vencendo em breve' : 'Conta vencendo em breve';
          const deTitle = isRecur ? 'Wiederkehrende Rechnung bald fällig' : 'Rechnung in Kürze fällig';
          const itTitle = isRecur ? 'Spesa ricorrente in scadenza a breve' : 'Spesa in scadenza a breve';

          list.push({
            id: `alert-due-soon-${e.id}`,
            alertKey: key,
            type: typeStr,
            severity: 'warning',
            title: lang === 'PT' ? ptTitle : lang === 'DE' ? deTitle : itTitle,
            message: lang === 'PT'
              ? `${ptTitle}: ${e.category} (${e.description || ''}) — ${formatEuro(e.amount)} (Vence em ${formatGermanDate(e.due_date)})`
              : lang === 'DE'
                ? `${deTitle}: ${e.category} (${e.description || ''}) — ${formatEuro(e.amount)} (Fällig am ${formatGermanDate(e.due_date)})`
                : `${itTitle}: ${e.category} (${e.description || ''}) — ${formatEuro(e.amount)} (Scade il ${formatGermanDate(e.due_date)})`,
            amount: e.amount,
            relatedItemId: e.id,
            relatedItemType: 'expense',
            month: parseInt(params.selectedMonth),
            year: parseInt(params.selectedYear),
            dueDate: e.due_date,
            createdAt: new Date().toISOString(),
            dismissible: true
          });
        } else if (e.status === 'Pendente') {
          const key = `pending_expense-${e.id}_${e.due_date}_${params.selectedMonth}_${params.selectedYear}`;
          list.push({
            id: `alert-pending-${e.id}`,
            alertKey: key,
            type: 'pending',
            severity: 'warning',
            title: lang === 'PT' ? 'Conta pendente' : lang === 'DE' ? 'Ausstehende Rechnung' : 'Spesa in attesa',
            message: lang === 'PT'
              ? `Conta pendente: ${e.category} (${e.description || ''}) — ${formatEuro(e.amount)} (Vencimento: ${formatGermanDate(e.due_date)})`
              : lang === 'DE'
                ? `Ausstehende Rechnung: ${e.category} (${e.description || ''}) — ${formatEuro(e.amount)} (Fälligkeit: ${formatGermanDate(e.due_date)})`
                : `Spesa in attesa: ${e.category} (${e.description || ''}) — ${formatEuro(e.amount)} (Scadenza: ${formatGermanDate(e.due_date)})`,
            amount: e.amount,
            relatedItemId: e.id,
            relatedItemType: 'expense',
            month: parseInt(params.selectedMonth),
            year: parseInt(params.selectedYear),
            dueDate: e.due_date,
            createdAt: new Date().toISOString(),
            dismissible: true
          });
        }
      }

      // 12. Item recorrente pausado (recurring but status is Cancelado)
      if (e.recurring && e.status === 'Cancelado') {
        const key = `recurring-paused_expense-${e.id}_${params.selectedMonth}_${params.selectedYear}`;
        list.push({
          id: `alert-paused-${e.id}`,
          alertKey: key,
          type: 'recurring-paused',
          severity: 'info',
          title: lang === 'PT' ? 'Item recorrente pausado' : lang === 'DE' ? 'Wiederkehrender Eintrag pausiert' : 'Elemento ricorrente in pausa',
          message: lang === 'PT'
            ? `Item recorrente pausado ou cancelado: ${e.category} (${e.description || ''})`
            : lang === 'DE'
              ? `Wiederkehrender Eintrag pausiert oder storniert: ${e.category} (${e.description || ''})`
              : `Elemento ricorrente in pausa o annullato: ${e.category} (${e.description || ''})`,
          relatedItemId: e.id,
          relatedItemType: 'expense',
          month: parseInt(params.selectedMonth),
          year: parseInt(params.selectedYear),
          createdAt: new Date().toISOString(),
          dismissible: true
        });
      }
    });

    // 4. Entrada prevista ainda não recebida
    currentMonthEnt.forEach(ent => {
      if (ent.status !== 'Recebido' && ent.expected_date) {
        const expDateObj = parseDateNoTime(ent.expected_date);
        const isPast = expDateObj < today;
        if (isPast) {
          const key = `income-overdue_entry-${ent.id}_${ent.expected_date}_${params.selectedMonth}_${params.selectedYear}`;
          list.push({
            id: `alert-income-${ent.id}`,
            alertKey: key,
            type: 'income-overdue',
            severity: 'warning',
            title: lang === 'PT' ? 'Entrada não recebida' : lang === 'DE' ? 'Einnahme noch nicht erhalten' : 'Entrata non ricevuta',
            message: lang === 'PT'
              ? `Entrada prevista ainda não recebida: ${ent.type} (${ent.person_name}) — ${formatEuro(ent.brutto)} (Esperado: ${formatGermanDate(ent.expected_date)})`
              : lang === 'DE'
                ? `Erwartete Einnahme noch nicht erhalten: ${ent.type} (${ent.person_name}) — ${formatEuro(ent.brutto)} (Erwartet am: ${formatGermanDate(ent.expected_date)})`
                : `Entrata prevista non ancora ricevuta: ${ent.type} (${ent.person_name}) — ${formatEuro(ent.brutto)} (Prevista per il: ${formatGermanDate(ent.expected_date)})`,
            amount: ent.brutto,
            relatedItemId: ent.id,
            relatedItemType: 'income',
            month: parseInt(params.selectedMonth),
            year: parseInt(params.selectedYear),
            dueDate: ent.expected_date,
            createdAt: new Date().toISOString(),
            dismissible: true
          });
        }
      }
    });

    // 5. Benefício previsto ainda não recebido
    currentMonthBen.forEach(b => {
      if (b.status !== 'Recebido' && b.expected_date) {
        const expDateObj = parseDateNoTime(b.expected_date);
        const isPast = expDateObj < today;
        if (isPast) {
          const key = `benefit-overdue_benefit-${b.id}_${b.expected_date}_${params.selectedMonth}_${params.selectedYear}`;
          list.push({
            id: `alert-benefit-${b.id}`,
            alertKey: key,
            type: 'benefit-overdue',
            severity: 'warning',
            title: lang === 'PT' ? 'Benefício não recebido' : lang === 'DE' ? 'Leistung noch nicht erhalten' : 'Beneficio non ricevuto',
            message: lang === 'PT'
              ? `Benefício previsto ainda não recebido: ${b.name} (${b.person_related || ''}) — ${formatEuro(b.expected_amount)} (Esperado: ${formatGermanDate(b.expected_date)})`
              : lang === 'DE'
                ? `Erwartete Leistung noch nicht erhalten: ${b.name} (${b.person_related || ''}) — ${formatEuro(b.expected_amount)} (Erwartet am: ${formatGermanDate(b.expected_date)})`
                : `Beneficio previsto non ancora ricevuto: ${b.name} (${b.person_related || ''}) — ${formatEuro(b.expected_amount)} (Previsto il: ${formatGermanDate(b.expected_date)})`,
            amount: b.expected_amount,
            relatedItemId: b.id,
            relatedItemType: 'benefit',
            month: parseInt(params.selectedMonth),
            year: parseInt(params.selectedYear),
            dueDate: b.expected_date,
            createdAt: new Date().toISOString(),
            dismissible: true
          });
        }
      }
    });

    // 6. Mês fechando negativo
    if (netSaving < 0) {
      const key = `negative-balance_${params.selectedMonth}_${params.selectedYear}`;
      list.push({
        id: `alert-negative-balance`,
        alertKey: key,
        type: 'negative-balance',
        severity: 'critical',
        title: lang === 'PT' ? 'Mês terminando no negativo' : lang === 'DE' ? 'Monat im Minus' : 'Mese in perdita',
        message: lang === 'PT'
          ? `Atenção: mês fechando com saldo negativo de ${formatEuro(netSaving)}.`
          : lang === 'DE'
            ? `Achtung: Der Monat endet with negativem Saldo von ${formatEuro(netSaving)}.`
            : `Attenzione: il mese si chiude con saldo negativo di ${formatEuro(netSaving)}.`,
        amount: netSaving,
        month: parseInt(params.selectedMonth),
        year: parseInt(params.selectedYear),
        createdAt: new Date().toISOString(),
        dismissible: true
      });
    }

    if (currPlanning) {
      // 7. Saldo abaixo do esperado
      if (netSaving < currPlanning.expected_savings) {
        const key = `below-expected-balance_${params.selectedMonth}_${params.selectedYear}`;
        list.push({
          id: `alert-below-expected`,
          alertKey: key,
          type: 'below-expected-balance',
          severity: 'warning',
          title: lang === 'PT' ? 'Saldo abaixo do planejado' : lang === 'DE' ? 'Ersparnisse unter Plan' : 'Saldo sotto il pianificato',
          message: lang === 'PT'
            ? `Saldo poupado real abaixo do esperado para o planejamento estratégico mensal: ${formatEuro(netSaving)} / planejado: ${formatEuro(currPlanning.expected_savings)}.`
            : lang === 'DE'
              ? `Ersparnisse liegen unter dem geplanten Monatsziel: ${formatEuro(netSaving)} / Ziel: ${formatEuro(currPlanning.expected_savings)}.`
              : `Il saldo risparmiato reale è inferiore al previsto: ${formatEuro(netSaving)} / previsto: ${formatEuro(currPlanning.expected_savings)}.`,
          month: parseInt(params.selectedMonth),
          year: parseInt(params.selectedYear),
          createdAt: new Date().toISOString(),
          dismissible: true
        });
      }

      // 8. Meta de economia abaixo do planejado
      if (currPlanning.savings_goal && netSaving < currPlanning.savings_goal) {
        const key = `savings-goal-below_${params.selectedMonth}_${params.selectedYear}`;
        list.push({
          id: `alert-goal-below`,
          alertKey: key,
          type: 'savings-goal-below',
          severity: 'warning',
          title: lang === 'PT' ? 'Meta abaixo do planejado' : lang === 'DE' ? 'Sparziel unter Plan' : 'Risparmio sotto l\'obiettivo',
          message: lang === 'PT'
            ? `Meta de economia abaixo do planejado: real ${formatEuro(netSaving)} / meta: ${formatEuro(currPlanning.savings_goal)}.`
            : lang === 'DE'
              ? `Sparziel unter dem erwarteten Wert: Ist ${formatEuro(netSaving)} / Sparziel: ${formatEuro(currPlanning.savings_goal)}.`
              : `Obiettivo di risparmio sotto il previsto: reale ${formatEuro(netSaving)} / obiettivo: ${formatEuro(currPlanning.savings_goal)}.`,
          month: parseInt(params.selectedMonth),
          year: parseInt(params.selectedYear),
          createdAt: new Date().toISOString(),
          dismissible: true
        });
      }

      // 9. Gasto acima do limite de categoria
      // Supermercado
      const supermarketExpenses = currentMonthExp.filter(e => e.category === 'Supermercado').reduce((sum, e) => sum + e.amount, 0);
      if (currPlanning.supermarket_limit && supermarketExpenses > currPlanning.supermarket_limit) {
        const key = `category-limit-exceeded_Supermercado_${params.selectedMonth}_${params.selectedYear}`;
        list.push({
          id: `alert-cat-limit-supermarket`,
          alertKey: key,
          type: 'category-limit-exceeded',
          severity: 'warning',
          title: lang === 'PT' ? 'Gasto acima do limite em categoria' : lang === 'DE' ? 'Ausgabe über Limit' : 'Spesa oltre il limite',
          message: lang === 'PT'
            ? `Gasto acima do limite em Supermercado: ${formatEuro(supermarketExpenses)} / limite: ${formatEuro(currPlanning.supermarket_limit)}.`
            : lang === 'DE'
              ? `Ausgabe über dem Limit in Supermercado: ${formatEuro(supermarketExpenses)} / Limit: ${formatEuro(currPlanning.supermarket_limit)}.`
              : `Spesa sopra il limite in Supermercado: ${formatEuro(supermarketExpenses)} / limite: ${formatEuro(currPlanning.supermarket_limit)}.`,
          amount: supermarketExpenses,
          month: parseInt(params.selectedMonth),
          year: parseInt(params.selectedYear),
          createdAt: new Date().toISOString(),
          dismissible: true
        });
      }

      // Lazer
      const leisureExpenses = currentMonthExp.filter(e => e.category === 'Lazer').reduce((sum, e) => sum + e.amount, 0);
      if (currPlanning.leisure_limit && leisureExpenses > currPlanning.leisure_limit) {
        const key = `category-limit-exceeded_Lazer_${params.selectedMonth}_${params.selectedYear}`;
        list.push({
          id: `alert-cat-limit-leisure`,
          alertKey: key,
          type: 'category-limit-exceeded',
          severity: 'warning',
          title: lang === 'PT' ? 'Gasto acima do limite em categoria' : lang === 'DE' ? 'Ausgabe über Limit' : 'Spesa oltre il limite',
          message: lang === 'PT'
            ? `Gasto acima do limite em Lazer: ${formatEuro(leisureExpenses)} / limite: ${formatEuro(currPlanning.leisure_limit)}.`
            : lang === 'DE'
              ? `Ausgabe über dem Limit in Lazer: ${formatEuro(leisureExpenses)} / Limit: ${formatEuro(currPlanning.leisure_limit)}.`
              : `Spesa sopra il limite in Lazer: ${formatEuro(leisureExpenses)} / limite: ${formatEuro(currPlanning.leisure_limit)}.`,
          amount: leisureExpenses,
          month: parseInt(params.selectedMonth),
          year: parseInt(params.selectedYear),
          createdAt: new Date().toISOString(),
          dismissible: true
        });
      }

      // Transporte / Combustível
      const transportExpenses = currentMonthExp.filter(e => e.category === 'Transporte' || e.category === 'Combustível').reduce((sum, e) => sum + e.amount, 0);
      if (currPlanning.transport_limit && transportExpenses > currPlanning.transport_limit) {
        const key = `category-limit-exceeded_Transporte_${params.selectedMonth}_${params.selectedYear}`;
        list.push({
          id: `alert-cat-limit-transport`,
          alertKey: key,
          type: 'category-limit-exceeded',
          severity: 'warning',
          title: lang === 'PT' ? 'Gasto acima do limite em categoria' : lang === 'DE' ? 'Ausgabe über Limit' : 'Spesa além do limite',
          message: lang === 'PT'
            ? `Gasto acima do limite em Transporte/Combustível: ${formatEuro(transportExpenses)} / limite: ${formatEuro(currPlanning.transport_limit)}.`
            : lang === 'DE'
              ? `Ausgabe über dem Limit in Transporte/Combustível: ${formatEuro(transportExpenses)} / Limit: ${formatEuro(currPlanning.transport_limit)}.`
              : `Spesa sopra il limite in Transporte/Combustível: ${formatEuro(transportExpenses)} / limite: ${formatEuro(currPlanning.transport_limit)}.`,
          amount: transportExpenses,
          month: parseInt(params.selectedMonth),
          year: parseInt(params.selectedYear),
          createdAt: new Date().toISOString(),
          dismissible: true
        });
      }

      // Criança / Filho
      const kidsExpenses = currentMonthExp.filter(e => e.category === 'Criança' || e.category === 'Filho').reduce((sum, e) => sum + e.amount, 0);
      if (currPlanning.family_kids_limit && kidsExpenses > currPlanning.family_kids_limit) {
        const key = `category-limit-exceeded_Crianca_${params.selectedMonth}_${params.selectedYear}`;
        list.push({
          id: `alert-cat-limit-kids`,
          alertKey: key,
          type: 'category-limit-exceeded',
          severity: 'warning',
          title: lang === 'PT' ? 'Gasto acima do limite em categoria' : lang === 'DE' ? 'Ausgabe über Limit' : 'Spesa além do limite',
          message: lang === 'PT'
            ? `Gasto acima do limite em Criança/Filho: ${formatEuro(kidsExpenses)} / limite: ${formatEuro(currPlanning.family_kids_limit)}.`
            : lang === 'DE'
              ? `Ausgabe über dem Limit in Familie/Kinder: ${formatEuro(kidsExpenses)} / Limit: ${formatEuro(currPlanning.family_kids_limit)}.`
              : `Spesa sopra il limite in Crianza/Filgli: ${formatEuro(kidsExpenses)} / limite: ${formatEuro(currPlanning.family_kids_limit)}.`,
          amount: kidsExpenses,
          month: parseInt(params.selectedMonth),
          year: parseInt(params.selectedYear),
          createdAt: new Date().toISOString(),
          dismissible: true
        });
      }

      // 13. Despesa variável acima do limite
      const variableExpensesTotal = currentMonthExp.filter(e => e.expense_type === 'variable').reduce((sum, item) => sum + item.amount, 0);
      if (currPlanning.variable_expense_limit && variableExpensesTotal > currPlanning.variable_expense_limit) {
        const key = `variable-limit-exceeded_${params.selectedMonth}_${params.selectedYear}`;
        list.push({
          id: `alert-variable-limit`,
          alertKey: key,
          type: 'variable-limit-exceeded',
          severity: 'warning',
          title: lang === 'PT' ? 'Despesa variável acima do limite' : lang === 'DE' ? 'Variable Ausgaben über Limit' : 'Spese variabili sopra il limite',
          message: lang === 'PT'
            ? `Despesa variável acima do limite: ${formatEuro(currPlanning.variable_expense_limit)} — real: ${formatEuro(variableExpensesTotal)}`
            : lang === 'DE'
              ? `Variable Ausgaben über dem Limit: ${formatEuro(currPlanning.variable_expense_limit)} — Ist: ${formatEuro(variableExpensesTotal)}`
              : `Spese variabili oltre il limite: ${formatEuro(currPlanning.variable_expense_limit)} — reale: ${formatEuro(variableExpensesTotal)}`,
          amount: variableExpensesTotal,
          month: parseInt(params.selectedMonth),
          year: parseInt(params.selectedYear),
          createdAt: new Date().toISOString(),
          dismissible: true
        });
      }
    }

    // 10. Próximo mês ainda não gerado
    let nMonthVal = parseInt(params.selectedMonth) + 1;
    let nYearVal = parseInt(params.selectedYear);
    if (nMonthVal > 12) {
      nMonthVal = 1;
      nYearVal += 1;
    }
    const nMonthStr = nMonthVal.toString().padStart(2, '0');
    const nYearStr = nYearVal.toString();
    const nextPlanningEx = params.plannings.some(p => p.month === nMonthStr && p.year === nYearStr);
    const hasRecur = params.expenses.some(e => e.recurring);

    if (hasRecur && !nextPlanningEx) {
      const key = `next-month-not-generated_${nMonthStr}_${nYearStr}`;
      list.push({
        id: `alert-next-not-generated`,
        alertKey: key,
        type: 'next-month-not-generated',
        severity: 'info',
        title: lang === 'PT' ? 'Próximo mês não gerado' : lang === 'DE' ? 'Nächster Monat nicht erstellt' : 'Mese successivo non generato',
        message: lang === 'PT'
          ? `O próximo mês (${nMonthStr}/${nYearStr}) ainda não foi gerado com os itens recorrentes.`
          : lang === 'DE'
            ? `Der nächste Monat (${nMonthStr}/${nYearStr}) wurde noch nicht mit den wiederkehrenden Einträgen erstellt.`
            : `Il mese successivo (${nMonthStr}/${nYearStr}) non è ancora stato generato con gli elementi ricorrenti.`,
        month: parseInt(nMonthStr),
        year: parseInt(nYearStr),
        createdAt: new Date().toISOString(),
        dismissible: true
      });
    }

    // 11. Possível duplicação detectada
    for (let i = 0; i < currentMonthExp.length; i++) {
      for (let j = i + 1; j < currentMonthExp.length; j++) {
        const expA = currentMonthExp[i];
        const expB = currentMonthExp[j];
        if (
          expA.id !== expB.id &&
          expA.category === expB.category &&
          expA.amount === expB.amount &&
          expA.date === expB.date
        ) {
          const key = `possible-duplicate_expense-${expA.id || 'A'}-expense-${expB.id || 'B'}_${params.selectedMonth}_${params.selectedYear}`;
          list.push({
            id: `alert-dup-${expA.id || 'A'}-${expB.id || 'B'}`,
            alertKey: key,
            type: 'possible-duplicate',
            severity: 'warning',
            title: lang === 'PT' ? 'Possível duplicação detectada' : lang === 'DE' ? 'Mögliches Duplikat erkannt' : 'Rilevato possibile duplicato',
            message: lang === 'PT'
              ? `Possível duplicação detectada em ${expA.category}: duas parcelas de ${formatEuro(expA.amount)} no dia ${formatGermanDate(expA.date)}.`
              : lang === 'DE'
                ? `Mögliches Duplikat erkannt in ${expA.category}: zwei Beträge von ${formatEuro(expA.amount)} am ${formatGermanDate(expA.date)}.`
                : `Rilevato possibile duplicato in ${expA.category}: due importi di ${formatEuro(expA.amount)} il ${formatGermanDate(expA.date)}.`,
            amount: expA.amount,
            relatedItemId: expA.id,
            relatedItemType: 'expense',
            month: parseInt(params.selectedMonth),
            year: parseInt(params.selectedYear),
            createdAt: new Date().toISOString(),
            dismissible: true
          });
        }
      }
    }

    return deduplicateAlerts(list);
  }

  // Related item routing
  const handleViewRelatedItem = (relatedItemId: string, relatedItemType: string) => {
    setIsExpenseModalOpen(false);
    setIsEntryModalOpen(false);
    setIsBenefitModalOpen(false);
    setIsPlanningModalOpen(false);
    setIsGoalModalOpen(false);

    if (relatedItemType === 'expense') {
      const item = expenses.find(e => e.id === relatedItemId);
      if (item) {
        setExpenseForm({
          date: item.date,
          expense_type: item.expense_type,
          category: item.category,
          description: item.description,
          amount: item.amount,
          person_responsible: item.person_responsible,
          payment_method: item.payment_method,
          status: item.status,
          due_date: item.due_date,
          paid_date: item.paid_date,
          notes: item.notes,
          recurring: item.recurring,
          loan_id: item.loan_id || ''
        });
        setSelectedExpenseId(item.id || null);
        setActiveSubTab('expenses');
        setIsExpenseModalOpen(true);
      }
    } else if (relatedItemType === 'income') {
      const item = entries.find(e => e.id === relatedItemId);
      if (item) {
        setEntryForm({
          date: item.date,
          type: item.type,
          person_name: item.person_name,
          category: item.category,
          description: item.description,
          netto: item.netto,
          brutto: item.brutto,
          origin: item.origin,
          status: item.status,
          expected_date: item.expected_date,
          received_date: item.received_date,
          notes: item.notes
        });
        setSelectedEntryId(item.id || null);
        setActiveSubTab('entries');
        setIsEntryModalOpen(true);
      }
    } else if (relatedItemType === 'benefit') {
      const item = benefits.find(b => b.id === relatedItemId);
      if (item) {
        setBenefitForm({
          name: item.name,
          person_related: item.person_related,
          expected_amount: item.expected_amount,
          received_amount: item.received_amount,
          expected_date: item.expected_date,
          received_date: item.received_date,
          frequency: item.frequency,
          status: item.status,
          payer_org: item.payer_org,
          notes: item.notes
        });
        setSelectedBenefitId(item.id || null);
        setActiveSubTab('benefits');
        setIsBenefitModalOpen(true);
      }
    } else if (relatedItemType === 'goal') {
      const item = goals.find(g => g.id === relatedItemId);
      if (item) {
        setGoalForm({
          name: item.name,
          target_amount: item.target_amount,
          saved_amount: item.saved_amount,
          deadline: item.deadline,
          category: item.category,
          priority: item.priority
        });
        setSelectedGoalId(item.id || null);
        setActiveSubTab('goals');
        setIsGoalModalOpen(true);
      }
    } else if (relatedItemType === 'recurring') {
      setActiveSubTab('expenses');
    }
  };

  useEffect(() => {
    const calculated = generateBudgetAlerts({
      selectedMonth: activeMonthFilter,
      selectedYear: activeYearFilter,
      expenses,
      entries,
      benefits,
      plannings,
      goals
    });
    setAlerts(calculated);
  }, [
    activeMonthFilter,
    activeYearFilter,
    expenses,
    entries,
    benefits,
    plannings,
    goals,
    lang
  ]);

  // Filtered lists for the active month/year state
  const currentMonthEntries = entries.filter(e => {
    const parts = e.date.split('-');
    return parts[0] === activeYearFilter && parts[1] === activeMonthFilter;
  });

  const currentMonthExpenses = expenses.filter(e => {
    const parts = e.date.split('-');
    return parts[0] === activeYearFilter && parts[1] === activeMonthFilter;
  });

  // Displayed list with search terms applied & sorted
  const displayedMonthEntries = currentMonthEntries.filter(e => {
    if (!entriesSearch.trim()) return true;
    const q = entriesSearch.toLowerCase().trim();
    return (
      (e.type && e.type.toLowerCase().includes(q)) ||
      (e.person_name && e.person_name.toLowerCase().includes(q)) ||
      (e.category && e.category.toLowerCase().includes(q)) ||
      (e.description && e.description.toLowerCase().includes(q)) ||
      (e.origin && e.origin.toLowerCase().includes(q))
    );
  }).sort((a, b) => {
    if (entriesSort === 'alphabetical-asc') {
      return (a.description || '').localeCompare(b.description || '');
    }
    if (entriesSort === 'alphabetical-desc') {
      return (b.description || '').localeCompare(a.description || '');
    }
    if (entriesSort === 'value-asc') {
      return a.brutto - b.brutto;
    }
    if (entriesSort === 'value-desc') {
      return b.brutto - a.brutto;
    }
    if (entriesSort === 'date-asc') {
      return a.date.localeCompare(b.date);
    }
    if (entriesSort === 'date-desc') {
      return b.date.localeCompare(a.date);
    }
    return 0;
  });

  const displayedMonthExpenses = currentMonthExpenses.filter(e => {
    // Apply payment status filter
    if (expenseStatusFilter === 'paid') {
      if (e.status !== 'Pago') return false;
    } else if (expenseStatusFilter === 'unpaid') {
      if (e.status === 'Pago') return false;
    }

    if (!expensesSearch.trim()) return true;
    const q = expensesSearch.toLowerCase().trim();
    return (
      (e.category && e.category.toLowerCase().includes(q)) ||
      (e.description && e.description.toLowerCase().includes(q)) ||
      (e.person_responsible && e.person_responsible.toLowerCase().includes(q)) ||
      (e.payment_method && e.payment_method.toLowerCase().includes(q)) ||
      (e.notes && e.notes.toLowerCase().includes(q))
    );
  }).sort((a, b) => {
    if (expensesSort === 'alphabetical-asc') {
      return (a.description || '').localeCompare(b.description || '');
    }
    if (expensesSort === 'alphabetical-desc') {
      return (b.description || '').localeCompare(a.description || '');
    }
    if (expensesSort === 'value-asc') {
      return a.amount - b.amount;
    }
    if (expensesSort === 'value-desc') {
      return b.amount - a.amount;
    }
    if (expensesSort === 'date-asc') {
      return a.date.localeCompare(b.date);
    }
    if (expensesSort === 'date-desc') {
      return b.date.localeCompare(a.date);
    }
    if (expensesSort === 'type-asc') {
      const valA = a.expense_type === 'fixed' ? 0 : 1;
      const valB = b.expense_type === 'fixed' ? 0 : 1;
      return valA - valB;
    }
    if (expensesSort === 'type-desc') {
      const valA = a.expense_type === 'fixed' ? 0 : 1;
      const valB = b.expense_type === 'fixed' ? 0 : 1;
      return valB - valA;
    }
    return 0;
  });

  // Planning Configuration
  const currentPlanning = plannings.find(p => p.month === activeMonthFilter && p.year === activeYearFilter);
  const isMonthClosed = currentPlanning?.is_closed || false;

  // Smart calculations
  const totalInflow = currentMonthEntries.reduce((sum, item) => sum + item.brutto, 0);
  const totalOutflow = currentMonthExpenses.reduce((sum, item) => sum + item.amount, 0);
  const totalPaidExpenses = currentMonthExpenses.filter(e => e.status === 'Pago').reduce((sum, item) => sum + item.amount, 0);
  const totalUnpaidExpenses = currentMonthExpenses.filter(e => e.status !== 'Pago').reduce((sum, item) => sum + item.amount, 0);
  const netSavings = totalInflow - totalOutflow;
  
  const fixedExpensesTotal = currentMonthExpenses.filter(e => e.expense_type === 'fixed').reduce((sum, item) => sum + item.amount, 0);
  const variableExpensesTotal = currentMonthExpenses.filter(e => e.expense_type === 'variable').reduce((sum, item) => sum + item.amount, 0);
  const totalBenefitsReceived = benefits.filter(b => {
    // Only benefits receiving within current filter month/year
    const parts = b.received_date?.split('-');
    return b.status === 'Recebido' && parts && parts[0] === activeYearFilter && parts[1] === activeMonthFilter;
  }).reduce((sum, b) => sum + b.received_amount, 0);

  const targetSavingsGoal = currentPlanning?.savings_goal || 0;
  const savingsPercent = targetSavingsGoal > 0 ? Math.min(Math.round((netSavings / targetSavingsGoal) * 100), 200) : 0;

  // Detect soon felling bill
  const nextUpBills = currentMonthExpenses
    .filter(e => e.status !== 'Pago' && e.due_date)
    .sort((a, b) => a.due_date.localeCompare(b.due_date));
  const nextDueExpense = nextUpBills.length > 0 ? nextUpBills[0] : null;

  // Active Insights automatic generation list
  const insights: string[] = [];
  if (lang === 'PT') {
    insights.push(`Neste mês, a família teve entradas totais de ${formatValue(totalInflow)}.`);
    insights.push(`As despesas totais foram de ${formatValue(totalOutflow)}.`);
    insights.push(`O saldo final líquido do mês é de ${formatValue(netSavings)}.`);
    
    const largestInflow = currentMonthEntries.length > 0 ? [...currentMonthEntries].sort((a,b)=>b.brutto - a.brutto)[0] : null;
    if (largestInflow) insights.push(`A maior fonte de entrada de recursos registrada foi: ${largestInflow.type} (${largestInflow.person_name}) - ${formatValue(largestInflow.brutto)}.`);
    
    const largestOutflow = currentMonthExpenses.length > 0 ? [...currentMonthExpenses].sort((a,b)=>b.amount - a.amount)[0] : null;
    if (largestOutflow) insights.push(`O maior gasto identificado foi: ${largestOutflow.category} (${largestOutflow.description || ''}) - ${formatValue(largestOutflow.amount)}.`);
    
    if (totalBenefitsReceived > 0) insights.push(`O total recebido em benefícios estatais e sociais no mês foi de ${formatValue(totalBenefitsReceived)}.`);
    if (targetSavingsGoal > 0) insights.push(`A meta de economia para este período foi de ${formatValue(targetSavingsGoal)}, na qual foi atingida em ${savingsPercent}%.`);

    const pendVal = currentMonthExpenses.filter(e => e.status === 'Pendente' || e.status === 'A vencer').length;
    if (pendVal > 0) insights.push(`Houve ${pendVal} contas pendentes ou aguardando pagamento para o fechamento parcial.`);
    if (totalPaidExpenses > 0) insights.push(`Já foi pago um montante de ${formatValue(totalPaidExpenses)} em despesas este mês.`);
    if (totalUnpaidExpenses > 0) insights.push(`Ainda restam ${formatValue(totalUnpaidExpenses)} em despesas pendentes para pagar.`);
    
    if (currentPlanning && variableExpensesTotal > currentPlanning.variable_expense_limit) {
      insights.push(`⚠️ ATENÇÃO: As despesas variáveis (${formatValue(variableExpensesTotal)}) superaram o limite estipulado de ${formatValue(currentPlanning.variable_expense_limit)}!`);
    }
  } else if (lang === 'DE') {
    insights.push(`In diesem Monat verzeichnete die Familie Gesamteinnahmen von ${formatValue(totalInflow)}.`);
    insights.push(`Die Gesamtausgaben beliefen sich auf ${formatValue(totalOutflow)}.`);
    insights.push(`Der endgültige Netto-Saldo beträgt ${formatValue(netSavings)}.`);
    
    if (totalBenefitsReceived > 0) insights.push(`Die erhaltenen Sozialleistungen betrugen insgesamt ${formatValue(totalBenefitsReceived)}.`);
    if (targetSavingsGoal > 0) insights.push(`Das Sparziel von ${formatValue(targetSavingsGoal)} wurde zu ${savingsPercent}% erreicht.`);
  } else {
    insights.push(`In questo mese, la famiglia ha ottenuto entrate totali per ${formatValue(totalInflow)}.`);
    insights.push(`Le spese totali sono state pari a ${formatValue(totalOutflow)}.`);
    insights.push(`Il saldo netto finale del mese è ${formatValue(netSavings)}.`);
    
    if (totalBenefitsReceived > 0) {
      insights.push(`L'importo totale dei benefici ricevuti nel mese è stato di ${formatValue(totalBenefitsReceived)}.`);
    }
  }

  // Legacy inline alerts list replaced for new state-of-the-art BudgetAlert system
  const smartNotifications: string[] = [];

  // Categorial Expenses Aggregation (For Charts)
  const expCategoriesMap: { [key: string]: number } = {};
  currentMonthExpenses.forEach(e => {
    expCategoriesMap[e.category] = (expCategoriesMap[e.category] || 0) + e.amount;
  });
  const chartCategoryData = Object.keys(expCategoriesMap).map(cat => ({
    label: cat,
    value: expCategoriesMap[cat]
  })).sort((a,b)=>b.value - a.value);

  // Incomes Sources Aggregation (For Charts)
  const incTypesMap: { [key: string]: number } = {};
  currentMonthEntries.forEach(e => {
    incTypesMap[e.type] = (incTypesMap[e.type] || 0) + e.brutto;
  });
  const chartIncomeData = Object.keys(incTypesMap).map(type => ({
    label: type,
    value: incTypesMap[type]
  })).sort((a,b)=>b.value - a.value);

  // Core Mutation actions
  const saveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isMonthClosed) {
      alert(t.month_closed_alert);
      return;
    }
    try {
      const headers = getHeaders();
      const method = selectedEntryId ? 'PUT' : 'POST';
      const endpoint = selectedEntryId ? `/api/admin/family-entries/${selectedEntryId}` : '/api/admin/family-entries';

      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify(entryForm)
      });

      if (res.ok) {
        setIsEntryModalOpen(false);
        setSelectedEntryId(null);
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const saveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isMonthClosed) {
      alert(t.month_closed_alert);
      return;
    }
    try {
      const headers = getHeaders();
      const method = selectedExpenseId ? 'PUT' : 'POST';
      const endpoint = selectedExpenseId ? `/api/admin/family-expenses/${selectedExpenseId}` : '/api/admin/family-expenses';

      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify(expenseForm)
      });

      if (res.ok) {
        // If saveAsTemplate is toggled on, create template in DB too
        if (saveAsTemplate && !selectedExpenseId) {
          const dueDayNum = parseInt(expenseForm.date.split('-')[2]) || 10;
          await fetch('/api/admin/family-expense-templates', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              name: expenseForm.description || expenseForm.category,
              category: expenseForm.category,
              defaultAmount: expenseForm.amount,
              defaultPaymentMethod: expenseForm.payment_method,
              defaultResponsiblePerson: expenseForm.person_responsible,
              defaultDueDay: dueDayNum,
              isRecurring: expenseForm.recurring,
              frequency: 'monthly',
              notes: expenseForm.notes,
              usageCount: 1
            })
          });
        }

        setIsExpenseModalOpen(false);
        setSelectedExpenseId(null);
        setSaveAsTemplate(false);
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleExpenseStatus = async (item: FamilyExpense) => {
    if (isMonthClosed) {
      alert(t.month_closed_alert);
      return;
    }
    try {
      const newStatus = item.status === 'Pago' ? 'Pendente' : 'Pago';
      const headers = getHeaders();
      const res = await fetch(`/api/admin/family-expenses/${item.id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          ...item,
          status: newStatus
        })
      });
      if (res.ok) {
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBulkStatusChange = async (newStatus: 'Pago' | 'Pendente') => {
    if (isMonthClosed) {
      alert(t.month_closed_alert);
      return;
    }
    try {
      const headers = getHeaders();
      const promises = bulkSelectedExpenseIds.map(async id => {
        const item = expenses.find(e => e.id === id);
        if (item) {
          return fetch(`/api/admin/family-expenses/${id}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify({ ...item, status: newStatus })
          });
        }
      });
      await Promise.all(promises);
      setBulkSelectedExpenseIds([]);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  // ==================== TEMPLATE & COPY OPERATIONS ====================
  // Save or edit template manually
  const saveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = getHeaders();
      const method = selectedTemplateId ? 'PUT' : 'POST';
      const endpoint = selectedTemplateId 
        ? `/api/admin/family-expense-templates/${selectedTemplateId}` 
        : '/api/admin/family-expense-templates';

      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify(templateForm)
      });

      if (res.ok) {
        setIsTemplateModalOpen(false);
        setSelectedTemplateId(null);
        setTemplateForm({
          name: '',
          category: 'Supermercado',
          defaultAmount: 0,
          defaultPaymentMethod: 'Cartão',
          defaultResponsiblePerson: '',
          defaultDueDay: 10,
          isRecurring: false,
          frequency: 'monthly',
          notes: '',
          usageCount: 0
        });
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteTemplate = async (id: string) => {
    if (!confirm(t.confirm_delete)) return;
    try {
      const headers = getHeaders();
      const res = await fetch(`/api/admin/family-expense-templates/${id}`, {
        method: 'DELETE',
        headers
      });
      if (res.ok) {
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const duplicateTemplate = async (temp: ExpenseTemplate) => {
    try {
      const headers = getHeaders();
      const res = await fetch('/api/admin/family-expense-templates', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          ...temp,
          name: `${temp.name} (Cópia)`,
          usageCount: 0,
          id: undefined
        })
      });
      if (res.ok) {
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const useTemplate = (temp: ExpenseTemplate) => {
    const dueDayStr = temp.defaultDueDay.toString().padStart(2, '0');
    const targetDate = `${activeYearFilter}-${activeMonthFilter}-${dueDayStr}`;
    
    setExpenseForm({
      date: targetDate,
      expense_type: (temp.category === 'Aluguel' || temp.category === 'Internet' || temp.category === 'Celular') ? 'fixed' : 'variable',
      category: temp.category,
      description: temp.name,
      amount: temp.defaultAmount,
      person_responsible: temp.defaultResponsiblePerson,
      payment_method: temp.defaultPaymentMethod,
      status: 'A vencer',
      due_date: targetDate,
      paid_date: targetDate,
      notes: temp.notes || '',
      recurring: temp.isRecurring,
      loan_id: ''
    });
    
    if (temp.id) {
      fetch(`/api/admin/family-expense-templates/${temp.id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({
          ...temp,
          usageCount: (temp.usageCount || 0) + 1,
          lastUsedAt: new Date().toISOString()
        })
      }).catch(console.error);
    }

    setSelectedExpenseId(null);
    setIsExpenseModalOpen(true);
  };

  // Helper to calculate previous month & year
  const getPrevMonthAndYear = (monthStr: string, yearStr: string) => {
    const m = parseInt(monthStr, 10);
    const y = parseInt(yearStr, 10);
    if (m === 1) {
      return { month: '12', year: (y - 1).toString() };
    } else {
      return { month: (m - 1).toString().padStart(2, '0'), year: y.toString() };
    }
  };

  // Pre-load items of previous month for checklist selecciones
  const openCopyModal = () => {
    const prev = getPrevMonthAndYear(activeMonthFilter, activeYearFilter);
    setCopySourceMonth(prev.month);
    setCopySourceYear(prev.year);
    
    const sourceEx = expenses.filter(e => {
      const parts = e.date?.split('-');
      return parts && parts[0] === prev.year && parts[1] === prev.month;
    });
    
    const sourceEnt = entries.filter(e => {
      const parts = e.date?.split('-');
      return parts && parts[0] === prev.year && parts[1] === prev.month;
    });

    const sourceBen = benefits.filter(b => {
      const parts = (b.expected_date || b.received_date || b.created_at || '')?.split('-');
      return parts && parts[0] === prev.year && parts[1] === prev.month;
    });

    setSourceExpenses(sourceEx);
    setSourceEntries(sourceEnt);
    setSourceBenefits(sourceBen);

    setSelectedSourceExpenseIds(sourceEx.map(e => e.id!));
    setSelectedSourceEntryIds(sourceEnt.map(e => e.id!));
    setSelectedSourceBenefitIds(sourceBen.map(b => b.id!));

    setIsCopyModalOpen(true);
  };

  // Resolve target date to safe month boundaries
  const resolveTargetDateVal = (originalDate: string | undefined, targetMonth: string, targetYear: string) => {
    if (!originalDate) return `${targetYear}-${targetMonth}-10`;
    const parts = originalDate.split('-');
    let day = parts[2] || '10';
    let d = parseInt(day, 10);
    const m = parseInt(targetMonth, 10);
    const y = parseInt(targetYear, 10);
    const lastDay = new Date(y, m, 0).getDate();
    if (d > lastDay) {
      day = lastDay.toString().padStart(2, '0');
    }
    return `${targetYear}-${targetMonth}-${day}`;
  };

  // Main copy operation
  const copyPreviousMonthData = async () => {
    if (isMonthClosed) {
      alert(t.month_closed_alert);
      return;
    }

    setIsLoading(true);
    try {
      const headers = getHeaders();
      let createdCount = 0;
      let skippedCount = 0;
      let replacedCount = 0;

      // 1. Copy Planning limits
      if (copyOptions.copyPlannings) {
        const sourcePlanning = plannings.find(p => p.month === copySourceMonth && p.year === copySourceYear);
        const targetPlanning = plannings.find(p => p.month === activeMonthFilter && p.year === activeYearFilter);
        
        if (sourcePlanning && !targetPlanning) {
          await fetch('/api/admin/family-plannings', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              month: activeMonthFilter,
              year: activeYearFilter,
              variable_expense_limit: sourcePlanning.variable_expense_limit,
              supermarket_limit: sourcePlanning.supermarket_limit,
              leisure_limit: sourcePlanning.leisure_limit,
              transport_limit: sourcePlanning.transport_limit,
              family_kids_limit: sourcePlanning.family_kids_limit,
              savings_goal: sourcePlanning.savings_goal,
              expected_savings: sourcePlanning.expected_savings,
              is_closed: false
            })
          });
        }
      }

      // Conflict/duplication prevention helper
      const isDuplicateExpense = (newEx: Partial<FamilyExpense>) => {
        return expenses.some(ex => {
          const parts = ex.date?.split('-');
          const samePeriod = parts && parts[0] === activeYearFilter && parts[1] === activeMonthFilter;
          return samePeriod && 
            ex.category === newEx.category && 
            ex.amount === newEx.amount && 
            (ex.description || '') === (newEx.description || '');
        });
      };

      const getExistingExpenseId = (newEx: Partial<FamilyExpense>) => {
        const found = expenses.find(ex => {
          const parts = ex.date?.split('-');
          const samePeriod = parts && parts[0] === activeYearFilter && parts[1] === activeMonthFilter;
          return samePeriod && 
            ex.category === newEx.category && 
            ex.amount === newEx.amount && 
            (ex.description || '') === (newEx.description || '');
        });
        return found?.id || null;
      };

      // 2. Process Expenses
      for (const item of sourceExpenses) {
        if (!selectedSourceExpenseIds.includes(item.id!)) continue;

        if (item.expense_type === 'fixed' && !copyOptions.copyFixed) continue;
        if (item.expense_type === 'variable' && !copyOptions.copyVariable) continue;
        
        // Decide status
        let targetStatus = item.status;
        if (copyOptions.statusMode === 'due') targetStatus = 'A vencer';
        else if (copyOptions.statusMode === 'pending') targetStatus = 'Pendente';
        else if (copyOptions.statusMode === 'paid') targetStatus = 'Pago';

        const targetDate = resolveTargetDateVal(item.date, activeMonthFilter, activeYearFilter);

        const newExpenseData: Omit<FamilyExpense, 'id'> = {
          date: targetDate,
          expense_type: item.expense_type,
          category: item.category,
          description: item.description,
          amount: item.amount,
          person_responsible: item.person_responsible,
          payment_method: item.payment_method,
          status: targetStatus,
          due_date: targetDate,
          paid_date: targetStatus === 'Pago' ? targetDate : '',
          notes: item.notes || '',
          recurring: item.recurring
        };

        if (isDuplicateExpense(newExpenseData)) {
          if (copyOptions.duplicationMode === 'skip') {
            skippedCount++;
            continue;
          } else if (copyOptions.duplicationMode === 'replace') {
            const existingId = getExistingExpenseId(newExpenseData);
            if (existingId) {
              await fetch(`/api/admin/family-expenses/${existingId}`, { method: 'DELETE', headers });
              replacedCount++;
            }
          }
        }

        await fetch('/api/admin/family-expenses', {
          method: 'POST',
          headers,
          body: JSON.stringify(newExpenseData)
        });
        createdCount++;
      }

      // 3. Process Incomes
      if (copyOptions.copyEntries) {
        for (const item of sourceEntries) {
          if (!selectedSourceEntryIds.includes(item.id!)) continue;
          
          const targetDate = resolveTargetDateVal(item.date, activeMonthFilter, activeYearFilter);
          const newEntryData: Omit<FamilyEntry, 'id'> = {
            date: targetDate,
            type: item.type,
            person_name: item.person_name,
            category: item.category,
            description: item.description,
            netto: item.netto,
            brutto: item.brutto,
            origin: item.origin,
            status: item.status,
            expected_date: targetDate,
            received_date: item.status === 'Recebido' ? targetDate : '',
            notes: item.notes || ''
          };

          const isDupEntry = entries.some(ent => {
            const parts = ent.date?.split('-');
            const samePeriod = parts && parts[0] === activeYearFilter && parts[1] === activeMonthFilter;
            return samePeriod && ent.type === item.type && ent.brutto === item.brutto;
          });

          if (isDupEntry) {
            if (copyOptions.duplicationMode === 'skip') continue;
            else if (copyOptions.duplicationMode === 'replace') {
              const existing = entries.find(ent => {
                const parts = ent.date?.split('-');
                return parts && parts[0] === activeYearFilter && parts[1] === activeMonthFilter && ent.type === item.type && ent.brutto === item.brutto;
              });
              if (existing?.id) {
                await fetch(`/api/admin/family-entries/${existing.id}`, { method: 'DELETE', headers });
              }
            }
          }

          await fetch('/api/admin/family-entries', {
            method: 'POST',
            headers,
            body: JSON.stringify(newEntryData)
          });
        }
      }

      // 4. Process Benefits
      if (copyOptions.copyBenefits) {
        for (const item of sourceBenefits) {
          if (!selectedSourceBenefitIds.includes(item.id!)) continue;
          
          const targetDate = resolveTargetDateVal(item.expected_date || item.received_date || '', activeMonthFilter, activeYearFilter);
          const newBenefitData: Omit<FamilyBenefit, 'id'> = {
            name: item.name,
            person_related: item.person_related,
            expected_amount: item.expected_amount,
            received_amount: item.received_amount,
            expected_date: targetDate,
            received_date: item.status === 'Recebido' ? targetDate : '',
            frequency: item.frequency,
            status: item.status,
            payer_org: item.payer_org,
            notes: item.notes || ''
          };

          const isDupBen = benefits.some(ben => {
            const parts = (ben.expected_date || ben.received_date)?.split('-');
            const samePeriod = parts && parts[0] === activeYearFilter && parts[1] === activeMonthFilter;
            return samePeriod && ben.name === item.name && ben.expected_amount === item.expected_amount;
          });

          if (isDupBen) {
            if (copyOptions.duplicationMode === 'skip') continue;
            else if (copyOptions.duplicationMode === 'replace') {
              const existing = benefits.find(ben => {
                const parts = (ben.expected_date || ben.received_date)?.split('-');
                return parts && parts[0] === activeYearFilter && parts[1] === activeMonthFilter && ben.name === item.name && ben.expected_amount === item.expected_amount;
              });
              if (existing?.id) {
                await fetch(`/api/admin/family-benefits/${existing.id}`, { method: 'DELETE', headers });
              }
            }
          }

          await fetch('/api/admin/family-benefits', {
            method: 'POST',
            headers,
            body: JSON.stringify(newBenefitData)
          });
        }
      }

      // 5. Save logs
      await fetch('/api/admin/family-alteration-logs', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          entityType: 'expense',
          entityId: 'multi-copy',
          action: 'create',
          description: `Cópia em lote realizada do período ${copySourceMonth}/${copySourceYear} para ${activeMonthFilter}/${activeYearFilter}. Geradas: ${createdCount}, Ignoradas/Duplicadas: ${skippedCount}, Substituídas: ${replacedCount}.`,
          timestamp: new Date().toISOString()
        })
      });

      setIsCopyModalOpen(false);
      loadData();
      
      const successMsg = lang === 'PT' 
        ? `Cópia em lote concluída! Criados: ${createdCount}, Ignorados: ${skippedCount}, Substituídos: ${replacedCount}.`
        : lang === 'DE'
          ? `Kopiervorgang beendet! Erstellt: ${createdCount}, Ignoriert: ${skippedCount}, Ersetzt: ${replacedCount}.`
          : `Copia completata! Creati: ${createdCount}, Ignorati: ${skippedCount}, Sostituiti: ${replacedCount}.`;
      alert(successMsg);

    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Autocomplete suggestions triggers
  const handleDescriptionChange = (text: string) => {
    setExpenseForm({ ...expenseForm, description: text });
    if (!text.trim()) {
      setDescSuggestions([]);
      setShowSuggestionsList(false);
      return;
    }

    const suggestionsMap = new Map<string, any>();

    // Add Templates match
    expenseTemplates.forEach(temp => {
      if (temp.name.toLowerCase().includes(text.toLowerCase())) {
        suggestionsMap.set(temp.name.toLowerCase(), {
          description: temp.name,
          category: temp.category,
          amount: temp.defaultAmount,
          person_responsible: temp.defaultResponsiblePerson,
          payment_method: temp.defaultPaymentMethod,
          isTemplate: true,
          notes: temp.notes || '',
          recurring: temp.isRecurring
        });
      }
    });

    // Add Historical expenses match
    expenses.forEach(ex => {
      const label = ex.description || ex.category;
      if (label && label.toLowerCase().includes(text.toLowerCase())) {
        const key = label.toLowerCase();
        if (!suggestionsMap.has(key)) {
          suggestionsMap.set(key, {
            description: label,
            category: ex.category,
            amount: ex.amount,
            person_responsible: ex.person_responsible,
            payment_method: ex.payment_method,
            isTemplate: false,
            notes: ex.notes || '',
            recurring: ex.recurring
          });
        }
      }
    });

    const list = Array.from(suggestionsMap.values()).slice(0, 5);
    setDescSuggestions(list);
    setShowSuggestionsList(list.length > 0);
  };

  const selectSuggestion = (sug: any) => {
    setExpenseForm(prev => ({
      ...prev,
      description: sug.description,
      category: sug.category,
      amount: sug.amount,
      person_responsible: sug.person_responsible,
      payment_method: sug.payment_method,
      notes: sug.notes,
      recurring: sug.recurring
    }));
    setShowSuggestionsList(false);
  };

  const saveBenefit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = getHeaders();
      const method = selectedBenefitId ? 'PUT' : 'POST';
      const endpoint = selectedBenefitId ? `/api/admin/family-benefits/${selectedBenefitId}` : '/api/admin/family-benefits';

      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify(benefitForm)
      });

      if (res.ok) {
        setIsBenefitModalOpen(false);
        setSelectedBenefitId(null);
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const savePlanning = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = getHeaders();
      const method = selectedPlanningId ? 'PUT' : 'POST';
      const endpoint = selectedPlanningId ? `/api/admin/family-plannings/${selectedPlanningId}` : '/api/admin/family-plannings';

      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify(planningForm)
      });

      if (res.ok) {
        setIsPlanningModalOpen(false);
        setSelectedPlanningId(null);
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleMonthClosure = async () => {
    if (!currentPlanning) {
      alert(lang === 'PT' ? "Configure o planejamento para este mês antes de fechar!" : "Richten Sie zuerst die Planung ein!");
      return;
    }
    const updatedPlanning = {
      ...currentPlanning,
      is_closed: !currentPlanning.is_closed
    };
    try {
      const headers = getHeaders();
      await fetch(`/api/admin/family-plannings/${currentPlanning.id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(updatedPlanning)
      });
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const saveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = getHeaders();
      const method = selectedGoalId ? 'PUT' : 'POST';
      const endpoint = selectedGoalId ? `/api/admin/family-goals/${selectedGoalId}` : '/api/admin/family-goals';

      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify(goalForm)
      });

      if (res.ok) {
        setIsGoalModalOpen(false);
        setSelectedGoalId(null);
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const saveLoan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = getHeaders();
      const method = selectedLoanId ? 'PUT' : 'POST';
      const endpoint = selectedLoanId ? `/api/admin/family-loans/${selectedLoanId}` : '/api/admin/family-loans';

      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify(loanForm)
      });

      if (res.ok) {
        setIsLoanModalOpen(false);
        setSelectedLoanId(null);
        setLoanForm({
          description: '',
          total_amount: 0,
          total_installments: 12,
          paid_installments: 0,
          monthly_payment: 0,
          borrower_or_lender: '',
          category: 'Empréstimo',
          notes: ''
        });
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteLoan = async (id: string) => {
    if (!confirm(t.confirm_delete)) return;
    try {
      const headers = getHeaders();
      const res = await fetch(`/api/admin/family-loans/${id}`, {
        method: 'DELETE',
        headers
      });
      if (res.ok) {
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const saveReservePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = getHeaders();
      const method = selectedReserveId ? 'PUT' : 'POST';
      const endpoint = selectedReserveId ? `/api/admin/family-reserve-plans/${selectedReserveId}` : '/api/admin/family-reserve-plans';

      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify(reserveForm)
      });

      if (res.ok) {
        setIsReserveModalOpen(false);
        setSelectedReserveId(null);
        setReserveForm({
          name: '',
          target_amount: 0,
          current_saved: 0,
          monthly_contribution: 0,
          category: 'house',
          target_date: '',
          notes: ''
        });
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteReservePlan = async (id: string) => {
    if (!confirm(t.confirm_delete)) return;
    try {
      const headers = getHeaders();
      const res = await fetch(`/api/admin/family-reserve-plans/${id}`, {
        method: 'DELETE',
        headers
      });
      if (res.ok) {
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Helper delete functions with confirmation
  const deleteItem = async (type: 'entry' | 'expense' | 'benefit' | 'planning' | 'goal', id: string) => {
    if (isMonthClosed && (type === 'entry' || type === 'expense')) {
      alert(t.month_closed_alert);
      return;
    }
    if (!confirm(t.confirm_delete)) return;
    try {
      const headers = getHeaders();
      const endpointType = type === 'entry' ? 'entries' : `${type}s`;
      const res = await fetch(`/api/admin/family-${endpointType}/${id}`, {
        method: 'DELETE',
        headers
      });
      if (res.ok) {
        if (type === 'entry') {
          setBulkSelectedEntryIds(prev => prev.filter(itemId => itemId !== id));
        } else if (type === 'expense') {
          setBulkSelectedExpenseIds(prev => prev.filter(itemId => itemId !== id));
        }
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBulkDelete = async (type: 'entry' | 'expense') => {
    if (isMonthClosed) {
      alert(t.month_closed_alert);
      return;
    }
    const ids = type === 'entry' ? bulkSelectedEntryIds : bulkSelectedExpenseIds;
    if (ids.length === 0) return;

    const confirmMsg = lang === 'PT' 
      ? `Deseja realmente excluir os ${ids.length} itens selecionados?` 
      : lang === 'DE' 
        ? `Möchten Sie die ${ids.length} ausgewählten Elemente wirklich löschen?` 
        : `Desideri davvero eliminare i ${ids.length} elementi selezionati?`;

    if (!confirm(confirmMsg)) return;

    setIsLoading(true);
    try {
      const headers = getHeaders();
      const endpointType = type === 'entry' ? 'entries' : 'expenses';
      
      await Promise.all(
        ids.map(id => 
          fetch(`/api/admin/family-${endpointType}/${id}`, {
            method: 'DELETE',
            headers
          })
        )
      );

      if (type === 'entry') {
        setBulkSelectedEntryIds([]);
      } else {
        setBulkSelectedExpenseIds([]);
      }
      
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper duplication trigger
  const duplicateEntryItem = async (item: FamilyEntry) => {
    if (isMonthClosed) {
      alert(t.month_closed_alert);
      return;
    }
    if (!confirm(t.confirm_duplicate)) return;
    try {
      const headers = getHeaders();
      const nextMonthDate = new Date(item.date);
      nextMonthDate.setMonth(nextMonthDate.getMonth() + 1);
      
      const payload = {
        ...item,
        date: nextMonthDate.toISOString().substring(0, 10),
        status: 'Previsto'
      };
      delete payload.id;
      delete payload.created_at;
      delete payload.updated_at;

      const res = await fetch('/api/admin/family-entries', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      if (res.ok) loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const duplicateExpenseItem = async (item: FamilyExpense) => {
    if (isMonthClosed) {
      alert(t.month_closed_alert);
      return;
    }
    if (!confirm(t.confirm_duplicate)) return;
    try {
      const headers = getHeaders();
      const nextMonthDate = new Date(item.date);
      nextMonthDate.setMonth(nextMonthDate.getMonth() + 1);

      const payload = {
        ...item,
        date: nextMonthDate.toISOString().substring(0, 10),
        status: 'A vencer'
      };
      delete payload.id;
      delete payload.created_at;
      delete payload.updated_at;

      const res = await fetch('/api/admin/family-expenses', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      if (res.ok) loadData();
    } catch (err) {
      console.error(err);
    }
  };

  // Demo Initial Seeder
  const seedDemoData = async () => {
    const headers = getHeaders();
    setIsLoading(true);
    try {
      // 1. Create family planning helper
      const planPayload: Omit<FamilyPlanning, 'id'> = {
        month: activeMonthFilter,
        year: activeYearFilter,
        expected_income: 4200,
        expected_expense: 3100,
        expected_savings: 1100,
        savings_goal: 1000,
        variable_expense_limit: 800,
        supermarket_limit: 500,
        leisure_limit: 200,
        transport_limit: 150,
        family_kids_limit: 200,
        notes: "Planejamento inicial de testes",
        is_closed: false
      };
      await fetch('/api/admin/family-plannings', { method: 'POST', headers, body: JSON.stringify(planPayload) });

      // 2. Entries
      const demoEntries: Omit<FamilyEntry, 'id'>[] = [
        { date: `${activeYearFilter}-${activeMonthFilter}-01`, type: 'Meu salário', person_name: 'Thayara', category: 'Salário', description: 'Salário principal', netto: 1800, brutto: 2500, origin: 'Empresa', status: 'Recebido', expected_date: '', received_date: '', notes: '' },
        { date: `${activeYearFilter}-${activeMonthFilter}-01`, type: 'Salário do meu marido', person_name: 'Husband', category: 'Salário', description: 'Salário principal marido', netto: 2000, brutto: 2900, origin: 'Empresa', status: 'Recebido', expected_date: '', received_date: '', notes: '' },
        { date: `${activeYearFilter}-${activeMonthFilter}-15`, type: 'Kindergeld', person_name: 'Crianças', category: 'Benefício', description: 'Abono família estatal', netto: 250, brutto: 250, origin: 'Kasse', status: 'Recebido', expected_date: '', received_date: '', notes: '' }
      ];
      for (const e of demoEntries) {
        await fetch('/api/admin/family-entries', { method: 'POST', headers, body: JSON.stringify(e) });
      }

      // 3. Expenses
      const demoExpenses: Omit<FamilyExpense, 'id'>[] = [
        { date: `${activeYearFilter}-${activeMonthFilter}-05`, expense_type: 'fixed', category: 'Aluguel', description: 'Aluguel do apartamento', amount: 1200, person_responsible: 'Família', payment_method: 'Débito automático', status: 'Pago', due_date: '', paid_date: '', notes: '', recurring: true },
        { date: `${activeYearFilter}-${activeMonthFilter}-10`, expense_type: 'fixed', category: 'Internet', description: 'Plano fibra', amount: 45, person_responsible: 'Marido', payment_method: 'Cartão', status: 'Pago', due_date: '', paid_date: '', notes: '', recurring: true },
        { date: `${activeYearFilter}-${activeMonthFilter}-08`, expense_type: 'variable', category: 'Supermercado', description: 'Compras do mês', amount: 350, person_responsible: 'Thayara', payment_method: 'Cartão', status: 'Pago', due_date: '', paid_date: '', notes: '', recurring: false }
      ];
      for (const ex of demoExpenses) {
        await fetch('/api/admin/family-expenses', { method: 'POST', headers, body: JSON.stringify(ex) });
      }

      // 4. Goals
      const demoGoals: Omit<FamilyGoal, 'id'>[] = [
        { name: 'Reserva de Emergência', target_amount: 10000, saved_amount: 4500, deadline: `${activeYearFilter}-12-31`, category: 'Reserva de emergência', priority: 'high' },
        { name: 'Viagem de Verão', target_amount: 3000, saved_amount: 1200, deadline: `${activeYearFilter}-08-15`, category: 'Viagem', priority: 'medium' }
      ];
      for (const g of demoGoals) {
        await fetch('/api/admin/family-goals', { method: 'POST', headers, body: JSON.stringify(g) });
      }

      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* 3-Language Top Selector Bar */}
      <div className="bg-slate-900 text-white rounded-[2rem] p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3">
            <Heart className="text-rose-400 shrink-0" size={28} />
            <h2 className="font-display font-bold text-xl md:text-2xl">{t.title}</h2>
          </div>
          <p className="text-slate-400 text-sm mt-1">{t.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {LANGUAGES.map(option => (
            <button
              key={option.code}
              onClick={() => setLang(option.code)}
              className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                lang === option.code 
                  ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30 ring-2 ring-rose-300' 
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Date & Quick Tools Bar */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <CalendarRange className="text-slate-400" size={20} />
          <div className="flex items-center gap-2">
            <select
              value={activeMonthFilter}
              onChange={(e) => setActiveMonthFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none"
            >
              {t.months.map((m, idx) => (
                <option key={idx} value={(idx + 1).toString().padStart(2, '0')}>{m}</option>
              ))}
            </select>
            <select
              value={activeYearFilter}
              onChange={(e) => setActiveYearFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none"
            >
              {t.years.map((y, idx) => (
                <option key={idx} value={y}>{y}</option>
              ))}
            </select>
          </div>
          {entries.length === 0 && (
            <button
              onClick={seedDemoData}
              className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs py-2 px-4 rounded-xl font-bold flex items-center gap-1.5 transition-all"
            >
              <Sparkles size={14} /> Seed Test Data
            </button>
          )}
        </div>
        
        {/* Month Status indicator & PDF controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleMonthClosure}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
              isMonthClosed 
                ? 'bg-rose-100 text-rose-700 hover:bg-rose-200' 
                : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
            }`}
          >
            {isMonthClosed ? <Lock size={14} /> : <Unlock size={14} />}
            {isMonthClosed ? t.reopen_month : t.close_month}
          </button>
          <button
            onClick={() => generateFamilyPdfReport(currentMonthEntries, currentMonthExpenses, benefits, currentPlanning, goals, loans, reservePlans, activeMonthFilter, activeYearFilter, lang)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all flex items-center gap-2 cursor-pointer font-bold duration-300"
            title={lang === 'PT' ? 'Gerar PDF Completo (Mês Atual)' : lang === 'DE' ? 'Komplett-PDF herunterladen (Aktueller Monat)' : 'Scarica PDF Completo (Mese Corrente)'}
          >
            <Printer size={15} />
            <span className="text-xs">{lang === 'PT' ? 'PDF Geral Mês' : lang === 'DE' ? 'Monats-PDF' : 'PDF Mensile'}</span>
          </button>
          
          <button
            onClick={() => setIsMultiMonthModalOpen(true)}
            className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl transition-all flex items-center gap-2 cursor-pointer font-bold duration-300"
            title={lang === 'PT' ? 'Relatório Consolidado Multi-Meses & Gráficos' : lang === 'DE' ? 'Konsolidierter Bericht (Mehrere Monate)' : 'Analisi Multi-Mese'}
          >
            <TrendingUp size={15} />
            <span className="text-xs">{lang === 'PT' ? 'Consolidar Meses' : lang === 'DE' ? 'Monate konsolidieren' : 'Consolida Mesi'}</span>
          </button>
          <button
            onClick={() => exportToExcel(currentMonthEntries, currentMonthExpenses, benefits, activeMonthFilter, activeYearFilter, lang)}
            className="p-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl transition-all"
            title="Export to XLS"
          >
            <Download size={16} />
          </button>
        </div>
      </div>

      {/* Dynamic State-based Alerts and Notifications Section */}
      {(() => {
        const alertPanelTranslations = {
          PT: {
            title: "Central de Alertas e Notificações Inteligentes",
            dismiss: "Ignorar alerta",
            view_item: "Verificar item",
            show_more: "Ver todos os {count} alertas do mês",
            show_less: "Recolher visualização",
            empty: "Nenhum alerta pendente para este mês!"
          },
          DE: {
            title: "Zentrale für intelligente Warnhinweise",
            dismiss: "Hinweis ausblenden",
            view_item: "Eintrag anzeigen",
            show_more: "Alle {count} Hinweise des Monats anzeigen",
            show_less: "Ansicht reduzieren",
            empty: "Keine ausstehenden Hinweise für diesen Monat!"
          },
          IT: {
            title: "Centro di avvisi e notifiche intelligenti",
            dismiss: "Ignora avviso",
            view_item: "Vedi elemento",
            show_more: "Mostra tutti i {count} avvisi del mese",
            show_less: "Riduci visualizzazione",
            empty: "Nessun avviso in sospeso per questo mese!"
          }
        };

        const alertT = alertPanelTranslations[lang];

        // Filter out manual dismissed alert keys
        const visibleAlerts = alerts.filter(a => !dismissedAlertKeys.includes(a.alertKey));

        if (visibleAlerts.length === 0) return null;

        // Group by severity
        const sortedAlerts = [...visibleAlerts].sort((a, b) => {
          const rankOf = (s: string) => s === 'critical' ? 3 : s === 'warning' ? 2 : 1;
          return rankOf(b.severity) - rankOf(a.severity);
        });

        const initialAlertLimit = 5;
        const displayAlerts = isAlertsExpanded ? sortedAlerts : sortedAlerts.slice(0, initialAlertLimit);
        const remainingCount = sortedAlerts.length - initialAlertLimit;

        return (
          <div className="space-y-3 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm transition-all duration-300">
            <div className="flex items-center justify-between border-b border-slate-50 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-amber-500 animate-pulse animate-duration-1000" />
                <h3 className="text-sm font-semibold text-slate-800">
                  {alertT.title}
                </h3>
              </div>
              <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-650">
                {sortedAlerts.length}
              </span>
            </div>

            <div className="space-y-2">
              {displayAlerts.map((alert) => {
                let cardStyles = "bg-sky-50 border-sky-450 border-l-4 text-sky-900";
                let iconColor = "text-sky-500";
                
                if (alert.severity === 'critical') {
                  cardStyles = "bg-rose-50 border-rose-500 border-l-4 text-rose-950";
                  iconColor = "text-rose-600";
                } else if (alert.severity === 'warning') {
                  cardStyles = "bg-amber-50 border-amber-500 border-l-4 text-amber-950";
                  iconColor = "text-amber-600";
                }

                return (
                  <div
                    key={alert.alertKey}
                    id={`family-alert-card-${alert.alertKey}`}
                    className={`rounded-xl p-3.5 flex items-start justify-between gap-4 transition-all duration-300 hover:shadow-xs border border-y-0 border-r-0 ${cardStyles}`}
                  >
                    <div className="flex gap-3">
                      <AlertTriangle className={`${iconColor} shrink-0 mt-0.5`} size={18} />
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider opacity-75">
                          {alert.title}
                        </p>
                        <p className="text-xs font-semibold leading-relaxed">
                          {alert.message}
                        </p>
                        {alert.relatedItemId && alert.relatedItemType && (
                          <button
                            id={`btn-view-${alert.alertKey}`}
                            onClick={() => handleViewRelatedItem(alert.relatedItemId!, alert.relatedItemType!)}
                            className="inline-flex items-center gap-1.5 mt-1.5 text-[11px] font-bold uppercase tracking-wider underline opacity-75 hover:opacity-100 cursor-pointer text-inherit"
                          >
                            {alertT.view_item}
                          </button>
                        )}
                      </div>
                    </div>

                    <button
                      id={`btn-dismiss-${alert.alertKey}`}
                      onClick={() => setDismissedAlertKeys(prev => [...prev, alert.alertKey])}
                      className="p-1 hover:bg-black/5 opacity-35 hover:opacity-75 rounded-lg transition-all shrink-0 cursor-pointer"
                      title={alertT.dismiss}
                    >
                      <X size={15} />
                    </button>
                  </div>
                );
              })}
            </div>

            {remainingCount > 0 && !isAlertsExpanded && (
              <button
                id="btn-alerts-expand-more"
                onClick={() => setIsAlertsExpanded(true)}
                className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl text-center transition-all cursor-pointer block mt-1"
              >
                {alertT.show_more.replace("{count}", sortedAlerts.length.toString())}
              </button>
            )}

            {isAlertsExpanded && sortedAlerts.length > initialAlertLimit && (
              <button
                id="btn-alerts-expand-less"
                onClick={() => setIsAlertsExpanded(false)}
                className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl text-center transition-all cursor-pointer block mt-1"
              >
                {alertT.show_less}
              </button>
            )}
          </div>
        );
      })()}

      {/* IN-SECTION SUBMENU NAVIGATION */}
      <div className="flex flex-wrap gap-1 border-b border-slate-100 pb-2">
        {[
          { id: 'overview', label: t.sub_overview },
          { id: 'entries', label: t.sub_entries },
          { id: 'expenses', label: t.sub_expenses },
          { id: 'payment_status', label: lang === 'PT' ? 'Controle de Pagamentos' : lang === 'DE' ? 'Zahlungskontrolle' : 'Controllo Pagamenti' },
          { id: 'templates', label: lang === 'PT' ? 'Modelos de Despesa' : lang === 'DE' ? 'Vorlagen' : 'Modelli di Spesa' },
          { id: 'benefits', label: t.sub_benefits },
          { id: 'planning', label: t.sub_planning },
          { id: 'goals', label: t.sub_goals },
          { id: 'loans', label: lang === 'PT' ? 'Empréstimos / Dívidas' : lang === 'DE' ? 'Kredite & Schulden' : 'Prestiti e Debiti' },
          { id: 'reserveplans', label: lang === 'PT' ? 'Modelos de Reservas' : lang === 'DE' ? 'Reserven & Kaufplanung' : 'Modelli di Riserva' },
          { id: 'charts', label: t.sub_charts },
          { id: 'calendar', label: t.sub_calendar },
          { id: 'logs', label: t.sub_logs }
        ].map(tb => (
          <button
            key={tb.id}
            onClick={() => setActiveSubTab(tb.id)}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all ${
              activeSubTab === tb.id 
                ? 'bg-slate-800 text-white shadow-md' 
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {/* ==================== 1. OVERVIEW SCREEN ==================== */}
      {activeSubTab === 'overview' && (
        <div className="space-y-8">
          {/* Card KPIs Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Total Entries */}
            <div className="bg-emerald-50/40 border border-emerald-100/30 rounded-3xl p-6 shadow-sm flex items-center gap-4">
              <div className="p-3.5 bg-emerald-500 text-white rounded-2xl">
                <Wallet size={20} />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase block">{t.kpi_total_entries}</span>
                <span className="text-xl font-bold text-slate-800 block font-mono">{formatValue(totalInflow)}</span>
              </div>
            </div>

            {/* Total Expenses */}
            <div className="bg-rose-50/40 border border-rose-100/30 rounded-3xl p-6 shadow-sm flex items-center gap-4">
              <div className="p-3.5 bg-rose-500 text-white rounded-2xl">
                <Receipt size={20} />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase block">{t.kpi_total_expenses}</span>
                <span className="text-xl font-bold text-slate-800 block font-mono">{formatValue(totalOutflow)}</span>
              </div>
            </div>

            {/* Current Balance */}
            <div className={`border rounded-3xl p-6 shadow-sm flex items-center gap-4 ${
              netSavings >= 0 ? 'bg-indigo-50/40 border-indigo-100/30' : 'bg-red-50/40 border-red-100/30'
            }`}>
              <div className={`p-3.5 rounded-2xl text-white ${netSavings >= 0 ? 'bg-indigo-500' : 'bg-red-500'}`}>
                <TrendingUp size={20} />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase block">{t.kpi_current_balance}</span>
                <span className={`text-xl font-bold block font-mono ${netSavings >= 0 ? 'text-indigo-900' : 'text-red-900'}`}>
                  {formatValue(netSavings)}
                </span>
              </div>
            </div>

            {/* Savings Goal progress */}
            <div className="bg-amber-50/40 border border-amber-100/30 rounded-3xl p-6 shadow-sm flex flex-col justify-center">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">{t.kpi_savings_goal}</span>
                <span className="text-xs font-bold text-amber-700 font-mono">{formatValue(targetSavingsGoal)}</span>
              </div>
              <div className="w-full bg-amber-100 rounded-full h-2">
                <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${savingsPercent}%` }} />
              </div>
              <span className="text-[10px] font-bold text-amber-800 block text-right mt-1.5">{savingsPercent}%</span>
            </div>

          </div>

          {/* Status Detalhado das Contas / Despesas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Pago */}
            <div className="bg-emerald-500 rounded-[2rem] p-6 text-white shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-emerald-100 uppercase tracking-wider block">
                  {lang === 'PT' ? 'Deste Mês: Total Pago' : lang === 'DE' ? 'In diesem Monat bezahlt' : 'Di questo mese pagato'}
                </span>
                <span className="text-2xl font-black font-mono mt-1 block">{formatValue(totalPaidExpenses)}</span>
                <span className="text-[10px] font-semibold text-emerald-100 block mt-1.5">
                  {lang === 'PT' ? 'Faturas liquidadas com sucesso' : lang === 'DE' ? 'Erfolgreich bezahlte Rechnungen' : 'Fatture saldate'}
                </span>
              </div>
              <div className="p-3 bg-white/15 text-white rounded-2xl shrink-0"><CheckCircle2 size={22} /></div>
            </div>

            {/* Pendente */}
            <div className="bg-rose-500 rounded-[2rem] p-6 text-white shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-rose-100 uppercase tracking-wider block">
                  {lang === 'PT' ? 'Deste Mês: Total Pendente' : lang === 'DE' ? 'Noch ausstehend' : 'Di questo mese pendente'}
                </span>
                <span className="text-2xl font-black font-mono mt-1 block">{formatValue(totalUnpaidExpenses)}</span>
                <span className="text-[10px] font-semibold text-rose-100 block mt-1.5">
                  {lang === 'PT' ? 'Aguardando pagamento' : lang === 'DE' ? 'Warten auf Zahlung' : 'In attesa di pagamento'}
                </span>
              </div>
              <div className="p-3 bg-white/15 text-white rounded-2xl shrink-0"><AlertTriangle size={22} /></div>
            </div>

            {/* Progresso */}
            <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm flex flex-col justify-center">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    {lang === 'PT' ? 'Progresso de Quitação' : lang === 'DE' ? 'Zahlungsfortschritt' : 'Progresso di pagamento'}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 block mt-0.5">
                    {lang === 'PT' ? 'Percentual pago sobre o total' : lang === 'DE' ? 'Prozentsatz bezahlt' : 'Percentuale pagata'}
                  </span>
                </div>
                <span className="text-lg font-black font-mono text-emerald-600 shrink-0">
                  {totalOutflow > 0 ? Math.round((totalPaidExpenses / totalOutflow) * 100) : 0}%
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${totalOutflow > 0 ? Math.min(Math.round((totalPaidExpenses / totalOutflow) * 100), 100) : 0}%` }} 
                />
              </div>
            </div>
          </div>

          {/* Quick Sub Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl border border-slate-100 p-6 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400">{t.kpi_fixed_expenses}</span>
                <span className="text-lg font-bold text-slate-700 block font-mono mt-0.5">{formatValue(fixedExpensesTotal)}</span>
              </div>
              <div className="p-2 bg-slate-50 text-slate-500 rounded-xl"><Lock size={14} /></div>
            </div>
            <div className="bg-white rounded-3xl border border-slate-100 p-6 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400">{t.kpi_var_expenses}</span>
                <span className="text-lg font-bold text-slate-700 block font-mono mt-0.5">{formatValue(variableExpensesTotal)}</span>
              </div>
              <div className="p-2 bg-slate-50 text-slate-500 rounded-xl"><Unlock size={14} /></div>
            </div>
            <div className="bg-white rounded-3xl border border-slate-100 p-6 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400">{t.kpi_next_due}</span>
                <span className="text-sm font-bold text-rose-600 block mt-0.5 max-w-[150px] truncate">
                  {nextDueExpense ? `${nextDueExpense.category} (${formatValue(nextDueExpense.amount)})` : '—'}
                </span>
              </div>
              <div className="p-2 bg-slate-50 text-slate-500 rounded-xl"><Calendar size={14} /></div>
            </div>
          </div>

          {/* Automatic analysis Section */}
          <div className="bg-slate-900 text-white rounded-[2rem] p-8 shadow-md">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="text-rose-400" size={20} />
              <h3 className="font-display font-semibold text-base">{t.smart_analysis}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {insights.map((ins, index) => (
                <div key={index} className="flex gap-2.5 items-start text-sm text-slate-300">
                  <div className="w-1.5 h-1.5 bg-rose-400 rounded-full mt-2 shrink-0 animate-pulse" />
                  <p className="leading-relaxed">{ins}</p>
                </div>
              ))}
              {insights.length === 0 && (
                <p className="text-slate-400 text-xs">Aguardando lançamentos para análise estatística.</p>
              )}
            </div>
          </div>

        </div>
      )}

      {/* ==================== 2. ENTRIES LIST ==================== */}
      {activeSubTab === 'entries' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="font-display font-semibold text-slate-800 text-base">{t.sub_entries}</h3>
            <div className="flex items-center gap-3">
              {bulkSelectedEntryIds.length > 0 && (
                <button
                  onClick={() => handleBulkDelete('entry')}
                  className="bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold py-2.5 px-4 rounded-2xl transition-all flex items-center gap-1.5 cursor-pointer border border-rose-200"
                >
                  <Trash2 size={14} />
                  {lang === 'PT' ? `Excluir Selecionados (${bulkSelectedEntryIds.length})` : lang === 'DE' ? `Ausgewählte löschen (${bulkSelectedEntryIds.length})` : `Elimina Selezionati (${bulkSelectedEntryIds.length})`}
                </button>
              )}
              <button
                onClick={() => generateEntriesPdf(currentMonthEntries, activeMonthFilter, activeYearFilter, lang)}
                className="bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold py-2.5 px-4 rounded-2xl transition-all flex items-center gap-1.5 cursor-pointer border border-slate-200"
                title="Gerar PDF da Seção"
              >
                <Printer size={14} />
                <span>PDF Seção</span>
              </button>
              <button
                onClick={() => {
                  setSelectedEntryId(null);
                  setEntryForm({
                    date: new Date().toISOString().substring(0, 10),
                    type: 'Meu salário',
                    person_name: '',
                    category: 'Salário',
                    description: '',
                    netto: 0,
                    brutto: 0,
                    origin: '',
                    status: 'Recebido',
                    expected_date: new Date().toISOString().substring(0, 10),
                    received_date: new Date().toISOString().substring(0, 10),
                    notes: ''
                  });
                  setIsEntryModalOpen(true);
                }}
                className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold py-2.5 px-5 rounded-2xl transition-all flex items-center gap-1.5"
              >
                <Plus size={16} /> {t.add_entry}
              </button>
            </div>
          </div>

          {/* Campo de Procurar / Busca */}
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                  <Search size={16} />
                </span>
                <input
                  type="text"
                  placeholder={lang === 'PT' ? 'Filtre entradas por descrição, pessoa, categoria, tipo...' : lang === 'DE' ? 'Einnahmen suchen nach Beschreibung, Person, Kategorie...' : 'Cerca entrate per descrizione, persona, categoria...'}
                  value={entriesSearch}
                  onChange={(e) => setEntriesSearch(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-10 py-2.5 text-xs font-semibold outline-none text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500 transition-all"
                />
                {entriesSearch && (
                  <button
                    onClick={() => setEntriesSearch('')}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 font-bold"
                    title="Limpar pesquisa"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Opções de ordenação */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-slate-400 shrink-0 uppercase tracking-wider">
                  {lang === 'PT' ? 'Organizar por:' : lang === 'DE' ? 'Sortieren nach:' : 'Ordina per:'}
                </span>
                <select
                  value={entriesSort}
                  onChange={(e) => setEntriesSort(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500 transition-all cursor-pointer"
                >
                  <option value="date-asc">{lang === 'PT' ? 'Data (Mais antiga)' : lang === 'DE' ? 'Datum (Älteste)' : 'Data (Più vecchia)'}</option>
                  <option value="date-desc">{lang === 'PT' ? 'Data (Mais recente)' : lang === 'DE' ? 'Datum (Neueste)' : 'Data (Più recente)'}</option>
                  <option value="alphabetical-asc">{lang === 'PT' ? 'Ordem Alfabética (A-Z)' : lang === 'DE' ? 'Alphabetisch (A-Z)' : 'Alfabetico (A-Z)'}</option>
                  <option value="alphabetical-desc">{lang === 'PT' ? 'Ordem Alfabética (Z-A)' : lang === 'DE' ? 'Alphabetisch (Z-A)' : 'Alfabetico (Z-A)'}</option>
                  <option value="value-asc">{lang === 'PT' ? 'Valor (Menor para maior)' : lang === 'DE' ? 'Wert (Aufsteigend)' : 'Valore (Crescente)'}</option>
                  <option value="value-desc">{lang === 'PT' ? 'Valor (Maior para menor)' : lang === 'DE' ? 'Wert (Absteigend)' : 'Valore (Decrescente)'}</option>
                </select>
              </div>
            </div>

            {entriesSearch && (
              <span className="text-[10px] font-bold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100 shadow-sm shrink-0">
                {lang === 'PT' ? `${displayedMonthEntries.length} resultado(s) encontrado(s)` : lang === 'DE' ? `${displayedMonthEntries.length} Ergebnisse gefunden` : `${displayedMonthEntries.length} risultati trovati`}
              </span>
            )}
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-4 px-6 w-12 text-center">
                      <input 
                        type="checkbox" 
                        checked={displayedMonthEntries.length > 0 && bulkSelectedEntryIds.length === displayedMonthEntries.length} 
                        onChange={(e) => {
                          if (e.target.checked) {
                            setBulkSelectedEntryIds(displayedMonthEntries.map(e => e.id || ''));
                          } else {
                            setBulkSelectedEntryIds([]);
                          }
                        }} 
                        className="w-4 h-4 rounded text-rose-500 focus:ring-rose-500 border-slate-300 cursor-pointer" 
                      />
                    </th>
                    <th className="py-4 px-6">{t.date}</th>
                    <th className="py-4 px-6">{t.person}</th>
                    <th className="py-4 px-6">{t.type}</th>
                    <th className="py-4 px-6">{t.category}</th>
                    <th className="py-4 px-6">{t.brutto}</th>
                    <th className="py-4 px-6">{t.status}</th>
                    <th className="py-4 px-6 text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-slate-700 text-xs">
                  {displayedMonthEntries.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-all">
                      <td className="py-4 px-6 w-12 text-center">
                        <input 
                          type="checkbox" 
                          checked={bulkSelectedEntryIds.includes(item.id || '')} 
                          onChange={() => {
                            if (bulkSelectedEntryIds.includes(item.id || '')) {
                              setBulkSelectedEntryIds(bulkSelectedEntryIds.filter(id => id !== item.id));
                            } else {
                              setBulkSelectedEntryIds([...bulkSelectedEntryIds, item.id || '']);
                            }
                          }} 
                          className="w-4 h-4 rounded text-rose-500 focus:ring-rose-500 border-slate-300 cursor-pointer" 
                        />
                      </td>
                      <td className="py-4 px-6 font-semibold">{formatDateString(item.date)}</td>
                      <td className="py-4 px-6">{item.person_name}</td>
                      <td className="py-4 px-6 font-semibold text-slate-900">{item.type}</td>
                      <td className="py-4 px-6">{item.category}</td>
                      <td className="py-4 px-6 font-mono font-bold text-emerald-600">{formatValue(item.brutto)}</td>
                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          item.status === 'Recebido' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => duplicateEntryItem(item)}
                          className="p-1.5 hover:bg-slate-100 rounded text-slate-500"
                          title={t.duplicate}
                        >
                          <Repeat size={14} />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedEntryId(item.id || null);
                            setEntryForm({ ...item });
                            setIsEntryModalOpen(true);
                          }}
                          className="p-1.5 hover:bg-blue-50 text-blue-500 rounded"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => deleteItem('entry', item.id || '')}
                          className="p-1.5 hover:bg-rose-50 text-rose-500 rounded"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {currentMonthEntries.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400 font-medium">
                        Nenhum registro de entrada para este mês.
                      </td>
                    </tr>
                  )}
                  {currentMonthEntries.length > 0 && displayedMonthEntries.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400 font-medium font-semibold text-slate-500 bg-slate-50/20">
                        {lang === 'PT' ? 'Nenhum resultado encontrado para a sua busca de entradas.' : lang === 'DE' ? 'Keine Ergebnisse für Ihre Suche nach Einnahmen gefunden.' : 'Nessun risultato trovato per la ricerca entrate.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 3. EXPENSES LIST ==================== */}
      {activeSubTab === 'expenses' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="font-display font-semibold text-slate-800 text-base">{t.sub_expenses}</h3>
            <div className="flex items-center gap-3">
              {bulkSelectedExpenseIds.length > 0 && (
                <>
                  <button
                    onClick={() => handleBulkStatusChange('Pago')}
                    className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 text-xs font-bold py-2.5 px-4 rounded-2xl transition-all flex items-center gap-1.5 cursor-pointer border border-emerald-200"
                  >
                    <CheckCircle2 size={14} />
                    {lang === 'PT' ? `Marcar como Pago (${bulkSelectedExpenseIds.length})` : lang === 'DE' ? `Als bezahlt markieren (${bulkSelectedExpenseIds.length})` : `Segna come pagato (${bulkSelectedExpenseIds.length})`}
                  </button>
                  <button
                    onClick={() => handleBulkStatusChange('Pendente')}
                    className="bg-amber-50 hover:bg-amber-100 text-amber-600 text-xs font-bold py-2.5 px-4 rounded-2xl transition-all flex items-center gap-1.5 cursor-pointer border border-amber-200"
                  >
                    <AlertTriangle size={14} />
                    {lang === 'PT' ? `Marcar como Pendente (${bulkSelectedExpenseIds.length})` : lang === 'DE' ? `Als ausstehend markieren (${bulkSelectedExpenseIds.length})` : `Segna come pendente (${bulkSelectedExpenseIds.length})`}
                  </button>
                  <button
                    onClick={() => handleBulkDelete('expense')}
                    className="bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold py-2.5 px-4 rounded-2xl transition-all flex items-center gap-1.5 cursor-pointer border border-rose-200"
                  >
                    <Trash2 size={14} />
                    {lang === 'PT' ? `Excluir Selecionados (${bulkSelectedExpenseIds.length})` : `Excluir Selecionados (${bulkSelectedExpenseIds.length})`}
                  </button>
                </>
              )}
              <button
                onClick={() => generateExpensesPdf(currentMonthExpenses, activeMonthFilter, activeYearFilter, lang)}
                className="bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold py-2.5 px-4 rounded-2xl transition-all flex items-center gap-1.5 cursor-pointer border border-slate-200"
                title="Gerar PDF da Seção"
              >
                <Printer size={14} />
                <span>PDF Seção</span>
              </button>
              <button
                onClick={openCopyModal}
                className="bg-slate-100 hover:bg-slate-205 text-slate-700 text-xs font-bold py-2.5 px-5 rounded-2xl transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Repeat size={14} />
                {lang === 'PT' ? 'Copiar Mês Anterior' : lang === 'DE' ? 'Vormonat kopieren' : 'Copia Mese Precedente'}
              </button>
              <button
                onClick={() => {
                  setSelectedExpenseId(null);
                  setExpenseForm({
                    date: new Date().toISOString().substring(0, 10),
                    expense_type: 'variable',
                    category: 'Supermercado',
                    description: '',
                    amount: 0,
                    person_responsible: '',
                    payment_method: 'Cartão',
                    status: 'Pago',
                    due_date: new Date().toISOString().substring(0, 10),
                    paid_date: new Date().toISOString().substring(0, 10),
                    notes: '',
                    recurring: false,
                    loan_id: ''
                  });
                  setIsExpenseModalOpen(true);
                }}
                className="bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold py-2.5 px-5 rounded-2xl transition-all flex items-center gap-1.5"
              >
                <Plus size={16} /> {t.add_expense}
              </button>
            </div>
          </div>

          {/* Mini KPI Cards de Pagamento especifico para Despesas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  {lang === 'PT' ? 'Total Liquidado (Pago)' : lang === 'DE' ? 'Ausgaben Bezahlt' : 'Totale Pagate'}
                </span>
                <span className="text-xl font-bold text-emerald-600 block font-mono mt-1">{formatValue(totalPaidExpenses)}</span>
              </div>
              <div className="p-2.5 bg-emerald-50 text-emerald-500 rounded-2xl"><CheckCircle2 size={18} /></div>
            </div>

            <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  {lang === 'PT' ? 'Total Pendente (A Pagar)' : lang === 'DE' ? 'Ausgaben Offen' : 'Totale Pendenti'}
                </span>
                <span className="text-xl font-bold text-rose-600 block font-mono mt-1">{formatValue(totalUnpaidExpenses)}</span>
              </div>
              <div className="p-2.5 bg-rose-50 text-rose-500 rounded-2xl"><AlertTriangle size={18} /></div>
            </div>

            <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  {lang === 'PT' ? 'Faturamento Total do Mês' : lang === 'DE' ? 'Gesamtsumme' : 'Totale Mensile'}
                </span>
                <span className="text-xl font-bold text-slate-700 block font-mono mt-1">{formatValue(totalOutflow)}</span>
              </div>
              <div className="p-2.5 bg-slate-100 text-slate-500 rounded-2xl"><Receipt size={18} /></div>
            </div>
          </div>

          {/* Campo de Procurar / Busca */}
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                  <Search size={16} />
                </span>
                <input
                  type="text"
                  placeholder={lang === 'PT' ? 'Filtre despesas por descrição, categoria, pessoa, notas...' : lang === 'DE' ? 'Ausgaben suchen nach Beschreibung, Kategorie, Person...' : 'Cerca spese per descrizione, categoria, persona...'}
                  value={expensesSearch}
                  onChange={(e) => setExpensesSearch(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-10 py-2.5 text-xs font-semibold outline-none text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500 transition-all"
                />
                {expensesSearch && (
                  <button
                    onClick={() => setExpensesSearch('')}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 font-bold"
                    title="Limpar pesquisa"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Opções de ordenação */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-slate-400 shrink-0 uppercase tracking-wider">
                  {lang === 'PT' ? 'Organizar por:' : lang === 'DE' ? 'Sortieren nach:' : 'Ordina per:'}
                </span>
                <select
                  value={expensesSort}
                  onChange={(e) => setExpensesSort(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500 transition-all cursor-pointer"
                >
                  <option value="date-asc">{lang === 'PT' ? 'Data de Vencimento (Última / Antiga)' : lang === 'DE' ? 'Datum (Älteste)' : 'Data (Più vecchia)'}</option>
                  <option value="date-desc">{lang === 'PT' ? 'Data de Vencimento (Fatura Próxima / Recente)' : lang === 'DE' ? 'Datum (Neueste)' : 'Data (Più recente)'}</option>
                  <option value="alphabetical-asc">{lang === 'PT' ? 'Ordem Alfabética (A-Z)' : lang === 'DE' ? 'Alphabetisch (A-Z)' : 'Alfabetico (A-Z)'}</option>
                  <option value="alphabetical-desc">{lang === 'PT' ? 'Ordem Alfabética (Z-A)' : lang === 'DE' ? 'Alphabetisch (Z-A)' : 'Alfabetico (Z-A)'}</option>
                  <option value="value-asc">{lang === 'PT' ? 'Valor (Menor para maior)' : lang === 'DE' ? 'Wert (Aufsteigend)' : 'Valore (Crescente)'}</option>
                  <option value="value-desc">{lang === 'PT' ? 'Valor (Maior para menor)' : lang === 'DE' ? 'Wert (Absteigend)' : 'Valore (Decrescente)'}</option>
                  <option value="type-asc">{lang === 'PT' ? 'Tipo de Despesa (Fixo primeiro)' : lang === 'DE' ? 'Ausgabentyp (Fixe zuerst)' : 'Tipo di spesa (Fisse prima)'}</option>
                  <option value="type-desc">{lang === 'PT' ? 'Tipo de Despesa (Variável primeiro)' : lang === 'DE' ? 'Ausgabentyp (Variable zuerst)' : 'Tipo di spesa (Variabili prima)'}</option>
                </select>
              </div>

              {/* Filtro de Status de Pagamento */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-slate-400 shrink-0 uppercase tracking-wider">
                  {lang === 'PT' ? 'Pagamento:' : lang === 'DE' ? 'Zahlung:' : 'Pagamento:'}
                </span>
                <select
                  value={expenseStatusFilter}
                  onChange={(e) => setExpenseStatusFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500 transition-all cursor-pointer"
                >
                  <option value="all">{lang === 'PT' ? 'Todos' : lang === 'DE' ? 'Alle' : 'Tutti'}</option>
                  <option value="paid">{lang === 'PT' ? 'Ja Pago' : lang === 'DE' ? 'Bezahlt' : 'Pagato'}</option>
                  <option value="unpaid">{lang === 'PT' ? 'A Pagar / Pendente' : lang === 'DE' ? 'Ausstehend' : 'In attesa'}</option>
                </select>
              </div>
            </div>

            {expensesSearch && (
              <span className="text-[10px] font-bold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100 shadow-sm shrink-0">
                {lang === 'PT' ? `${displayedMonthExpenses.length} resultado(s) encontrado(s)` : lang === 'DE' ? `${displayedMonthExpenses.length} Ergebnisse gefunden` : `${displayedMonthExpenses.length} risultati trovati`}
              </span>
            )}
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-4 px-6 w-12 text-center">
                      <input 
                        type="checkbox" 
                        checked={displayedMonthExpenses.length > 0 && bulkSelectedExpenseIds.length === displayedMonthExpenses.length} 
                        onChange={(e) => {
                          if (e.target.checked) {
                            setBulkSelectedExpenseIds(displayedMonthExpenses.map(e => e.id || ''));
                          } else {
                            setBulkSelectedExpenseIds([]);
                          }
                        }} 
                        className="w-4 h-4 rounded text-rose-500 focus:ring-rose-500 border-slate-300 cursor-pointer" 
                      />
                    </th>
                    <th className="py-4 px-6">{t.date}</th>
                    <th className="py-4 px-6">{t.type}</th>
                    <th className="py-4 px-6">{t.category}</th>
                    <th className="py-4 px-6">{t.description}</th>
                    <th className="py-4 px-6">{t.amount}</th>
                    <th className="py-4 px-6">{t.payment_method}</th>
                    <th className="py-4 px-6">{t.status}</th>
                    <th className="py-4 px-6 text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-slate-700 text-xs">
                  {displayedMonthExpenses.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-all">
                      <td className="py-4 px-6 w-12 text-center">
                        <input 
                          type="checkbox" 
                          checked={bulkSelectedExpenseIds.includes(item.id || '')} 
                          onChange={() => {
                            if (bulkSelectedExpenseIds.includes(item.id || '')) {
                              setBulkSelectedExpenseIds(bulkSelectedExpenseIds.filter(id => id !== item.id));
                            } else {
                              setBulkSelectedExpenseIds([...bulkSelectedExpenseIds, item.id || '']);
                            }
                          }} 
                          className="w-4 h-4 rounded text-rose-500 focus:ring-rose-500 border-slate-300 cursor-pointer" 
                        />
                      </td>
                      <td className="py-4 px-6 font-semibold">{formatDateString(item.date)}</td>
                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          item.expense_type === 'fixed' ? 'bg-indigo-100 text-indigo-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {item.expense_type === 'fixed' ? 'Fixa' : 'Variável'}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-semibold text-slate-800">{item.category}</td>
                      <td className="py-4 px-6 truncate max-w-[150px]">{item.description}</td>
                      <td className="py-4 px-6 font-mono font-bold text-rose-600">{formatValue(item.amount)}</td>
                      <td className="py-4 px-6">{item.payment_method}</td>
                      <td className="py-2.5 px-6">
                        <button
                          onClick={() => toggleExpenseStatus(item)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer inline-flex items-center gap-1 border select-none ${
                            item.status === 'Pago'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                          }`}
                          title={
                            lang === 'PT'
                              ? item.status === 'Pago' ? 'Marcar como Pendente' : 'Marcar como Pago'
                              : lang === 'DE'
                              ? item.status === 'Pago' ? 'Als ausstehend markieren' : 'Als bezahlt markieren'
                              : item.status === 'Pago' ? 'Segna come pendente' : 'Segna come pagato'
                          }
                        >
                          <span className={`w-1.5 h-1.5 rounded-full inline-block ${item.status === 'Pago' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                          <span>{item.status}</span>
                        </button>
                      </td>
                      <td className="py-2.5 px-6 text-center flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => toggleExpenseStatus(item)}
                          className={`p-1.5 rounded transition-all ${
                            item.status === 'Pago'
                              ? 'hover:bg-amber-50 text-amber-500'
                              : 'hover:bg-emerald-50 text-emerald-600'
                          }`}
                          title={
                            item.status === 'Pago'
                              ? (lang === 'PT' ? 'Marcar como Pendente' : lang === 'DE' ? 'Als ausstehend markieren' : 'Segna come pendente')
                              : (lang === 'PT' ? 'Marcar como Pago' : lang === 'DE' ? 'Als bezahlt markieren' : 'Segna come pagato')
                          }
                        >
                          {item.status === 'Pago' ? <X size={14} /> : <Check size={14} />}
                        </button>
                        <button
                          onClick={() => duplicateExpenseItem(item)}
                          className="p-1.5 hover:bg-slate-100 rounded text-slate-500"
                          title={t.duplicate}
                        >
                          <Repeat size={14} />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedExpenseId(item.id || null);
                            setExpenseForm({ ...item, loan_id: item.loan_id || '' });
                            setIsExpenseModalOpen(true);
                          }}
                          className="p-1.5 hover:bg-blue-50 text-blue-500 rounded"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => deleteItem('expense', item.id || '')}
                          className="p-1.5 hover:bg-rose-50 text-rose-500 rounded"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {currentMonthExpenses.length === 0 && (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-slate-400 font-medium">
                        Nenhuma despesa lançada para este mês.
                      </td>
                    </tr>
                  )}
                  {currentMonthExpenses.length > 0 && displayedMonthExpenses.length === 0 && (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-slate-400 font-medium font-semibold text-slate-500 bg-slate-50/20">
                        {lang === 'PT' ? 'Nenhum resultado encontrado para a sua busca de despesas.' : lang === 'DE' ? 'Keine Ergebnisse für Ihre Suche nach Ausgaben gefunden.' : 'Nessun risultato trovato per la ricerca spese.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 2.1 CONTROLE DE PAGAMENTOS (SEM PAGAR / PAGOS) ==================== */}
      {activeSubTab === 'payment_status' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Main Title and Generate Report Box */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm gap-4">
            <div>
              <h3 className="font-display font-semibold text-slate-800 text-lg flex items-center gap-2">
                <CheckCircle2 size={20} className="text-emerald-500" />
                {lang === 'PT' ? 'Controle de Pagamentos' : lang === 'DE' ? 'Zahlungskontrolle' : 'Controllo Pagamenti'}
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                {lang === 'PT' 
                  ? 'Acompanhe as contas pagas, pendentes e sem pagar de forma integrada e exporte relatórios PDF direcionados.' 
                  : lang === 'DE' 
                    ? 'Verfolgen Sie bezahlte, offene und ausstehende Rechnungen und exportieren Sie gezielte PDF-Berichte.' 
                    : 'Monitora le bollette pagate, aperte e in sospeso ed esporta report PDF mirati.'}
              </p>
            </div>
            
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <button
                onClick={() => {
                  const filtered = currentMonthExpenses.filter(e => {
                    if (paymentStatusFilter === 'paid') return e.status === 'Pago';
                    if (paymentStatusFilter === 'unpaid') return e.status !== 'Pago';
                    return true;
                  });
                  generatePaymentStatusPdf(filtered, activeMonthFilter, activeYearFilter, paymentStatusFilter, lang);
                }}
                className="w-full md:w-auto px-6 py-3 bg-brand-blue text-white rounded-2xl text-xs font-bold hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download size={14} />
                {lang === 'PT' 
                  ? `Gerar PDF (${paymentStatusFilter === 'paid' ? 'Pagos' : paymentStatusFilter === 'unpaid' ? 'Sem Pagar' : 'Todos'})` 
                  : lang === 'DE'
                    ? `PDF generieren (${paymentStatusFilter === 'paid' ? 'Bezahlt' : paymentStatusFilter === 'unpaid' ? 'Offen' : 'Alle'})`
                    : `Genera PDF (${paymentStatusFilter === 'paid' ? 'Pagati' : paymentStatusFilter === 'unpaid' ? 'Non Pagati' : 'Tutti'})`}
              </button>
            </div>
          </div>

          {/* KPI Dashboard Cards specifically for payments */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Total Paid */}
            <div className="bg-emerald-50/40 border border-emerald-100/30 rounded-3xl p-6 shadow-sm flex items-center gap-4">
              <div className="p-3.5 bg-emerald-500 text-white rounded-2xl">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block">
                  {lang === 'PT' ? 'Total Pago' : lang === 'DE' ? 'Gesamt Bezahlt' : 'Totale Pagato'}
                </span>
                <span className="font-display font-bold text-lg text-slate-800 block mt-0.5">
                  {formatValue(currentMonthExpenses.filter(e => e.status === 'Pago').reduce((sum, item) => sum + item.amount, 0))}
                </span>
                <span className="text-[10px] font-semibold text-emerald-600 block mt-0.5">
                  {currentMonthExpenses.filter(e => e.status === 'Pago').length} {lang === 'PT' ? 'despesas pagas' : lang === 'DE' ? 'bezahlte Ausgaben' : 'spese pagate'}
                </span>
              </div>
            </div>

            {/* Total Unpaid / Pending */}
            <div className="bg-rose-50/40 border border-rose-100/30 rounded-3xl p-6 shadow-sm flex items-center gap-4">
              <div className="p-3.5 bg-rose-500 text-white rounded-2xl">
                <AlertTriangle size={20} />
              </div>
              <div>
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block">
                  {lang === 'PT' ? 'Sem Pagar / Pendente' : lang === 'DE' ? 'Offen / Ausstehend' : 'In Sospeso / Non Pagato'}
                </span>
                <span className="font-display font-bold text-lg text-slate-800 block mt-0.5">
                  {formatValue(currentMonthExpenses.filter(e => e.status !== 'Pago').reduce((sum, item) => sum + item.amount, 0))}
                </span>
                <span className="text-[10px] font-semibold text-rose-600 block mt-0.5">
                  {currentMonthExpenses.filter(e => e.status !== 'Pago').length} {lang === 'PT' ? 'contas sem pagar' : lang === 'DE' ? 'offene Rechnungen' : 'bollette in sospeso'}
                </span>
              </div>
            </div>

            {/* Total General */}
            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6 shadow-sm flex items-center gap-4">
              <div className="p-3.5 bg-slate-800 text-white rounded-2xl">
                <Receipt size={20} />
              </div>
              <div>
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block">
                  {lang === 'PT' ? 'Total das Despesas' : lang === 'DE' ? 'Gesamtausgaben' : 'Totale Spese'}
                </span>
                <span className="font-display font-bold text-lg text-slate-800 block mt-0.5">
                  {formatValue(currentMonthExpenses.reduce((sum, item) => sum + item.amount, 0))}
                </span>
                <span className="text-[10px] font-semibold text-slate-500 block mt-0.5">
                  {currentMonthExpenses.length} {lang === 'PT' ? 'despesas registradas' : lang === 'DE' ? 'registrierte Ausgaben' : 'spese registrate'}
                </span>
              </div>
            </div>

            {/* Payment Progress bar */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col justify-center">
              <div className="flex justify-between items-center mb-2">
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                  {lang === 'PT' ? 'Índice de Quitação' : lang === 'DE' ? 'Zahlungsquote' : 'Tasso di Saldamento'}
                </span>
                <span className="text-xs font-bold text-emerald-600">
                  {(() => {
                    const tot = currentMonthExpenses.reduce((sum, item) => sum + item.amount, 0);
                    const paid = currentMonthExpenses.filter(e => e.status === 'Pago').reduce((sum, item) => sum + item.amount, 0);
                    if (tot === 0) return '100%';
                    return `${Math.round((paid / tot) * 100)}%`;
                  })()}
                </span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ 
                    width: (() => {
                      const tot = currentMonthExpenses.reduce((sum, item) => sum + item.amount, 0);
                      const paid = currentMonthExpenses.filter(e => e.status === 'Pago').reduce((sum, item) => sum + item.amount, 0);
                      if (tot === 0) return '100%';
                      return `${Math.min(100, (paid / tot) * 100)}%`;
                    })() 
                  }}
                />
              </div>
              <span className="text-[10px] text-slate-400 mt-2 font-medium">
                {lang === 'PT' ? 'Foco em manter os pagamentos quitados no prazo!' : lang === 'DE' ? 'Fokus auf fristgerechte Zahlungen!' : 'Mantieni i pagamenti in tempo!'}
              </span>
            </div>
          </div>

          {/* Interactive Filters and Table list */}
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
            {/* Filter Tabs Header */}
            <div className="px-6 py-5 border-b border-slate-50 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-1 bg-white p-1 rounded-2xl border border-slate-100 w-full sm:w-auto">
                <button
                  onClick={() => setPaymentStatusFilter('all')}
                  className={`flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    paymentStatusFilter === 'all'
                      ? 'bg-slate-800 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  {lang === 'PT' ? 'Todas' : lang === 'DE' ? 'Alle' : 'Tutte'} ({currentMonthExpenses.length})
                </button>
                <button
                  onClick={() => setPaymentStatusFilter('paid')}
                  className={`flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    paymentStatusFilter === 'paid'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-500 hover:text-emerald-600 hover:bg-emerald-50/30'
                  }`}
                >
                  {lang === 'PT' ? 'Pagas' : lang === 'DE' ? 'Bezahlt' : 'Pagate'} ({currentMonthExpenses.filter(e => e.status === 'Pago').length})
                </button>
                <button
                  onClick={() => setPaymentStatusFilter('unpaid')}
                  className={`flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    paymentStatusFilter === 'unpaid'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'text-slate-500 hover:text-rose-600 hover:bg-rose-50/30'
                  }`}
                >
                  {lang === 'PT' ? 'Sem Pagar / Pendentes' : lang === 'DE' ? 'Offen / Ausstehend' : 'Non Pagate'} ({currentMonthExpenses.filter(e => e.status !== 'Pago').length})
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl">
                  {lang === 'PT' ? 'Período Ativo:' : lang === 'DE' ? 'Aktiver Zeitraum:' : 'Periodo Attivo:'} {activeMonthFilter}/{activeYearFilter}
                </span>
              </div>
            </div>

            {/* List and Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/20 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-100">
                    <th className="py-4 px-6">{t.date}</th>
                    <th className="py-4 px-6">{t.type}</th>
                    <th className="py-4 px-6">{t.category}</th>
                    <th className="py-4 px-6">{t.description}</th>
                    <th className="py-4 px-6">{t.amount}</th>
                    <th className="py-4 px-6">{t.payment_method}</th>
                    <th className="py-4 px-6">{t.status}</th>
                    <th className="py-4 px-6 text-center">Ações de Pagamento</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-slate-700 text-xs">
                  {(() => {
                    const filtered = currentMonthExpenses.filter(e => {
                      if (paymentStatusFilter === 'paid') return e.status === 'Pago';
                      if (paymentStatusFilter === 'unpaid') return e.status !== 'Pago';
                      return true;
                    });

                    if (filtered.length === 0) {
                      return (
                        <tr>
                          <td colSpan={8} className="py-12 text-center text-slate-400 font-medium">
                            {lang === 'PT' 
                              ? 'Nenhuma despesa correspondente a esta categoria neste período.' 
                              : lang === 'DE' 
                                ? 'Keine entsprechenden Ausgaben in diesem Zeitraum.' 
                                : 'Nessuna spesa corrispondente in questo periodo.'}
                          </td>
                        </tr>
                      );
                    }

                    return filtered.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/30 transition-all">
                        <td className="py-4 px-6 font-semibold whitespace-nowrap">{formatDateString(item.date)}</td>
                        <td className="py-4 px-6">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            item.expense_type === 'fixed' ? 'bg-indigo-100 text-indigo-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {item.expense_type === 'fixed' ? 'Fixa' : 'Variável'}
                          </span>
                        </td>
                        <td className="py-4 px-6 font-semibold text-slate-800">{item.category}</td>
                        <td className="py-4 px-6 truncate max-w-[180px]" title={item.description}>{item.description || '—'}</td>
                        <td className="py-4 px-6 font-mono font-bold text-rose-600">{formatValue(item.amount)}</td>
                        <td className="py-4 px-6">{item.payment_method || '—'}</td>
                        <td className="py-2.5 px-6">
                          <button
                            onClick={() => toggleExpenseStatus(item)}
                            className={`px-3 py-1.5 rounded-full text-[10px] font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer inline-flex items-center gap-1.5 border select-none ${
                              item.status === 'Pago'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                            }`}
                            title={lang === 'PT' ? 'Clique para alterar o status' : 'Klicken, um den Status zu ändern'}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full inline-block ${item.status === 'Pago' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                            <span>{item.status}</span>
                          </button>
                        </td>
                        <td className="py-2.5 px-6 text-center">
                          <div className="flex items-center justify-center gap-2">
                            {/* Toggle checkbox check or uncheck */}
                            <button
                              onClick={() => toggleExpenseStatus(item)}
                              className={`p-2 rounded-xl border transition-all ${
                                item.status === 'Pago'
                                  ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-600'
                                  : 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600'
                              }`}
                              title={
                                item.status === 'Pago'
                                  ? (lang === 'PT' ? 'Marcar como Pendente' : lang === 'DE' ? 'Als ausstehend markieren' : 'Segna come pendente')
                                  : (lang === 'PT' ? 'Marcar como Pago' : lang === 'DE' ? 'Als bezahlt markieren' : 'Segna come pagato')
                              }
                            >
                              {item.status === 'Pago' ? <X size={14} className="stroke-[2.5]" /> : <Check size={14} className="stroke-[2.5]" />}
                            </button>

                            {/* Standard edit expense trigger */}
                            <button
                              onClick={() => {
                                setSelectedExpenseId(item.id || null);
                                setExpenseForm({ ...item, loan_id: item.loan_id || '' });
                                setIsExpenseModalOpen(true);
                              }}
                              className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-600 transition-all"
                              title={lang === 'PT' ? 'Editar lançamento' : 'Ausgabe bearbeiten'}
                            >
                              <Edit size={14} />
                            </button>

                            {/* Standard delete expense trigger */}
                            <button
                              onClick={() => deleteItem('expense', item.id || '')}
                              className="p-2 bg-slate-50 hover:bg-red-50 border border-slate-200 hover:border-red-100 text-slate-400 hover:text-red-500 rounded-xl transition-all"
                              title={lang === 'PT' ? 'Excluir despesa' : 'Ausgabe löschen'}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 3.1 TEMPLATES SCREEN ==================== */}
      {activeSubTab === 'templates' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div>
              <h3 className="font-display font-semibold text-slate-800 text-base">
                {lang === 'PT' ? 'Biblioteca de Modelos de Despesa' : lang === 'DE' ? 'Bibliothek für Ausgabenvorlagen' : 'Libreria di Modelli di Spesa'}
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                {lang === 'PT' 
                  ? 'Escolha e configure gastos frequentes para realizar lançamentos imediatos.' 
                  : lang === 'DE' 
                    ? 'Konfigurieren Sie häufige Ausgaben für sofortige Berechnungen.' 
                    : 'Configura spese frequenti per registrazioni immediate.'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => generateTemplatesPdf(expenseTemplates, lang)}
                className="bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold py-2.5 px-4 rounded-2xl transition-all flex items-center gap-1.5 cursor-pointer border border-slate-200"
                title="Gerar PDF da Seção"
              >
                <Printer size={14} />
                <span>PDF Seção</span>
              </button>
              <button
                onClick={() => {
                  setSelectedTemplateId(null);
                  setTemplateForm({
                    name: '',
                    category: 'Supermercado',
                    defaultAmount: 0,
                    defaultPaymentMethod: 'Cartão',
                    defaultResponsiblePerson: '',
                    defaultDueDay: 10,
                    isRecurring: false,
                    frequency: 'monthly',
                    notes: '',
                    usageCount: 0
                  });
                  setIsTemplateModalOpen(true);
                }}
                className="bg-slate-800 hover:bg-slate-705 text-white text-xs font-bold py-2.5 px-5 rounded-2xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Plus size={16} /> {lang === 'PT' ? 'Novo Modelo' : 'Neue Vorlage'}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-4 px-6">{lang === 'PT' ? 'Nome do Modelo' : 'Name'}</th>
                    <th className="py-4 px-6">{lang === 'PT' ? 'Categoria' : 'Kategorie'}</th>
                    <th className="py-4 px-6">{lang === 'PT' ? 'Valor Padrão' : 'Standardbetrag'}</th>
                    <th className="py-4 px-6">{lang === 'PT' ? 'Responsável' : 'Inhaber'}</th>
                    <th className="py-4 px-6">{lang === 'PT' ? 'Dia de Vencimento' : 'Fälligkeit (Tag)'}</th>
                    <th className="py-4 px-6">{lang === 'PT' ? 'Utilizações' : 'Nutzung'}</th>
                    <th className="py-4 px-6 text-center">{lang === 'PT' ? 'Ações Rápidas' : 'Aktionen'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-slate-700 text-xs">
                  {expenseTemplates.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-all">
                      <td className="py-4 px-6 font-semibold text-slate-900 flex items-center gap-2">
                        <FolderOpen size={15} className="text-slate-400" />
                        {item.name}
                      </td>
                      <td className="py-4 px-6">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-50 border border-slate-100">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-mono font-bold text-slate-800">
                        {formatValue(item.defaultAmount)}
                      </td>
                      <td className="py-4 px-6">{item.defaultResponsiblePerson || '—'}</td>
                      <td className="py-4 px-6 text-slate-500 font-medium">Dia {item.defaultDueDay}</td>
                      <td className="py-4 px-6">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700">
                          {item.usageCount || 0}x
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => useTemplate(item)}
                          className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-[10px] tracking-wider uppercase flex items-center gap-1 cursor-pointer transition-all"
                          title="Lançar despesa no mês ativo"
                        >
                          <Plus size={11} />
                          {lang === 'PT' ? 'Lançar' : lang === 'DE' ? 'Buchen' : 'Applica'}
                        </button>
                        <button
                          onClick={() => {
                            setSelectedTemplateId(item.id || null);
                            setTemplateForm({
                              name: item.name,
                              category: item.category,
                              defaultAmount: item.defaultAmount,
                              defaultPaymentMethod: item.defaultPaymentMethod,
                              defaultResponsiblePerson: item.defaultResponsiblePerson,
                              defaultDueDay: item.defaultDueDay,
                              isRecurring: item.isRecurring,
                              frequency: item.frequency || 'monthly',
                              notes: item.notes || '',
                              usageCount: item.usageCount || 0
                            });
                            setIsTemplateModalOpen(true);
                          }}
                          className="p-1.5 hover:bg-slate-150 text-slate-650 rounded-lg cursor-pointer transition-all"
                          title="Editar modelo"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => duplicateTemplate(item)}
                          className="p-1.5 hover:bg-indigo-50 text-indigo-505 rounded-lg cursor-pointer transition-all"
                          title="Duplicar modelo"
                        >
                          <Repeat size={14} />
                        </button>
                        <button
                          onClick={() => deleteTemplate(item.id!)}
                          className="p-1.5 hover:bg-rose-50 text-rose-500 rounded-lg cursor-pointer transition-all"
                          title="Remover modelo"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {expenseTemplates.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400 font-medium font-sans">
                        {lang === 'PT' 
                          ? 'Nenhum de modelo de despesa adicionado. Salve um lançamento como modelo ou clique em Novo Modelo!' 
                          : 'Keine Vorlagen gefunden. Erstellen Sie eine Vorlage!'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 4. BENEFITS SCREEN ==================== */}
      {activeSubTab === 'benefits' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="font-display font-semibold text-slate-800 text-base">{t.sub_benefits}</h3>
            <div className="flex items-center gap-3">
              <button
                onClick={() => generateBenefitsPdf(benefits, lang)}
                className="bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold py-2.5 px-4 rounded-2xl transition-all flex items-center gap-1.5 cursor-pointer border border-slate-200"
                title="Gerar PDF da Seção"
              >
                <Printer size={14} />
                <span>PDF Seção</span>
              </button>
              <button
                onClick={() => {
                  setSelectedBenefitId(null);
                  setBenefitForm({
                    name: 'Kindergeld',
                    person_related: '',
                    expected_amount: 250,
                    received_amount: 0,
                    expected_date: new Date().toISOString().substring(0, 10),
                    received_date: new Date().toISOString().substring(0, 10),
                    frequency: 'Mensal',
                    status: 'Previsto',
                    payer_org: 'Familienkasse',
                    notes: ''
                  });
                  setIsBenefitModalOpen(true);
                }}
                className="bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold py-2.5 px-5 rounded-2xl transition-all flex items-center gap-1.5"
              >
                <Plus size={16} /> {t.add_benefit}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-4 px-6">{t.description}</th>
                    <th className="py-4 px-6">Pessoa</th>
                    <th className="py-4 px-6">Valor Esperado</th>
                    <th className="py-4 px-6">Recebido</th>
                    <th className="py-4 px-6">Data de Recepção</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6 text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-slate-700 text-xs">
                  {benefits.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-all">
                      <td className="py-4 px-6 font-semibold text-indigo-900">{item.name}</td>
                      <td className="py-4 px-6">{item.person_related}</td>
                      <td className="py-4 px-6 font-mono font-bold">{formatValue(item.expected_amount)}</td>
                      <td className="py-4 px-6 font-mono font-bold text-emerald-600">{formatValue(item.received_amount)}</td>
                      <td className="py-4 px-6">{formatDateString(item.received_date)}</td>
                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          item.status === 'Recebido' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedBenefitId(item.id || null);
                            setBenefitForm({ ...item });
                            setIsBenefitModalOpen(true);
                          }}
                          className="p-1.5 hover:bg-blue-50 text-blue-500 rounded"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => deleteItem('benefit', item.id || '')}
                          className="p-1.5 hover:bg-rose-50 text-rose-500 rounded"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {benefits.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400 font-medium">
                        Nenhum benefício ou abono registrado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 5. PLANNING SECTION ==================== */}
      {activeSubTab === 'planning' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div>
              <h3 className="font-display font-semibold text-slate-800 text-base">{t.sub_planning} ({activeMonthFilter}/{activeYearFilter})</h3>
              <p className="text-slate-400 text-xs mt-1">Limites definidos para categorias e metas de poupança.</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => generatePlanningPdf(currentPlanning, activeMonthFilter, activeYearFilter, lang)}
                className="bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold py-2.5 px-4 rounded-2xl transition-all flex items-center gap-1.5 cursor-pointer border border-slate-200"
                title="Gerar PDF da Seção"
              >
                <Printer size={14} />
                <span>PDF Seção</span>
              </button>
              <button
                onClick={() => {
                  if (currentPlanning) {
                    setSelectedPlanningId(currentPlanning.id || null);
                    setPlanningForm({ ...currentPlanning });
                  } else {
                    setSelectedPlanningId(null);
                    setPlanningForm({
                      month: activeMonthFilter,
                      year: activeYearFilter,
                      expected_income: 4000,
                      expected_expense: 3000,
                      expected_savings: 1000,
                      savings_goal: 1000,
                      variable_expense_limit: 800,
                      supermarket_limit: 500,
                      leisure_limit: 200,
                      transport_limit: 150,
                      family_kids_limit: 200,
                      notes: '',
                      is_closed: false
                    });
                  }
                  setIsPlanningModalOpen(true);
                }}
                className="bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold py-2.5 px-5 rounded-2xl transition-all flex items-center gap-1.5"
              >
                <Plus size={16} /> {currentPlanning ? t.edit_planning : t.add_planning}
              </button>
            </div>
          </div>

          {currentPlanning ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
              <div className="space-y-4">
                <h4 className="font-bold text-slate-800 text-sm border-b pb-2">Previsão e Economia</h4>
                <div className="flex justify-between text-xs font-medium"><span className="text-slate-500">Entrada Prevista</span><span className="font-bold font-mono">{formatValue(currentPlanning.expected_income)}</span></div>
                <div className="flex justify-between text-xs font-medium"><span className="text-slate-500">Despesa Prevista</span><span className="font-bold font-mono">{formatValue(currentPlanning.expected_expense)}</span></div>
                <div className="flex justify-between text-xs font-medium"><span className="text-slate-500">Poupança Esperada</span><span className="font-bold font-mono text-emerald-600">{formatValue(currentPlanning.expected_savings)}</span></div>
                <div className="flex justify-between text-xs font-medium"><span className="text-slate-500">Meta Geral de Economia</span><span className="font-bold font-mono text-indigo-600">{formatValue(currentPlanning.savings_goal)}</span></div>
              </div>
              <div className="space-y-4">
                <h4 className="font-bold text-slate-800 text-sm border-b pb-2">Limites Máximos de Gastos</h4>
                <div className="flex justify-between text-xs font-medium"><span className="text-slate-500">Gastos Variáveis</span><span className="font-bold font-mono text-rose-600">{formatValue(currentPlanning.variable_expense_limit)}</span></div>
                <div className="flex justify-between text-xs font-medium"><span className="text-slate-500">Supermercado</span><span className="font-bold font-mono">{formatValue(currentPlanning.supermarket_limit)}</span></div>
                <div className="flex justify-between text-xs font-medium"><span className="text-slate-500">Lazer / Shopping</span><span className="font-bold font-mono">{formatValue(currentPlanning.leisure_limit)}</span></div>
                <div className="flex justify-between text-xs font-medium"><span className="text-slate-500">Transporte</span><span className="font-bold font-mono">{formatValue(currentPlanning.transport_limit)}</span></div>
                <div className="flex justify-between text-xs font-medium"><span className="text-slate-500">Crianças / Família</span><span className="font-bold font-mono">{formatValue(currentPlanning.family_kids_limit)}</span></div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border border-dashed rounded-3xl p-10 text-center text-slate-400 text-xs">
              Nenhum planejamento monetário configurado para este mês. Clique em configurar acima.
            </div>
          )}
        </div>
      )}

      {/* ==================== 6. GOALS SCREEN ==================== */}
      {activeSubTab === 'goals' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="font-display font-semibold text-slate-800 text-base">{t.sub_goals}</h3>
            <div className="flex items-center gap-3">
              <button
                onClick={() => generateGoalsPdf(goals, lang)}
                className="bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold py-2.5 px-4 rounded-2xl transition-all flex items-center gap-1.5 cursor-pointer border border-slate-200"
                title="Gerar PDF da Seção"
              >
                <Printer size={14} />
                <span>PDF Seção</span>
              </button>
              <button
                onClick={() => {
                  setSelectedGoalId(null);
                  setGoalForm({
                    name: '',
                    target_amount: 0,
                    saved_amount: 0,
                    deadline: new Date().toISOString().substring(0, 10),
                    category: 'Reserva de emergência',
                    priority: 'medium'
                  });
                  setIsGoalModalOpen(true);
                }}
                className="bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold py-2.5 px-5 rounded-2xl transition-all flex items-center gap-1.5"
              >
                <Plus size={16} /> {t.add_goal}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {goals.map((item) => {
              const remaining = Math.max(item.target_amount - item.saved_amount, 0);
              const progress = Math.min(Math.round((item.saved_amount / item.target_amount) * 100), 100);
              return (
                <div key={item.id} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">{item.category}</span>
                        <h4 className="font-bold text-slate-800 text-base mt-0.5">{item.name}</h4>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold ${
                        item.priority === 'high' ? 'bg-red-100 text-red-700' : item.priority === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {item.priority === 'high' ? 'Alta' : item.priority === 'medium' ? 'Média' : 'Baixa'}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 my-4 text-xs">
                      <div><span className="text-slate-400 font-bold block">Alvo</span><span className="font-mono font-bold text-slate-700">{formatValue(item.target_amount)}</span></div>
                      <div><span className="text-slate-400 font-bold block">Guardado</span><span className="font-mono font-bold text-emerald-600">{formatValue(item.saved_amount)}</span></div>
                      <div><span className="text-slate-400 font-bold block">Restante</span><span className="font-mono font-bold text-rose-600">{formatValue(remaining)}</span></div>
                    </div>
                  </div>

                  <div>
                    <div className="w-full bg-slate-100 rounded-full h-2 mb-2">
                      <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${progress}%` }} />
                    </div>
                    <div className="flex justify-between text-[11px] font-bold text-slate-400">
                      <span>Progresso: {progress}%</span>
                      <span>Frist: {formatDateString(item.deadline)}</span>
                    </div>
                    
                    <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-slate-50">
                      <button
                        onClick={() => {
                          setSelectedGoalId(item.id || null);
                          setGoalForm({ ...item });
                          setIsGoalModalOpen(true);
                        }}
                        className="text-xs font-bold text-blue-500 hover:underline"
                      >
                        {t.edit_goal}
                      </button>
                      <button
                        onClick={() => deleteItem('goal', item.id || '')}
                        className="text-xs font-bold text-rose-500 hover:underline ms-2"
                      >
                        {t.delete}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            {goals.length === 0 && (
              <div className="col-span-2 bg-slate-50 border border-dashed rounded-3xl p-10 text-center text-slate-400 text-xs">
                Nenhuma meta cadastrada no momento.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 6B. LOANS & DEBTS SECTION (EMPRÉSTIMOS) ==================== */}
      {activeSubTab === 'loans' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-semibold text-slate-800 text-base">Controle de Empréstimos & Dívidas</h3>
              <p className="text-slate-400 text-xs mt-1">Acompanhe todos os empréstimos ativos, parcelas, saldos devedores e vencimentos comprometidos.</p>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => generateLoansPdf(loans, lang)}
                className="bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold py-2.5 px-4 rounded-2xl transition-all flex items-center gap-1.5 cursor-pointer border border-slate-200"
                title="Gerar PDF da Seção"
              >
                <Printer size={14} />
                <span>PDF Seção</span>
              </button>
              <button
                onClick={() => {
                  setSelectedLoanId(null);
                  setLoanForm({
                    description: '',
                    total_amount: 0,
                    total_installments: 12,
                    paid_installments: 0,
                    monthly_payment: 0,
                    borrower_or_lender: '',
                    category: 'Empréstimo',
                    notes: ''
                  });
                  setIsLoanModalOpen(true);
                }}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-5 py-3 rounded-2xl flex items-center gap-2 cursor-pointer transition-all"
              >
                <Plus size={14} />
                <span>Novo Empréstimo</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Número de Empréstimos Ativos</span>
              <span className="text-2xl font-bold font-mono text-slate-850 block mt-2">{loans.length}</span>
            </div>
            <div className="bg-rose-50/20 p-6 rounded-3xl border border-rose-100/30 shadow-sm">
              <span className="text-[10px] font-bold text-rose-500 uppercase tracking-widest block">Saldo Devedor Total Restante</span>
              <span className="text-2xl font-bold font-mono text-rose-600 block mt-2">
                {formatValue(
                  loans.reduce((acc, loan) => {
                    const ratioPaid = Math.min(1, loan.paid_installments / (loan.total_installments || 1));
                    const remaining = loan.total_amount * (1 - ratioPaid);
                    return acc + (remaining > 0 ? remaining : 0);
                  }, 0)
                )}
              </span>
            </div>
            <div className="bg-blue-50/20 p-6 rounded-3xl border border-blue-100/30 shadow-sm">
              <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest block">Parcelas Mensais Comprometidas</span>
              <span className="text-2xl font-bold font-mono text-blue-600 block mt-2">
                {formatValue(
                  loans.reduce((acc, loan) => acc + (loan.monthly_payment || 0), 0)
                )}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden p-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-bold">
                    <th className="py-3 px-4">Descrição</th>
                    <th className="py-3 px-4">Credor / Devedor</th>
                    <th className="py-3 px-4">Categoria</th>
                    <th className="py-3 px-4 text-center">Parcelas Pagas</th>
                    <th className="py-3 px-4 text-center">Status no Mês ({activeMonthFilter}/{activeYearFilter})</th>
                    <th className="py-3 px-4 text-right">Parcela Mensal</th>
                    <th className="py-3 px-4 text-right">Valor Total</th>
                    <th className="py-3 px-4 text-right">Saldo Devedor</th>
                    <th className="py-3 px-4 text-center">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {loans.map(loan => {
                    // Count paid expenses dynamically
                    const dynamicExpensesPaid = expenses.filter(e => 
                      (e.loan_id === loan.id || (e.description?.toLowerCase().trim() === loan.description?.toLowerCase().trim() && (e.category === 'Empréstimo' || e.category === 'Dívidas' || e.expense_type === 'fixed'))) &&
                      (e.status === 'Pago' || e.status === 'Paid')
                    ).length;

                    const computedPaidInstallments = Math.max(loan.paid_installments || 0, dynamicExpensesPaid);
                    const remaining_installments = Math.max(0, loan.total_installments - computedPaidInstallments);
                    const isFullyPaid = remaining_installments <= 0;
                    const ratioPaid = Math.min(1, computedPaidInstallments / (loan.total_installments || 1));
                    const remaining_debt = loan.total_amount * (1 - ratioPaid);

                    // Find corresponding monthly expense
                    const currentMonthExpense = currentMonthExpenses.find(e => 
                      e.loan_id === loan.id || 
                      (e.description?.toLowerCase().trim() === loan.description?.toLowerCase().trim() && (e.category === 'Empréstimo' || e.category === 'Dívidas' || e.expense_type === 'fixed'))
                    );

                    return (
                      <tr key={loan.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-all text-slate-650 font-medium font-sans">
                        <td className="py-3.5 px-4 font-bold text-slate-800">
                          {loan.description}
                          {loan.notes && <p className="text-[10px] text-slate-400 font-normal mt-0.5">{loan.notes}</p>}
                        </td>
                        <td className="py-3.5 px-4">{loan.borrower_or_lender || '-'}</td>
                        <td className="py-3.5 px-4">
                          <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase">{loan.category || 'Empréstimo'}</span>
                        </td>
                        <td className="py-3.5 px-4 text-center font-bold">
                          <span className={isFullyPaid ? "text-emerald-600 animate-pulse font-extrabold" : "text-slate-700"}>
                            {computedPaidInstallments} / {loan.total_installments}
                          </span>
                          <span className="text-[10px] text-slate-400 font-normal block">({remaining_installments} restant.)</span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {isFullyPaid ? (
                            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                              Liquidado 🎉
                            </span>
                          ) : currentMonthExpense ? (
                            currentMonthExpense.status === 'Pago' ? (
                              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-extrabold border border-emerald-200">
                                Pago 🟢
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-amber-50 text-amber-600 text-[10px] font-extrabold border border-amber-250 animate-pulse">
                                Pendente 🟡
                              </span>
                            )
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-slate-50 text-slate-400 text-[10px] font-bold border border-slate-200">
                              Não lançado ⭕
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-slate-700">{formatValue(loan.monthly_payment || 0)}</td>
                        <td className="py-3.5 px-4 text-right font-mono text-slate-700">{formatValue(loan.total_amount)}</td>
                        <td className="py-3.5 px-4 text-right font-mono text-rose-600 font-bold">{formatValue(remaining_debt)}</td>
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {/* Pay/Launch Monthly expense block */}
                            {!isFullyPaid && (
                              currentMonthExpense ? (
                                currentMonthExpense.status !== 'Pago' && (
                                  <button
                                    title="Quitar despesa deste período"
                                    onClick={async () => {
                                      try {
                                        await fetch(`/api/admin/family-expenses/${currentMonthExpense.id}`, {
                                          method: 'PUT',
                                          headers: getHeaders(),
                                          body: JSON.stringify({ ...currentMonthExpense, status: 'Pago' })
                                        });
                                        
                                        // Auto update loan as well for consistency
                                        const nextPaid = Math.min(loan.total_installments, computedPaidInstallments + 1);
                                        await fetch(`/api/admin/family-loans/${loan.id}`, {
                                          method: 'PUT',
                                          headers: getHeaders(),
                                          body: JSON.stringify({ ...loan, paid_installments: nextPaid })
                                        });

                                        loadData();
                                      } catch (err) {
                                        console.error(err);
                                      }
                                    }}
                                    className="p-1 px-1.5 text-[9px] bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg font-bold flex items-center gap-0.5 border border-emerald-200 cursor-pointer transition-all"
                                  >
                                    <Check size={11} />
                                    <span>Pagar</span>
                                  </button>
                                )
                              ) : (
                                <button
                                  title="Lançar parcela como despesa do mês"
                                  onClick={async () => {
                                    try {
                                      await fetch('/api/admin/family-expenses', {
                                        method: 'POST',
                                        headers: getHeaders(),
                                        body: JSON.stringify({
                                          date: `${activeYearFilter}-${activeMonthFilter}-10`,
                                          expense_type: 'fixed',
                                          category: 'Empréstimo',
                                          description: loan.description,
                                          amount: loan.monthly_payment || 0,
                                          person_responsible: loan.borrower_or_lender || 'Família',
                                          payment_method: 'Débito automático',
                                          status: 'A vencer',
                                          notes: `Parcela automática do empréstimo: ${loan.description}`,
                                          recurring: false,
                                          loan_id: loan.id
                                        })
                                      });
                                      loadData();
                                    } catch (err) {
                                      console.error(err);
                                    }
                                  }}
                                  className="p-1 px-1.5 text-[9px] bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg font-bold flex items-center gap-0.5 border border-indigo-200 cursor-pointer transition-all"
                                >
                                  <Plus size={11} />
                                  <span>Lançar</span>
                                </button>
                              )
                            )}

                            {/* Standard edit buttons */}
                            <button
                              title="Editar Empréstimo"
                              onClick={() => {
                                setSelectedLoanId(loan.id || null);
                                setLoanForm({ ...loan, paid_installments: computedPaidInstallments });
                                setIsLoanModalOpen(true);
                              }}
                              className="p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-800 rounded-full cursor-pointer transition-all"
                            >
                              <Edit size={13} />
                            </button>
                            
                            <button
                              title="Excluir"
                              onClick={() => {
                                if (loan.id) deleteLoan(loan.id);
                              }}
                              className="p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 rounded-full cursor-pointer transition-all"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {loans.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-400 text-xs">
                        Nenhum registro de empréstimos ou dívidas encontrado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 6C. PURCHASE PLANS & RESERVES SECTION (RESERVAS) ==================== */}
      {activeSubTab === 'reserveplans' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-semibold text-slate-800 text-base">Modelos de Reservas para Sonhos & Projetos</h3>
              <p className="text-slate-400 text-xs mt-1">Crie e configure modelos de poupança dedicadas para planejar aquisições maiores, como compras de veículos, casas ou sonhos como Foodtruck.</p>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => generateReservePlansPdf(reservePlans, lang)}
                className="bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold py-2.5 px-4 rounded-2xl transition-all flex items-center gap-1.5 cursor-pointer border border-slate-200"
                title="Gerar PDF da Seção"
              >
                <Printer size={14} />
                <span>PDF Seção</span>
              </button>
              <button
                onClick={() => {
                  setSelectedReserveId(null);
                  setReserveForm({
                    name: '',
                    target_amount: 0,
                    current_saved: 0,
                    monthly_contribution: 0,
                    category: 'house',
                    target_date: '',
                    notes: ''
                  });
                  setIsReserveModalOpen(true);
                }}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-5 py-3 rounded-2xl flex items-center gap-2 cursor-pointer transition-all"
              >
                <Plus size={14} />
                <span>Criar Nova Reserva</span>
              </button>
            </div>
          </div>

          {/* Quick Ideas models */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50/40 p-6 rounded-3xl border border-indigo-100/50 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest block">Modelo Sugerido</span>
                <h4 className="font-bold text-indigo-950 text-base mt-1.5">Planejamento de Casa</h4>
                <p className="text-[11px] text-indigo-700/70 mt-1 leading-relaxed">Poupança e reservas destinadas à compra, reforma ou entrada de um imóvel próprio.</p>
              </div>
              <button
                onClick={() => {
                  setSelectedReserveId(null);
                  setReserveForm({
                    name: 'Compra de Imóvel Próprio',
                    target_amount: 150000,
                    current_saved: 5000,
                    monthly_contribution: 800,
                    category: 'house',
                    target_date: new Date(new Date().setFullYear(new Date().getFullYear() + 5)).toISOString().substring(0, 10),
                    notes: 'Alorçado para entrada do financiamento da casa dos sonhos.'
                  });
                  setIsReserveModalOpen(true);
                }}
                className="mt-4 text-indigo-700 text-[11px] font-bold underline hover:text-indigo-900 text-left cursor-pointer"
              >
                + Usar este modelo
              </button>
            </div>

            <div className="bg-gradient-to-br from-amber-50 to-yellow-50/40 p-6 rounded-3xl border border-yellow-100/50 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest block">Modelo Sugerido</span>
                <h4 className="font-bold text-amber-950 text-base mt-1.5">Montar um Foodtruck</h4>
                <p className="text-[11px] text-amber-700/70 mt-1 leading-relaxed">Empreendedorismo familiar: reservas estruturadas para montagem, licença e equipamentos do trailer de comida.</p>
              </div>
              <button
                onClick={() => {
                  setSelectedReserveId(null);
                  setReserveForm({
                    name: 'Montar Foodtruck Familiar',
                    target_amount: 35000,
                    current_saved: 2000,
                    monthly_contribution: 400,
                    category: 'foodtruck',
                    target_date: new Date(new Date().setFullYear(new Date().getFullYear() + 2)).toISOString().substring(0, 10),
                    notes: 'Reservas para montagem de trailer comercial e aquisições iniciais.'
                  });
                  setIsReserveModalOpen(true);
                }}
                className="mt-4 text-amber-700 text-[11px] font-bold underline hover:text-amber-900 text-left cursor-pointer"
              >
                + Usar este modelo
              </button>
            </div>

            <div className="bg-gradient-to-br from-emerald-50 to-green-50/40 p-6 rounded-3xl border border-green-100/50 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest block">Modelo Sugerido</span>
                <h4 className="font-bold text-emerald-950 text-base mt-1.5">Viagem Familiar Completa</h4>
                <p className="text-[11px] text-emerald-700/70 mt-1 leading-relaxed">Economias guiadas para passagens, hotéis e lazer na viagem dos sonhos em família.</p>
              </div>
              <button
                onClick={() => {
                  setSelectedReserveId(null);
                  setReserveForm({
                    name: 'Férias de Verão em Família',
                    target_amount: 6000,
                    current_saved: 1200,
                    monthly_contribution: 250,
                    category: 'trip',
                    target_date: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().substring(0, 10),
                    notes: 'Passagens e hospedagem para as próximas férias escolares.'
                  });
                  setIsReserveModalOpen(true);
                }}
                className="mt-4 text-emerald-700 text-[11px] font-bold underline hover:text-emerald-900 text-left cursor-pointer"
              >
                + Usar este modelo
              </button>
            </div>
          </div>

          {/* Goals Lists */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reservePlans.map(plan => {
              const remaining = Math.max(0, plan.target_amount - plan.current_saved);
              const progressRatio = Math.min(100, Math.floor((plan.current_saved / (plan.target_amount || 1)) * 100));
              const monthsLeft = plan.monthly_contribution && plan.monthly_contribution > 0 
                ? Math.ceil(remaining / plan.monthly_contribution)
                : null;

              return (
                <div key={plan.id} className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between gap-5 relative overflow-hidden group">
                  {/* Category Accent top bar */}
                  <div className={`absolute top-0 left-0 right-0 h-1.5 ${
                    plan.category === 'house' ? 'bg-indigo-500' : plan.category === 'foodtruck' ? 'bg-amber-500' : plan.category === 'trip' ? 'bg-emerald-500' : 'bg-slate-400'
                  }`} />

                  <div>
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                          {plan.category === 'house' ? 'Casa / Imóvel' : plan.category === 'foodtruck' ? 'Foodtruck / Negócio' : plan.category === 'trip' ? 'Viagem' : 'Objetivo Geral'}
                        </span>
                        <h4 className="font-bold text-slate-800 text-base mt-1">{plan.name}</h4>
                        {plan.notes && <p className="text-[11px] text-slate-400 mt-1 leading-normal font-medium">{plan.notes}</p>}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-4 text-xs">
                      <div className="bg-slate-50/50 p-2.5 rounded-2xl border border-slate-50">
                        <span className="text-[9px] font-bold text-slate-400 block uppercase">Alvo</span>
                        <span className="font-mono font-bold text-slate-700 mt-0.5 block">{formatValue(plan.target_amount)}</span>
                      </div>
                      <div className="bg-emerald-50/10 p-2.5 rounded-2xl border border-emerald-50/50">
                        <span className="text-[9px] font-bold text-emerald-500 block uppercase">Guardado</span>
                        <span className="font-mono font-bold text-emerald-600 mt-0.5 block">{formatValue(plan.current_saved)}</span>
                      </div>
                      <div className="bg-rose-50/10 p-2.5 rounded-2xl border border-rose-50/50">
                        <span className="text-[9px] font-bold text-rose-500 block uppercase">Falta</span>
                        <span className="font-mono font-bold text-rose-600 mt-0.5 block">{formatValue(remaining)}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    {/* Progress slider bar */}
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className={`h-2 rounded-full transition-all duration-500 ${
                        progressRatio >= 100 ? 'bg-emerald-500' : 'bg-indigo-600'
                      }`} style={{ width: `${progressRatio}%` }} />
                    </div>
                    <div className="flex justify-between text-[11px] font-bold text-slate-400 mt-2">
                      <span>Progresso: {progressRatio}%</span>
                      {plan.target_date && <span>Previsão: {formatDateString(plan.target_date)}</span>}
                    </div>

                    {plan.monthly_contribution && plan.monthly_contribution > 0 ? (
                      <div className="bg-slate-50 p-3 rounded-2xl text-[11px] font-bold text-slate-600 mt-3 border border-slate-50">
                        Mensalidade planejada: <span className="font-mono text-slate-800">{formatValue(plan.monthly_contribution)}</span>
                        {monthsLeft && remaining > 0 ? (
                          <span className="text-indigo-600 block mt-0.5">Tempo estimado: ~{monthsLeft} meses para atingir meta</span>
                        ) : remaining <= 0 ? (
                          <span className="text-emerald-600 block mt-0.5">🚀 Meta atingida com sucesso! Bon Voyage!</span>
                        ) : null}
                      </div>
                    ) : null}

                    {/* Quick increment deposit triggers */}
                    {remaining > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-3">
                        <span className="text-[10px] font-bold text-slate-400">Depositar rápido:</span>
                        <button
                          onClick={async () => {
                            const val = Math.min(plan.target_amount, plan.current_saved + 50);
                            try {
                              await fetch(`/api/admin/family-reserve-plans/${plan.id}`, {
                                method: 'PUT',
                                headers: getHeaders(),
                                body: JSON.stringify({ ...plan, current_saved: val })
                              });
                              loadData();
                            } catch (e) { console.error(e); }
                          }}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-bold rounded-lg cursor-pointer transition-all"
                        >
                          +50€
                        </button>
                        <button
                          onClick={async () => {
                            const val = Math.min(plan.target_amount, plan.current_saved + 200);
                            try {
                              await fetch(`/api/admin/family-reserve-plans/${plan.id}`, {
                                method: 'PUT',
                                headers: getHeaders(),
                                body: JSON.stringify({ ...plan, current_saved: val })
                              });
                              loadData();
                            } catch (e) { console.error(e); }
                          }}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-bold rounded-lg cursor-pointer transition-all"
                        >
                          +200€
                        </button>
                        <button
                          onClick={async () => {
                            const val = Math.min(plan.target_amount, plan.current_saved + 1000);
                            try {
                              await fetch(`/api/admin/family-reserve-plans/${plan.id}`, {
                                method: 'PUT',
                                headers: getHeaders(),
                                body: JSON.stringify({ ...plan, current_saved: val })
                              });
                              loadData();
                            } catch (e) { console.error(e); }
                          }}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-bold rounded-lg cursor-pointer transition-all"
                        >
                          +1k €
                        </button>
                      </div>
                    )}

                    <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-slate-50 text-xs">
                      <button
                        onClick={() => {
                          setSelectedReserveId(plan.id || null);
                          setReserveForm({ ...plan });
                          setIsReserveModalOpen(true);
                        }}
                        className="text-blue-500 hover:underline font-bold"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => {
                          if (plan.id) deleteReservePlan(plan.id);
                        }}
                        className="text-rose-500 hover:underline font-bold ms-3"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            {reservePlans.length === 0 && (
              <div className="col-span-1 md:col-span-3 bg-slate-50 border border-dashed text-slate-400 p-10 text-center text-xs rounded-3xl">
                Nenhum projeto ou modelo de carteira de reserva ativo no momento. Use as sugestões acima ou crie um novo plano.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 7. GRADUAL CHARTS ==================== */}
      {activeSubTab === 'charts' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <CompareBarChart
              lang={lang}
              title="Entradas x Despesas do Mês"
              data={[
                { label: 'Planejado', value: currentPlanning?.expected_income || 0, value2: currentPlanning?.expected_expense || 0 },
                { label: 'Realizado', value: totalInflow, value2: totalOutflow }
              ]}
            />

            <CategoryPieChart
              title="Gastos por Categoria (Despesas Realizadas)"
              data={chartCategoryData}
            />

            <CategoryPieChart
              title="Origem das Entradas e Benefícios"
              data={chartIncomeData}
            />

            <CompareBarChart
              lang={lang}
              title="Tipologia de Despesas (Fixas x Variáveis)"
              data={[
                { label: 'Fixo', value: fixedExpensesTotal },
                { label: 'Variável', value: variableExpensesTotal }
              ]}
            />

          </div>
        </div>
      )}

      {/* ==================== 8. CALENDAR SCHEDULE ==================== */}
      {activeSubTab === 'calendar' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="font-display font-semibold text-slate-800 text-base">Próximos Compromissos & Lançamentos</h3>
            <p className="text-slate-400 text-xs mt-1">Visão cronológica de contas e recebimentos agendados para este período.</p>
          </div>

          <div className="space-y-4">
            {/* Combine entries expected and expenses expected felling in soon days in chronological order */}
            {[
              ...currentMonthEntries.map(e => ({ type: 'inflow', category: e.category, desc: e.description, date: e.date, amount: e.brutto, status: e.status })),
              ...currentMonthExpenses.map(ex => ({ type: 'outflow', category: ex.category, desc: ex.description, date: ex.date, amount: ex.amount, status: ex.status }))
            ]
              .sort((a,b) => a.date.localeCompare(b.date))
              .map((item, idx) => (
                <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-100 flex items-center justify-between shadow-sm hover:translate-x-1.5 transition-transform duration-300">
                  <div className="flex items-center gap-4">
                    <div className={`p-2.5 rounded-xl ${
                      item.type === 'inflow' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {item.type === 'inflow' ? <Wallet size={16} /> : <Receipt size={16} />}
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 block">{formatDateString(item.date)}</span>
                      <h4 className="font-bold text-slate-800 text-sm mt-0.5">{item.category} {item.desc ? `(${item.desc})` : ''}</h4>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`font-mono font-bold block ${
                      item.type === 'inflow' ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      {item.type === 'inflow' ? '+' : '-'}{formatValue(item.amount)}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400">{item.status}</span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* ==================== 9. LOGS HISTORY PROTOCOL ==================== */}
      {activeSubTab === 'logs' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <h3 className="font-display font-semibold text-slate-800 text-base">Histórico de Alterações</h3>
              <p className="text-slate-400 text-xs mt-1">Auditoria de inclusões, alterações e remoções no orçamento unificado.</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => generateLogsPdf(alterationLogs, lang)}
                className="bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold py-2.5 px-4 rounded-2xl transition-all flex items-center gap-1.5 cursor-pointer border border-slate-200 shadow-sm"
                title="Gerar PDF da Seção"
              >
                <Printer size={14} />
                <span>PDF Seção</span>
              </button>
              <History className="text-slate-400" size={24} />
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden p-6 space-y-4">
            {alterationLogs.slice().reverse().map((log) => (
              <div key={log.id} className="p-4 bg-slate-50 rounded-2xl flex items-start gap-3 border border-slate-100 text-xs">
                <div className={`p-2 rounded-xl text-white mt-1 shrink-0 ${
                  log.action === 'create' ? 'bg-emerald-500' : log.action === 'update' ? 'bg-blue-500' : 'bg-rose-500'
                }`}>
                  <History size={12} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-700 capitalize">{log.action === 'create' ? 'Criação' : log.action === 'update' ? 'Atualização' : 'Remoção'}</span>
                    <span className="text-[10px] font-bold text-slate-400 font-mono">{formatDateString(log.timestamp)}</span>
                  </div>
                  <p className="text-slate-600 mt-1 font-medium">{log.description}</p>
                </div>
              </div>
            ))}
            {alterationLogs.length === 0 && (
              <p className="text-slate-400 text-xs text-center py-6">Nenhum evento registrado no log.</p>
            )}
          </div>
        </div>
      )}

      {/* MODAL DIALOGS WITH BEAUTIFUL BLURS */}
      
      {/* 1. ENTRY CREATOR DIALOG MODAL */}
      {isEntryModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl relative border border-slate-100">
            <button onClick={() => setIsEntryModalOpen(false)} className="absolute top-6 right-6 p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-slate-700"><X size={18} /></button>
            <h3 className="font-display font-bold text-slate-800 text-lg mb-6">{selectedEntryId ? t.edit_entry : t.add_entry}</h3>
            <form onSubmit={saveEntry} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{t.date}</label>
                  <input required type="date" value={entryForm.date} onChange={ev => setEntryForm({...entryForm, date: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500/10" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{t.type}</label>
                  <select value={entryForm.type} onChange={ev => setEntryForm({...entryForm, type: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none">
                    {PRESET_ENTRY_TYPES.map((t, idx) => <option key={idx} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{t.person}</label>
                  <input required type="text" value={entryForm.person_name} onChange={ev => setEntryForm({...entryForm, person_name: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none" placeholder="Ex: Thayara" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{t.category}</label>
                  <select value={entryForm.category} onChange={ev => setEntryForm({...entryForm, category: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none">
                    {PRESET_ENTRY_CATEGORIES.map((c, idx) => <option key={idx} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{t.brutto}</label>
                  <input required type="number" step="0.01" value={entryForm.brutto} onChange={ev => setEntryForm({...entryForm, brutto: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono font-bold" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{t.netto}</label>
                  <input type="number" step="0.01" value={entryForm.netto} onChange={ev => setEntryForm({...entryForm, netto: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono font-bold" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1.5">{t.description}</label>
                <input type="text" value={entryForm.description} onChange={ev => setEntryForm({...entryForm, description: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{t.origin}</label>
                  <input type="text" value={entryForm.origin} onChange={ev => setEntryForm({...entryForm, origin: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{t.status}</label>
                  <select value={entryForm.status} onChange={ev => setEntryForm({...entryForm, status: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none">
                    {PRESET_ENTRY_STATUS.map((s, idx) => <option key={idx} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-50">
                <button type="button" onClick={() => setIsEntryModalOpen(false)} className="px-5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-500 transition-all">{t.cancel}</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-xs font-bold text-white transition-all flex items-center gap-1"><Save size={14} /> {t.save}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. EXPENSE CREATOR DIALOG MODAL */}
      {isExpenseModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl relative border border-slate-100">
            <button onClick={() => setIsExpenseModalOpen(false)} className="absolute top-6 right-6 p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-slate-700"><X size={18} /></button>
            <h3 className="font-display font-bold text-slate-800 text-lg mb-6">{selectedExpenseId ? t.edit_expense : t.add_expense}</h3>
            <form onSubmit={saveExpense} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{t.date}</label>
                  <input required type="date" value={expenseForm.date} onChange={ev => setExpenseForm({...expenseForm, date: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none focus:ring-2 focus:ring-rose-500/10" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{t.type}</label>
                  <select value={expenseForm.expense_type} onChange={ev => setExpenseForm({...expenseForm, expense_type: ev.target.value as 'fixed'|'variable'})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none">
                    <option value="fixed">{lang === 'PT' ? 'Fixa' : 'Fixkosten'}</option>
                    <option value="variable">{lang === 'PT' ? 'Variável' : 'Variable Ausgaben'}</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{t.category}</label>
                  <select value={expenseForm.category} onChange={ev => setExpenseForm({...expenseForm, category: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none">
                    {(expenseForm.expense_type === 'fixed' ? PRESET_EXP_FIXED : PRESET_EXP_VAR).map((c, idx) => <option key={idx} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{t.amount}</label>
                  <input required type="number" step="0.01" value={expenseForm.amount} onChange={ev => setExpenseForm({...expenseForm, amount: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono font-bold" />
                </div>
              </div>
              <div className="relative">
                <label className="text-xs font-bold text-slate-500 block mb-1.5">{t.description}</label>
                <input 
                  type="text" 
                  required
                  value={expenseForm.description} 
                  onChange={ev => handleDescriptionChange(ev.target.value)} 
                  onFocus={() => setShowSuggestionsList(descSuggestions.length > 0)}
                  onBlur={() => setTimeout(() => setShowSuggestionsList(false), 200)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none" 
                  placeholder={lang === 'PT' ? 'Ex: Compras Lidl, Aluguel...' : 'z.B. Lidl-Einkauf, Miete...'}
                />
                
                {showSuggestionsList && descSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-[100%] bg-white border border-slate-200 mt-1 rounded-xl shadow-lg z-50 max-h-48 overflow-y-auto divide-y divide-slate-100 flex flex-col">
                    {descSuggestions.map((sug, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onMouseDown={() => selectSuggestion(sug)}
                        className="w-full px-4 py-2 text-left hover:bg-slate-50 text-xs flex justify-between items-center transition-all cursor-pointer font-sans"
                      >
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-800">{sug.description}</span>
                          <span className="text-[10px] text-slate-400 font-medium">{sug.category} • {sug.payment_method}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-bold font-mono text-slate-650">{formatValue(sug.amount)}</span>
                          {sug.isTemplate && (
                            <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[8px] font-bold uppercase tracking-wider">VORLAGE</span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Link to Loan Selection Dropdown */}
              {loans && loans.length > 0 && (
                <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 space-y-1.5 shadow-sm">
                  <label className="text-xs font-bold text-slate-700 block">
                    {lang === 'PT' ? '🔗 Vincular a Empréstimo / Dívida Ativa' : lang === 'DE' ? '🔗 Mit aktivem Kredit / Schulden verknüpfen' : '🔗 Collega a Prestito / Debito Attivo'}
                  </label>
                  <select
                    value={expenseForm.loan_id || ''}
                    onChange={ev => {
                      const selectedId = ev.target.value;
                      const matchedLoan = loans.find(l => l.id === selectedId);
                      if (matchedLoan) {
                        setExpenseForm({
                          ...expenseForm,
                          loan_id: selectedId,
                          description: matchedLoan.description,
                          amount: matchedLoan.monthly_payment || 0,
                          category: 'Empréstimo'
                        });
                      } else {
                        setExpenseForm({
                          ...expenseForm,
                          loan_id: ''
                        });
                      }
                    }}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold outline-none text-slate-700 focus:ring-2 focus:ring-rose-500/10 cursor-pointer"
                  >
                    <option value="">
                      {lang === 'PT' ? '-- Não Vincular --' : lang === 'DE' ? '-- Nicht verknüpfen --' : '-- Non Collegare --'}
                    </option>
                    {loans.map(l => (
                      <option key={l.id} value={l.id}>
                        {l.description} ({formatValue(l.monthly_payment || 0)} / {lang === 'PT' ? 'mês' : lang === 'DE' ? 'Monat' : 'mese'})
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-slate-400 font-medium">
                    {lang === 'PT' 
                      ? 'Ao selecionar, o valor, descrição e categoria serão preenchidos automaticamente.' 
                      : lang === 'DE'
                      ? 'Bei Auswahl werden Betrag, Beschreibung und Kategorie automatisch ausgefüllt.'
                      : 'Selezionando, l\'importo, la descrizione e la categoria verranno compilati automaticamente.'}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{t.responsible}</label>
                  <input type="text" value={expenseForm.person_responsible} onChange={ev => setExpenseForm({...expenseForm, person_responsible: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{t.payment_method}</label>
                  <select value={expenseForm.payment_method} onChange={ev => setExpenseForm({...expenseForm, payment_method: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none">
                    {PRESET_PAY_METHODS.map((m, idx) => <option key={idx} value={m}>{m}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{t.status}</label>
                  <select value={expenseForm.status} onChange={ev => setExpenseForm({...expenseForm, status: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none">
                    {PRESET_EXP_STATUS.map((s, idx) => <option key={idx} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="flex flex-col justify-center gap-2 pt-4">
                  <div className="flex items-center">
                    <input type="checkbox" id="recurrent" checked={expenseForm.recurring} onChange={ev => setExpenseForm({...expenseForm, recurring: ev.target.checked})} className="w-4 h-4 rounded border-slate-300 text-rose-500 focus:ring-rose-500" />
                    <label htmlFor="recurrent" className="text-xs font-bold text-slate-500 ms-2">{t.recurrent}</label>
                  </div>
                  {!selectedExpenseId && (
                    <div className="flex items-center">
                      <input 
                        type="checkbox" 
                        id="save_as_template" 
                        checked={saveAsTemplate} 
                        onChange={ev => setSaveAsTemplate(ev.target.checked)} 
                        className="w-4 h-4 rounded border-slate-300 text-indigo-500 focus:ring-indigo-500" 
                      />
                      <label htmlFor="save_as_template" className="text-xs font-bold text-slate-500 ms-2">
                        {lang === 'PT' ? 'Salvar como modelo' : lang === 'DE' ? 'Als Vorlage speichern' : 'Salva come modello'}
                      </label>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-50">
                <button type="button" onClick={() => setIsExpenseModalOpen(false)} className="px-5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-500 transition-all">{t.cancel}</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-xs font-bold text-white transition-all flex items-center gap-1"><Save size={14} /> {t.save}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. BENEFIT CREATOR DIALOG MODAL */}
      {isBenefitModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl relative border border-slate-100">
            <button onClick={() => setIsBenefitModalOpen(false)} className="absolute top-6 right-6 p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-slate-700"><X size={18} /></button>
            <h3 className="font-display font-bold text-slate-800 text-lg mb-6">{selectedBenefitId ? t.edit_benefit : t.add_benefit}</h3>
            <form onSubmit={saveBenefit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Nome do Benefício</label>
                  <select value={benefitForm.name} onChange={ev => setBenefitForm({...benefitForm, name: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none">
                    {PRESET_BENEFITS.map((b, idx) => <option key={idx} value={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Pioneiro / Relacionado</label>
                  <input required type="text" value={benefitForm.person_related} onChange={ev => setBenefitForm({...benefitForm, person_related: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none" placeholder="Ex: Thayara" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Valor Esperado</label>
                  <input required type="number" step="0.01" value={benefitForm.expected_amount} onChange={ev => setBenefitForm({...benefitForm, expected_amount: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono font-bold" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Valor Recebido</label>
                  <input required type="number" step="0.01" value={benefitForm.received_amount} onChange={ev => setBenefitForm({...benefitForm, received_amount: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono font-bold" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Frequência</label>
                  <select value={benefitForm.frequency} onChange={ev => setBenefitForm({...benefitForm, frequency: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none">
                    {PRESET_FREQ.map((f, idx) => <option key={idx} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Status</label>
                  <select value={benefitForm.status} onChange={ev => setBenefitForm({...benefitForm, status: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none">
                    {PRESET_BENEFIT_STATUS.map((s, idx) => <option key={idx} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-50">
                <button type="button" onClick={() => setIsBenefitModalOpen(false)} className="px-5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-500 transition-all">{t.cancel}</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-xs font-bold text-white transition-all flex items-center gap-1"><Save size={14} /> {t.save}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. PLANNING CREATOR DIALOG MODAL */}
      {isPlanningModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl relative border border-slate-100 overflow-y-auto max-h-[90vh]">
            <button onClick={() => setIsPlanningModalOpen(false)} className="absolute top-6 right-6 p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-slate-700"><X size={18} /></button>
            <h3 className="font-display font-bold text-slate-800 text-lg mb-6">{selectedPlanningId ? t.edit_planning : t.add_planning}</h3>
            <form onSubmit={savePlanning} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Entrada Prevista</label>
                  <input required type="number" value={planningForm.expected_income} onChange={ev => setPlanningForm({...planningForm, expected_income: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono font-bold" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Despesa Prevista</label>
                  <input required type="number" value={planningForm.expected_expense} onChange={ev => setPlanningForm({...planningForm, expected_expense: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono font-bold" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Meta Economia</label>
                  <input required type="number" value={planningForm.savings_goal} onChange={ev => setPlanningForm({...planningForm, savings_goal: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono font-bold" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Poupança Prevista</label>
                  <input required type="number" value={planningForm.expected_savings} onChange={ev => setPlanningForm({...planningForm, expected_savings: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono font-bold" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Teto Gastos Variáveis</label>
                  <input required type="number" value={planningForm.variable_expense_limit} onChange={ev => setPlanningForm({...planningForm, variable_expense_limit: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Limite Supermercado</label>
                  <input required type="number" value={planningForm.supermarket_limit} onChange={ev => setPlanningForm({...planningForm, supermarket_limit: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Limite Lazer</label>
                  <input required type="number" value={planningForm.leisure_limit} onChange={ev => setPlanningForm({...planningForm, leisure_limit: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Limite Crianças</label>
                  <input required type="number" value={planningForm.family_kids_limit} onChange={ev => setPlanningForm({...planningForm, family_kids_limit: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-50">
                <button type="button" onClick={() => setIsPlanningModalOpen(false)} className="px-5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-500 transition-all">{t.cancel}</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-xs font-bold text-white transition-all flex items-center gap-1"><Save size={14} /> {t.save}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. GOAL CREATOR DIALOG MODAL */}
      {isGoalModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl relative border border-slate-100">
            <button onClick={() => setIsGoalModalOpen(false)} className="absolute top-6 right-6 p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-slate-700"><X size={18} /></button>
            <h3 className="font-display font-bold text-slate-800 text-lg mb-6">{selectedGoalId ? t.edit_goal : t.add_goal}</h3>
            <form onSubmit={saveGoal} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1.5">Nome da Meta</label>
                <input required type="text" value={goalForm.name} onChange={ev => setGoalForm({...goalForm, name: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none" placeholder="Ex: Poupança Carro Novo" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Valor Alvo</label>
                  <input required type="number" value={goalForm.target_amount} onChange={ev => setGoalForm({...goalForm, target_amount: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono font-bold" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Guardado Inicial</label>
                  <input required type="number" value={goalForm.saved_amount} onChange={ev => setGoalForm({...goalForm, saved_amount: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono font-bold" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Categoria da Meta</label>
                  <select value={goalForm.category} onChange={ev => setGoalForm({...goalForm, category: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none">
                    {PRESET_GOAL_CATEGORIES.map((g, idx) => <option key={idx} value={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Prioridade</label>
                  <select value={goalForm.priority} onChange={ev => setGoalForm({...goalForm, priority: ev.target.value as 'high'|'medium'|'low'})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none">
                    <option value="high">Alta / Hoch</option>
                    <option value="medium">Média / Mittel</option>
                    <option value="low">Baixa / Niedrig</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1.5">Prazo Estimado</label>
                <input required type="date" value={goalForm.deadline} onChange={ev => setGoalForm({...goalForm, deadline: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none" />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-50">
                <button type="button" onClick={() => setIsGoalModalOpen(false)} className="px-5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-500 transition-all">{t.cancel}</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-xs font-bold text-white transition-all flex items-center gap-1"><Save size={14} /> {t.save}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. EXPENSE TEMPLATE CREATOR / EDITOR DIALOG MODAL */}
      {isTemplateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl relative border border-slate-100">
            <button 
              onClick={() => setIsTemplateModalOpen(false)} 
              className="absolute top-6 right-6 p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X size={18} />
            </button>
            <h3 className="font-display font-bold text-slate-800 text-lg mb-6">
              {selectedTemplateId 
                ? (lang === 'PT' ? 'Editar Modelo' : 'Vorlage bearbeiten') 
                : (lang === 'PT' ? 'Novo Modelo de Despesa' : 'Neue Ausgabenvorlage')}
            </h3>
            <form onSubmit={saveTemplate} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1.5">{lang === 'PT' ? 'Nome do Modelo' : 'Name des Modells'}</label>
                <input 
                  required 
                  type="text" 
                  value={templateForm.name} 
                  onChange={ev => setTemplateForm({...templateForm, name: ev.target.value})} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none" 
                  placeholder="Ex: Aluguel mensal, Assinatura Netflix..." 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{t.category}</label>
                  <select 
                    value={templateForm.category} 
                    onChange={ev => setTemplateForm({...templateForm, category: ev.target.value})} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none"
                  >
                    {[...PRESET_EXP_FIXED, ...PRESET_EXP_VAR].map((c, idx) => (
                      <option key={idx} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{lang === 'PT' ? 'Valor Padrão' : 'Standardbetrag'}</label>
                  <input 
                    required 
                    type="number" 
                    step="0.01" 
                    value={templateForm.defaultAmount} 
                    onChange={ev => setTemplateForm({...templateForm, defaultAmount: parseFloat(ev.target.value) || 0})} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-mono font-bold outline-none" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{lang === 'PT' ? 'Responsável Padrão' : 'Inhaber (Standard)'}</label>
                  <input 
                    type="text" 
                    value={templateForm.defaultResponsiblePerson || ''} 
                    onChange={ev => setTemplateForm({...templateForm, defaultResponsiblePerson: ev.target.value})} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none" 
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{lang === 'PT' ? 'Dia Vencimento' : 'Fälligkeitstag'}</label>
                  <input 
                    required 
                    type="number" 
                    min="1" 
                    max="31" 
                    value={templateForm.defaultDueDay} 
                    onChange={ev => setTemplateForm({...templateForm, defaultDueDay: parseInt(ev.target.value) || 1})} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">{lang === 'PT' ? 'Forma de Pagamento' : 'Zahlungsart'}</label>
                  <select 
                    value={templateForm.defaultPaymentMethod} 
                    onChange={ev => setTemplateForm({...templateForm, defaultPaymentMethod: ev.target.value})} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none"
                  >
                    {PRESET_PAY_METHODS.map((m, idx) => (
                      <option key={idx} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col justify-center gap-1.5 pt-4">
                  <div className="flex items-center">
                    <input 
                      type="checkbox" 
                      id="template_is_recurring" 
                      checked={templateForm.isRecurring} 
                      onChange={ev => setTemplateForm({...templateForm, isRecurring: ev.target.checked})} 
                      className="w-4 h-4 rounded border-slate-300 text-indigo-500 focus:ring-indigo-500" 
                    />
                    <label htmlFor="template_is_recurring" className="text-xs font-bold text-slate-500 ms-2">{lang === 'PT' ? 'Recorrente?' : 'Wiederkehrend?'}</label>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1.5">{lang === 'PT' ? 'Observações' : 'Anmerkungen'}</label>
                <textarea 
                  value={templateForm.notes || ''} 
                  onChange={ev => setTemplateForm({...templateForm, notes: ev.target.value})} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs outline-none h-16" 
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-50">
                <button 
                  type="button" 
                  onClick={() => setIsTemplateModalOpen(false)} 
                  className="px-5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-500 transition-all cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-xs font-bold text-white transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Save size={14} /> {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. ADVANCED MONTH COPY / RECURRENCE DIALOG MODAL */}
      {isCopyModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300 overflow-y-auto">
          <div className="bg-white rounded-[2rem] max-w-4xl w-full p-8 shadow-2xl relative border border-slate-100 flex flex-col my-8">
            <button 
              onClick={() => setIsCopyModalOpen(false)} 
              className="absolute top-6 right-6 p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X size={18} />
            </button>
            
            <div className="border-b border-slate-100 pb-4 mb-6">
              <span className="px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase bg-amber-50 text-amber-700 rounded-full">
                {lang === 'PT' ? 'Rotina Inteligente de Transição' : 'Smarter Übergangsmodus'}
              </span>
              <h3 className="font-display font-bold text-slate-800 text-xl mt-1.5">
                {lang === 'PT' 
                  ? `Importar Dados do Mês ${copySourceMonth}/${copySourceYear} para o Mês Ativo` 
                  : `Vormonatsdaten (${copySourceMonth}/${copySourceYear}) in den aktuellen Monat importieren`}
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                {lang === 'PT' 
                  ? 'Escolha as opções de sincronização de ativos para popular o orçamento atual livre de duplicatas.' 
                  : 'Passen Sie die Synchronisierungsoptionen an para unbegrenzten Datensatztransfer.'}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Config Panel: Checkboxes, overrides and conflict strategies */}
              <div className="lg:col-span-4 space-y-5 bg-slate-50/50 p-5 rounded-2xl border border-slate-100/60">
                <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-2">
                  {lang === 'PT' ? 'Opções de Cópia' : 'Kopieroptionen'}
                </h4>
                
                {/* Copier check options */}
                <div className="space-y-2.5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={copyOptions.copyFixed} 
                      onChange={ev => setCopyOptions({...copyOptions, copyFixed: ev.target.checked})} 
                      className="w-4 h-4 rounded text-rose-500 focus:ring-rose-500 border-slate-300"
                    />
                    <span className="text-xs font-semibold text-slate-650">{lang === 'PT' ? 'Despesas Fixas' : 'Fixkosten'}</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={copyOptions.copyVariable} 
                      onChange={ev => setCopyOptions({...copyOptions, copyVariable: ev.target.checked})} 
                      className="w-4 h-4 rounded text-rose-500 focus:ring-rose-500 border-slate-300"
                    />
                    <span className="text-xs font-semibold text-slate-650">{lang === 'PT' ? 'Despesas Variáveis' : 'Variable Ausgaben'}</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={copyOptions.copyPending} 
                      onChange={ev => setCopyOptions({...copyOptions, copyPending: ev.target.checked})} 
                      className="w-4 h-4 rounded text-rose-500 focus:ring-rose-500 border-slate-300"
                    />
                    <span className="text-xs font-semibold text-slate-650">{lang === 'PT' ? 'Apenas Pendentes' : 'Nur ausstehende'}</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={copyOptions.copyEntries} 
                      onChange={ev => setCopyOptions({...copyOptions, copyEntries: ev.target.checked})} 
                      className="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-500 border-slate-300"
                    />
                    <span className="text-xs font-semibold text-slate-650">{lang === 'PT' ? 'Entradas Relacionadas' : 'Einnahmen kopieren'}</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={copyOptions.copyBenefits} 
                      onChange={ev => setCopyOptions({...copyOptions, copyBenefits: ev.target.checked})} 
                      className="w-4 h-4 rounded text-cocoa-500 focus:ring-cocoa-500 border-slate-300"
                    />
                    <span className="text-xs font-semibold text-slate-650">{lang === 'PT' ? 'Benefícios Estaduais' : 'Kindergeld/Beihilfen'}</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={copyOptions.copyPlannings} 
                      onChange={ev => setCopyOptions({...copyOptions, copyPlannings: ev.target.checked})} 
                      className="w-4 h-4 rounded text-slate-500 focus:ring-slate-500 border-slate-300"
                    />
                    <span className="text-xs font-semibold text-slate-650">{lang === 'PT' ? 'Limites de Planejamento' : 'Budgetplanungsgrenzen'}</span>
                  </label>
                </div>

                {/* Overwrite Status Select */}
                <div className="space-y-1.5 pt-3 border-t border-slate-200">
                  <label className="text-[10px] font-bold uppercase text-slate-400 block">{lang === 'PT' ? 'Forçar Status Destino' : 'Status statusMode'}</label>
                  <select 
                    value={copyOptions.statusMode} 
                    onChange={ev => setCopyOptions({...copyOptions, statusMode: ev.target.value as any})} 
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-bold outline-none"
                  >
                    <option value="keep">{lang === 'PT' ? 'Manter original' : 'Original beibehalten'}</option>
                    <option value="A vencer">{lang === 'PT' ? 'Forçar A vencer' : 'Fällig stellen'}</option>
                    <option value="Pendente">{lang === 'PT' ? 'Forçar Pendente' : 'Ausstehend stellen'}</option>
                    <option value="Pago">{lang === 'PT' ? 'Forçar Pago' : 'Bezahlt stellen'}</option>
                  </select>
                </div>

                {/* Conflict resolution Strategy */}
                <div className="space-y-1.5 pt-3 border-t border-slate-200">
                  <label className="text-[10px] font-bold uppercase text-slate-400 block">{lang === 'PT' ? 'Estratégia Anti-Duplicidade' : 'Duplikat-Konflikt-Lösung'}</label>
                  <select 
                    value={copyOptions.duplicationMode} 
                    onChange={ev => setCopyOptions({...copyOptions, duplicationMode: ev.target.value as any})} 
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-bold outline-none"
                  >
                    <option value="skip">{lang === 'PT' ? 'Ignorar duplicados' : 'Ignorieren (Überspringen)'}</option>
                    <option value="force">{lang === 'PT' ? 'Duplicar mesmo assim' : 'Erstellen trotzdem'}</option>
                    <option value="replace">{lang === 'PT' ? 'Sobrescrever/Substituir' : 'Überschreiben (Ersetzen)'}</option>
                  </select>
                </div>
              </div>

              {/* Right Panel: Source Item Preview list with individual selective checkboxes */}
              <div className="lg:col-span-8 space-y-4">
                <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-xs font-bold text-slate-700">
                    {lang === 'PT' ? 'Lista de Seleção Individual' : 'Einzelne Elementauswahl'}
                  </span>
                  <div className="flex gap-2 text-[10px] font-bold">
                    <button 
                      type="button" 
                      onClick={() => setSelectedSourceExpenseIds(sourceExpenses.map(item => item.id || ''))} 
                      className="text-indigo-650 hover:underline cursor-pointer"
                    >
                      {lang === 'PT' ? 'Marcar todos' : 'Alle wählen'}
                    </button>
                    <span className="text-slate-300">|</span>
                    <button 
                      type="button" 
                      onClick={() => setSelectedSourceExpenseIds([])} 
                      className="text-slate-500 hover:underline cursor-pointer"
                    >
                      {lang === 'PT' ? 'Desmarcar todos' : 'Keine'}
                    </button>
                  </div>
                </div>

                <div className="max-h-64 overflow-y-auto border border-slate-100 rounded-xl divide-y divide-slate-50">
                  {sourceExpenses.map((item) => {
                    const isChecked = selectedSourceExpenseIds.includes(item.id || '');
                    
                    return (
                      <div 
                        key={item.id} 
                        className={`flex justify-between items-center p-3 text-xs font-sans hover:bg-slate-50 transition-all ${
                          isChecked ? 'bg-indigo-50/20' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input 
                            type="checkbox" 
                            checked={isChecked} 
                            onChange={() => {
                              if (isChecked) {
                                setSelectedSourceExpenseIds(selectedSourceExpenseIds.filter(id => id !== item.id));
                              } else {
                                setSelectedSourceExpenseIds([...selectedSourceExpenseIds, item.id || '']);
                              }
                            }} 
                            className="w-4 h-4 rounded text-indigo-505 border-slate-300 animate-none"
                          />
                          <div className="flex flex-col">
                            <span className="font-semibold text-slate-800">{item.description}</span>
                            <span className="text-[10px] text-slate-400 capitalize font-medium">{item.expense_type === 'fixed' ? 'Fixa' : 'Variável'} • {item.category}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="font-mono font-bold text-slate-800">{formatValue(item.amount)}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            item.status === 'Pago' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                          }`}>
                            {item.status}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  {sourceExpenses.length === 0 && (
                    <div className="p-8 text-center text-slate-400 font-medium font-sans">
                      {lang === 'PT' 
                        ? 'Nenhuma despesa encontrada no mês anterior.' 
                        : 'Keine Ausgaben im Vormonat gefunden.'}
                    </div>
                  )}
                </div>

                {/* Summary Section / Cost calculations */}
                <div className="bg-slate-900 text-white p-5 rounded-2xl flex justify-between items-center">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      {lang === 'PT' ? 'Resumo de Transição' : 'Zusammenfassung'}
                    </span>
                    <span className="text-sm font-semibold text-slate-300">
                      {selectedSourceExpenseIds.length} {lang === 'PT' ? 'itens selecionados de' : 'ausgewählte Elemente von'} {sourceExpenses.length}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      {lang === 'PT' ? 'Valor Total Estimado' : 'Gesamtsumme'}
                    </span>
                    <span className="text-lg font-bold font-mono text-emerald-400">
                      {formatValue(
                        sourceExpenses
                          .filter(item => selectedSourceExpenseIds.includes(item.id || ''))
                          .reduce((acc, current) => acc + current.amount, 0)
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-slate-100">
              <button 
                type="button" 
                onClick={() => setIsCopyModalOpen(false)} 
                className="px-5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-500 transition-all cursor-pointer"
              >
                {t.cancel}
              </button>
              <button 
                type="button" 
                onClick={copyPreviousMonthData}
                placeholder="Executar transposição de dados"
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <Repeat size={14} />
                {lang === 'PT' ? 'Iniciar Processamento' : 'Übertragung starten'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MULTI-MONTH CONSOLIDATOR MODAL */}
      {isMultiMonthModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] max-w-lg w-full p-8 shadow-2xl relative border border-slate-100 flex flex-col gap-6">
            <button 
              onClick={() => setIsMultiMonthModalOpen(false)} 
              className="absolute top-6 right-6 p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X size={18} />
            </button>
            
            <div className="space-y-1.5">
              <span className="bg-amber-100 text-amber-850 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest inline-block">
                {lang === 'PT' ? 'Consolidação' : lang === 'DE' ? 'KONSOLIDIERUNG' : 'CONSOLIDAMENTO'}
              </span>
              <h3 className="font-sans font-extrabold text-slate-800 text-xl tracking-tight">
                {lang === 'PT' ? 'Consolidar Múltiplos Meses' : lang === 'DE' ? 'Monate konsolidieren' : 'Consolida Mesi'}
              </h3>
              <p className="text-xs text-slate-400 font-medium leading-relaxed">
                {lang === 'PT' 
                  ? 'Escolha quais meses da sessão você deseja unificar em um único relatório PDF, incluindo tabelas itemizadas e gráficos de tendência.' 
                  : lang === 'DE'
                  ? 'Wählen Sie die Monate aus, die Sie in einem einzigen PDF-Bericht zusammenfassen möchten, inklusive itemisierter Tabellen und Trendgrafiken.'
                  : 'Scegli quali mesi desideri consolidare in un unico report PDF con grafici di tendenza.'}
              </p>
            </div>

            {/* Quick toggles */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedMonthsForConsolidation(['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'])}
                className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer bg-slate-50 px-2.5 py-1 rounded-lg"
              >
                {lang === 'PT' ? 'Todos os Meses' : 'Alle Monate'}
              </button>
              <button
                type="button"
                onClick={() => setSelectedMonthsForConsolidation([])}
                className="text-[10px] font-bold text-rose-600 hover:text-rose-800 hover:underline cursor-pointer bg-slate-50 px-2.5 py-1 rounded-lg"
              >
                {lang === 'PT' ? 'Limpar Seleção' : 'Auswahl aufheben'}
              </button>
            </div>

            {/* Months Checkbox Grid */}
            <div className="grid grid-cols-4 gap-2.5 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
              {['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'].map((m) => {
                const label = lang === 'PT' 
                  ? ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'][parseInt(m)-1]
                  : ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'][parseInt(m)-1];
                const isChecked = selectedMonthsForConsolidation.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      if (isChecked) {
                        setSelectedMonthsForConsolidation(selectedMonthsForConsolidation.filter(x => x !== m));
                      } else {
                        setSelectedMonthsForConsolidation([...selectedMonthsForConsolidation, m].sort());
                      }
                    }}
                    className={`p-2.5 rounded-xl border text-xs font-bold transition-all duration-200 cursor-pointer text-center flex flex-col items-center justify-center gap-1 ${
                      isChecked 
                        ? 'bg-amber-500/10 border-amber-500/50 text-amber-700 font-extrabold shadow-sm' 
                        : 'bg-white border-slate-205 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <span>{label}</span>
                    <span className="text-[9px] text-slate-400 font-mono">{m}/{activeYearFilter.substring(2)}</span>
                  </button>
                );
              })}
            </div>

            {/* Switch to enable dynamic graphics charting */}
            <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-105">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-bold text-slate-700">
                  {lang === 'PT' ? 'Gerar Gráficos de Tendência' : 'Trend-Diagramme generieren'}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  {lang === 'PT' ? 'Renderizar gráficos de barras no documento PDF.' : 'Balkendiagramm direkt im PDF-Dokument anzeigen.'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={includeChartsInConsolidation}
                onChange={ev => setIncludeChartsInConsolidation(ev.target.checked)}
                className="w-4 h-4 text-amber-600 border-slate-300 rounded focus:ring-amber-500 cursor-pointer"
              />
            </div>

            {/* Action triggering */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMultiMonthModalOpen(false)}
                className="flex-1 py-3 text-slate-500 hover:bg-slate-100 rounded-2xl text-xs font-bold transition-all border border-slate-200 cursor-pointer"
              >
                {lang === 'PT' ? 'Cancelar' : 'Abbrechen'}
              </button>
              <button
                type="button"
                disabled={selectedMonthsForConsolidation.length === 0}
                onClick={() => {
                  generateMultiMonthReport(
                    entries,
                    expenses,
                    benefits,
                    currentPlanning ? [currentPlanning] : [],
                    goals,
                    loans,
                    reservePlans,
                    selectedMonthsForConsolidation,
                    activeYearFilter,
                    lang,
                    includeChartsInConsolidation
                  );
                  setIsMultiMonthModalOpen(false);
                }}
                className={`flex-1 py-3 rounded-2xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer ${
                  selectedMonthsForConsolidation.length === 0 
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-amber-600 hover:bg-amber-700 text-white'
                }`}
              >
                <Download size={14} />
                <span>{lang === 'PT' ? 'Baixar Relatório' : 'Bericht herunterladen'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5B. LOAN CREATOR DIALOG MODAL */}
      {isLoanModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl relative border border-slate-100">
            <button onClick={() => { setIsLoanModalOpen(false); setSelectedLoanId(null); }} className="absolute top-6 right-6 p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-slate-700"><X size={18} /></button>
            <h3 className="font-display font-bold text-slate-800 text-lg mb-6">{selectedLoanId ? 'Editar Empréstimo / Dívida' : 'Cadastrar Empréstimo ou Dívida'}</h3>
            <form onSubmit={saveLoan} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1.5">Descrição do Empréstimo</label>
                <input required type="text" value={loanForm.description} onChange={ev => setLoanForm({...loanForm, description: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:ring-2 focus:ring-indigo-500/10" placeholder="Ex: Financiamento Carro, Empréstimo Pessoal" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Credor / Devedor</label>
                  <input type="text" value={loanForm.borrower_or_lender} onChange={ev => setLoanForm({...loanForm, borrower_or_lender: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:ring-2 focus:ring-indigo-500/10" placeholder="Ex: Banco Sparkasse, Irmão" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Categoria</label>
                  <select value={loanForm.category} onChange={ev => setLoanForm({...loanForm, category: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none">
                    <option value="Empréstimo">Empréstimo bancário</option>
                    <option value="Amigo/Familiar">Dinheiro com amigos/família</option>
                    <option value="Dívida Cartão">Fatura pendente</option>
                    <option value="Outro">Outra dívida</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Valor Total</label>
                  <input required type="number" step="0.01" value={loanForm.total_amount} onChange={ev => setLoanForm({...loanForm, total_amount: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono font-bold" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Total Parcelas</label>
                  <input required type="number" value={loanForm.total_installments} onChange={ev => setLoanForm({...loanForm, total_installments: parseInt(ev.target.value) || 1})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono font-bold" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Parcelas Pagas</label>
                  <input required type="number" value={loanForm.paid_installments} onChange={ev => setLoanForm({...loanForm, paid_installments: parseInt(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono font-bold" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1.5">Valor Mensal da Parcela (€)</label>
                <input required type="number" step="0.01" value={loanForm.monthly_payment} onChange={ev => setLoanForm({...loanForm, monthly_payment: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono font-bold" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1.5">Notas / Observações</label>
                <textarea value={loanForm.notes} onChange={ev => setLoanForm({...loanForm, notes: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none h-20" placeholder="Insira informações adicionais sobre taxas de juros, datas de pagamento, etc." />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-50">
                <button type="button" onClick={() => { setIsLoanModalOpen(false); setSelectedLoanId(null); }} className="px-5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-500 transition-all cursor-pointer">{t.cancel}</button>
                <button type="submit" className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white transition-all shadow-md cursor-pointer">{t.save}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5C. RESERVE PLAN CREATOR DIALOG MODAL */}
      {isReserveModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl relative border border-slate-100">
            <button onClick={() => { setIsReserveModalOpen(false); setSelectedReserveId(null); }} className="absolute top-6 right-6 p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-slate-700"><X size={18} /></button>
            <h3 className="font-display font-bold text-slate-800 text-lg mb-6">{selectedReserveId ? 'Editar Plano de Reserva' : 'Configurar Nova Reserva / Sonho'}</h3>
            <form onSubmit={saveReservePlan} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1.5">Nome do Projeto de Reserva</label>
                <input required type="text" value={reserveForm.name} onChange={ev => setReserveForm({...reserveForm, name: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:ring-2 focus:ring-indigo-500/10" placeholder="Ex: Casa Própria, Foodtruck Comercial, Viagem de Férias" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Categoria do Objetivo</label>
                  <select value={reserveForm.category} onChange={ev => setReserveForm({...reserveForm, category: ev.target.value as any})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold outline-none">
                    <option value="house">Compra de Casa / Reforma</option>
                    <option value="foodtruck">Montar um Foodtruck / trailer</option>
                    <option value="trip">Viagem Turística / Férias</option>
                    <option value="other font-bold">Outros Projetos de Reserva</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Previsão (Data de Alvo)</label>
                  <input type="date" value={reserveForm.target_date} onChange={ev => setReserveForm({...reserveForm, target_date: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:ring-2 focus:ring-indigo-500/10 font-bold font-mono" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Valor Alvo total (€)</label>
                  <input required type="number" step="0.01" value={reserveForm.target_amount} onChange={ev => setReserveForm({...reserveForm, target_amount: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono font-bold" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Já guardado (€)</label>
                  <input type="number" step="0.01" value={reserveForm.current_saved} onChange={ev => setReserveForm({...reserveForm, current_saved: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono font-bold" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Contribuição Mensal (€)</label>
                  <input type="number" step="0.01" value={reserveForm.monthly_contribution} onChange={ev => setReserveForm({...reserveForm, monthly_contribution: parseFloat(ev.target.value) || 0})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none font-mono font-bold" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1.5">Notas / Detalhes de Planejamento</label>
                <textarea value={reserveForm.notes} onChange={ev => setReserveForm({...reserveForm, notes: ev.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none h-20" placeholder="Insira detalhes como fornecedores, estimativas de insumos, cotações de passagens, etc." />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-50">
                <button type="button" onClick={() => { setIsReserveModalOpen(false); setSelectedReserveId(null); }} className="px-5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-500 transition-all cursor-pointer">{t.cancel}</button>
                <button type="submit" className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white transition-all shadow-md cursor-pointer">{t.save}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Aesthetic Section Footer */}
      <footer className="text-center text-slate-400 text-[11px] pt-8 border-t border-slate-50 pb-4 font-semibold">
        {t.footer_text}
      </footer>

    </div>
  );
}

const LANGUAGES = [
  { code: 'PT', label: "Orçamento Familiar PT" },
  { code: 'DE', label: "Familienbudget DE" },
  { code: 'IT', label: "Budget Familiare IT" }
] as const;
