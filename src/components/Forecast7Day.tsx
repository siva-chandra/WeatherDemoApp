import React, { useState } from "react";
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Droplets,
  Wind,
  Sunrise,
  Sunset,
  Glasses,
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudRainWind,
  CloudSnow,
  Snowflake,
  CloudLightning,
  SunMedium,
  MoonStar,
} from "lucide-react";
import { DailyForecastDay, TempUnit } from "../types";
import { getWMOInfo, formatTemp } from "../utils/weatherUtils";

interface Forecast7DayProps {
  dailyForecast: DailyForecastDay[];
  tempUnit: TempUnit;
}

const renderSmallWeatherIcon = (iconName: string) => {
  const className = "w-6 h-6 text-sky-400 shrink-0";
  switch (iconName) {
    case "Sun":
      return <Sun className="w-6 h-6 text-amber-400 shrink-0" />;
    case "Moon":
      return <Moon className="w-6 h-6 text-indigo-300 shrink-0" />;
    case "SunMedium":
      return <SunMedium className="w-6 h-6 text-amber-300 shrink-0" />;
    case "MoonStar":
      return <MoonStar className="w-6 h-6 text-indigo-300 shrink-0" />;
    case "CloudSun":
      return <CloudSun className="w-6 h-6 text-sky-300 shrink-0" />;
    case "CloudMoon":
      return <CloudMoon className="w-6 h-6 text-indigo-300 shrink-0" />;
    case "Cloud":
      return <Cloud className={className} />;
    case "CloudFog":
      return <CloudFog className="w-6 h-6 text-teal-300 shrink-0" />;
    case "CloudDrizzle":
      return <CloudDrizzle className="w-6 h-6 text-cyan-300 shrink-0" />;
    case "CloudRain":
      return <CloudRain className="w-6 h-6 text-blue-400 shrink-0" />;
    case "CloudRainWind":
      return <CloudRainWind className="w-6 h-6 text-blue-500 shrink-0" />;
    case "CloudSnow":
      return <CloudSnow className="w-6 h-6 text-sky-200 shrink-0" />;
    case "Snowflake":
      return <Snowflake className="w-6 h-6 text-indigo-200 shrink-0" />;
    case "CloudLightning":
      return <CloudLightning className="w-6 h-6 text-purple-400 shrink-0" />;
    default:
      return <Cloud className={className} />;
  }
};

