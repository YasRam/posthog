export default function StatCard({ label, value }) {
    return (
        <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-800">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {label}
            </p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">
                {value}
            </p>
        </div>
    );
}
