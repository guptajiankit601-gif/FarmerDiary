import React from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { OnboardingForm } from '@/features/auth/OnboardingForm';

export const OnboardingPage: React.FC = () => {
  useDocumentTitle('Farm Profile Onboarding');

  return (
    <div className="mx-auto flex max-w-7xl justify-center px-4 py-10 sm:px-6 lg:py-14">
      <OnboardingForm />
    </div>
  );
};
