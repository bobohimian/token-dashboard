# token-dashboard

A local analytics dashboard for [OpenCode](https://opencode.ai) that visualizes your AI token usage, costs, and session history — all from the local SQLite database OpenCode maintains on your machine.

![Dashboard Preview](public/preview.png)

## Features

- **KPI Overview** — total tokens, cost, cache savings, and session count
- **Usage Trend** — daily token consumption chart over time
- **Provider & Model Breakdown** — pie/bar charts per provider and model
- **Cache Hit Analysis** — cache read vs. write ratio
- **Activity Heatmap** — GitHub-style calendar heatmap of daily activity
- **Session Explorer** — paginated session table with cost, token counts, and timestamps
- **SQL Explorer** — custom query builder against the raw OpenCode database

## Prerequisites

- [OpenCode](https://opencode.ai) installed and used at least once (to create the local database)
- Node.js 18+

## Getting Started

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-username/token-dashboard.git
   cd token-dashboard
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure the database path**

   Copy `.env.example` to `.env.local` and set the path to your OpenCode database:

   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local`:

   ```env
   # macOS / Linux default
   OPENCODE_DB_PATH=/home/your-username/.local/share/opencode/opencode.db

   # macOS default
   # OPENCODE_DB_PATH=/Users/your-username/.local/share/opencode/opencode.db

   # Windows default
   # OPENCODE_DB_PATH=C:\Users\your-username\AppData\Roaming\opencode\opencode.db
   ```

   If `OPENCODE_DB_PATH` is not set, the app will fall back to the platform default location automatically.

4. **Start the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3100](http://localhost:3100) in your browser.

## Tech Stack

- [Next.js 16](https://nextjs.org) (App Router)
- [React 19](https://react.dev)
- [Recharts](https://recharts.org) — charts and visualizations
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) — direct SQLite access
- [Tailwind CSS v4](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)

## Database Location

OpenCode stores its database at the following default paths:

| Platform | Default Path |
|----------|-------------|
| Linux    | `~/.local/share/opencode/opencode.db` |
| macOS    | `~/.local/share/opencode/opencode.db` |
| Windows  | `%APPDATA%\opencode\opencode.db` |

## License

[MIT](LICENSE)
