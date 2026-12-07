import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ProfitCalculator } from '@/features/profit/ProfitCalculator';

export const ProfitCalculatorPage: React.FC = () => {
  useDocumentTitle('Crop Profit & Break-Even Calculator');
  return <ProfitCalculator />;
};
