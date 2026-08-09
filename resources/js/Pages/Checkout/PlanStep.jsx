import PlanCard from '@/Components/Checkout/PlanCard';
import PrimaryButton from '@/Components/PrimaryButton';
import posthog from 'posthog-js';

const PLANS = [
    {
        key: 'basic',
        name: 'Basic',
        price: '$9',
        description: 'For individuals getting started.',
    },
    {
        key: 'pro',
        name: 'Pro',
        price: '$29',
        description: 'For growing teams that need more room.',
    },
    {
        key: 'enterprise',
        name: 'Enterprise',
        price: '$99',
        description: 'For organizations with advanced needs.',
    },
];

export default function PlanStep({ plan, onSelectPlan, onContinue }) {
    const handleContinue = () => {
        posthog.capture('checkout_start', { plan });
        onContinue();
    };

    return (
        <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Choose a plan
            </h3>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {PLANS.map((p) => (
                    <PlanCard
                        key={p.key}
                        plan={p}
                        selected={plan === p.key}
                        onSelect={onSelectPlan}
                    />
                ))}
            </div>

            <div className="mt-8 flex justify-end">
                <PrimaryButton disabled={!plan} onClick={handleContinue}>
                    Continue
                </PrimaryButton>
            </div>
        </div>
    );
}
