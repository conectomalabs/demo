# Claude Code Agent Monitor

A Next.js application for monitoring and analyzing Claude Code agent executions in real-time.

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8)

## Features

- **Agent Session Tracking** - Monitor all Claude Code agent runs from your `.claude/logs` directory
- **Performance Metrics** - Track token usage, tool calls, and task completion rates
- **Task Visualization** - View real-time todo lists and progress tracking
- **Log Viewer** - Search and filter through agent activity logs
- **GitHub Integration** - Connect agent activity with commits, PRs, and issues (optional)

## Quick Start

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to view the app.

### Configuration

For GitHub integration (optional):

1. Copy the environment template:
   ```bash
   cp .env.sample .env.local
   ```

2. Add your GitHub token to `.env.local`:
   ```bash
   GITHUB_TOKEN=your_github_personal_access_token
   ```

3. Create a GitHub token at [https://github.com/settings/tokens](https://github.com/settings/tokens) with `repo` or `public_repo` scope.

## Usage

### Dashboard

The main dashboard (`/dashboard`) displays:
- Total agent sessions
- Completion statistics
- Recent session history
- Quick access to detailed views

### Agent Details

Click on any session to view:
- Execution metrics (tokens, tool calls, tasks)
- Task progress and status
- Complete activity log
- Tool usage details

### Log Search

Use the log viewer to:
- Search across all log entries
- Filter by type (user, assistant, tool, system)
- View detailed metadata
- Track timestamps

## Project Structure

```
/app              # Next.js pages and API routes
/components       # React UI components
/lib              # Utility functions and parsers
/types            # TypeScript type definitions
```

See [CLAUDE.md](CLAUDE.md) for detailed architecture documentation.

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Technology Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **GitHub API**: Octokit
- **Icons**: Lucide React
- **Date Handling**: date-fns

## Contributing

This project was built to monitor Claude Code agent executions. Feel free to customize it for your needs.

## License

MIT
