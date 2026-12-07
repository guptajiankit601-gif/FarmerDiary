import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { FarmerProvider } from '@/context/FarmerContext';
import { PublicLayout } from '@/layouts/PublicLayout';
import { AppLayout } from '@/layouts/AppLayout';
import { ToastBanner } from '@/components/ui/ToastBanner';

import { LandingPage } from '@/pages/LandingPage';

const SignupPage = lazy(() =>
  import('@/pages/SignupPage').then((m) => ({ default: m.SignupPage })),
);
const LoginPage = lazy(() =>
  import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const OnboardingPage = lazy(() =>
  import('@/pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage })),
);
const PrivacyPage = lazy(() =>
  import('@/pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage })),
);
const TermsPage = lazy(() =>
  import('@/pages/TermsPage').then((m) => ({ default: m.TermsPage })),
);
const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const MandiPricesPage = lazy(() =>
  import('@/pages/MandiPricesPage').then((m) => ({ default: m.MandiPricesPage })),
);
const ProfitCalculatorPage = lazy(() =>
  import('@/pages/ProfitCalculatorPage').then((m) => ({ default: m.ProfitCalculatorPage })),
);
const CropPlannerPage = lazy(() =>
  import('@/pages/CropPlannerPage').then((m) => ({ default: m.CropPlannerPage })),
);
const FarmDiaryPage = lazy(() =>
  import('@/pages/FarmDiaryPage').then((m) => ({ default: m.FarmDiaryPage })),
);
const DiseaseScannerPage = lazy(() =>
  import('@/pages/DiseaseScannerPage').then((m) => ({ default: m.DiseaseScannerPage })),
);
const WeatherPage = lazy(() =>
  import('@/pages/WeatherPage').then((m) => ({ default: m.WeatherPage })),
);
const WarehousePage = lazy(() =>
  import('@/pages/WarehousePage').then((m) => ({ default: m.WarehousePage })),
);
const AssistantChatPage = lazy(() =>
  import('@/pages/AssistantChatPage').then((m) => ({ default: m.AssistantChatPage })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

const RouteLoadingFallback: React.FC = () => (
  <div
    role="status"
    aria-live="polite"
    className="flex min-h-[45dvh] items-center justify-center p-6"
  >
    <div className="flex items-center gap-3 rounded-full border border-[#08090B]/15 bg-white px-5 py-3 shadow-xs">
      <span className="h-3 w-3 animate-pulse rounded-full bg-[#CDF22B] ring-2 ring-[#08090B]" />
      <span className="text-sm font-bold text-[#08090B]">Loading FARMERDIARY...</span>
    </div>
  </div>
);

export const App: React.FC = () => {
  return (
    <FarmerProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />

            <Route element={<PublicLayout />}>
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/onboarding" element={<OnboardingPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />
            </Route>

            <Route element={<AppLayout />}>
              <Route path="/app" element={<DashboardPage />} />
              <Route path="/prices" element={<MandiPricesPage />} />
              <Route path="/profit" element={<ProfitCalculatorPage />} />
              <Route path="/planner" element={<CropPlannerPage />} />
              <Route path="/diary" element={<FarmDiaryPage />} />
              <Route path="/disease" element={<DiseaseScannerPage />} />
              <Route path="/weather" element={<WeatherPage />} />
              <Route path="/warehouse" element={<WarehousePage />} />
              <Route path="/chat" element={<AssistantChatPage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
        <ToastBanner />
      </BrowserRouter>
    </FarmerProvider>
  );
};

export default App;
