# Coding Standards: INDUS BRAIN

## Core Coding Principles
1.  **Maintainability & Clean Architecture:** Separate concerns strictly. Backend code must separate routes, controllers, services, database models, and AI prompts. Frontend code must separate pages, components, hooks, services, and CSS stylesheets.
2.  **Strict Typing & Safety:** Use JSDoc or TypeScript for full code documentation, interface definitions, and type assertions.
3.  **Preserve Comments & Docstrings:** Do not remove existing descriptive comments, inline documentation, or licensing headers unless refactoring them.
4.  **Security First:**
    *   Never log credentials, secrets, or JWT payloads.
    *   Validate all inbound data schemas (e.g., using Joi, Zod, or custom validation functions).
    *   Sanitize inputs before performing database operations to prevent SQL injections.

---

## Backend Guidelines (Node.js/Express)
*   **Response Format:** Standardize all HTTP responses using a unified wrapper:
    ```json
    {
      "success": true,
      "data": {},
      "message": "Optional descriptive message"
    }
    ```
*   **Error Handling:** Use a global error-handling middleware. Do not leak stack traces in production environments.
*   **Async/Await:** Avoid callback patterns. Always wrap async operations in `try/catch` blocks or use async handler wrappers.

---

## Frontend Guidelines (React)
*   **Component Structure:** One component per file. Use functional components with hooks.
*   **Styling Consistency:** Define all reusable styles, colors, and layout variables in a central CSS file (`index.css` or `variables.css`). Avoid hardcoded color hexes inside components.
*   **State Management:** Use clean React Context or local state. Keep state close to where it is used to avoid unnecessary renders.
