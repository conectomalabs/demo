# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js application designed to monitor and analyze Claude Code agent executions. The app provides real-time insights into agent performance, task completion, and activity logs by parsing the `.claude/logs` directory.

## Technology Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Custom components with lucide-react icons
- **Charts**: Recharts for data visualization
- **GitHub Integration**: Octokit (@octokit/rest)
- **Date Handling**: date-fns

## Build Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

Development server runs on: http://localhost:3000

## Architecture

### Directory Structure

```
/app                          # Next.js App Router
  /api                        # API routes
    /agents                   # Agent session endpoints
      /[id]                   # Get individual session details
    /github                   # GitHub integration endpoint
    /metrics                  # Aggregated metrics endpoint
  /dashboard                  # Main dashboard page
  /agents/[id]                # Agent detail page
  layout.tsx                  # Root layout
  page.tsx                    # Landing page
  globals.css                 # Global styles

/components                   # React components
  /ui                         # Reusable UI components
    card.tsx                  # Card container components
    badge.tsx                 # Badge component
  /dashboard                  # Dashboard-specific components
    metric-card.tsx           # Metric display card
    metrics-chart.tsx         # Performance charts
    task-progress.tsx         # Task visualization
    log-viewer.tsx            # Log viewer with search

/lib                          # Utility functions
  /parsers                    # Data parsing utilities
    log-parser.ts             # Claude logs parser
  /github                     # GitHub integration
    client.ts                 # Octokit client wrapper

/types                        # TypeScript type definitions
  agent.ts                    # Agent-related types
  index.ts                    # Type exports
```

### Key Features

1. **Agent Session Monitoring**
   - Lists all Claude Code agent sessions from `.claude/logs`
   - Displays session status (running, completed, failed)
   - Shows execution timestamps and metadata

2. **Performance Metrics**
   - Token usage tracking
   - Tool call statistics
   - Task completion rates
   - Success/failure analytics

3. **Task Visualization**
   - Real-time todo list status
   - Progress tracking with visual indicators
   - Task breakdown (completed, in progress, pending)

4. **Log Viewer**
   - Searchable activity logs
   - Filter by type (user, assistant, tool, system)
   - Detailed metadata inspection
   - Timestamp tracking

5. **GitHub Integration** (Optional)
   - Recent commits tracking
   - Pull request monitoring
   - Issue tracking
   - Requires `GITHUB_TOKEN` environment variable

### Data Flow

1. **Log Parsing**: The `log-parser.ts` reads session directories from `.claude/logs/archive/`
2. **API Layer**: Next.js API routes expose parsed data via REST endpoints
3. **Client Components**: React components fetch and display data using the API
4. **Real-time Updates**: Dashboard auto-refreshes to show latest agent activity

### Configuration

#### Environment Variables

Copy `.env.sample` to `.env.local` and configure:

```bash
# Optional: GitHub Personal Access Token for GitHub integration
GITHUB_TOKEN=your_token_here
```

To create a GitHub token:
1. Go to https://github.com/settings/tokens
2. Generate a new token with `repo` or `public_repo` scope
3. Add to `.env.local`

## Development Workflow

### Adding New Features

1. Define TypeScript types in `/types`
2. Create data parsers or API helpers in `/lib`
3. Implement API routes in `/app/api`
4. Build UI components in `/components`
5. Create pages in `/app`

### Component Guidelines

- Use TypeScript for all components
- Follow the existing component structure (Card, Badge pattern)
- Keep components small and focused
- Use Tailwind for styling
- Support both light and dark modes

### API Route Guidelines

- Use Next.js App Router conventions
- Return JSON responses with proper error handling
- Use TypeScript for type safety
- Implement proper error messages and status codes

## GitHub Automation

When working with this project, you should use the **github-automation** subagent to:
- Check the project kanban board on GitHub
- Review and monitor GitHub issues
- Interact with issues (create, update, comment, assign, close, etc.)
- Sync project status with GitHub project management tools

Always use the github-automation subagent when:
- You need to check the current state of issues or project progress
- You need to create or update GitHub issues
- You need to interact with the project kanban board
- You need to track work items or tasks in GitHub

## Commit Workflow

**IMPORTANT**: Before making any commit, you must always update the `docs` folder with relevant documentation, changes, or notes about the work being committed. This includes:
- Updating project documentation
- Adding or updating plan files
- Documenting changes, decisions, or progress
- Maintaining any relevant documentation files in the `docs` directory

Never commit code changes without first ensuring the `docs` folder has been updated appropriately.
