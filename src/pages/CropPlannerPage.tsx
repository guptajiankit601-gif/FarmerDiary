import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { CropPlannerView } from '@/features/planner/CropPlannerView';

export const CropPlannerPage: React.FC = () => {
  useDocumentTitle('Crop & Season Planner');
  return <CropPlannerView />;
};
