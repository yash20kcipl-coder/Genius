import { useSelector } from 'react-redux';
import { store, RootState } from './store';
import { ExpenseState } from './reducers/expense';
import {
  ExpenseItem,
  ExpenseStatus,
  NewExpensePayload,
} from '../types/expense';
import {
  addExpenseAction,
  addMultipleExpensesAction,
  deleteExpenseAction,
} from './actions/expense';

interface ExpenseSummary {
  total: number;
  approved: number;
  submitted: number;
  returned: number;
  paid: number;
}

export interface ExpenseStoreHook extends ExpenseState {
  addExpense: (payload: NewExpensePayload) => Promise<ExpenseItem>;
  addMultipleExpenses: (payloads: NewExpensePayload[]) => Promise<ExpenseItem[]>;
  getExpenseById: (id: string) => ExpenseItem | undefined;
  getExpensesByStatus: (status: ExpenseStatus | 'all') => ExpenseItem[];
  getExpenseSummary: () => ExpenseSummary;
  deleteExpense: (id: string) => void;
}

const expenseActions = {
  addExpense: (payload: NewExpensePayload) =>
    store.dispatch(addExpenseAction(payload) as any),
  addMultipleExpenses: (payloads: NewExpensePayload[]) =>
    store.dispatch(addMultipleExpensesAction(payloads) as any),
  getExpenseById: (id: string) =>
    store.getState().expense.expenses.find((e) => e.id === id),
  getExpensesByStatus: (status: ExpenseStatus | 'all') => {
    const list = store.getState().expense.expenses;
    if (status === 'all') return list;
    return list.filter((e) => e.status === status);
  },
  getExpenseSummary: (): ExpenseSummary => {
    const list = store.getState().expense.expenses;
    const total = list.reduce((acc, curr) => acc + curr.amount, 0);
    const approved = list
      .filter((e) => e.status === 'approved')
      .reduce((acc, curr) => acc + curr.amount, 0);
    const submitted = list
      .filter((e) => e.status === 'submitted')
      .reduce((acc, curr) => acc + curr.amount, 0);
    const returned = list
      .filter((e) => e.status === 'returned')
      .reduce((acc, curr) => acc + curr.amount, 0);
    const paid = list
      .filter((e) => e.status === 'paid')
      .reduce((acc, curr) => acc + curr.amount, 0);

    return { total, approved, submitted, returned, paid };
  },
  deleteExpense: (id: string) => store.dispatch(deleteExpenseAction(id)),
};

export function useExpenseStore(): ExpenseStoreHook;
export function useExpenseStore<T>(selector: (state: ExpenseStoreHook) => T): T;
export function useExpenseStore<T>(
  selector?: (state: ExpenseStoreHook) => T
): T | ExpenseStoreHook {
  const expense = useSelector((state: RootState) => state.expense);
  const combined: ExpenseStoreHook = { ...expense, ...expenseActions };
  return selector ? selector(combined) : combined;
}

useExpenseStore.getState = (): ExpenseStoreHook => ({
  ...store.getState().expense,
  ...expenseActions,
});
