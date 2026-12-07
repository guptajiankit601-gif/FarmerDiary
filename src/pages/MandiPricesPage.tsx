import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { MandiBoard } from '@/features/mandi/MandiBoard';

export const MandiPricesPage: React.FC = () => {
  useDocumentTitle('Live Mandi Prices');
  return <MandiBoard />;
};
