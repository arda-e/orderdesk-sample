# OrderDesk

A small, fictional order management application: products with stock, customer orders, discount codes and an
order status lifecycle. It is meant as test input for code-graph and GraphRAG tools.

**This repository contains intentional defects.** They are listed in [docs/BUG_REPORT.md](docs/BUG_REPORT.md).
Do not use this code as a template for a real system.

## Layout

| Folder    | Content                                                             |
| --------- | ------------------------------------------------------------------- |
| `api/`    | Express + TypeScript API: routes -> services -> repositories        |
| `web/`    | React + Vite single-page app                                        |
| `shared/` | Types and small helpers used by both (`@orderdesk/shared`)          |
| `tests/`  | Vitest tests: `api/`, `web/` (expected behaviour) and `bugs/`       |
| `docs/`   | Requirements, traceability, bug report, answer key                  |

## Requirements to run

Node.js 22.13 or newer (the API uses the built-in `node:sqlite`, which prints an "experimental" warning).

## Install and run

```sh
npm install
npm run dev:api    # http://127.0.0.1:4010
npm run dev:web    # http://127.0.0.1:5183, proxies /api to the API
```

| Variable   | Default     | Meaning                                                   |
| ---------- | ----------- | --------------------------------------------------------- |
| `API_PORT` | `4010`      | API port; also used by the web proxy                      |
| `API_HOST` | `127.0.0.1` | API bind address                                          |
| `WEB_PORT` | `5183`      | Web dev server port (bound to 127.0.0.1)                  |
| `DB_PATH`  | `:memory:`  | SQLite database; the default is reset on every API start  |

## Demo accounts

Seeded for local use only.

| E-mail              | Password          | Role     |
| ------------------- | ----------------- | -------- |
| `admin@example.com` | `admin-demo-pass` | admin    |
| `alice@example.com` | `alice-demo-pass` | customer |
| `bob@example.com`   | `bob-demo-pass`   | customer |

The seed also contains 12 products and the discount codes `SAVE10` (10 %), `SPRING25` (25 %, minimum subtotal
$100.00) and `OLD5` (inactive).

## Test

```sh
npm run typecheck
npm test            # expected behaviour, all pass
npm run test:bugs   # one test per seeded defect; all five fail until the defect is fixed
npm run build       # production build of the web app
```

## Documents

- [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md): what the system shall do
- [docs/TRACEABILITY.md](docs/TRACEABILITY.md): requirement -> routes/screens -> source -> tests
- [docs/BUG_REPORT.md](docs/BUG_REPORT.md): defects as reported by testing
- [docs/SEEDED_BUGS_ANSWER_KEY.md](docs/SEEDED_BUGS_ANSWER_KEY.md): ground truth with root causes and fixes.
  **Leave this file out when you evaluate a tool.** For a stricter evaluation also leave out `tests/bugs/`.
