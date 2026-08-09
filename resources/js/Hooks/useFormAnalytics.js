import posthog from 'posthog-js';
import { useCallback, useRef } from 'react';

export default function useFormAnalytics(formName) {
    const started = useRef(false);

    const trackFieldFocus = useCallback(
        (field) => {
            if (!started.current) {
                started.current = true;
                posthog.capture('form_start', { form: formName });
            }
            posthog.capture('field_focus', { form: formName, field });
        },
        [formName],
    );

    const trackSubmit = useCallback(() => {
        posthog.capture('form_submit', { form: formName });
    }, [formName]);

    const trackError = useCallback(
        (errors) => {
            posthog.capture('form_error', {
                form: formName,
                fields: Object.keys(errors),
            });
        },
        [formName],
    );

    return { trackFieldFocus, trackSubmit, trackError };
}
