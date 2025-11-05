import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen p-8 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto mt-20">
        <div className="text-center">
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Claude Code Agent Monitor
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
            Monitor and analyze your Claude Code agent executions
          </p>
          <Link
            href="/dashboard"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium px-8 py-3 rounded-lg transition-colors"
          >
            Go to Dashboard
          </Link>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">
              Agent History
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              View all your agent executions with detailed metrics and logs
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">
              Performance Metrics
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Track token usage, execution time, and task completion rates
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">
              GitHub Integration
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Connect agent activity with your GitHub commits, PRs, and issues
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
