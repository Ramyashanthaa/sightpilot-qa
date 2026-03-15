export type AgentAction =
  | {
      visualIssue?: string;
      action: "click";
      targetText?: string;
      targetRole?: "button" | "link";
      reason: string;
    }
  | {
      visualIssue?: string;
      action: "type";
      targetText?: string;
      value: string;
      reason: string;
    }
  | {
      visualIssue?: string;
      action: "scroll";
      direction: "up" | "down";
      reason: string;
    }
  | {
      visualIssue?: string;
      action: "finish";
      summary: string;
    };