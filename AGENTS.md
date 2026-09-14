# Repository Guidelines

## Project Structure & Module Organization
This is a private React 18 static chatbot UI built with Vite and intended to run inside an iframe. Source code lives in `src/`, with `src/main.jsx` as the browser entry point. UI is organized under `src/components/` by feature: `chat`, `conversations`, `history`, and `layout`. Static demo content lives in `src/data/`, local UI hooks live in `src/hooks/`, reusable helpers live in `src/lib/`, and app-level CSS Modules live in `src/styles/`. Build output goes to `dist/`; do not edit generated files directly.

## Build, Test, and Development Commands
Run `npm install` once to install dependencies.

- `npm run dev`: starts the Vite development server.
- `npm run build`: creates the production Vite app in `dist/`.
- `npm run preview`: serves the production build locally for inspection.

There is currently no `test` script in `package.json`.

## Coding Style & Naming Conventions
Use modern React function components and hooks. Component files use `PascalCase.jsx` names, component styles live in `src/styles/` as `ComponentName.module.css`, custom hooks use `useName.js`, and static data modules use descriptive camelCase exports. Keep feature-specific JSX near its component folder and place reusable helpers in `lib`. Existing code uses 2-space indentation and semicolons. Prefer single quotes in JSX/source files.

## Testing Guidelines
No test framework is configured yet. For changes, run `npm run build` and manually verify the chatbot with `npm run dev` or `npm run preview`. If tests are added later, use colocated `*.test.jsx` or `*.test.js` files and add the matching script to `package.json`.

## Commit & Pull Request Guidelines
Recent commits use short, imperative or descriptive lowercase messages, for example `chat messages updated` and `conversation re fetching issue fixed`. Keep commits focused on one change. Pull requests should include a brief summary, test/build results, linked issues when applicable, and screenshots or recordings for visible UI changes.

## Security & Configuration Tips
No environment variables are required for the current static UI. If backend logic is added later, keep secrets out of the client and sanitize rendered markdown or user-provided content through the existing markdown and DOMPurify utilities.
