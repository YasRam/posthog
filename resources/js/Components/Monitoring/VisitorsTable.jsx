function formatDate(iso) {
    return new Date(iso).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    });
}

export default function VisitorsTable({ identified, anonymous }) {
    return (
        <div className="space-y-6">
            <div>
                <h4 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Identified users ({identified.length})
                </h4>

                {identified.length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        No one has logged in yet.
                    </p>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wide text-gray-500 dark:border-gray-700 dark:text-gray-400">
                                <th className="pb-2 font-medium">Email</th>
                                <th className="pb-2 pl-4 font-medium">
                                    Name
                                </th>
                                <th className="pb-2 pl-4 text-right font-medium">
                                    Sessions
                                </th>
                                <th className="pb-2 pl-4 text-right font-medium">
                                    Events
                                </th>
                                <th className="pb-2 pl-4 font-medium">
                                    First seen
                                </th>
                                <th className="pb-2 pl-4 font-medium">
                                    Last seen
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {identified.map((user) => (
                                <tr key={user.email}>
                                    <td className="py-2 pr-4 font-medium text-gray-900 dark:text-gray-100">
                                        {user.email}
                                    </td>
                                    <td className="py-2 pl-4 text-gray-700 dark:text-gray-300">
                                        {user.name ?? '—'}
                                    </td>
                                    <td className="py-2 pl-4 text-right text-gray-700 dark:text-gray-300">
                                        {user.sessions}
                                    </td>
                                    <td className="py-2 pl-4 text-right text-gray-700 dark:text-gray-300">
                                        {user.events}
                                    </td>
                                    <td className="py-2 pl-4 text-gray-500 dark:text-gray-400">
                                        {formatDate(user.firstSeen)}
                                    </td>
                                    <td className="py-2 pl-4 text-gray-500 dark:text-gray-400">
                                        {formatDate(user.lastSeen)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <div>
                <h4 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Anonymous visitors (never logged in)
                </h4>

                {anonymous === null ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        No anonymous activity recorded.
                    </p>
                ) : (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Sessions
                            </p>
                            <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                {anonymous.sessions}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Events
                            </p>
                            <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                {anonymous.events}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                First seen
                            </p>
                            <p className="text-sm text-gray-700 dark:text-gray-300">
                                {formatDate(anonymous.firstSeen)}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Last seen
                            </p>
                            <p className="text-sm text-gray-700 dark:text-gray-300">
                                {formatDate(anonymous.lastSeen)}
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
