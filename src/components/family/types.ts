export interface FamilyEntry {
  id?: string;
  date: string;
  type: string;
  person_name: string;
  category: string;
  description: string;
  netto: number;
  brutto: number;
  origin: string;
  status: string;
  expected_date: string;
  received_date: string;
  notes: string;
  created_at?: string;
  updated_at?: string;
}

export interface FamilyExpense {
  id?: string;
  date: string;
  expense_type: 'fixed' | 'variable';
  category: string;
  description: string;
  amount: number;
  person_responsible: string;
  payment_method: string;
  status: string;
  due_date: string;
  paid_date: string;
  notes: string;
  recurring: boolean;
  loan_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface FamilyBenefit {
  id?: string;
  name: string;
  person_related: string;
  expected_amount: number;
  received_amount: number;
  expected_date: string;
  received_date: string;
  frequency: string;
  status: string;
  payer_org: string;
  notes: string;
  created_at?: string;
  updated_at?: string;
}

export interface FamilyPlanning {
  id?: string;
  month: string; // '01'-'12'
  year: string;  // YYYY
  expected_income: number;
  expected_expense: number;
  expected_savings: number;
  savings_goal: number;
  variable_expense_limit: number;
  supermarket_limit: number;
  leisure_limit: number;
  transport_limit: number;
  family_kids_limit: number;
  notes: string;
  is_closed: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface FamilyGoal {
  id?: string;
  name: string;
  target_amount: number;
  saved_amount: number;
  deadline: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  created_at?: string;
  updated_at?: string;
}

export interface FamilyAlterationLog {
  id?: string;
  entityType: string;
  entityId: string;
  action: string;
  description: string;
  timestamp: string;
}

export interface BudgetAlert {
  id: string;
  alertKey: string;
  type: string;
  severity: "critical" | "warning" | "info" | "success";
  title: string;
  message: string;
  amount?: number;
  relatedItemId?: string;
  relatedItemType?: "expense" | "income" | "benefit" | "goal" | "recurring";
  month: number;
  year: number;
  dueDate?: string;
  createdAt: string;
  dismissible: boolean;
  dismissed?: boolean;
}

export interface ExpenseTemplate {
  id?: string;
  name: string;
  category: string;
  defaultAmount: number;
  defaultPaymentMethod: string;
  defaultResponsiblePerson: string;
  defaultDueDay: number;
  isRecurring: boolean;
  frequency: "monthly" | "weekly" | "biweekly" | "yearly" | "custom";
  notes?: string;
  lastUsedAt?: string;
  usageCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface FamilyLoan {
  id?: string;
  description: string;
  total_amount: number;
  total_installments: number;
  paid_installments: number;
  monthly_payment?: number;
  borrower_or_lender?: string;
  category?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface FamilyReservePlan {
  id?: string;
  name: string;
  target_amount: number;
  current_saved: number;
  monthly_contribution?: number;
  category: 'house' | 'foodtruck' | 'trip' | 'other';
  target_date?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

