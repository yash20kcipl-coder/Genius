import dayjs from 'dayjs';
import { AppDispatch } from '../store';
import { ExpenseItem, NewExpensePayload } from '../../types/expense';
import {
  ADD_EXPENSE,
  ADD_MULTIPLE_EXPENSES,
  DELETE_EXPENSE,
} from '../reducers/expense';

export const addExpenseAction = (payload: NewExpensePayload) => {
  return async (dispatch: AppDispatch): Promise<ExpenseItem> => {
    await new Promise<void>((resolve) => setTimeout(resolve, 500));

    const newExpense: ExpenseItem = {
      id: `exp-${Date.now()}`,
      claimId: payload.claimId || 'IN98-FRPS-2608-0136',
      category: payload.category,
      amount: payload.amount,
      description: payload.description,
      date: dayjs().format('YYYY-MM-DD'),
      time: dayjs().format('hh:mm A'),
      status: 'submitted',
      receiptPhotoUri: payload.receiptPhotoUri,
      gpsLocation: payload.gpsLocation,
      mileage: payload.mileage,
    };

    dispatch({ type: ADD_EXPENSE, payload: newExpense });
    return newExpense;
  };
};

export const addMultipleExpensesAction = (payloads: NewExpensePayload[]) => {
  return async (dispatch: AppDispatch): Promise<ExpenseItem[]> => {
    await new Promise<void>((resolve) => setTimeout(resolve, 600));

    const newItems: ExpenseItem[] = payloads.map((payload, idx) => ({
      id: `exp-${Date.now()}-${idx}`,
      claimId: payload.claimId || 'IN98-FRPS-2608-0136',
      category: payload.category,
      amount: payload.amount,
      description: payload.description,
      date: dayjs().format('YYYY-MM-DD'),
      time: dayjs().format('hh:mm A'),
      status: 'submitted',
      receiptPhotoUri: payload.receiptPhotoUri,
      gpsLocation: payload.gpsLocation,
      mileage: payload.mileage,
    }));

    dispatch({ type: ADD_MULTIPLE_EXPENSES, payload: newItems });
    return newItems;
  };
};

export const deleteExpenseAction = (id: string) => ({
  type: DELETE_EXPENSE,
  payload: id,
});
