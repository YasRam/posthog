export default function PlanCard({ plan, selected, onSelect }) {
    return (
        <button
            type="button"
            onClick={() => onSelect(plan.key)}
            className={
                'flex flex-col items-start rounded-lg border p-6 text-left transition ' +
                (selected
                    ? 'border-gray-900 ring-1 ring-gray-900 dark:border-gray-100 dark:ring-gray-100'
                    : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600') +
                ' bg-white dark:bg-gray-800'
            }
        >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {plan.name}
            </h3>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">
                {plan.price}
                <span className="text-sm font-normal text-gray-500 dark:text-gray-400">
                    /mo
                </span>
            </p>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                {plan.description}
            </p>
        </button>
    );
}
