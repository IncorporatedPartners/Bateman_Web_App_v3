export type Urgency = "CRITICAL" | "HIGH" | "NORMAL";

export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  tags: string[];
  salary: string;
  applicants: number;
  postedAt: string;
  urgency: "CRITICAL" | "HIGH" | "NORMAL";
  url: string;
};


export type JobFilterState = {
  search: string;
  locationType: "All" | "Remote" | "Hybrid";
  positions: Set<string>;
  timeRange: "Anytime" | "24h" | "3d" | "7d";
};

export const POSITIONS = [
  "Investment Banking",
  "Private Equity",
  "Real Estate",
  "Hedge Fund",
];
