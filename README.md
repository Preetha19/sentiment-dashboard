# SentimentIQ — Sentiment Analysis Dashboard

A real-time sentiment analytics dashboard built with Angular 17, Angular Material, and Tailwind CSS. It visualises comment sentiment data across articles, departments, and business units, and includes an AI-powered chatbot assistant backed by any OpenAI-compatible API.

---

## Features

### Dashboard
- **KPI Cards** — gradient cards showing Total Comments, Positive Rate, Average Confidence Score, and Clean Data Rate with trend indicators
- **AI-Powered Insights** — three rule-based insight cards (peak sentiment, low positive rate alerts, engagement opportunities) derived automatically from the filtered data
- **Live Activity Feed** — real-time list of recently analysed comments with sentiment indicators
- **Performance Bars** — horizontal bar chart showing comment volume by time period
- **Article Performance** — per-article breakdown with positive rate badges and progress bars

### Filtering
- Filter comments by sentiment label, date range, article type, business unit, and department
- Time period toggle: Today / Week / Month / Quarter

### Chatbot Assistant
- Floating chat bubble powered by any OpenAI-compatible endpoint
- Scoped strictly to sentiment data — refuses off-topic questions
- Maintains conversation history (last 8 messages)
- Sends the current dashboard context (KPIs, breakdowns, top departments) with every request

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Angular 17 (standalone components, signals) |
| UI Components | Angular Material 17 |
| Styling | Tailwind CSS 3 |
| Charts | Chart.js 4 + ng2-charts |
| State | Angular Signals (`signal`, `computed`) |
| AI Chatbot | OpenAI-compatible REST API (fetch) |
| Testing | Jest + Testing Library |

---

## Project Structure

```
src/
├── app/
│   ├── core/
│   │   ├── models/
│   │   │   └── comment.model.ts          # All interfaces: Comment, FilterState, KpiSummary, Insight, ActivityEvent …
│   │   └── services/
│   │       ├── comment-data.service.ts   # In-memory mock data; swap loadFromApi() for real HTTP
│   │       ├── sentiment-filter.service.ts # Filtering, KPI computation, trend & department aggregation
│   │       ├── sentiment-insights.service.ts # Rule-based AI insight cards
│   │       ├── live-activity.service.ts  # Recent comment activity feed
│   │       └── sentiment-bot.service.ts  # OpenAI-compatible chatbot API client
│   └── features/
│       ├── dashboard/
│       │   ├── dashboard.component.ts         # Main layout + time period toggle
│       │   ├── kpi-cards/                     # Gradient KPI summary cards
│       │   ├── ai-insights/                   # Three AI insight cards
│       │   ├── live-activity/                 # Live comment activity feed
│       │   ├── performance-bars/              # Horizontal trend bars
│       │   └── article-performance/           # Per-article progress bar list
│       ├── filter-bar/                        # Advanced filter controls
│       └── chatbot/
│           ├── chatbot.component.ts           # Chat panel UI
│           └── chatbot-bubble.component.ts    # Floating bubble + panel host
├── environments/
│   ├── environment.ts                         # Dev config
│   └── environment.prod.ts                    # Production config
└── styles.scss                                # Angular Material theme + Tailwind directives
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Installation

```bash
npm install
```

### Running the Dev Server

```bash
npm start
```

Open [http://localhost:4200](http://localhost:4200) in your browser.

### Build

```bash
npm run build
```

Output is written to `dist/`.

### Tests

```bash
npm test          # run once with coverage
npm run test:watch  # watch mode
```

---

## Configuration

All runtime configuration lives in `src/environments/environment.ts`.

```ts
export const environment = {
  production: false,

  // OpenAI-compatible chat endpoint
  chatApiEndpoint: 'https://YOUR_ENDPOINT_HERE/v1/chat/completions',

  // API key — sent as  Authorization: Bearer <key>
  chatApiKey: '',

  // Model name passed in the request body
  chatModel: 'gpt-4o',

  apiBaseUrl: 'http://localhost:8080/api',
};
```

To connect the chatbot to your own endpoint, update `chatApiEndpoint` and `chatApiKey` before running.

---

## Connecting Real Data

`CommentDataService` generates mock data on startup. To replace it with a real API:

```ts
// In your bootstrap or resolver:
const dataService = inject(CommentDataService);
const comments = await http.get<Comment[]>('/api/comments').toPromise();
dataService.loadFromApi(comments);
```

All downstream computeds (KPIs, filters, insights, trend data) will reactively update.

---

## Data Model

| Field | Type | Description |
|---|---|---|
| `commentId` | `string` | Unique comment identifier |
| `articleId` | `string` | Parent article identifier |
| `sentiment` | `POSITIVE \| NEGATIVE \| NEUTRAL \| MIXED` | Classified sentiment label |
| `positiveScore` | `number` | Confidence score 0–1 |
| `negativeScore` | `number` | Confidence score 0–1 |
| `neutralScore` | `number` | Confidence score 0–1 |
| `errorCategory` | `string \| null` | Processing error type, null if clean |
| `userBusinessUnit` | `string` | Commenter's business unit |
| `userDepartment` | `string` | Commenter's department |
| `userIsContractor` | `boolean` | Whether the commenter is a contractor |
| `articleType` | `string` | Blog, News, Research, Opinion, Tutorial |
| `commentDate` | `Date` | When the comment was posted |

---

## Chatbot

The assistant is scoped to answer only questions about the data visible in the dashboard. It receives the current filter context (total comments, sentiment breakdown, top departments, error rate, contractor stats, article type breakdown) with every message.

**Example questions:**
- *Which department has the most negative comments?*
- *What is the error rate for the current filter?*
- *Which article type has the best sentiment?*
- *How many contractor comments are positive?*

The chatbot will decline any question outside this scope.

---

## Accessibility

- WCAG 2.1 AA compliant focus styles
- `aria-label`, `aria-live`, `role` attributes on all interactive and dynamic regions
- Skip-to-main-content link for keyboard users
- All charts include accessible `aria-label` descriptions
