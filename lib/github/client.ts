import { Octokit } from '@octokit/rest';

let octokit: Octokit | null = null;

/**
 * Get or create the Octokit client instance
 */
export function getGitHubClient(): Octokit | null {
  if (!process.env.GITHUB_TOKEN) {
    console.warn('GITHUB_TOKEN not set. GitHub integration will be disabled.');
    return null;
  }

  if (!octokit) {
    octokit = new Octokit({
      auth: process.env.GITHUB_TOKEN,
    });
  }

  return octokit;
}

/**
 * Get repository information from the current git remote
 */
export async function getCurrentRepo(): Promise<{ owner: string; repo: string } | null> {
  try {
    const { execSync } = require('child_process');
    const remoteUrl = execSync('git config --get remote.origin.url', {
      encoding: 'utf-8',
    }).trim();

    // Parse GitHub URL (supports both HTTPS and SSH formats)
    const match = remoteUrl.match(/github\.com[/:]([\w-]+)\/([\w-]+)/);

    if (match) {
      return {
        owner: match[1],
        repo: match[2].replace('.git', ''),
      };
    }

    return null;
  } catch (error) {
    console.error('Error getting current repo:', error);
    return null;
  }
}

/**
 * Get recent commits from the repository
 */
export async function getRecentCommits(limit: number = 10) {
  const client = getGitHubClient();
  if (!client) return [];

  const repoInfo = await getCurrentRepo();
  if (!repoInfo) return [];

  try {
    const { data } = await client.repos.listCommits({
      owner: repoInfo.owner,
      repo: repoInfo.repo,
      per_page: limit,
    });

    return data.map(commit => ({
      sha: commit.sha,
      message: commit.commit.message,
      author: commit.commit.author?.name || 'Unknown',
      date: commit.commit.author?.date || new Date().toISOString(),
      url: commit.html_url,
    }));
  } catch (error) {
    console.error('Error fetching commits:', error);
    return [];
  }
}

/**
 * Get recent pull requests
 */
export async function getRecentPullRequests(state: 'open' | 'closed' | 'all' = 'all', limit: number = 10) {
  const client = getGitHubClient();
  if (!client) return [];

  const repoInfo = await getCurrentRepo();
  if (!repoInfo) return [];

  try {
    const { data } = await client.pulls.list({
      owner: repoInfo.owner,
      repo: repoInfo.repo,
      state,
      per_page: limit,
      sort: 'created',
      direction: 'desc',
    });

    return data.map(pr => ({
      number: pr.number,
      title: pr.title,
      state: pr.state,
      author: pr.user?.login || 'Unknown',
      createdAt: pr.created_at,
      url: pr.html_url,
    }));
  } catch (error) {
    console.error('Error fetching pull requests:', error);
    return [];
  }
}

/**
 * Get recent issues
 */
export async function getRecentIssues(state: 'open' | 'closed' | 'all' = 'all', limit: number = 10) {
  const client = getGitHubClient();
  if (!client) return [];

  const repoInfo = await getCurrentRepo();
  if (!repoInfo) return [];

  try {
    const { data } = await client.issues.listForRepo({
      owner: repoInfo.owner,
      repo: repoInfo.repo,
      state,
      per_page: limit,
      sort: 'created',
      direction: 'desc',
    });

    return data
      .filter(issue => !issue.pull_request) // Exclude PRs
      .map(issue => ({
        number: issue.number,
        title: issue.title,
        state: issue.state,
        author: issue.user?.login || 'Unknown',
        createdAt: issue.created_at,
        labels: issue.labels.map(label =>
          typeof label === 'string' ? label : label.name || ''
        ),
        url: issue.html_url,
      }));
  } catch (error) {
    console.error('Error fetching issues:', error);
    return [];
  }
}
