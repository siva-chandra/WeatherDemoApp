import React, { useState, useEffect, useCallback } from "react";
import { Header } from "./components/Header";
import { SearchBar } from "./components/SearchBar";
import { CurrentWeatherCard } from "./components/CurrentWeatherCard";
import { PlanningRecommendations } from "./components/PlanningRecommendations";
import { Forecast7Day } from "./components/Forecast7Day";
import { FavoritesBar } from "./components/FavoritesBar";
import { WeatherAlertsBanner } from "./components/WeatherAlertsBanner";
import { SettingsModal } from "./components/SettingsModal";

import {
  CityResult,
  WeatherData,
  UserPreferences,
  SavedLocation,
  WeatherAlert,
} from "./types";
import {
  loadPreferences,
  savePreferences,
  toggleSavedLocation,
  addToSearchHistory,
} from "./utils/storage";
import { checkLocationAlerts, convertTemp } from "./utils/weatherUtils";
import { CloudOff, RefreshCw, AlertCircle, Compass, Sparkles } from "lucide-react";

// Default city on initial launch if no saved or current location
const DEFAULT_CITY: CityResult = {
  id: 5128581,
  name: "New York",
  latitude: 40.7128,
  longitude: -74.006,
  country: "United States",
  admin1: "New York",
};

