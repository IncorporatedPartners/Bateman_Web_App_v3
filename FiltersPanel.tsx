import React from "react";
import { JobFilterState, POSITIONS } from "../types";

interface Props {
  filters: JobFilterState;
  setFilters: React.Dispatch<React.SetStateAction<JobFilterState>>;
}

export const FiltersPanel: React.FC<Props> = ({ filters, setFilters }) => {
  const togglePosition = (pos: string) => {
    setFilters(prev => {
      const newSet = new Set(prev.positions);
      if (newSet.has(pos)) newSet.delete(pos);
      else newSet.add(pos);
      return { ...prev, positions: newSet };
    });
  };

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <input
          type="text"
          placeholder="Search roles"
          className="w-full border border-slate-300 rounded-lg p-2 text-sm"
          value={filters.search}
          onChange={e =>
            setFilters(prev => ({ ...prev, search: e.target.value }))
          }
        />
      </div>

      {/* Location */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="text-xs uppercase tracking-[0.18em] text-slate-500 mb-3">
          Location Type
        </div>

        {["All", "Remote", "Hybrid"].map(loc => (
          <button
            key={loc}
            className={`block w-full text-left rounded-lg px-3 py-2 text-sm mb-1 ${
              filters.locationType === loc
                ? "bg-slate-900 text-white"
                : "bg-slate-50"
            }`}
            onClick={() =>
              setFilters(prev => ({ ...prev, locationType: loc as any }))
            }
          >
            {loc}
          </button>
        ))}
      </div>

      {/* Positions */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="text-xs uppercase tracking-[0.18em] text-slate-500 mb-3">
          Position
        </div>

        {POSITIONS.map(pos => {
          const active = filters.positions.has(pos);
          return (
            <button
              key={pos}
              className={`block w-full text-left rounded-lg px-3 py-2 text-sm mb-1 ${
                active ? "bg-slate-900 text-white" : "bg-slate-50"
              }`}
              onClick={() => togglePosition(pos)}
            >
              {pos}
            </button>
          );
        })}
      </div>
    </div>
  );
};
