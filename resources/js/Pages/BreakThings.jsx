import DangerButton from '@/Components/DangerButton';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

export default function BreakThings() {
    const [backendResult, setBackendResult] = useState(null);

    // TODO: Analytics — these errors should appear in error monitoring once installed

    const handleThrowJsError = () => {
        throw new Error('Frontend test error from analytics-lab');
    };

    const handleThrowBackendError = async () => {
        setBackendResult('Requesting...');

        try {
            const response = await fetch('/api/boom');
            setBackendResult(
                `Request failed with status ${response.status} ${response.statusText}`,
            );
        } catch (error) {
            setBackendResult(`Request errored: ${error.message}`);
        }
    };

    const handleUnhandledRejection = () => {
        new Promise((resolve, reject) => {
            reject(new Error('Unhandled promise rejection from analytics-lab'));
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Break Things
                </h2>
            }
        >
            <Head title="Break Things" />

            <div className="py-12">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg dark:bg-gray-800">
                        <div className="mb-6 rounded-md bg-yellow-50 p-4 text-sm text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
                            This is a testing page. Every button here is
                            designed to throw an error on purpose so error
                            monitoring can be verified once it is wired up.
                        </div>

                        <div className="flex flex-wrap gap-4">
                            <DangerButton onClick={handleThrowJsError}>
                                Throw JS Error
                            </DangerButton>

                            <DangerButton onClick={handleThrowBackendError}>
                                Throw Backend Error
                            </DangerButton>

                            <DangerButton onClick={handleUnhandledRejection}>
                                Unhandled Promise Rejection
                            </DangerButton>
                        </div>

                        {backendResult && (
                            <p className="mt-6 text-sm text-gray-700 dark:text-gray-300">
                                {backendResult}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
