import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import posthog from 'posthog-js';

const PLAN_NAMES = {
    basic: 'Basic',
    pro: 'Pro',
    enterprise: 'Enterprise',
};

export default function ConfirmStep({
    plan,
    details,
    purchased,
    onBack,
    onComplete,
}) {
    const handleComplete = () => {
        posthog.capture('payment_success', { plan });
        onComplete();
    };

    if (purchased) {
        return (
            <div className="rounded-lg bg-green-50 p-6 text-center dark:bg-green-900/30">
                <h3 className="text-lg font-semibold text-green-800 dark:text-green-300">
                    Purchase complete!
                </h3>
                <p className="mt-2 text-sm text-green-700 dark:text-green-400">
                    Thanks, {details.name || 'friend'}. Your {PLAN_NAMES[plan]}{' '}
                    plan is ready to go.
                </p>
            </div>
        );
    }

    return (
        <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Confirm your order
            </h3>

            <dl className="mt-6 max-w-md space-y-3 rounded-lg border border-gray-200 p-4 text-sm dark:border-gray-700">
                <div className="flex justify-between">
                    <dt className="text-gray-500 dark:text-gray-400">Plan</dt>
                    <dd className="font-medium text-gray-900 dark:text-gray-100">
                        {PLAN_NAMES[plan] ?? '—'}
                    </dd>
                </div>
                <div className="flex justify-between">
                    <dt className="text-gray-500 dark:text-gray-400">Name</dt>
                    <dd className="font-medium text-gray-900 dark:text-gray-100">
                        {details.name}
                    </dd>
                </div>
                <div className="flex justify-between">
                    <dt className="text-gray-500 dark:text-gray-400">
                        Email
                    </dt>
                    <dd className="font-medium text-gray-900 dark:text-gray-100">
                        {details.email}
                    </dd>
                </div>
            </dl>

            <div className="mt-8 flex justify-between">
                <SecondaryButton onClick={onBack}>Back</SecondaryButton>
                <PrimaryButton onClick={handleComplete}>
                    Complete Purchase
                </PrimaryButton>
            </div>
        </div>
    );
}
