import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { CropSafetyView } from '@/features/safety/CropSafetyView';

export const WeatherPage: React.FC = () => {
  useDocumentTitle('Crop Safety — Weather Advisory');
  return <CropSafetyView initialTab="weather" />;
};
