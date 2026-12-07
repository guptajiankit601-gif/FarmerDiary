import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { SignupForm } from '@/features/auth/SignupForm';

export const SignupPage: React.FC = () => {
  useDocumentTitle('Create Farm Account');

  return (
    <div className="mx-auto flex max-w-7xl justify-center px-4 py-10 sm:px-6 lg:py-14">
      <SignupForm />
    </div>
  );
};
