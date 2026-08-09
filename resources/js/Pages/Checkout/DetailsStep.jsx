import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import useFormAnalytics from '@/Hooks/useFormAnalytics';

export default function DetailsStep({
    details,
    onChangeDetails,
    onBack,
    onContinue,
}) {
    const { trackFieldFocus, trackSubmit } =
        useFormAnalytics('checkout_details');

    const handleContinue = () => {
        trackSubmit();
        onContinue();
    };

    return (
        <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Your details
            </h3>

            <div className="mt-6 max-w-md space-y-4">
                <div>
                    <InputLabel htmlFor="name" value="Name" />
                    <TextInput
                        id="name"
                        className="mt-1 block w-full"
                        value={details.name}
                        onFocus={() => trackFieldFocus('name')}
                        onChange={(e) =>
                            onChangeDetails({
                                ...details,
                                name: e.target.value,
                            })
                        }
                    />
                </div>

                <div>
                    <InputLabel htmlFor="email" value="Email" />
                    <TextInput
                        id="email"
                        type="email"
                        className="mt-1 block w-full"
                        value={details.email}
                        onFocus={() => trackFieldFocus('email')}
                        onChange={(e) =>
                            onChangeDetails({
                                ...details,
                                email: e.target.value,
                            })
                        }
                    />
                </div>
            </div>

            <div className="mt-8 flex justify-between">
                <SecondaryButton onClick={onBack}>Back</SecondaryButton>
                <PrimaryButton onClick={handleContinue}>
                    Continue
                </PrimaryButton>
            </div>
        </div>
    );
}
