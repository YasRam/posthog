const LEVEL_STYLES = {
    error: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
    warning:
        'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
    fatal: 'bg-red-200 text-red-900 dark:bg-red-900/60 dark:text-red-200',
    info: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
};

export default function SentryIssueCard({ issue }) {
    const levelClass =
        LEVEL_STYLES[issue.level] ??
        'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';

    return (
        <a
            href={issue.permalink}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-lg border border-gray-200 bg-white p-4 transition hover:border-gray-300 hover:shadow-sm dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-600"
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {issue.title}
                    </p>
                    {issue.culprit && (
                        <p className="mt-0.5 truncate text-xs text-gray-500 dark:text-gray-400">
                            {issue.culprit}
                        </p>
                    )}
                </div>
                <span
                    className={
                        'shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ' +
                        levelClass
                    }
                >
                    {issue.level}
                </span>
            </div>

            <div className="mt-3 flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                <span>{issue.count} events</span>
                <span>{issue.userCount} users</span>
                <span>
                    last seen{' '}
                    {new Date(issue.lastSeen).toLocaleString(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                    })}
                </span>
            </div>
        </a>
    );
}
