import React from "react";
import {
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
  Glasses,
  Wind,
  Droplets,
  Gauge,
  Sunrise,
  Sunset,
  Star,
  RefreshCw,
  Compass,
} from "lucide-react";
import { WeatherData, SavedLocation, TempUnit } from "../types";
import { getWMOInfo, formatTemp, formatWind } from "../utils/weatherUtils";

interface CurrentWeatherCardProps {
  weatherData: WeatherData;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

// Icon mapper for dynamic WMO weather icons
const renderWeatherIcon = (iconName: string, className: string) => {
  switch (iconName) {
    case "Sun":
      return <Sun className={className} />;
    case "Moon":
      return <Moon className={className} />;
    case "SunMedium":
      return <SunMedium className={className} />;
    case "MoonStar":
      return <MoonStar className={className} />;
    case "CloudSun":
      return <CloudSun className={className} />;
    case "CloudMoon":
      return <CloudMoon className={className} />;
    case "Cloud":
      return <Cloud className={className} />;
    case "CloudFog":
      return <CloudFog className={className} />;
    case "CloudDrizzle":
      return <CloudDrizzle className={className} />;
    case "CloudRain":
      return <CloudRain className={className} />;
    case "CloudRainWind":
      return <CloudRainWind className={className} />;
    case "CloudSnow":
      return <CloudSnow className={className} />;
    case "Snowflake":
      return <Snowflake className={className} />;
    case "CloudLightning":
      return <CloudLightning className={className} />;
    default:
      return <Cloud className={className} />;
  }
};

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({
  weatherData,
  isFavorite,
  onToggleFavorite,
  onRefresh,
  isRefreshing = false,
}) => {
  const { city, current, daily, units, fetchedAt } = weatherData;
  const wmo = getWMOInfo(current.weatherCode, current.isDay);
  const todayForecast = daily[0];

  const tempFormatted = formatTemp(current.temperature, units.temperature);
  const apparentTempFormatted = current.apparentTemp !== undefined
    ? formatTemp(current.apparentTemp, units.temperature)
    : tempFormatted;

  const windFormatted = formatWind(current.windSpeed, units.windSpeed);

  // Convert wind degrees to cardinal direction
  const getWindDirectionLabel = (deg: number) => {
    const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return directions[Math.round(deg / 45) % 8];
  };

  return (
    <div
      id="current-weather-hero"
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${wmo.gradient} p-6 sm:p-8 text-white shadow-2xl transition-all duration-500 border border-white/20`}
    >
      {/* Dynamic Background Atmosphere Glow */}
      <div className="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />
      <div className="absolute -left-16 -bottom-16 w-80 h-80 rounded-full bg-black/20 blur-3xl pointer-events-none" />

      {/* Top Bar: Location Header & Action Controls */}
      <div className="relative z-10 flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight drop-shadow-sm">
              {city.name}
            </h2>
            <button
              id="btn-toggle-favorite-star"
              onClick={onToggleFavorite}
              className={`p-2 rounded-full backdrop-blur-md transition-all cursor-pointer ${
                isFavorite
                  ? "bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/40"
                  : "bg-black/20 text-white/70 hover:text-white hover:bg-black/40"
              }`}
              title={isFavorite ? "Remove from Favorites" : "Save to Favorite Locations"}
            >
              <Star className={`w-5 h-5 ${isFavorite ? "fill-slate-950" : ""}`} />
            </button>
          </div>

          <p className="text-sm font-medium text-white/80 mt-0.5">
            {[city.admin1, city.country].filter(Boolean).join(", ")}
          </p>

          <div className="flex items-center gap-2 text-xs text-white/70 mt-1 font-mono">
            <span>Lat: {city.latitude.toFixed(2)}°</span>
            <span>•</span>
            <span>Lon: {city.longitude.toFixed(2)}°</span>
          </div>
        </div>

        {/* Right side controls & Timestamp */}
        <div className="flex items-center gap-3">
          <button
            id="btn-refresh-weather"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/20 hover:bg-black/30 border border-white/20 text-xs font-semibold backdrop-blur-md transition-all cursor-pointer disabled:opacity-50"
            title="Refresh current weather data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {/* Main Temp & Condition Section */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6 items-center my-4">
        <div className="flex items-baseline gap-4">
          <span className="text-6xl sm:text-7xl font-black tracking-tight drop-shadow-md">
            {tempFormatted}
          </span>

          <div className="space-y-1">
            <div className="text-sm font-semibold text-white/90">
              Feels like {apparentTempFormatted}
            </div>
            {todayForecast && (
              <div className="flex items-center gap-2 text-xs font-medium text-white/80">
                <span>H: {formatTemp(todayForecast.tempMax, units.temperature)}</span>
                <span>•</span>
                <span>L: {formatTemp(todayForecast.tempMin, units.temperature)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Weather Icon & Label */}
        <div className="flex items-center md:justify-end gap-4">
          <div className="p-4 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 shadow-inner">
            {renderWeatherIcon(wmo.iconName, "w-12 h-12 text-white drop-shadow-md animate-bounce-slow")}
          </div>
          <div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-md uppercase tracking-wider text-white border border-white/30 mb-1">
              {wmo.label}
            </span>
            <p className="text-xs text-white/80 font-medium">
              WMO Code {current.weatherCode}
            </p>
          </div>
        </div>
      </div>

      {/* Detailed Weather Stats Grid */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8">
        {/* Humidity */}
        <div className="p-3.5 rounded-2xl bg-black/20 backdrop-blur-md border border-white/10 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-sky-500/20 text-sky-200">
            <Droplets className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-white/70 font-medium">Humidity</div>
            <div className="text-sm font-bold text-white">
              {current.humidity !== undefined ? `${current.humidity}%` : "N/A"}
            </div>
          </div>
        </div>

        {/* Wind Speed & Direction */}
        <div className="p-3.5 rounded-2xl bg-black/20 backdrop-blur-md border border-white/10 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-teal-500/20 text-teal-200">
            <Wind className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-white/70 font-medium">Wind Speed</div>
            <div className="text-sm font-bold text-white flex items-center gap-1">
              {windFormatted}
              {current.windDirection !== undefined && (
                <span className="text-[10px] text-teal-200 font-semibold uppercase">
                  ({getWindDirectionLabel(current.windDirection)})
                </span>
              )}
            </div>
          </div>
        </div>

        {/* UV Index */}
        <div className="p-3.5 rounded-2xl bg-black/20 backdrop-blur-md border border-white/10 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-200">
            <Glasses className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-white/70 font-medium">UV Index</div>
            <div className="text-sm font-bold text-white">
              {current.uvIndex !== undefined ? Math.round(current.uvIndex) : todayForecast?.uvIndexMax !== undefined ? Math.round(todayForecast.uvIndexMax) : "Low"}
            </div>
          </div>
        </div>

        {/* Air Pressure */}
        <div className="p-3.5 rounded-2xl bg-black/20 backdrop-blur-md border border-white/10 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-200">
            <Gauge className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-white/70 font-medium">Pressure</div>
            <div className="text-sm font-bold text-white">
              {current.pressure !== undefined ? `${Math.round(current.pressure)} hPa` : "1013 hPa"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
