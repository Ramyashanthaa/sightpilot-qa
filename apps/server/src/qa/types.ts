export type QAIssue = {
  category: "UI" | "Accessibility" | "Functionality" | "Performance";
  severity: "Minor" | "Major" | "Critical";
  element: string;
  issue: string;
  impact: string;
  recommendation: string;
};