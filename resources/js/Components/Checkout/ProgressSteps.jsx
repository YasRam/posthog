const STEPS = ['Plan', 'Details', 'Confirm'];

export default function ProgressSteps({ currentStep }) {
    return (
        <ol className="flex items-center justify-center gap-4">
            {STEPS.map((label, index) => {
                const stepNumber = index + 1;
                const isActive = stepNumber === currentStep;
                const isComplete = stepNumber < currentStep;

                return (
                    <li key={label} className="flex items-center gap-2">
                        <span
                            className={
                                'flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ' +
                                (isActive
                                    ? 'bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900'
                                    : isComplete
                                      ? 'bg-gray-300 text-gray-700 dark:bg-gray-600 dark:text-gray-100'
                                      : 'bg-gray-100 text-gray-400 dark:bg-gray-700 dark:text-gray-500')
                            }
                        >
                            {stepNumber}
                        </span>
                        <span
                            className={
                                'text-sm font-medium ' +
                                (isActive
                                    ? 'text-gray-900 dark:text-gray-100'
                                    : 'text-gray-400 dark:text-gray-500')
                            }
                        >
                            {label}
                        </span>
                        {stepNumber !== STEPS.length && (
                            <span className="mx-2 h-px w-8 bg-gray-200 dark:bg-gray-700" />
                        )}
                    </li>
                );
            })}
        </ol>
    );
}
