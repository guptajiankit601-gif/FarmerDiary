import React from 'react';
import { CloudSun, Wind, Droplets, Thermometer, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { WEATHER_BY_DISTRICT } from '@/data/weatherForecastData';
import { useFarmer } from '@/context/FarmerContext';
import { Badge, Card, PageHeader, StatCard } from '@/components/ui/Primitives';
import { WeatherRainTempChart } from '@/components/charts/FarmCharts';

export const WeatherAdvisoryView: React.FC = () => {
  const { selectedDistrict, setSelectedDistrict } = useFarmer();
  const weather = WEATHER_BY_DISTRICT[selectedDistrict] ?? WEATHER_BY_DISTRICT.Nashik;
  const districts = Object.keys(WEATHER_BY_DISTRICT);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Hyperlocal Agromet & Spray Radar"
        title={`Weather & Spray Window — ${weather.district}`}
        subtitle="Plan pesticide sprays, fertigation, and sun-curing around wind drift, leaf dew, and rain probability."
        actions={
          <div className="flex items-center gap-2">
            <label htmlFor="weather-district" className="text-xs font-bold text-[#3D4A40] uppercase">
              District:
            </label>
            <select
              id="weather-district"
              value={weather.district}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#CFC6B2] bg-white px-3 text-sm font-bold text-[#163828]"
            >
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}, {WEATHER_BY_DISTRICT[d].state}
                </option>
              ))}
            </select>
          </div>
        }
      />

      {weather.alertBanner ? (
        <Card
          className={
            weather.alertBanner.level === 'warning'
              ? 'border-[#FED7AA] bg-[#FFF7ED]'
              : 'border-[#FDE68A] bg-[#FFFBEB]'
          }
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className={`mt-0.5 h-5 w-5 shrink-0 ${
                weather.alertBanner.level === 'warning' ? 'text-[#C2410C]' : 'text-[#B45309]'
              }`}
              aria-hidden="true"
            />
            <div>
              <h2 className="text-sm font-extrabold text-[#1C241E]">
                {weather.alertBanner.title}
              </h2>
              <p className="mt-1 text-sm text-[#3D4A40]">{weather.alertBanner.message}</p>
            </div>
          </div>
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Current Temperature"
          value={`${weather.currentTempC}°C`}
          subtext={`Feels like ${weather.feelsLikeC}°C • UV ${weather.uvIndex}`}
          icon={Thermometer}
          tone="amber"
        />
        <StatCard
          label="Relative Humidity"
          value={`${weather.humidityPercent}%`}
          subtext={`Soil status: ${weather.soilMoistureLabel}`}
          icon={Droplets}
          tone="forest"
        />
        <StatCard
          label="Surface Wind"
          value={`${weather.windKmh} km/h`}
          subtext={weather.windKmh <= 12 ? 'Safe for boom/knapsack spray' : 'Drift risk — wait'}
          icon={Wind}
          tone={weather.windKmh <= 12 ? 'emerald' : 'clay'}
        />
        <StatCard
          label="Optimal Slots Today"
          value={`${weather.hourlySpraySlots.filter((s) => s.suitability === 'Optimal').length} Slots`}
          subtext="Low wind & <15% rain risk"
          icon={CloudSun}
          tone="emerald"
        />
      </div>

      {/* Hourly Spray Suitability */}
      <Card>
        <h2 className="text-lg font-bold text-[#163828]">Today&apos;s Hourly Spray Suitability</h2>
        <p className="mb-4 text-xs text-[#637166]">
          Green slots keep drift minimal (&lt;12 km/h wind) and prevent rapid leaf evaporation.
        </p>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {weather.hourlySpraySlots.map((slot) => (
            <div
              key={slot.hourLabel}
              className={`rounded-xl border p-4 ${
                slot.suitability === 'Optimal'
                  ? 'border-[#BBF7D0] bg-[#F0FDF4]'
                  : slot.suitability === 'Caution'
                    ? 'border-[#FDE68A] bg-[#FFFBEB]'
                    : 'border-[#FED7AA] bg-[#FFF7ED]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-extrabold text-[#163828]">{slot.hourLabel}</span>
                <Badge
                  tone={
                    slot.suitability === 'Optimal'
                      ? 'emerald'
                      : slot.suitability === 'Caution'
                        ? 'amber'
                        : 'clay'
                  }
                >
                  {slot.suitability === 'Optimal' ? (
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  ) : null}
                  {slot.suitability}
                </Badge>
              </div>
              <p className="mt-2 text-xs font-semibold text-[#3D4A40]">
                {slot.tempC}°C • Wind {slot.windKmh} km/h • Humidity {slot.humidityPercent}% • Rain{' '}
                {slot.rainProbPercent}%
              </p>
              <p className="mt-1.5 text-xs text-[#637166]">{slot.reason}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* 7-Day Chart + Daily Cards */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <h3 className="mb-1 text-base font-bold text-[#163828]">
            7-Day Temperature &amp; Rain Probability
          </h3>
          <p className="mb-4 text-xs text-[#637166]">
            Plan harvesting, drying, and urea top-dressing ahead of showers.
          </p>
          <WeatherRainTempChart data={weather.forecast7d} height={260} />
        </Card>

        <Card className="lg:col-span-6">
          <h3 className="mb-3 text-base font-bold text-[#163828]">7-Day Field Outlook</h3>
          <ul className="space-y-2">
            {weather.forecast7d.map((d) => (
              <li
                key={d.dateLabel}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F3EFE4] bg-[#FAF8F3] px-3.5 py-2.5 text-sm"
              >
                <div className="min-w-[110px]">
                  <span className="font-bold text-[#163828]">{d.day}</span>{' '}
                  <span className="text-xs text-[#637166]">{d.dateLabel}</span>
                  <p className="text-xs text-[#3D4A40]">{d.condition}</p>
                </div>
                <div className="text-xs font-semibold text-[#3D4A40] tabular-nums">
                  {d.minTempC}° / {d.maxTempC}°C • Rain {d.rainProbPercent}%
                </div>
                <Badge
                  tone={
                    d.sprayRating === 'Good'
                      ? 'emerald'
                      : d.sprayRating === 'Moderate'
                        ? 'amber'
                        : 'clay'
                  }
                >
                  Spray: {d.sprayRating}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
};
