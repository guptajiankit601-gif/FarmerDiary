import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { WarehouseView } from '@/features/warehouse/WarehouseView';

export const WarehousePage: React.FC = () => {
  useDocumentTitle('Warehouse & Storage Tracker');
  return <WarehouseView />;
};
