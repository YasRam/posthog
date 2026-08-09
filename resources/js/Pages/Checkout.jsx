import ProgressSteps from '@/Components/Checkout/ProgressSteps';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ConfirmStep from '@/Pages/Checkout/ConfirmStep';
import DetailsStep from '@/Pages/Checkout/DetailsStep';
import PlanStep from '@/Pages/Checkout/PlanStep';
import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Checkout() {
    const { auth } = usePage().props;

    const [step, setStep] = useState(1);
    const [plan, setPlan] = useState(null);
    const [details, setDetails] = useState({
        name: auth.user.name,
        email: auth.user.email,
    });
    const [purchased, setPurchased] = useState(false);

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Checkout
                </h2>
            }
        >
            <Head title="Checkout" />

            <div className="py-12">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg dark:bg-gray-800">
                        <div className="mb-10">
                            <ProgressSteps currentStep={step} />
                        </div>

                        {step === 1 && (
                            <PlanStep
                                plan={plan}
                                onSelectPlan={setPlan}
                                onContinue={() => setStep(2)}
                            />
                        )}

                        {step === 2 && (
                            <DetailsStep
                                details={details}
                                onChangeDetails={setDetails}
                                onBack={() => setStep(1)}
                                onContinue={() => setStep(3)}
                            />
                        )}

                        {step === 3 && (
                            <ConfirmStep
                                plan={plan}
                                details={details}
                                purchased={purchased}
                                onBack={() => setStep(2)}
                                onComplete={() => setPurchased(true)}
                            />
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
