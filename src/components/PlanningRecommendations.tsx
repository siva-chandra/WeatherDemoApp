import React, { useState, useEffect } from "react";
import {
  Umbrella,
  Sun,
  Shirt,
  Wind,
  Snowflake,
  Sparkles,
  Coffee,
  Bot,
  Loader2,
  AlertTriangle,
  Compass,
  HeartPulse,
  Glasses,
  CheckCircle2,
} from "lucide-react";
import { WeatherData, PlanningRecommendation, AIRecommendationResponse } from "../types";
import { generatePlanningRecommendations } from "../utils/weatherUtils";

interface PlanningRecommendationsProps {
  weatherData: WeatherData;
}

export const PlanningRecommendations: React.FC<PlanningRecommendationsProps> = ({ weatherData }) => {
  const [recommendations, setRecommendations] = useState<PlanningRecommendation[]>([]);
  const [aiData, setAiData] = useState<AIRecommendationResponse | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [useAiMode, setUseAiMode] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Re-generate rule-based recommendations whenever weather data changes
  useEffect(() => {
    const rules = generatePlanningRecommendations(weatherData);
    setRecommendations(rules);
    setAiData(null);
    setAiError(null);
  }, [weatherData]);

  // Fetch AI powered recommendations from server API
  const handleFetchAiRecommendations = async () => {
    setIsAiLoading(true);
    setAiError(null);

    try {
      const response = await fetch("/api/ai-recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cityName: weatherData.city.name,
          currentWeather: weatherData.current,
          dailyForecast: weatherData.daily,
          tempUnit: weatherData.units.temperature === "fahrenheit" ? "F" : "C",
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate AI recommendations");
      }

      const data = await response.json();
      if (data.available && data.recommendations) {
        setAiData(data.recommendations);
        setUseAiMode(true);
      } else {
        setAiError(data.message || "AI service currently operating in rule-based fallback mode.");
      }
    } catch (err: any) {
      setAiError(err.message || "Unable to reach Gemini AI service.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case "Umbrella":
        return <Umbrella className="w-5 h-5 text-indigo-400" />;
      case "Sun":
        return <Sun className="w-5 h-5 text-amber-400" />;
      case "Shirt":
        return <Shirt className="w-5 h-5 text-sky-400" />;
      case "Wind":
        return <Wind className="w-5 h-5 text-teal-400" />;
      case "Snowflake":
        return <Snowflake className="w-5 h-5 text-blue-300" />;
      case "Sparkles":
        return <Sparkles className="w-5 h-5 text-amber-300" />;
      case "Coffee":
        return <Coffee className="w-5 h-5 text-rose-400" />;
      case "Glasses":
        return <Glasses className="w-5 h-5 text-yellow-400" />;
      default:
        return <Sparkles className="w-5 h-5 text-sky-400" />;
    }
  };

  return (
    <div id="planning-recommendations-section" className="bg-slate-900/90 rounded-3xl p-6 sm:p-7 border border-slate-800 shadow-xl">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-white tracking-tight">
              Planning & Attire Intelligence
            </h3>
            <span className="px-2.5 py-0.5 text-[11px] font-semibold bg-sky-500/20 text-sky-300 rounded-full border border-sky-500/30">
              Smart Insights
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Actionable daily recommendations based on live conditions and 7-day outlook
          </p>
        </div>

        {/* AI Enhancement Toggle Button */}
        <button
          id="btn-toggle-ai-recommendations"
          onClick={() => {
            if (!aiData && !isAiLoading) {
              handleFetchAiRecommendations();
            } else {
              setUseAiMode(!useAiMode);
            }
          }}
          disabled={isAiLoading}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
            useAiMode && aiData
              ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-purple-400/30 shadow-lg shadow-purple-500/20"
              : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700"
          }`}
        >
          {isAiLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-purple-300" />
          ) : (
            <Bot className="w-4 h-4 text-purple-400" />
          )}
          <span>{useAiMode && aiData ? "AI Insights Active" : "Generate Gemini AI Intelligence"}</span>
        </button>
      </div>

      {/* AI Error Notification Banner */}
      {aiError && (
        <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{aiError}</span>
        </div>
      )}

      {/* Mode 1: AI Generated Intelligence View */}
      {useAiMode && aiData ? (
        <div className="space-y-4">
          {/* Executive Summary */}
          {aiData.summary && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-900/30 via-indigo-900/20 to-slate-900 border border-purple-500/30 text-purple-100 text-sm font-medium flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-purple-300">Executive Summary: </span>
                {aiData.summary}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Clothing Advice */}
            {aiData.clothing && (
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-sky-500/20 text-sky-300 shrink-0">
                  <Shirt className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Outfit & Attire
                  </h4>
                  <p className="text-sm text-slate-200 font-medium leading-relaxed">
                    {aiData.clothing}
                  </p>
                </div>
              </div>
            )}

            {/* Activities */}
            {aiData.activities && (
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-300 shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Activities & Planning
                  </h4>
                  <p className="text-sm text-slate-200 font-medium leading-relaxed">
                    {aiData.activities}
                  </p>
                </div>
              </div>
            )}

            {/* Travel Tip */}
            {aiData.travelTip && (
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-teal-500/20 text-teal-300 shrink-0">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Travel & Commute
                  </h4>
                  <p className="text-sm text-slate-200 font-medium leading-relaxed">
                    {aiData.travelTip}
                  </p>
                </div>
              </div>
            )}

            {/* Health Alert */}
            {aiData.healthAlert && (
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-300 shrink-0">
                  <HeartPulse className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Health & Exposure
                  </h4>
                  <p className="text-sm text-slate-200 font-medium leading-relaxed">
                    {aiData.healthAlert}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Mode 2: Standard Rule-Based Recommendations Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {recommendations.map((item, idx) => (
            <div
              key={`rec-${idx}`}
              className={`p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                item.type === "warning"
                  ? "bg-amber-500/10 border-amber-500/30 text-amber-200"
                  : item.type === "success"
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-200"
                  : "bg-slate-800/80 border-slate-700/80 text-slate-200"
              }`}
            >
              <div
                className={`p-2.5 rounded-xl shrink-0 ${
                  item.type === "warning"
                    ? "bg-amber-500/20"
                    : item.type === "success"
                    ? "bg-emerald-500/20"
                    : "bg-slate-700/60"
                }`}
              >
                {renderIcon(item.iconName)}
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-300 font-normal leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
