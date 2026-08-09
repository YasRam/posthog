function formatDuration(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes}m ${seconds}s`;
}

export default function SessionRecordingCard({ recording }) {
    return (
        <a
            href={recording.watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 rounded-lg border border-gray-200 bg-white p-4 transition hover:border-gray-300 hover:shadow-sm dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-600"
        >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                ▶
            </div>

            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {recording.personName}
                </p>
                <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                    Started on {recording.startUrl}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                    <span>{formatDuration(recording.durationSeconds)}</span>
                    <span>{recording.clickCount} clicks</span>
                    {recording.consoleErrorCount > 0 && (
                        <span className="text-red-600 dark:text-red-400">
                            {recording.consoleErrorCount} console errors
                        </span>
                    )}
                    <span>
                        {new Date(recording.startTime).toLocaleString(
                            undefined,
                            { dateStyle: 'medium', timeStyle: 'short' },
                        )}
                    </span>
                </div>
            </div>
        </a>
    );
}
