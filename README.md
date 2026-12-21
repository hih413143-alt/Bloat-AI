# Bloat AI

<div align="center">

**Read the whole file, line by line.**

Bloat AI annotates source code, organizes related ranges into mind maps, identifies improvements, and suggests reusable skills that prevent similar issues.

[Features](#features) • [Project Structure](#project-structure) • [Getting Started](#getting-started) • [Technology](#technology)

</div>

---

## Features

- **Line and function annotations** — review code alongside contextual explanations.
- **Interactive mind maps** — explore how ranges and functions connect.
- **Improvement suggestions** — compare proposed replacements and removal opportunities.
- **Code checklists** — track actionable improvement tasks.
- **Repository workspace** — connect repositories or paste source code for analysis.
- **Authentication and MFA** — sign-in, registration, password reset, and account security flows.

## Project Structure

```text
base44/
└── entities/
    ├── ChecklistItem.jsonc
    ├── CodeAnnotation.jsonc
    ├── ImprovementSuggestion.jsonc
    ├── MindMapNode.jsonc
    ├── RecommendedSkill.jsonc
    ├── Repository.jsonc
    └── SourceFile.jsonc

src/
├── api/
├── components/
│   ├── auth/
│   ├── ui/
│   └── workspace/
├── hooks/
├── lib/
├── routes/
├── index.css
├── router.jsx
├── server.js
└── start.js

package.json
tailwind.config.js
vite.config.js
```

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Production build

```bash
npm run build
npm run preview
```

### Lint

```bash
npm run lint
```

## Technology

| Area | Technology |
| --- | --- |
| UI | React 19 |
| Routing | TanStack Router |
| Server | TanStack Start |
| Styling | Tailwind CSS |
| Components | Radix UI |
| Data | TanStack Query |
| Backend services | Base44 SDK |
| Build tooling | Vite |

## Base44 Configuration

Sign-in, data entities, AI calls, and some server behavior are powered by Base44. The source files in this repository are the complete application split, but they require the corresponding Base44 project configuration and credentials to function as a standalone deployment.
