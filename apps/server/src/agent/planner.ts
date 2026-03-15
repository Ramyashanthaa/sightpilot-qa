import fs from "fs";
import { ai, GEMINI_MODEL } from "../google/genai";
import { AgentAction } from "./schemas";

export async function planNextAction(
  screenshotPath: string,
  domHints: any,
  previousAction: string
): Promise<AgentAction> {
  const imageBase64 = fs.readFileSync(screenshotPath, {
    encoding: "base64"
  });

  const prompt = `
You are an intelligent UI QA agent.

Your responsibilities:

1. Detect visual defects
2. Detect accessibility clues
3. Validate business flow progress
4. Decide exactly one next UI action

--------------------------------------------------
STEP 1 — Visual QA
Inspect aggressively for:

- overlap
- hidden button
- clipped text
- broken alignment
- displaced element
- wrong spacing
- blocked element
- abnormal color
- text cut off
- layout instability

If any visible issue exists:
visualIssue must NOT be "none"

--------------------------------------------------
STEP 2 — Accessibility QA
Look for:

- missing visible labels
- clipped labels
- unclear form semantics
- weak contrast clues
- missing input clarity

--------------------------------------------------
STEP 3 — Business goal
Expected goal:

Login must succeed and reach inventory page.

SauceDemo credentials:

username = standard_user
password = secret_sauce

--------------------------------------------------
STEP 4 — Action rules

Allowed actions:

- click
- type
- scroll
- finish

Rules:
- Return exactly ONE JSON object
- No markdown
- No explanation outside JSON
- Never repeat previous action unless screen clearly still requires it
- If username and password are already filled, do not type again
- Next action must be click Login even if visualIssue still exists
- Visual issue reporting must not block workflow progression
- Expected business goal:
Navigate bookstore and identify visible books or catalog content.

--------------------------------------------------
Current page:
${JSON.stringify(domHints)}

Previous action:
${previousAction}

--------------------------------------------------
Schema:

{
  "visualIssue": "none OR short issue description",
  "action": "click | type | scroll | finish",
  "targetText": "optional",
  "value": "optional",
  "reason": "short reason"
}

--------------------------------------------------
Examples:

{"visualIssue":"none","action":"click","targetText":"Login","reason":"submit login form"}

{"visualIssue":"button overlaps input","action":"type","targetText":"Username","value":"standard_user","reason":"fill username"}

Only output JSON.
`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: [
      {
        inlineData: {
          mimeType: "image/png",
          data: imageBase64
        }
      },
      {
        text: prompt
      }
    ],
    config: {
      responseMimeType: "application/json"
    }
  });

  const raw = response.text || "";

  const cleaned = raw
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  console.log("Gemini decision:", cleaned);

  try {

    return JSON.parse(cleaned) as AgentAction;
  } catch (error) {
    console.error("Gemini parse failed:", error);

    return {
      action: "finish",
      summary: "Gemini returned invalid JSON"
    };


  }
}