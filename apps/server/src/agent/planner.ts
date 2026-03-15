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
You are a UI QA navigation agent.

Analyze the screenshot carefully.

First determine visual QA status carefully.

Check aggressively for:
- overlap
- hidden button
- broken alignment
- clipped text
- abnormal color
- displaced element
- wrong spacing
- blocked element

If any visible defect exists, visualIssue must NOT be "none".

Then decide next action.

Return exactly one JSON object.

Schema:

{
  "visualIssue": "none OR short issue description",
  "action": "click | type | scroll | finish",
  "targetText": "optional",
  "value": "optional",
  "reason": "short reason"
}

Rules:
- No markdown
- No explanation outside JSON
- For SauceDemo credentials always use:
  username = standard_user
  password = secret_sauce

Current page:
${JSON.stringify(domHints)}

Previous action:
${previousAction}

Do not repeat the previous action unless the screen still clearly requires it.

Return exactly one JSON action.

Allowed actions:
- click
- type
- scroll
- finish

Examples:
{"action":"click","targetText":"Login","reason":"submit form"}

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

  console.log("Gemini raw:", raw);
  
  const cleaned = raw
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();
  
  try {
    console.log("Gemini cleaned:", cleaned);
  
    return JSON.parse(cleaned) as AgentAction;
  } catch (error) {
    console.error("Gemini parse failed:", error);
  
    return {
      action: "finish",
      summary: "Gemini returned invalid JSON"
    };
  }
}