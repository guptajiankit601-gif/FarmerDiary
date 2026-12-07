import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  Calculator,
  CalendarRange,
  BookOpenText,
  ScanSearch,
  CloudSun,
  Warehouse,
  MessageSquareText,
  Menu,
  X,
  MapPin,
  LogOut,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { BrandMark } from '@/assets/BrandMark';
import { useFarmer } from '@/context/FarmerContext';
import { WEATHER_BY_DISTRICT } from '@/data/weatherForecastData';

interface NavItem {
  to: string;
  hiLabel: string;
  enLabel: string;
  hiShort: string;
  enShort: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/app', hiLabel: 'निर्णय डैशबोर्ड', enLabel: 'Dashboard', hiShort: 'होम', enShort: 'Home', icon: LayoutDashboard },
  { to: '/prices', hiLabel: 'मंडी भाव', enLabel: 'Mandi Prices', hiShort: 'मंडी', enShort: 'Mandi', icon: TrendingUp },
  { to: '/profit', hiLabel: 'शुद्ध मुनाफ़ा', enLabel: 'Net Profit', hiShort: 'मुनाफ़ा', enShort: 'Profit', icon: Calculator },
  { to: '/planner', hiLabel: 'सीज़न प्लानर', enLabel: 'Season Planner', hiShort: 'प्लानर', enShort: 'Plan', icon: CalendarRange },
  { to: '/diary', hiLabel: 'खर्चा डायरी', enLabel: 'Expense Diary', hiShort: 'डायरी', enShort: 'Diary', icon: BookOpenText },
  { to: '/disease', hiLabel: 'पत्ती रोग जांच', enLabel: 'Crop Care Scan', hiShort: 'जांच', enShort: 'Scan', icon: ScanSearch },
  { to: '/weather', hiLabel: 'मौसम व स्प्रे', enLabel: 'Weather & Spray', hiShort: 'मौसम', enShort: 'Weather', icon: CloudSun },
  { to: '/warehouse', hiLabel: 'गोदाम स्टॉक', enLabel: 'Warehouses', hiShort: 'गोदाम', enShort: 'Storage', icon: Warehouse },
  { to: '/chat', hiLabel: 'AI सहायक', enLabel: 'AI Assistant', hiShort: 'AI मदद', enShort: 'Ask AI', icon: MessageSquareText },
];

const MOBILE_BOTTOM_ITEMS = [NAV_ITEMS[0], NAV_ITEMS[1], NAV_ITEMS[4], NAV_ITEMS[6], NAV_ITEMS[8]];

