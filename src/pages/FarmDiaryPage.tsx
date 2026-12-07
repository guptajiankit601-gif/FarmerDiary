import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { FarmDiaryView } from '@/features/diary/FarmDiaryView';

export const FarmDiaryPage: React.FC = () => {
  useDocumentTitle('Digital Farm Diary');
  return <FarmDiaryView />;
};
