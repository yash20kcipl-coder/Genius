import React from 'react';
import {
  Fuel,
  Receipt,
  Car,
  UtensilsCrossed,
  Hotel,
  PhoneCall,
  Package,
} from 'lucide-react-native';
import { ExpenseCategory } from '../../../types/expense';

export interface CategoryMeta {
  id: ExpenseCategory;
  label: string;
  icon: (size: number, color: string) => React.ReactNode;
  color: string;
  bgColor: string;
  borderColor: string;
}

export const EXPENSE_CATEGORIES: CategoryMeta[] = [
  {
    id: 'fuel',
    label: 'Fuel / Mileage',
    icon: (size, color) => <Fuel size={size} color={color} strokeWidth={2.3} />,
    color: '#0284C7',
    bgColor: '#E0F2FE',
    borderColor: '#BAE6FD',
  },
  {
    id: 'toll',
    label: 'Toll',
    icon: (size, color) => <Receipt size={size} color={color} strokeWidth={2.3} />,
    color: '#1D4ED8',
    bgColor: '#DBEAFE',
    borderColor: '#BFDBFE',
  },
  {
    id: 'local_transport',
    label: 'Local Transport',
    icon: (size, color) => <Car size={size} color={color} strokeWidth={2.3} />,
    color: '#0D9488',
    bgColor: '#CCFBF1',
    borderColor: '#99F6E4',
  },
  {
    id: 'food',
    label: 'Food & Meals',
    icon: (size, color) => <UtensilsCrossed size={size} color={color} strokeWidth={2.3} />,
    color: '#D97706',
    bgColor: '#FEF3C7',
    borderColor: '#FDE68A',
  },
  {
    id: 'accommodation',
    label: 'Accommodation',
    icon: (size, color) => <Hotel size={size} color={color} strokeWidth={2.3} />,
    color: '#7E22CE',
    bgColor: '#F3E8FF',
    borderColor: '#E9D5FF',
  },
  {
    id: 'communication',
    label: 'Communication',
    icon: (size, color) => <PhoneCall size={size} color={color} strokeWidth={2.3} />,
    color: '#2563EB',
    bgColor: '#EFF6FF',
    borderColor: '#DBEAFE',
  },
  {
    id: 'other',
    label: 'Other Supplies',
    icon: (size, color) => <Package size={size} color={color} strokeWidth={2.3} />,
    color: '#64748B',
    bgColor: '#F1F5F9',
    borderColor: '#CBD5E1',
  },
];

export const getCategoryMeta = (category: ExpenseCategory): CategoryMeta => {
  const found = EXPENSE_CATEGORIES.find((c) => c.id === category);
  return (
    found || {
      id: 'other',
      label: 'Other',
      icon: (size, color) => <Package size={size} color={color} strokeWidth={2.3} />,
      color: '#64748B',
      bgColor: '#F1F5F9',
      borderColor: '#CBD5E1',
    }
  );
};
