import React from "react";
import type { Job } from "../types";
import JobCard from "./JobCard";

interface Props {
  jobs: Job[];
  loading: boolean;
}

export const JobList: React.FC<Props> = ({ jobs, loading }) => {
  if (loading) return <div>Loading roles…</div>;
  if (jobs.length === 0) return <div>No roles match your filters.</div>;

  return (
    <div className="space-y-4">
      {jobs.map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </div>
  );
};
