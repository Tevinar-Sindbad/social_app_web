<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

This repository uses project-specific architectural rules. Before making structural, routing, state-management, or layering changes, read `architecture.md` and treat its rules as mandatory.

When making code changes, validate the result with `npm run format:check`, `npm run lint`, `npm run typecheck`, and `npm test` before finishing. Use `npm run format:write` when you need to apply formatting fixes. If one of these checks is not relevant or cannot run, say so explicitly.

<!-- END:nextjs-agent-rules -->
