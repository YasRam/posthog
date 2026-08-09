export default function SimpleTable({ columns, rows, emptyLabel }) {
    if (rows.length === 0) {
        return (
            <p className="text-sm text-gray-500 dark:text-gray-400">
                {emptyLabel}
            </p>
        );
    }

    return (
        <table className="w-full text-sm">
            <thead>
                <tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wide text-gray-500 dark:border-gray-700 dark:text-gray-400">
                    {columns.map((col, i) => (
                        <th
                            key={col}
                            className={
                                'pb-2 font-medium' +
                                (i > 0 ? ' pl-4 text-right' : '')
                            }
                        >
                            {col}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {rows.map((row, i) => (
                    <tr key={i}>
                        {row.map((cell, j) => (
                            <td
                                key={j}
                                className={
                                    'py-2' +
                                    (j === 0
                                        ? ' pr-4 text-gray-800 dark:text-gray-200'
                                        : ' pl-4 text-right font-semibold text-gray-900 dark:text-gray-100')
                                }
                            >
                                {cell}
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
