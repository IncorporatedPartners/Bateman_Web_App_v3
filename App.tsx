import React, { useEffect, useMemo, useState } from "react";
import type { Job, JobFilterState } from "./types";
import { POSITIONS } from "./types";
import { fetchJobs } from "./services/jobService";

type TagClickHandler = (tag: string) => void;

const App: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState<JobFilterState>({
    search: "",
    locationType: "All",
    positions: new Set<string>(),
    timeRange: "Anytime",
  });

  useEffect(() => {
    async function load() {
      try {
        const result = await fetchJobs();
        setJobs(result);
      } catch (err) {
        console.error("Failed to load jobs", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const q = filters.search.trim().toLowerCase();

      const matchesSearch =
        !q ||
        (
          job.title +
          " " +
          job.company +
          " " +
          job.location +
          " " +
          job.tags.join(" ")
        )
          .toLowerCase()
          .includes(q);

      let matchesLoc = true;
      if (filters.locationType === "Hybrid") {
        matchesLoc = job.tags.includes("Hybrid");
      } else if (filters.locationType === "Remote") {
        matchesLoc = job.tags.includes("Remote");
      }

      let matchesPos = true;
      if (filters.positions.size > 0) {
        matchesPos = [...filters.positions].some((pos) =>
          job.title.toLowerCase().includes(pos.toLowerCase())
        );
      }

      let matchesTime = true;
      const posted = new Date(job.postedAt).getTime();
      const diffDays = (Date.now() - posted) / (1000 * 60 * 60 * 24);

      if (filters.timeRange === "24h" && diffDays > 1) matchesTime = false;
      if (filters.timeRange === "3d" && diffDays > 3) matchesTime = false;
      if (filters.timeRange === "7d" && diffDays > 7) matchesTime = false;

      return matchesSearch && matchesLoc && matchesPos && matchesTime;
    });
  }, [jobs, filters]);

  const handleTagClick: TagClickHandler = (tag) => {
    setFilters((prev) => ({
      ...prev,
      search: tag,
    }));
  };

  return (
    <div className="min-h-screen bg-[var(--bg-bone)] text-slate-900 flex">
      <Sidebar />

      <main className="flex-1 lg:pl-72">
        <div className="px-10 pt-8 pb-10 max-w-7xl mx-auto">
          <header className="mb-7 flex items-baseline justify-between">
            <div>
              <h1 className="bateman-h1 text-slate-900">Recent Roles</h1>
              <p className="mt-1 text-sm text-slate-500">
                Live feed of Bateman-scraped applications.
              </p>
            </div>
            <div className="text-[10px] font-terminal uppercase tracking-[0.18em] text-slate-500">
              {filteredJobs.length.toString().padStart(2, "0")} visible /{" "}
              {jobs.length.toString().padStart(2, "0")} total
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
            <div>
              <FiltersPanel filters={filters} setFilters={setFilters} />
            </div>
            <div className="lg:col-span-2">
              <JobList
                jobs={filteredJobs}
                loading={loading}
                onTagClick={handleTagClick}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  SIDEBAR – USE HOSTED BATEMAN LOGO                                         */
/* -------------------------------------------------------------------------- */

const Sidebar: React.FC = () => {
  return (
    <aside className="hidden lg:flex flex-col w-72 border-r border-slate-200 bg-[#F9F4ED] text-slate-900 fixed inset-y-0">
      <div className="px-7 pt-7 pb-6 border-b border-slate-200">
        <div className="bateman-logo-reveal flex items-center gap-3">
          {/* Replace the src value below with the EXACT URL you use on the landing page */}
          <img
            src="https://bateman.app/favicon.png"
            alt="Bateman"
            className="h-8 w-auto"
          />
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold uppercase tracking-[0.32em] leading-tight">
              BATEMAN
            </span>
            <span className="text-[10px] uppercase tracking-[0.16em] text-slate-500 leading-tight">
              automated infiltration
            </span>
          </div>
        </div>
      </div>

      {/* Reserved for future nav/metrics */}
      <div className="flex-1" />
    </aside>
  );
};

/* -------------------------------------------------------------------------- */
/*  FILTERS PANEL                                                             */
/* -------------------------------------------------------------------------- */

interface FiltersPanelProps {
  filters: JobFilterState;
  setFilters: React.Dispatch<React.SetStateAction<JobFilterState>>;
}

const FiltersPanel: React.FC<FiltersPanelProps> = ({ filters, setFilters }) => {
  const togglePosition = (pos: string) => {
    setFilters((prev) => {
      const newSet = new Set(prev.positions);
      if (newSet.has(pos)) newSet.delete(pos);
      else newSet.add(pos);
      return { ...prev, positions: newSet };
    });
  };

  const sectionLabel =
    "bateman-h1 text-[10px] tracking-[0.22em] text-slate-500 mb-3";

  return (
    <div className="space-y-5">
      {/* Search */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 card-shadow">
        <div className={sectionLabel}>Search</div>
        <input
          type="text"
          placeholder="Firm, team, keyword"
          className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm bg-[#FBFAF7]"
          value={filters.search}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, search: e.target.value }))
          }
        />
      </div>

      {/* Location */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 card-shadow">
        <div className={sectionLabel}>Location Type</div>
        {["All", "Remote", "Hybrid"].map((loc) => (
          <button
            key={loc}
            type="button"
            className={`block w-full text-left rounded-md px-3 py-2 text-[11px] mb-1 font-terminal tracking-[0.12em] ${
              filters.locationType === loc
                ? "bg-slate-900 text-white"
                : "bg-slate-50 text-slate-700"
            }`}
            onClick={() =>
              setFilters((prev) => ({
                ...prev,
                locationType: loc as JobFilterState["locationType"],
              }))
            }
          >
            {loc}
          </button>
        ))}
      </div>

      {/* Positions */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 card-shadow">
        <div className={sectionLabel}>Position</div>
        {POSITIONS.map((pos) => {
          const active = filters.positions.has(pos);
          return (
            <button
              key={pos}
              type="button"
              className={`block w-full text-left rounded-md px-3 py-2 text-[11px] mb-1 font-terminal tracking-[0.12em] ${
                active
                  ? "bg-slate-900 text-white"
                  : "bg-slate-50 text-slate-700"
              }`}
              onClick={() => togglePosition(pos)}
            >
              {pos}
            </button>
          );
        })}
      </div>

      {/* Time range */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 card-shadow">
        <div className={sectionLabel}>Posted Time</div>
        {[
          { label: "Anytime", value: "Anytime" },
          { label: "Last 24 hours", value: "24h" },
          { label: "Last 3 days", value: "3d" },
          { label: "Last 7 days", value: "7d" },
        ].map((opt) => {
          const active = filters.timeRange === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              className={`block w-full text-left rounded-md px-3 py-2 text-[11px] mb-1 font-terminal tracking-[0.12em] ${
                active
                  ? "bg-slate-900 text-white"
                  : "bg-slate-50 text-slate-700"
              }`}
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  timeRange: opt.value as JobFilterState["timeRange"],
                }))
              }
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  JOB LIST                                                                  */
/* -------------------------------------------------------------------------- */

interface JobListProps {
  jobs: Job[];
  loading: boolean;
  onTagClick: TagClickHandler;
}

const JobList: React.FC<JobListProps> = ({ jobs, loading, onTagClick }) => {
  if (loading) return <div>Loading roles…</div>;
  if (jobs.length === 0) return <div>No roles match your filters.</div>;

  return (
    <div className="space-y-4">
      {jobs.map((job) => (
        <JobCard key={job.id} job={job} onTagClick={onTagClick} />
      ))}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  FIRM LOGO RESOLVER                                                        */
/* -------------------------------------------------------------------------- */

function getCompanyLogo(company: string): string | null {
  const name = company.toLowerCase();

  if (name.includes("ares")) {
    return "/logos/ares.svg";
  }
  if (name.includes("morgan stanley")) {
    return "/logos/morgan-stanley.svg";
  }
  if (
    name.includes("j.p. morgan") ||
    name.includes("jp morgan") ||
    name.includes("jpmorgan")
  ) {
    return "/logos/jp-morgan.svg";
  }

  return null;
}

/* -------------------------------------------------------------------------- */
/*  URGENCY → STATUS BADGE CLASSES                                            */
/* -------------------------------------------------------------------------- */

function urgencyClasses(urgency: Job["urgency"]) {
  switch (urgency) {
    case "CRITICAL":
      return "status-badge status-badge-critical";
    case "HIGH":
      return "status-badge status-badge-high";
    default:
      return "status-badge status-badge-normal";
  }
}

/* -------------------------------------------------------------------------- */
/*  TERMINAL-STYLE JOBCARD GRID                                               */
/* -------------------------------------------------------------------------- */

interface JobCardProps {
  job: Job;
  onTagClick: TagClickHandler;
}

const JobCard: React.FC<JobCardProps> = ({ job, onTagClick }) => {
  const posted = new Date(job.postedAt).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });

  const logoSrc = getCompanyLogo(job.company);
  const urgencyClass = urgencyClasses(job.urgency);

  return (
    <article className="bg-white rounded-xl border border-slate-200 p-6 card-shadow">
      <div className="grid grid-cols-[minmax(0,2.1fr)_minmax(0,1.6fr)_minmax(0,1.3fr)_auto] gap-4 items-start">
        {/* Column 1 – firm + role */}
        <div className="flex items-start gap-3">
          <div className="h-11 w-11 flex items-center justify-center rounded-full bg-slate-900 overflow-hidden">
            {logoSrc ? (
              <img
                src={logoSrc}
                alt={job.company}
                className="h-full w-full object-cover opacity-95"
              />
            ) : (
              <span className="text-xs font-semibold text-slate-100">
                {job.company.charAt(0)}
              </span>
            )}
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              {job.title}
            </h2>
            <p className="text-[11px] text-slate-500">
              {job.company} — {job.location}
            </p>
          </div>
        </div>

        {/* Column 2 – tags (now clickable filters) */}
        <div className="flex flex-wrap gap-1.5 text-[10px]">
          {job.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              className="px-2 py-0.5 bg-slate-100 rounded-full text-slate-600 font-terminal tracking-[0.16em] cursor-pointer hover:bg-slate-900 hover:text-white transition"
              onClick={() => onTagClick(tag)}
            >
              #{tag}
            </button>
          ))}
        </div>

        {/* Column 3 – human-readable metrics */}
        <div className="flex flex-col gap-1 text-[11px] text-slate-700 font-terminal tracking-[0.06em]">
          <span>
            <span className="text-slate-400 mr-1">Salary</span>
            {job.salary || "Not disclosed"}
          </span>
          <span>
            <span className="text-slate-400 mr-1">Applicants</span>
            {job.applicants} tracked
          </span>
          <span>
            <span className="text-slate-400 mr-1">Posted</span>
            {posted}
          </span>
        </div>

        {/* Column 4 – status + action */}
        <div className="flex flex-col items-end gap-2">
          <span className={urgencyClass}>{job.urgency}</span>
          <button
            type="button"
            className="bg-slate-900 text-white px-3 py-1 rounded-full text-[10px] font-terminal tracking-[0.18em]"
            onClick={() => window.open(job.url, "_blank")}
          >
            Open role
          </button>
        </div>
      </div>
    </article>
  );
};

export default App;
