import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { LoginForm } from '@/features/auth/LoginForm';

export const LoginPage: React.FC = () => {
  useDocumentTitle('Farmer Sign In');

  return (
    <div className="mx-auto flex max-w-7xl justify-center px-4 py-12 sm:px-6 lg:py-16">
      <LoginForm />
    </div>
  );
};
