import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { DashboardOverview } from '@/features/dashboard/DashboardOverview';

export const DashboardPage: React.FC = () => {
  useDocumentTitle('Decision Hub');
  return <DashboardOverview />;
};
