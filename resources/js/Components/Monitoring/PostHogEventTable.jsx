import { describeEvent } from '@/lib/posthogEventLabels';

export default function PostHogEventTable({ events }) {
    if (events.length === 0) {
        return (
            <p className="text-sm text-gray-500 dark:text-gray-400">
                No events recorded yet.
            </p>
        );
    }

    return (
        <table className="w-full text-sm">
            <thead>
                <tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wide text-gray-500 dark:border-gray-700 dark:text-gray-400">
                    <th className="pb-2 font-medium">Event</th>
                    <th className="pb-2 pl-4 text-right font-medium">
                        Count
                    </th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {events.map((row) => {
                    const { label, description } = describeEvent(row.event);

                    return (
                        <tr key={row.event}>
                            <td className="py-2 pr-4">
                                <div className="text-sm text-gray-900 dark:text-gray-100">
                                    {label}
                                </div>
                                <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                                    <code className="font-mono">
                                        {row.event}
                                    </code>
                                    <span>· {description}</span>
                                </div>
                            </td>
                            <td className="py-2 pl-4 text-right align-top font-semibold text-gray-900 dark:text-gray-100">
                                {row.count}
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}
