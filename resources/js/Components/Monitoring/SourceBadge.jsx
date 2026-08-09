export default function SourceBadge({ source }) {
    const isFrontend = source === 'frontend';

    return (
        <span
            className={
                'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ' +
                (isFrontend
                    ? 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300'
                    : 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300')
            }
        >
            {isFrontend ? 'Frontend' : 'Backend'}
        </span>
    );
}
