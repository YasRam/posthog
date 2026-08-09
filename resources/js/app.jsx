import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import * as Sentry from '@sentry/react';
import posthog from 'posthog-js';

Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN_FRONTEND,
    environment: import.meta.env.MODE,

    integrations: [
        Sentry.replayIntegration({
            maskAllText: false,   // للتجربة بس — في production خليها true
            blockAllMedia: false,
        }),
        Sentry.browserTracingIntegration(),
    ],

    replaysSessionSampleRate: 0,    // متسجلش الجلسات العادية
    replaysOnErrorSampleRate: 1.0,  // سجّل 100% من الجلسات اللي حصل فيها خطأ

    tracesSampleRate: 1.0,          // performance + Web Vitals (LCP/INP/CLS)
});
posthog.init(import.meta.env.VITE_POSTHOG_KEY, {
    api_host: 'https://us.i.posthog.com',
    defaults: '2025-05-24',
});
const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const user = props.initialPage.props.auth?.user;
        if (user) {
            Sentry.setUser({ id: user.id, email: user.email });
            Sentry.setTag('tenant', 'demo-tenant');
            posthog.identify(String(user.id), { email: user.email });
            posthog.group('tenant', 'demo-tenant');
        }

        const root = createRoot(el);
        root.render(<App {...props} />);
    },
    progress: {
        color: '#4B5563',
    },
});
