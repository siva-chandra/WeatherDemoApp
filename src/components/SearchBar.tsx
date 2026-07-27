import React, { useState, useEffect, useRef } from "react";
import { Search, MapPin, Loader2, History, X, AlertCircle } from "lucide-react";
import { CityResult } from "../types";

interface SearchBarProps {
  onSelectCity: (city: CityResult) => void;
  onUseCurrentLocation: () => void;
  searchHistory: string[];
  isLocationLoading?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  onSelectCity,
  onUseCurrentLocation,
  searchHistory,
  isLocationLoading = false,
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CityResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch geocoding search results with debouncing
  const handleQueryChange = (text: string) => {
    setQuery(text);
    setErrorMsg(null);

    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    if (!text.trim() || text.trim().length < 2) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    setIsOpen(true);

    debounceTimeout.current = setTimeout(async () => {
      try {
        let data: any = null;
        const proxyRes = await fetch(`/api/geocoding?name=${encodeURIComponent(text.trim())}`).catch(() => null);
        
        if (proxyRes && proxyRes.ok) {
          const contentType = proxyRes.headers.get("content-type") || "";
          if (contentType.includes("application/json")) {
            data = await proxyRes.json().catch(() => null);
          }
        }

        // Direct Open-Meteo API fallback for static hosting deployments (e.g. Cloudflare Pages/Workers SPA)
        if (!data || !data.results) {
          const directUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(text.trim())}&count=10&language=en&format=json`;
          const directRes = await fetch(directUrl);
          if (!directRes.ok) {
            throw new Error("Failed to search cities from Open-Meteo");
          }
          data = await directRes.json();
        }

        if (data.results && Array.isArray(data.results) && data.results.length > 0) {
          setResults(data.results);
          setErrorMsg(null);
        } else {
          setResults([]);
          setErrorMsg(`No cities found matching "${text}". Try another spelling.`);
        }
      } catch (err: any) {
        setResults([]);
        setErrorMsg(err.message || "Geocoding service unavailable");
      } finally {
        setIsSearching(false);
      }
    }, 350);
  };

  const handleSelect = (city: CityResult) => {
    setQuery(`${city.name}${city.country ? `, ${city.country}` : ""}`);
    setIsOpen(false);
    setResults([]);
    onSelectCity(city);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (results.length > 0) {
      handleSelect(results[0]);
    } else if (query.trim()) {
      // Trigger quick search directly
      handleQueryChange(query);
    }
  };

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setErrorMsg(null);
    setIsOpen(false);
  };

  return (
    <div id="city-search-container" ref={containerRef} className="relative w-full max-w-2xl mx-auto z-20">
      <form onSubmit={handleFormSubmit} className="relative flex items-center">
        <div className="relative w-full flex items-center">
          <Search className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
          <input
            id="city-search-input"
            type="text"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onFocus={() => setIsOpen(true)}
            placeholder="Search city name (e.g., Paris, Tokyo, San Francisco)..."
            className="w-full pl-12 pr-28 py-3.5 bg-slate-900/90 hover:bg-slate-900 focus:bg-slate-900 text-white placeholder-slate-400 rounded-2xl border border-slate-700/80 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30 text-sm font-medium transition-all shadow-lg shadow-slate-950/40 outline-none"
          />

          {/* Right Action Icons */}
          <div className="absolute right-3 flex items-center gap-1.5">
            {query && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                title="Clear"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <button
              id="btn-use-location"
              type="button"
              onClick={onUseCurrentLocation}
              disabled={isLocationLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 rounded-xl border border-sky-500/30 text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer"
              title="Use my GPS location"
            >
              {isLocationLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <MapPin className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">GPS</span>
            </button>
          </div>
        </div>
      </form>

      {/* Auto-complete Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900/95 border border-slate-700/90 rounded-2xl shadow-2xl shadow-black/80 backdrop-blur-xl overflow-hidden z-50 divide-y divide-slate-800/80">
          {/* Loader */}
          {isSearching && (
            <div className="p-4 flex items-center justify-center gap-2 text-sky-400 text-sm font-medium">
              <Loader2 className="w-4 h-4 animate-spin" />
              Searching Open-Meteo geocoding database...
            </div>
          )}

          {/* Search Results */}
          {!isSearching && results.length > 0 && (
            <div className="max-h-64 overflow-y-auto py-2">
              <div className="px-4 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Matching Cities ({results.length})
              </div>
              {results.map((city) => (
                <button
                  key={`city-res-${city.id}`}
                  onClick={() => handleSelect(city)}
                  className="w-full text-left px-4 py-2.5 hover:bg-sky-500/15 flex items-center justify-between group transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform shrink-0" />
                    <div>
                      <span className="font-semibold text-white text-sm group-hover:text-sky-300 transition-colors">
                        {city.name}
                      </span>
                      {(city.admin1 || city.country) && (
                        <span className="text-xs text-slate-400 ml-2">
                          {[city.admin1, city.country].filter(Boolean).join(", ")}
                        </span>
                      )}
                    </div>
                  </div>
                  {city.latitude && (
                    <span className="text-[11px] text-slate-500 font-mono hidden sm:inline">
                      {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Error / Not Found Message */}
          {!isSearching && errorMsg && (
            <div className="p-4 flex items-center gap-2.5 text-amber-300 text-xs font-medium bg-amber-500/10">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Recent Search History Tags */}
          {!isSearching && results.length === 0 && searchHistory.length > 0 && (
            <div className="p-3 bg-slate-950/40">
              <div className="flex items-center gap-1.5 text-slate-400 text-xs font-semibold mb-2">
                <History className="w-3.5 h-3.5 text-sky-400" />
                Recent Searches
              </div>
              <div className="flex flex-wrap gap-1.5">
                {searchHistory.map((term, idx) => (
                  <button
                    key={`hist-${idx}`}
                    onClick={() => {
                      handleQueryChange(term);
                    }}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-medium transition-all cursor-pointer border border-slate-700/50"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
