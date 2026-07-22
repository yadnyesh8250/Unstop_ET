# AntiGravity Development Rules: INDUS BRAIN

These rules govern the development behavior of the AI assistant (AntiGravity) during the build phase of INDUS BRAIN.

---

## The Golden Rules

### 1. Reject Generic CRUD
*   Never build a page that is just a table grid showing rows of database data.
*   If you need to show users, files, or assets, they must be displayed in the context of an **AI recommendation, warning, or relationship graph**.

### 2. No Empty Dashboards or Placeholders
*   Do not create charts with dummy data or placeholder grid items.
*   Every chart must be a dynamic representation of **live platform intelligence** (e.g. graph node density, active compliance warning metrics, or AI confidence analytics).

### 3. Expose AI on Every Screen
*   Every single view or screen in the application must house an AI capability or interact directly with one of the specialized agents. 
*   If a view has no AI component, **do not build it**.

### 4. Prefer Recommendations Over Search
*   Instead of making the operator search for historical events, the AI must proactively present **recommendations** and highlight high-risk assets at the point of action.

### 5. Automated Workflows Over Manual Forms
*   Minimize manual typing and data entry. The system should derive settings, create logs, and generate reports autonomously using files and logs.

---

## Implementation Prompt Pre-requisite
Before writing any code, AntiGravity must read the `PROJECT_BIBLE.md` first and output:
> *"I have read the PROJECT_BIBLE.md. This implementation adheres to the AI-first, zero-hallucination paradigm, utilizing [Specific Agents/Databases] without introducing redundant CRUD or empty placeholders."*
