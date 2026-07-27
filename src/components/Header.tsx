import React from "react";
import { CloudSun, Settings, Bell, Bookmark } from "lucide-react";
import { TempUnit, UserPreferences } from "../types";

interface HeaderProps {
  preferences: UserPreferences;
  onUpdatePreferences: (updated: UserPreferences) => void;
  onOpenSettings: () => void;
  onToggleFavoritesDrawer: () => void;
  alertCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  preferences,
  onUpdatePreferences,
  onOpenSettings,
  onToggleFavoritesDrawer,
  alertCount,
}) => {
  const toggleTempUnit = () => {
    const nextUnit: TempUnit = preferences.tempUnit === "celsius" ? "fahrenheit" : "celsius";
    onUpdatePreferences({
      ...preferences,
      tempUnit: nextUnit,
    });
  };

  return (
    <header id="main-app-header" className="sticky top-0 z-30 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 text-white transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/20 text-white font-bold">
            <CloudSun className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-white via-sky-100 to-sky-300 bg-clip-text text-transparent">
              Weather Intelligence
            </h1>
            <p className="text-xs text-slate-400 hidden sm:block">
              Open-Meteo Data & Real-Time Smart Recommendations
            </p>
          </div>
        </div>

        {/* Quick Actions & Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Saved Locations Shortcut Button */}
          <button
            id="btn-favorites-drawer"
            onClick={onToggleFavoritesDrawer}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700/90 text-slate-200 text-xs font-medium border border-slate-700/60 transition-all cursor-pointer"
            title="Saved Locations"
          >
            <Bookmark className="w-4 h-4 text-sky-400 fill-sky-400/20" />
            <span className="hidden md:inline">Saved</span>
            <span className="ml-0.5 px-1.5 py-0.2 text-[10px] bg-sky-500/20 text-sky-300 font-semibold rounded-full border border-sky-500/30">
              {preferences.savedLocations.length}
            </span>
          </button>

          {/* Alert Notification Count Badge */}
          {alertCount > 0 && (
            <div className="relative">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-bounce">
                <Bell className="w-4 h-4" />
              </div>
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full">
                {alertCount}
              </span>
            </div>
          )}

          {/* Temperature Unit Selector Switch */}
          <div id="unit-switch-container" className="flex items-center bg-slate-800/90 p-0.5 rounded-lg border border-slate-700/60">
            <button
              id="btn-unit-celsius"
              onClick={() => onUpdatePreferences({ ...preferences, tempUnit: "celsius" })}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                preferences.tempUnit === "celsius"
                  ? "bg-sky-500 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              °C
            </button>
            <button
              id="btn-unit-fahrenheit"
              onClick={() => onUpdatePreferences({ ...preferences, tempUnit: "fahrenheit" })}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                preferences.tempUnit === "fahrenheit"
                  ? "bg-sky-500 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              °F
            </button>
          </div>

          {/* Settings Button */}
          <button
            id="btn-open-settings"
            onClick={onOpenSettings}
            className="p-2 rounded-lg bg-slate-800/90 hover:bg-slate-700/90 text-slate-300 hover:text-white border border-slate-700/60 transition-all cursor-pointer"
            title="Settings & Personalization"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
