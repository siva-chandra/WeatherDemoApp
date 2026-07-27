import React from "react";
import { AlertTriangle, Bell, CloudRain, Thermometer, X, ShieldAlert } from "lucide-react";
import { WeatherAlert } from "../types";

interface WeatherAlertsBannerProps {
  alerts: WeatherAlert[];
  onDismissAlert: (id: string) => void;
  onClearAllAlerts: () => void;
}

export const WeatherAlertsBanner: React.FC<WeatherAlertsBannerProps> = ({
  alerts,
  onDismissAlert,
  onClearAllAlerts,
}) => {
  if (alerts.length === 0) return null;

  return (
    <div id="weather-alerts-banner" className="space-y-2.5 my-4">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
          <Bell className="w-4 h-4 animate-bounce" />
          <span>Active Weather Change Alerts ({alerts.length})</span>
        </div>
        <button
          onClick={onClearAllAlerts}
          className="text-xs text-slate-400 hover:text-white transition-colors cursor-pointer underline"
        >
          Dismiss All
        </button>
      </div>

      {alerts.map((alert) => (
        <div
          key={alert.id}
          className={`p-4 rounded-2xl border backdrop-blur-md flex items-start justify-between gap-3 shadow-lg transition-all ${
            alert.severity === "critical"
              ? "bg-rose-500/15 border-rose-500/40 text-rose-200"
              : alert.severity === "warning"
              ? "bg-amber-500/15 border-amber-500/40 text-amber-200"
              : "bg-sky-500/15 border-sky-500/40 text-sky-200"
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`p-2 rounded-xl shrink-0 ${
                alert.severity === "critical"
                  ? "bg-rose-500/30 text-rose-200"
                  : alert.severity === "warning"
                  ? "bg-amber-500/30 text-amber-200"
                  : "bg-sky-500/30 text-sky-200"
              }`}
            >
              {alert.type === "unexpected_rain" ? (
                <CloudRain className="w-5 h-5" />
              ) : alert.type === "temp_drop" ? (
                <Thermometer className="w-5 h-5" />
              ) : (
                <ShieldAlert className="w-5 h-5" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-sm text-white tracking-tight">{alert.title}</h4>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-black/30 border border-white/10 uppercase">
                  {alert.cityName}
                </span>
              </div>
              <p className="text-xs font-normal mt-0.5 leading-relaxed text-slate-200">
                {alert.message}
              </p>
            </div>
          </div>

          <button
            onClick={() => onDismissAlert(alert.id)}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-black/20 transition-colors shrink-0 cursor-pointer"
            title="Dismiss Alert"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
