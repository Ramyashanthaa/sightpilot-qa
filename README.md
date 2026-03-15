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

SightPilotQA follows an Observe → Think → Act → Validate loop.

## Flow

1. Playwright opens target web application  
2. Screenshot captured  
3. DOM hints extracted  
4. Gemini analyzes screenshot + DOM  
5. Gemini decides next action  
6. Playwright executes action  
7. Accessibility + business + performance validated  
8. Final QA report generated  

---

# Tech Stack

- TypeScript
- Node.js
- Playwright
- Gemini API
- Express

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

npm install

## Start server

npm run start

## Trigger run

curl -X POST http://localhost:3000/runs

# Demo Focus

SightPilotQA demonstrates how multimodal AI can act as an autonomous QA analyst:

see → reason → act → validate → report

---

# Built For

Google Gemini Live Agent Challenge