export const Forecast7Day: React.FC<Forecast7DayProps> = ({ dailyForecast, tempUnit }) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  if (!dailyForecast || dailyForecast.length === 0) {
    return null;
  }

  // Calculate global min and max temperature across 7 days for proportional range bars
  const globalMin = Math.min(...dailyForecast.map((d) => d.tempMin));
  const globalMax = Math.max(...dailyForecast.map((d) => d.tempMax));
  const tempSpan = Math.max(1, globalMax - globalMin);

  const formatDate = (dateStr: string, index: number) => {
    if (index === 0) return "Today";
    if (index === 1) return "Tomorrow";

    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    } catch {
      return dateStr;
    }
  };

  const formatTime = (isoTimeStr?: string) => {
    if (!isoTimeStr) return "N/A";
    try {
      const d = new Date(isoTimeStr);
      return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
    } catch {
      return "N/A";
    }
  };

  const toggleExpand = (idx: number) => {
    setExpandedIndex(expandedIndex === idx ? null : idx);
  };

  return (
    <div id="forecast-7day-section" className="bg-slate-900/90 rounded-3xl p-6 sm:p-7 border border-slate-800 shadow-xl">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-sky-500/20 text-sky-400">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">7-Day Forecast</h3>
            <p className="text-xs text-slate-400">
              Detailed daily outlook, temperature ranges, and precipitation probability
            </p>
          </div>
        </div>
      </div>

      <div className="divide-y divide-slate-800/80">
        {dailyForecast.map((day, idx) => {
          const wmo = getWMOInfo(day.weatherCode, true);
          const isExpanded = expandedIndex === idx;

          // Calculate bar offsets
          const leftOffset = Math.max(0, Math.min(100, ((day.tempMin - globalMin) / tempSpan) * 100));
          const rightOffset = Math.max(0, Math.min(100, ((globalMax - day.tempMax) / tempSpan) * 100));

          return (
            <div key={`day-fc-${idx}`} className="py-3.5 first:pt-0 last:pb-0 transition-colors">
              <div
                onClick={() => toggleExpand(idx)}
                className="grid grid-cols-12 items-center gap-2 sm:gap-4 cursor-pointer group hover:bg-slate-800/40 p-2 rounded-2xl transition-all"
              >
                {/* Date Label */}
                <div className="col-span-4 sm:col-span-3">
                  <span className="font-bold text-sm text-white group-hover:text-sky-300 transition-colors block">
                    {formatDate(day.date, idx)}
                  </span>
                  <span className="text-[11px] text-slate-400 block font-medium">
                    {wmo.label}
                  </span>
                </div>

                {/* Weather Icon & Rain probability */}
                <div className="col-span-2 sm:col-span-2 flex items-center gap-2">
                  {renderSmallWeatherIcon(wmo.iconName)}
                  {(day.precipProb ?? 0) > 15 && (
                    <span className="hidden sm:flex items-center gap-0.5 text-[11px] font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
                      <Droplets className="w-3 h-3 shrink-0" />
                      {day.precipProb}%
                    </span>
                  )}
                </div>

                {/* Temperature Visual Bar & Range */}
                <div className="col-span-5 sm:col-span-6 flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-400 w-9 text-right">
                    {formatTemp(day.tempMin, tempUnit)}
                  </span>

                  {/* Gradient Temp Range Track */}
                  <div className="relative flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-500"
                      style={{
                        left: `${leftOffset}%`,
                        right: `${rightOffset}%`,
                      }}
                    />
                  </div>

                  <span className="text-xs font-bold text-white w-9">
                    {formatTemp(day.tempMax, tempUnit)}
                  </span>
                </div>

                {/* Expand Toggle Chevron */}
                <div className="col-span-1 text-right">
                  <button
                    className="p-1 rounded-lg text-slate-500 group-hover:text-slate-300 transition-colors"
                    title="Toggle detailed day view"
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Expanded Day Details Drawer */}
              {isExpanded && (
                <div className="mt-3 p-4 bg-slate-950/60 rounded-2xl border border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-slate-300 animate-fadeIn">
                  {/* Sunrise / Sunset */}
                  <div className="flex items-center gap-2.5">
                    <Sunrise className="w-4 h-4 text-amber-400 shrink-0" />
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-semibold">Sunrise</div>
                      <div className="font-bold text-white">{formatTime(day.sunrise)}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Sunset className="w-4 h-4 text-rose-400 shrink-0" />
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-semibold">Sunset</div>
                      <div className="font-bold text-white">{formatTime(day.sunset)}</div>
                    </div>
                  </div>

                  {/* Rain Sum / Probability */}
                  <div className="flex items-center gap-2.5">
                    <Droplets className="w-4 h-4 text-cyan-400 shrink-0" />
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-semibold">Precipitation</div>
                      <div className="font-bold text-white">
                        {day.precipSum ? `${day.precipSum.toFixed(1)} mm` : "0.0 mm"}{" "}
                        <span className="text-[10px] text-cyan-300">({day.precipProb ?? 0}%)</span>
                      </div>
                    </div>
                  </div>

                  {/* UV Index Max */}
                  <div className="flex items-center gap-2.5">
                    <Glasses className="w-4 h-4 text-yellow-400 shrink-0" />
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-semibold">UV Index Max</div>
                      <div className="font-bold text-white">
                        {day.uvIndexMax ? Math.round(day.uvIndexMax) : "Low"}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
