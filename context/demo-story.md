# Demo Story: INDUS BRAIN

This document defines the hackathon presentation script and user flow. The goal is to capture the judges' attention within the first 30 seconds.

---

## 1. The Opening (First 30 Seconds)
*   **Action:** The presenter shows a dark, high-density screen showing a pulsing red warning: `[Critical Failure: Water Feed Pump P101 - Plant 3]`.
*   **Narrative:** *"We aren't showing you a folder explorer or a chat widget. We are looking at the digital brain of a manufacturing plant. Ten seconds ago, Pump P-101 failed. Instead of hunting through 15 years of PDFs or calling retired technicians, the plant manager clicks one button to generate an instant Root Cause Analysis."*

---

## 2. The Step-by-Step Scenario

### Step 1: Ingestion & Live Extraction
*   **Action:** The operator uploads a fresh, unindexed shift log describing the breakdown: *"Pump P-101 making loud grinding noise, pressure dropped, seal leaking."*
*   **Visual Wow:** The screen shows a live pipeline visualization (Document Intelligence and Knowledge Graph Agents processing in real time). The system shows the text being chunked, and relationships being drawn: `P101 -> SEAL_LEAK -> SOP-41`.

### Step 2: Relational Graph reasoning
*   **Action:** The user clicks the Graph view.
*   **Visual Wow:** An interactive 3D/2D node map lights up. A path highlights: `Pump P101` connects to `Gasket Leak (2024)` which connects to `Technician Bob` which connects to `SOP Section 4.2: High Temperature Seals`.
*   **Reasoning Output:** The RCA Agent states: *"This pump experienced a similar seal failure 18 months ago. Technician Bob repaired it, but the SOP used (SOP-41) has an outdated torque specification (45 Nm instead of the required 60 Nm update for high-temperature operations)."*

### Step 3: Compliance & Action Recommendation
*   **Action:** The user requests safety procedures to perform the repair.
*   **AI Output:** The Compliance Agent displays the Lock-Out-Tag-Out (LOTO) checklist along with citations: `[OSHA Standard 1910.147]`. The Maintenance Agent provides a step-by-step checklist of tool specs and gasket serial numbers.

### Step 4: One-Click Technical Report
*   **Action:** The operator clicks `Export Technical Report`.
*   **Output:** The Report Generator Agent renders a clean, professional PDF detailing the breakdown chronology, the 5 Whys analysis, compliance clearances, and torque corrections.

---

## 3. The Closing (The "Wow" Moment)
*   **Narrative:** *"We didn't search folders. We didn't chat with a generic PDF. The AI reasoned across 15 years of logs, updated compliance databases, and maintenance records to give the plant engineer a precise fix in 20 seconds. This is how you make an industrial enterprise smarter."*
