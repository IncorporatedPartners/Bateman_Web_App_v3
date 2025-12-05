import React from "react";
import type { Job } from "../types";

/* -----------------------------------------------------------
   LOGO RESOLVER (SIMPLE + ROBUST)
----------------------------------------------------------- */

function getCompanyLogo(company: string): string | null {
  const name = company.toLowerCase();

  // Ares
  if (name.includes("ares")) {
    return "/logos/ares.svg";
  }

  // Morgan Stanley
  if (name.includes("morgan stanley")) {
    return "/logos/morgan-stanley.svg";
  }

  // J.P. Morgan / JP Morgan / JPMorgan
  if (
    name.includes("j.p. morgan") ||
    name.includes("jp morgan") ||
    name.includes("jpmorgan")
  ) {
    return "/logos/jp-morgan.svg";
  }

  return null;
}

/* -----------------------------------------------------------
   URGENCY → BADGE STYLES
----------------------------------------------------------- */

function urgencyClasses(urgency: Job["urgency"]) {
  switch (urgency) {
    case "CRITICAL":
      return "bg-red-600 text-white border-red-600";
    case "HIGH":
      return "bg-slate-900 text-white border-slate-900";
    default:
      return "bg-slate-100 text-slate-800 border-slate-300";
  }
}

/* -----------------------------------------------------------
   JOB CARD
----------------------------------------------------------- */

const JobCard: React.FC<{ job: Job }> = ({ job }) => {
  const logoSrc = getCompanyLogo(job.company);
  const urgencyClass = urgencyClasses(job.urgency);

  // DEBUG: this MUST show up in the console for every card
  console.log("[JobCard] company/logo", job.company, "=>", logoSrc);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:-translate-y-[1px] transition-all duration-150">
      {/* HEADER */}
      <div className="flex justify-between mb-2">
        {/* Left: logo + title/company */}
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 flex items-center justify-center rounded-full bg-slate-50 border border-slate-200 overflow-hidden">
            {logoSrc ? (
              <img
                src={logoSrc}
                alt={job.company}
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="text-xs font-semibold text-slate-600">
                {job.company.charAt(0)}
              </span>
            )}
          </div>
          <div>
            <div className="font-semibold text-sm md:text-base">
              {job.title}
            </div>
            <div className="text-xs md:text-sm text-slate-500">
              {job.company} · {job.location}
            </div>
          </div>
        </div>

        {/* Right: urgency */}
        <span
          className={`inline-flex items-center justify-center text-[10px] md:text-xs uppercase tracking-wide px-2 py-1 rounded-full border ${urgencyClass}`}
        >
          {job.urgency}
        </span>
      </div>

      {/* TAGS */}
      <div className="flex flex-wrap gap-2 text-[11px] md:text-xs mb-3 mt-3">
        {job.tags.map((tag) => (
          <span
            key={tag}
            className="px-2 py-1 bg-slate-100 rounded-full text-slate-600"
          >
            #{tag}
          </span>
        ))}
      </div>

      {/* FOOTER */}
      <div className="text-xs md:text-sm flex justify-between items-center">
        <span>{job.salary}</span>
        <button
          className="bg-slate-900 text-white px-3 py-1 rounded-full text-[10px] md:text-xs"
          onClick={() =>
            window.open(job.url, "_blank", "noopener,noreferrer")
          }
        >
          Open role
        </button>
      </div>
    </div>
  );
};

export default JobCard;
