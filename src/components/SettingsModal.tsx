import React from "react";
import { Settings, X, Sliders, Bell, Bookmark, Trash2, Check } from "lucide-react";
import { UserPreferences, TempUnit, WindUnit } from "../types";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: UserPreferences;
  onUpdatePreferences: (updated: UserPreferences) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  preferences,
  onUpdatePreferences,
}) => {
  if (!isOpen) return null;

  const handleTempUnitChange = (tempUnit: TempUnit) => {
    onUpdatePreferences({ ...preferences, tempUnit });
  };

  const handleWindUnitChange = (windUnit: WindUnit) => {
    onUpdatePreferences({ ...preferences, windUnit });
  };

  const handleAlertsToggle = (enabled: boolean) => {
    onUpdatePreferences({ ...preferences, alertsEnabled: enabled });
  };

  const handleThresholdChange = (val: number) => {
    onUpdatePreferences({ ...preferences, alertTempDropThreshold: val });
  };

  const handleRemoveSaved = (locId: string) => {
    const updated = preferences.savedLocations.filter((item) => item.id !== locId);
    onUpdatePreferences({ ...preferences, savedLocations: updated });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-500/20 text-sky-400">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">App Settings & Personalization</h3>
              <p className="text-xs text-slate-400">Customize units and weather alert triggers</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Section 1: Temperature & Units */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-sky-400 uppercase tracking-wider">
              <Sliders className="w-4 h-4" />
              <span>Units & Display</span>
            </div>

            {/* Temp Unit Selector */}
            <div className="flex items-center justify-between p-3.5 bg-slate-800/60 rounded-2xl border border-slate-700/60">
              <div>
                <div className="text-sm font-semibold text-white">Temperature Unit</div>
                <div className="text-xs text-slate-400">Select Celsius or Fahrenheit</div>
              </div>

              <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-700">
                <button
                  onClick={() => handleTempUnitChange("celsius")}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    preferences.tempUnit === "celsius"
                      ? "bg-sky-500 text-white shadow-sm"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  °C (Celsius)
                </button>
                <button
                  onClick={() => handleTempUnitChange("fahrenheit")}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    preferences.tempUnit === "fahrenheit"
                      ? "bg-sky-500 text-white shadow-sm"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  °F (Fahrenheit)
                </button>
              </div>
            </div>

            {/* Wind Speed Unit Selector */}
            <div className="flex items-center justify-between p-3.5 bg-slate-800/60 rounded-2xl border border-slate-700/60">
              <div>
                <div className="text-sm font-semibold text-white">Wind Speed Unit</div>
                <div className="text-xs text-slate-400">Select km/h, mph, or m/s</div>
              </div>

              <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-700">
                {(["kmh", "mph", "ms"] as WindUnit[]).map((w) => (
                  <button
                    key={w}
                    onClick={() => handleWindUnitChange(w)}
                    className={`px-2.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer uppercase ${
                      preferences.windUnit === w
                        ? "bg-sky-500 text-white shadow-sm"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 2: Custom Weather Alerts */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
              <Bell className="w-4 h-4" />
              <span>Custom Weather Alerts</span>
            </div>

            {/* Enable Alerts Toggle */}
            <div className="flex items-center justify-between p-3.5 bg-slate-800/60 rounded-2xl border border-slate-700/60">
              <div>
                <div className="text-sm font-semibold text-white">Weather Change Notifications</div>
                <div className="text-xs text-slate-400">Alert when rain or sharp temp drops occur in saved locations</div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={preferences.alertsEnabled}
                  onChange={(e) => handleAlertsToggle(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500" />
              </label>
            </div>

            {/* Temperature Drop Alert Threshold */}
            {preferences.alertsEnabled && (
              <div className="p-3.5 bg-slate-800/60 rounded-2xl border border-slate-700/60 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-white">Temp Drop Alert Sensitivity</div>
                  <span className="text-xs font-bold text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-md border border-amber-500/30">
                    ≥ {preferences.alertTempDropThreshold}°C drop
                  </span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="10"
                  step="1"
                  value={preferences.alertTempDropThreshold}
                  onChange={(e) => handleThresholdChange(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>2°C (Sensitive)</span>
                  <span>5°C (Balanced)</span>
                  <span>10°C (Extreme only)</span>
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Gemini AI Settings for Static Hostings */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-purple-400 uppercase tracking-wider">
              <Sliders className="w-4 h-4" />
              <span>Gemini AI Recommendations (Static Deployments)</span>
            </div>

            <div className="p-3.5 bg-slate-800/60 rounded-2xl border border-slate-700/60 space-y-2">
              <div className="text-sm font-semibold text-white">Gemini API Key</div>
              <div className="text-xs text-slate-400">
                Required for static hosts like Cloudflare Pages/Workers if no backend server exists.
              </div>
              <input
                type="password"
                placeholder="AIzaSy..."
                value={preferences.geminiApiKey || ""}
                onChange={(e) =>
                  onUpdatePreferences({ ...preferences, geminiApiKey: e.target.value.trim() })
                }
                className="w-full bg-slate-900 border border-slate-700 text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-purple-500 font-mono placeholder-slate-600"
              />
              <p className="text-[11px] text-slate-500">
                Stored securely in your browser's local storage.
              </p>
            </div>
          </div>

          {/* Section 3: Manage Favorite Locations */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
              <Bookmark className="w-4 h-4" />
              <span>Saved Favorite Locations ({preferences.savedLocations.length})</span>
            </div>

            <div className="max-h-40 overflow-y-auto divide-y divide-slate-800 rounded-2xl border border-slate-700/60 bg-slate-800/40">
              {preferences.savedLocations.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">No saved locations</div>
              ) : (
                preferences.savedLocations.map((loc) => (
                  <div key={loc.id} className="p-3 flex items-center justify-between hover:bg-slate-800/60 transition-colors">
                    <div>
                      <div className="text-sm font-bold text-white">{loc.name}</div>
                      <div className="text-xs text-slate-400">
                        {[loc.admin1, loc.country].filter(Boolean).join(", ")}
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveSaved(loc.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-700 transition-colors cursor-pointer"
                      title="Delete saved location"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-950/60 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-sky-500/20 cursor-pointer flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            Save & Done
          </button>
        </div>
      </div>
    </div>
  );
};
