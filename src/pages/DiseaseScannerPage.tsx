import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { CropSafetyView } from '@/features/safety/CropSafetyView';

export const DiseaseScannerPage: React.FC = () => {
  useDocumentTitle('Crop Safety — Disease Detection');
  return <CropSafetyView initialTab="disease" />;
};
