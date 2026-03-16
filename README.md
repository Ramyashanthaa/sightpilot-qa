# SightPilotQA

SightPilotQA is an AI-powered autonomous QA agent that combines visual inspection, accessibility validation, business flow testing, and performance measurement into one continuous browser testing loop.

It uses Gemini multimodal reasoning together with Playwright automation to inspect live web applications, decide next actions dynamically, execute them, and generate structured QA findings.

---

# Problem Statement

Traditional QA tools usually focus on one area:

- UI automation
- Accessibility scanning
- Functional testing
- Performance measurement

SightPilotQA combines all four into a single intelligent QA workflow.

---

# Core Capabilities

## UI Validation
Detects visible defects such as:

- overlap
- clipped text
- broken alignment
- abnormal spacing
- hidden elements

---

## Accessibility Validation
Detects semantic accessibility concerns:

- missing aria-label
- unnamed input fields
- placeholder-only accessibility issues

Severity levels supported:

- Minor
- Major
- Critical

---

## Functional / Business Flow Validation
Validates whether intended user journey succeeds.

Example:

- login successful
- inventory page reached
- catalog visible

---

## Performance Validation
Measures runtime latency for each browser action.

Example:

- typing delay
- click latency
- page response timing

---

# Architecture

SightPilotQA follows an Observe → Think → Act → Validate loop powered by Gemini multimodal reasoning.

```
┌─────────────────────────────────────────────────────────────┐
│                      SightPilot QA                          │
│                  (Google Cloud Run)                         │
│                                                             │
│  ┌──────────┐    ┌──────────────┐    ┌───────────────────┐  │
│  │ Express  │───▶│  Agent Loop  │───▶│  Final QA Report  │  │
│  │   API    │    │  (runner.ts) │    │  (JSON + console) │  │
│  └──────────┘    └──────┬───────┘    └───────────────────┘  │
│                         │                                   │
│            ┌────────────┼────────────┐                      │
│            ▼            ▼            ▼                      │
│     ┌─────────────┐ ┌────────┐ ┌──────────┐                │
│     │  Playwright │ │Gemini  │ │ axe-core │                │
│     │  Browser    │ │2.5Flash│ │   A11y   │                │
│     │ (screenshot │ │(vision │ │  Engine  │                │
│     │  + actions) │ │+ plan) │ │          │                │
│     └─────────────┘ └────────┘ └──────────┘                │
└─────────────────────────────────────────────────────────────┘
         │                  │
         ▼                  ▼
  Target Web App      Google GenAI SDK
  (any URL)           → gemini-2.5-flash
```

## Flow

1. Playwright opens target web application
2. Screenshot captured
3. DOM hints extracted
4. axe-core runs full accessibility audit
5. Gemini 2.5 Flash analyzes screenshot + DOM (multimodal)
6. Gemini decides next action (click / type / scroll / finish)
7. Playwright executes action
8. Performance measured per action
9. Loop repeats for N steps
10. Deduplicated findings compiled into Final QA Report

---

# Tech Stack

- TypeScript
- Node.js
- Playwright
- Gemini 2.5 Flash (Google GenAI SDK)
- axe-core (accessibility engine)
- Express
- Google Cloud Run (hosting)
- Google Cloud Build (CI/CD deployment)

---

# Project Structure

apps/server/src/

browser/
- executor.ts
- screenshot.ts
- domHints.ts
- playwrightManager.ts

agent/
- planner.ts
- runner.ts
- schemas.ts

qa/
- checkAccessibility.ts
- reporter.ts
- finalReport.ts
- types.ts

performance/
- checkPerformance.ts

business/
- flows.ts

---

# Example Output

FINAL QA REPORT

[Major] [Accessibility] Enter your username
Issue: Missing aria-label
Impact: Placeholder alone is insufficient for accessibility
Recommendation: Add aria-label for screen reader support

[Major] [Accessibility] Enter your password
Issue: Missing aria-label
Impact: Placeholder alone is insufficient for accessibility
Recommendation: Add aria-label for screen reader support

Business: Navigation completed
Performance: Acceptable

---

# Example Supported Test Targets

- SauceDemo
- Folio Books

---

# Why SightPilotQA is Different

Unlike static automation scripts, SightPilotQA uses Gemini as a decision engine.

Gemini determines:

- what to click
- what to type
- when to stop
- whether business goal is achieved

This makes the system adaptive rather than hardcoded.

---

# Current MVP Scope

Current MVP supports:

- login flow validation
- catalog navigation
- accessibility findings
- structured QA report

---

# Future Scope

- multi-page journey testing
- visual regression baselines
- duplicate issue clustering
- exportable enterprise QA reports
- severity analytics dashboard

---

# Run Locally

## Install dependencies

```
npm install
npx playwright install chromium
```

## Set environment variable

```
GEMINI_API_KEY=your_key_here
```

## Start server

```
npm run start
```

## Trigger run

```
curl -X POST http://localhost:3000/runs \
  -H "Content-Type: application/json" \
  -d '{"url":"https://folio-books-a84d4.web.app/","steps":5}'
```

---

# Deploy to Google Cloud Run

## Prerequisites

- Google Cloud project with billing enabled
- Cloud Run API and Cloud Build API enabled

## Build and deploy via Cloud Build

```
gcloud builds submit --config cloudbuild.yaml \
  --substitutions _GEMINI_API_KEY=your_key_here
```

## Or deploy directly

```
gcloud run deploy sightpilotqa \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --memory 2Gi \
  --cpu 2 \
  --set-env-vars GEMINI_API_KEY=your_key_here
```

# Demo Focus

SightPilotQA demonstrates how multimodal AI can act as an autonomous QA analyst:

see → reason → act → validate → report

---

# Built For

Google Gemini Live Agent Challenge