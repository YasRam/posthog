export default function FeatureCard({ title, description, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="flex flex-col items-start rounded-lg border border-gray-200 bg-white p-6 text-left shadow-sm transition hover:border-gray-300 hover:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-600"
        >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {title}
            </h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                {description}
            </p>
        </button>
    );
}
