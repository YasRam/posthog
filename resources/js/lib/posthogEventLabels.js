// PostHog auto-generates event names starting with "$" — these are not
// custom events defined in this app, they're PostHog's own system events.
export const POSTHOG_EVENT_LABELS = {
    $pageview: {
        label: 'Page viewed',
        description: 'A page finished loading in the browser.',
    },
    $pageleave: {
        label: 'Page left',
        description: 'The user navigated away from or closed a page.',
    },
    $autocapture: {
        label: 'Click / interaction',
        description:
            'An automatically captured click on a button, link, or form element.',
    },
    $identify: {
        label: 'User identified',
        description:
            "The current session was linked to a known user — fires on login (posthog.identify()).",
    },
    $groupidentify: {
        label: 'Group identified',
        description:
            'The session was linked to a group/tenant (posthog.group()).',
    },
    $set: {
        label: 'Profile property set',
        description: "A property was set on the person's profile.",
    },
    $exception: {
        label: 'Exception captured',
        description: 'An error was captured by PostHog error tracking.',
    },
    user_logged_in: {
        label: 'User logged in',
        description: 'Custom event — fired from the backend on login.',
    },
    user_logged_out: {
        label: 'User logged out',
        description: 'Custom event — fired from the backend on logout.',
    },
};

export function describeEvent(rawName) {
    return (
        POSTHOG_EVENT_LABELS[rawName] ?? {
            label: rawName,
            description: 'Custom event defined in this app.',
        }
    );
}
