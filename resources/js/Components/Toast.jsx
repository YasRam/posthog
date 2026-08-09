import { useEffect } from 'react';

export default function Toast({ message, show, onDismiss }) {
    useEffect(() => {
        if (!show) {
            return;
        }

        const timer = setTimeout(onDismiss, 2500);

        return () => clearTimeout(timer);
    }, [show, onDismiss]);

    if (!show) {
        return null;
    }

    return (
        <div className="fixed bottom-6 right-6 z-50">
            <div className="rounded-lg bg-gray-900 px-4 py-3 text-sm font-medium text-white shadow-lg dark:bg-gray-700">
                {message}
            </div>
        </div>
    );
}
