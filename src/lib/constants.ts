export const STAGES = {
  to_interview: { label: "To Interview", color: "bg-yellow-100 text-yellow-800 border-yellow-300" },
  interviewed: { label: "Interviewed", color: "bg-blue-100 text-blue-800 border-blue-300" },
  good_fit: { label: "Good Fit", color: "bg-green-100 text-green-800 border-green-300" },
  bad_fit: { label: "Bad Fit", color: "bg-red-100 text-red-800 border-red-300" },
  hired: { label: "Hired", color: "bg-purple-100 text-purple-800 border-purple-300" },
} as const;

export type Stage = keyof typeof STAGES;

export const STAGE_ORDER: Stage[] = [
  "to_interview",
  "interviewed",
  "good_fit",
  "bad_fit",
  "hired",
];