export default function App() {
  const [preferences, setPreferences] = useState<UserPreferences>(() => loadPreferences());
  const [selectedCity, setSelectedCity] = useState<CityResult>(DEFAULT_CITY);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [activeAlerts, setActiveAlerts] = useState<WeatherAlert[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isGPSLoading, setIsGPSLoading] = useState<boolean>(false);

  // Fetch forecast weather data for a city
  const fetchWeatherForCity = useCallback(async (city: CityResult, currentPrefs: UserPreferences) => {
    setIsLoading(true);
    setError(null);

    try {
      const tempUnit = currentPrefs.tempUnit;
      const windUnit = currentPrefs.windUnit;

      let raw: any = null;
      const proxyUrl = `/api/forecast?latitude=${city.latitude}&longitude=${city.longitude}&temperature_unit=${tempUnit}&wind_speed_unit=${windUnit}`;
      const proxyResponse = await fetch(proxyUrl).catch(() => null);

      if (proxyResponse && proxyResponse.ok) {
        const contentType = proxyResponse.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          raw = await proxyResponse.json().catch(() => null);
        }
      }

      // Direct Open-Meteo API fallback for static hosting deployments (e.g. Cloudflare Pages/Workers SPA)
      if (!raw || (!raw.current_weather && !raw.current)) {
        const tempUnitParam = tempUnit === "fahrenheit" ? "&temperature_unit=fahrenheit" : "";
        const windUnitParam = windUnit === "mph" ? "&wind_speed_unit=mph" : windUnit === "ms" ? "&wind_speed_unit=ms" : "";
        const directUrl = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current_weather=true&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&daily=weathercode,weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_hours,precipitation_probability_max,wind_speed_10m_max&timezone=auto${tempUnitParam}${windUnitParam}`;

        const directRes = await fetch(directUrl);
        if (!directRes.ok) {
          throw new Error(`Failed to load weather data from Open-Meteo (Status ${directRes.status})`);
        }
        raw = await directRes.json();
      }

      if (!raw || (!raw.current_weather && !raw.current)) {
        throw new Error("Invalid weather data format received from forecast service");
      }

      const curr = raw.current || raw.current_weather || {};
      const dailyData = raw.daily || {};

      // Parse daily 7-day forecast array
      const parsedDaily = (dailyData.time || []).map((timeStr: string, idx: number) => ({
        date: timeStr,
        weatherCode: dailyData.weather_code ? dailyData.weather_code[idx] : (dailyData.weathercode ? dailyData.weathercode[idx] : 0),
        tempMax: dailyData.temperature_2m_max ? dailyData.temperature_2m_max[idx] : 0,
        tempMin: dailyData.temperature_2m_min ? dailyData.temperature_2m_min[idx] : 0,
        apparentTempMax: dailyData.apparent_temperature_max ? dailyData.apparent_temperature_max[idx] : undefined,
        apparentTempMin: dailyData.apparent_temperature_min ? dailyData.apparent_temperature_min[idx] : undefined,
        precipSum: dailyData.precipitation_sum ? dailyData.precipitation_sum[idx] : undefined,
        precipProb: dailyData.precipitation_probability_max ? dailyData.precipitation_probability_max[idx] : undefined,
        uvIndexMax: dailyData.uv_index_max ? dailyData.uv_index_max[idx] : undefined,
        windSpeedMax: dailyData.wind_speed_10m_max ? dailyData.wind_speed_10m_max[idx] : undefined,
        sunrise: dailyData.sunrise ? dailyData.sunrise[idx] : undefined,
        sunset: dailyData.sunset ? dailyData.sunset[idx] : undefined,
      }));

      const parsedData: WeatherData = {
        city,
        current: {
          temperature: curr.temperature !== undefined ? curr.temperature : curr.temperature_2m,
          weatherCode: curr.weathercode !== undefined ? curr.weathercode : curr.weather_code,
          windSpeed: curr.windspeed !== undefined ? curr.windspeed : curr.wind_speed_10m,
          windDirection: curr.winddirection !== undefined ? curr.winddirection : curr.wind_direction_10m,
          isDay: curr.is_day !== undefined ? Boolean(curr.is_day) : true,
          time: curr.time || new Date().toISOString(),
          apparentTemp: curr.apparent_temperature,
          humidity: curr.relative_humidity_2m,
          precipitation: curr.precipitation,
          pressure: curr.surface_pressure || curr.pressure_msl,
          uvIndex: curr.uv_index,
        },
        daily: parsedDaily,
        units: {
          temperature: tempUnit,
          windSpeed: windUnit,
        },
        fetchedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setWeatherData(parsedData);

      // Check severe weather change alert for saved locations
      if (currentPrefs.alertsEnabled) {
        const savedMatch = currentPrefs.savedLocations.find(
          (s) => s.name.toLowerCase() === city.name.toLowerCase() || (Math.abs(s.latitude - city.latitude) < 0.05)
        );

        if (savedMatch) {
          const tempInC = tempUnit === "celsius" ? curr.temperature : convertTemp(curr.temperature, "fahrenheit", "celsius");
          const alertTriggered = checkLocationAlerts(savedMatch, tempInC, curr.weathercode ?? curr.weather_code, currentPrefs.alertTempDropThreshold);

          if (alertTriggered) {
            setActiveAlerts((prev) => {
              if (prev.some((a) => a.cityId === alertTriggered.cityId && a.type === alertTriggered.type)) return prev;
              return [alertTriggered, ...prev];
            });
          }

          // Update location lastTemp and lastWeatherCode in storage
          const updatedSaved = currentPrefs.savedLocations.map((s) => {
            if (s.id === savedMatch.id) {
              return {
                ...s,
                lastTemp: tempInC,
                lastWeatherCode: curr.weathercode ?? curr.weather_code,
                lastUpdated: new Date().toISOString(),
              };
            }
            return s;
          });

          const newPrefs = { ...currentPrefs, savedLocations: updatedSaved };
          setPreferences(newPrefs);
          savePreferences(newPrefs);
        }
      }
    } catch (err: any) {
      setError(err.message || "Failed to retrieve weather data from Open-Meteo.");
      setWeatherData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial fetch on mount & when selected city or unit preferences change
  useEffect(() => {
    fetchWeatherForCity(selectedCity, preferences);
  }, [selectedCity, preferences.tempUnit, preferences.windUnit, fetchWeatherForCity]);

  // Handle city selection from search or history
  const handleSelectCity = (city: CityResult) => {
    setSelectedCity(city);
    const updatedPrefs = addToSearchHistory(preferences, city.name);
    setPreferences(updatedPrefs);
  };

  // Handle current GPS location lookup
  const handleUseGPSLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setIsGPSLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;

          // Reverse geocode via Open-Meteo or create location entry
          const res = await fetch(`/api/geocoding?name=location&count=1`).catch(() => null);
          const cityResult: CityResult = {
            id: Date.now(),
            name: "My GPS Location",
            latitude: lat,
            longitude: lon,
            country: "Current GPS",
          };

          setSelectedCity(cityResult);
        } catch {
          setSelectedCity({
            id: Date.now(),
            name: "GPS Location",
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        } finally {
          setIsGPSLoading(false);
        }
      },
      (err) => {
        setIsGPSLoading(false);
        setError("Unable to retrieve GPS position: " + err.message);
      },
      { timeout: 8000 }
    );
  };

  // Check if current city is in saved favorites
  const isCurrentCityFavorite = preferences.savedLocations.some(
    (loc) =>
      loc.name.toLowerCase() === selectedCity.name.toLowerCase() ||
      (Math.abs(loc.latitude - selectedCity.latitude) < 0.05 && Math.abs(loc.longitude - selectedCity.longitude) < 0.05)
  );

  const handleToggleFavoriteCurrent = () => {
    const updated = toggleSavedLocation(preferences, selectedCity);
    setPreferences(updated);
  };

  const handleSelectSavedLocation = (loc: SavedLocation) => {
    setSelectedCity({
      id: Number(loc.id) || Date.now(),
      name: loc.name,
      country: loc.country,
      admin1: loc.admin1,
      latitude: loc.latitude,
      longitude: loc.longitude,
    });
  };

  const handleRemoveSavedLocation = (loc: SavedLocation) => {
    const updated = toggleSavedLocation(preferences, loc);
    setPreferences(updated);
  };

  const handleDismissAlert = (id: string) => {
    setActiveAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-sky-500 selection:text-white antialiased">
      {/* Top Application Header */}
      <Header
        preferences={preferences}
        onUpdatePreferences={(updated) => {
          setPreferences(updated);
          savePreferences(updated);
        }}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onToggleFavoritesDrawer={() => setIsSettingsOpen(true)}
        alertCount={activeAlerts.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* City Search Bar & Action Inputs */}
        <section className="space-y-4">
          <SearchBar
            onSelectCity={handleSelectCity}
            onUseCurrentLocation={handleUseGPSLocation}
            searchHistory={preferences.searchHistory}
            isLocationLoading={isGPSLoading}
          />

          {/* Quick Saved Favorites Bar */}
          <FavoritesBar
            savedLocations={preferences.savedLocations}
            activeLocationId={selectedCity.name}
            tempUnit={preferences.tempUnit}
            onSelectLocation={handleSelectSavedLocation}
            onRemoveLocation={handleRemoveSavedLocation}
          />
        </section>

        {/* Severe Weather Change Alerts Banner */}
        <WeatherAlertsBanner
          alerts={activeAlerts}
          onDismissAlert={handleDismissAlert}
          onClearAllAlerts={() => setActiveAlerts([])}
        />

        {/* Loading State Skeleton */}
        {isLoading && (
          <div className="p-12 text-center bg-slate-900/60 rounded-3xl border border-slate-800 space-y-4 animate-pulse">
            <div className="w-16 h-16 bg-sky-500/20 text-sky-400 rounded-full flex items-center justify-center mx-auto">
              <RefreshCw className="w-8 h-8 animate-spin" />
            </div>
            <p className="text-sm font-semibold text-sky-300">
              Fetching real-time weather & 7-day forecast for {selectedCity.name}...
            </p>
          </div>
        )}

        {/* Graceful Error Display */}
        {!isLoading && error && (
          <div className="p-8 bg-rose-950/30 border border-rose-500/40 rounded-3xl text-center space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
              <CloudOff className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Weather Data Unavailable</h3>
              <p className="text-xs text-rose-300 mt-1 max-w-md mx-auto">{error}</p>
            </div>
            <button
              onClick={() => fetchWeatherForCity(selectedCity, preferences)}
              className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-xl transition-all shadow-lg cursor-pointer inline-flex items-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Try Again
            </button>
          </div>
        )}

        {/* Main Weather Intelligence View */}
        {!isLoading && !error && weatherData && (
          <div className="space-y-6">
            {/* Current Weather Hero Card */}
            <CurrentWeatherCard
              weatherData={weatherData}
              isFavorite={isCurrentCityFavorite}
              onToggleFavorite={handleToggleFavoriteCurrent}
              onRefresh={() => fetchWeatherForCity(selectedCity, preferences)}
              isRefreshing={isLoading}
            />

            {/* Smart Planning Recommendations & AI Attire Intelligence */}
            <PlanningRecommendations
              weatherData={weatherData}
              preferences={preferences}
              onOpenSettings={() => setIsSettingsOpen(true)}
            />

            {/* 7-Day Forecast */}
            <Forecast7Day
              dailyForecast={weatherData.daily}
              tempUnit={weatherData.units.temperature}
            />
          </div>
        )}
      </main>

      {/* Personalization Settings Drawer / Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        preferences={preferences}
        onUpdatePreferences={(updated) => {
          setPreferences(updated);
          savePreferences(updated);
        }}
      />

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
        <p>Powered by Open-Meteo Geocoding & Forecast API • Google Gemini AI Studio Build</p>
      </footer>
    </div>
  );
}
