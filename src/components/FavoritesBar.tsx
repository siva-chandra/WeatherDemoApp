import React from "react";
import { Star, MapPin, X, Plus } from "lucide-react";
import { SavedLocation, TempUnit } from "../types";
import { formatTemp } from "../utils/weatherUtils";

interface FavoritesBarProps {
  savedLocations: SavedLocation[];
  activeLocationId?: string;
  tempUnit: TempUnit;
  onSelectLocation: (loc: SavedLocation) => void;
  onRemoveLocation: (loc: SavedLocation) => void;
  onToggleDrawer?: () => void;
}

export const FavoritesBar: React.FC<FavoritesBarProps> = ({
  savedLocations,
  activeLocationId,
  tempUnit,
  onSelectLocation,
  onRemoveLocation,
}) => {
  if (savedLocations.length === 0) {
    return (
      <div id="favorites-bar-empty" className="p-3 bg-slate-900/60 rounded-2xl border border-slate-800 text-center text-xs text-slate-400">
        No favorite locations saved yet. Click the <Star className="w-3.5 h-3.5 inline text-amber-400 mx-0.5" /> star on any city card to save it here for quick access and automatic weather change alerts!
      </div>
    );
  }

  return (
    <div id="favorites-bar-container" className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-700">
      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
        Favorites:
      </div>

      {savedLocations.map((loc) => {
        const isActive = activeLocationId === loc.id;

        return (
          <div
            key={`fav-pill-${loc.id}`}
            className={`group relative flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all shrink-0 ${
              isActive
                ? "bg-sky-500 text-white border-sky-400 shadow-md shadow-sky-500/30 font-bold"
                : "bg-slate-900/80 hover:bg-slate-800 text-slate-200 border-slate-800 hover:border-slate-700"
            }`}
          >
            <button
              onClick={() => onSelectLocation(loc)}
              className="flex items-center gap-1.5 cursor-pointer outline-none"
            >
              <MapPin className={`w-3.5 h-3.5 ${isActive ? "text-white" : "text-sky-400"}`} />
              <span>{loc.name}</span>
              {loc.lastTemp !== undefined && (
                <span className={`px-1.5 py-0.2 rounded-md text-[10px] font-mono ${isActive ? "bg-white/20 text-white" : "bg-slate-800 text-sky-300"}`}>
                  {formatTemp(loc.lastTemp, tempUnit)}
                </span>
              )}
            </button>

            {/* Remove button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemoveLocation(loc);
              }}
              className={`p-0.5 rounded-md transition-colors cursor-pointer ${
                isActive ? "text-white/70 hover:text-white hover:bg-white/20" : "text-slate-500 hover:text-red-400 hover:bg-slate-800"
              }`}
              title={`Remove ${loc.name} from favorites`}
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
