import { QAIssue } from "./types";

export function checkAccessibility(domHints: any): QAIssue[] {
  const warnings: QAIssue[] = [];

  for (const input of domHints.inputs || []) {
    const elementName = input.placeholder || "Unnamed input";

    // Critical issue: no aria and no placeholder
    if (!input.aria && !input.placeholder) {
      warnings.push({
        category: "Accessibility",
        severity: "Critical",
        element: elementName,
        issue: "Input missing accessible label",
        impact: "Screen readers cannot identify field purpose",
        recommendation: "Add aria-label or associated label element"
      });
    }

    // Major issue: placeholder exists but aria missing
    if (!input.aria && input.placeholder) {
      warnings.push({
        category: "Accessibility",
        severity: "Major",
        element: elementName,
        issue: "Missing aria-label",
        impact: "Placeholder alone is insufficient for accessibility",
        recommendation: "Add aria-label for screen reader support"
      });
    }
  }

  return warnings;
}