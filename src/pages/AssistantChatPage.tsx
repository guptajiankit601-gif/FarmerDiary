import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { AssistantChatView } from '@/features/assistant/AssistantChatView';

export const AssistantChatPage: React.FC = () => {
  useDocumentTitle('AI Decision Partner');
  return <AssistantChatView />;
};