export const AppLayout: React.FC = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const {
    activeFarmer,
    isAuthenticated,
    selectedDistrict,
    setSelectedDistrict,
    updateLanguage,
    logout,
    resetDemoData,
  } = useFarmer();

  const isHi = activeFarmer.language !== 'EN';
  const districts = Object.keys(WEATHER_BY_DISTRICT);

  return (
    <div className="min-h-dvh overflow-x-clip bg-[#FAF8F3] text-[#08090B] lg:flex">
      <a
        href="#app-main"
        className="visually-hidden focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#08090B] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#CDF22B]"
      >
        Skip to workspace content
      </a>

      {/* Desktop Left Sidebar */}
      <aside className="hidden w-68 shrink-0 flex-col border-r border-[#08090B]/12 bg-white/80 backdrop-blur-md lg:flex print:hidden">
        <div className="flex items-center justify-between border-b border-[#08090B]/10 px-5 py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <BrandMark variant="reference" className="h-9 w-9 shrink-0" />
            <div>
              <span className="font-display block text-base font-extrabold tracking-tight text-[#08090B]">
                FARMERDIARY
              </span>
              <span className="block text-[11px] font-semibold text-[#08090B]/60">
                {isHi ? 'किसान निर्णय साथी' : 'Kisan Decision Hub'}
              </span>
            </div>
          </Link>
        </div>

        <nav aria-label="Workspace Navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                    isActive
                      ? 'border border-[#08090B] bg-[#CDF22B] font-bold text-[#08090B] shadow-xs'
                      : 'text-[#08090B]/80 hover:bg-[#D9E8E7]/60 hover:text-[#08090B]'
                  }`
                }
              >
                <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                <span>{isHi ? item.hiLabel : item.enLabel}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-[#08090B]/10 p-4">
          <div className="rounded-2xl border border-[#A8C9C8] bg-[#D9E8E7]/55 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold tracking-wide text-[#08090B]/70 uppercase">
                {isAuthenticated && !activeFarmer.isGuestDemo
                  ? isHi
                    ? 'किसान खाता'
                    : 'Farmer Account'
                  : isHi
                    ? 'अतिथि डेमो मोड'
                    : 'Guest Demo Mode'}
              </p>
              <Link
                to="/onboarding"
                title={isHi ? 'खेत प्रोफ़ाइल बदलें' : 'Edit Farm Profile'}
                className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-[#08090B] hover:bg-[#CDF22B]"
              >
                <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                <span>{isHi ? 'बदलें' : 'Edit'}</span>
              </Link>
            </div>
            <p className="mt-1 truncate text-sm font-extrabold text-[#08090B]">
              {activeFarmer.name}
            </p>
            <p className="text-xs text-[#08090B]/75">
              {activeFarmer.village}, {activeFarmer.district} • {activeFarmer.totalAcres}{' '}
              {isHi ? 'एकड़' : 'ac'}
            </p>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#08090B]/15 bg-white px-2.5 py-1.5 text-xs font-bold text-[#08090B] hover:bg-[#FAF8F3]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isHi ? 'रीसेट डेमो' : 'Reset Demo'}</span>
              </button>
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                  aria-label="Sign out"
                  title="Log out"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#08090B]/15 bg-white text-[#08090B] hover:bg-[#FEE2E2]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-full border border-[#08090B] bg-[#CDF22B] px-3 py-1.5 text-xs font-bold text-[#08090B]"
                >
                  {isHi ? 'लॉग इन' : 'Login'}
                </Link>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 border-b border-[#08090B]/10 bg-[#FAF8F3]/95 backdrop-blur-md print:hidden">
          <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
            <div className="flex min-w-0 items-center gap-1.5 lg:hidden">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open workspace navigation"
                aria-expanded={drawerOpen}
                className="inline-flex min-h-[40px] min-w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#08090B]/15 bg-white text-[#08090B]"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <Link to="/app" className="flex min-w-0 items-center gap-1.5">
                <BrandMark variant="reference" className="h-8 w-8 shrink-0" />
                <span className="font-display truncate text-[11px] font-extrabold tracking-tight text-[#08090B] sm:text-sm">
                  FARMERDIARY
                </span>
              </Link>
            </div>

            <div className="hidden items-center gap-2 lg:flex">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A8C9C8] bg-[#D9E8E7]/75 px-3 py-1 text-xs font-bold text-[#08090B]">
                {isHi ? 'रबी 2026–27 सीज़न' : 'Rabi 2026–27 Season'}
              </span>
              {!isAuthenticated || activeFarmer.isGuestDemo ? (
                <span className="rounded-full border border-[#08090B]/15 bg-[#CDF22B]/55 px-3 py-1 text-xs font-bold text-[#08090B]">
                  {isHi
                    ? 'अतिथि डेमो — सभी टूल खुले हैं'
                    : 'Guest Demo — All Tools Unlocked'}
                </span>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
              {/* District Selector */}
              <label htmlFor="district-switcher" className="sr-only">
                Active Farm District
              </label>
              <div className="flex items-center gap-1 rounded-full border border-[#08090B]/15 bg-white px-2.5 py-1 sm:gap-1.5 sm:px-3 sm:py-1.5">
                <MapPin className="hidden h-4 w-4 shrink-0 text-[#163828] sm:block" aria-hidden="true" />
                <select
                  id="district-switcher"
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="max-w-[74px] truncate bg-transparent text-xs font-bold text-[#08090B] focus:outline-none sm:max-w-none sm:text-sm"
                >
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              {/* Segmented Hindi / English Toggle */}
              <div
                role="group"
                aria-label="Language switcher"
                className="inline-flex shrink-0 items-center rounded-full border border-[#08090B]/15 bg-white p-0.5"
              >
                <button
                  type="button"
                  aria-pressed={isHi}
                  onClick={() => updateLanguage('HI')}
                  className={`min-h-[30px] cursor-pointer rounded-full px-2 text-xs font-bold sm:min-h-[32px] sm:px-2.5 ${
                    isHi ? 'bg-[#D9E8E7] text-[#08090B]' : 'text-[#08090B]/65'
                  }`}
                >
                  हिं
                </button>
                <button
                  type="button"
                  aria-pressed={!isHi}
                  onClick={() => updateLanguage('EN')}
                  className={`min-h-[30px] cursor-pointer rounded-full px-2 text-xs font-bold sm:min-h-[32px] sm:px-2.5 ${
                    !isHi ? 'bg-[#D9E8E7] text-[#08090B]' : 'text-[#08090B]/65'
                  }`}
                >
                  EN
                </button>
              </div>

              <Link
                to="/chat"
                className="hidden min-h-[38px] items-center gap-1.5 rounded-full border border-[#08090B] bg-[#CDF22B] px-4 py-1.5 text-xs font-bold text-[#08090B] transition-transform hover:-translate-y-0.5 sm:inline-flex"
              >
                <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                <span>{isHi ? 'AI से पूछें' : 'Ask AI'}</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Mobile Slide-Over Navigation Drawer */}
        {drawerOpen ? (
          <div
            className="fixed inset-0 z-50 flex lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Workspace menu"
          >
            <div
              className="fixed inset-0 bg-[#08090B]/45 backdrop-blur-xs"
              onClick={() => setDrawerOpen(false)}
            />
            <div className="relative z-10 flex w-76 max-w-[85vw] flex-col bg-[#FAF8F3] text-[#08090B] shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#08090B]/10 px-4 py-4">
                <div className="flex items-center gap-2.5">
                  <BrandMark variant="reference" className="h-8 w-8" />
                  <span className="font-display font-extrabold tracking-tight">FARMERDIARY</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#08090B]/15 bg-white text-[#08090B]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Mobile Workspace Navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setDrawerOpen(false)}
                      className={({ isActive }) =>
                        `flex min-h-[46px] items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold ${
                          isActive
                            ? 'border border-[#08090B] bg-[#CDF22B] font-bold text-[#08090B]'
                            : 'text-[#08090B]/85 hover:bg-[#D9E8E7]/60'
                        }`
                      }
                    >
                      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span>{isHi ? item.hiLabel : item.enLabel}</span>
                    </NavLink>
                  );
                })}
              </nav>

              <div className="border-t border-[#08090B]/10 bg-white/75 p-4">
                <p className="text-sm font-bold">{activeFarmer.name}</p>
                <p className="text-xs text-[#08090B]/70">
                  {activeFarmer.village}, {activeFarmer.district}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link
                    to="/onboarding"
                    onClick={() => setDrawerOpen(false)}
                    className="rounded-full border border-[#08090B]/20 bg-white px-3 py-2 text-center text-xs font-bold text-[#08090B]"
                  >
                    {isHi ? 'खेत प्रोफ़ाइल' : 'Edit Farm'}
                  </Link>
                  {isAuthenticated ? (
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setDrawerOpen(false);
                        navigate('/login');
                      }}
                      className="rounded-full border border-[#08090B] bg-[#CDF22B] px-3 py-2 text-xs font-bold text-[#08090B]"
                    >
                      {isHi ? 'लॉग आउट' : 'Log Out'}
                    </button>
                  ) : (
                    <Link
                      to="/login"
                      onClick={() => setDrawerOpen(false)}
                      className="rounded-full border border-[#08090B] bg-[#CDF22B] px-3 py-2 text-center text-xs font-bold text-[#08090B]"
                    >
                      {isHi ? 'लॉग इन' : 'Sign In'}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <main
          id="app-main"
          className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-24 sm:px-6 lg:px-8 lg:pb-10"
        >
          <Outlet />
        </main>

        {/* Mobile Bottom Thumb Navigation */}
        <nav
          aria-label="Quick Mobile Navigation"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-[#08090B]/12 bg-white/95 backdrop-blur-md lg:hidden print:hidden"
        >
          <ul className="grid grid-cols-5">
            {MOBILE_BOTTOM_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `flex min-h-[60px] flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${
                        isActive ? 'text-[#08090B]' : 'text-[#08090B]/60'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={`rounded-full px-3.5 py-1 transition-colors ${
                            isActive ? 'border border-[#08090B] bg-[#CDF22B] text-[#08090B]' : ''
                          }`}
                        >
                          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                        </span>
                        <span>{isHi ? item.hiShort : item.enShort}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
};
