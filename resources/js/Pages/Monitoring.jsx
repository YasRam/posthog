import PostHogEventTable from '@/Components/Monitoring/PostHogEventTable';
import SentryIssueCard from '@/Components/Monitoring/SentryIssueCard';
import SessionRecordingCard from '@/Components/Monitoring/SessionRecordingCard';
import SimpleTable from '@/Components/Monitoring/SimpleTable';
import SourceBadge from '@/Components/Monitoring/SourceBadge';
import StatCard from '@/Components/Monitoring/StatCard';
import VisitorsTable from '@/Components/Monitoring/VisitorsTable';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

function ErrorNotice({ message }) {
    return (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
            Couldn't load this data: {message}
        </p>
    );
}

function SentryColumn({ source, data }) {
    return (
        <div>
            <div className="mb-3 flex items-center gap-2">
                <SourceBadge source={source} />
                <span className="text-sm text-gray-500 dark:text-gray-400">
                    {data.issues.length} open issue
                    {data.issues.length === 1 ? '' : 's'}
                </span>
            </div>

            {data.error ? (
                <ErrorNotice message={data.error} />
            ) : data.issues.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    No issues in the last 14 days.
                </p>
            ) : (
                <div className="space-y-3">
                    {data.issues.map((issue) => (
                        <SentryIssueCard key={issue.id} issue={issue} />
                    ))}
                </div>
            )}
        </div>
    );
}

function PostHogColumn({ source, data }) {
    return (
        <div>
            <div className="mb-3 flex items-center gap-2">
                <SourceBadge source={source} />
                <span className="text-sm text-gray-500 dark:text-gray-400">
                    {data.total} events
                </span>
            </div>

            {data.error ? (
                <ErrorNotice message={data.error} />
            ) : (
                <PostHogEventTable events={data.events} />
            )}
        </div>
    );
}

export default function Monitoring({ sentry, posthog, generatedAt }) {
    const [refreshing, setRefreshing] = useState(false);

    const sentryTotalIssues =
        sentry.backend.issues.length + sentry.frontend.issues.length;
    const sentryTotalEvents =
        (sentry.backend.totalEvents ?? 0) + (sentry.frontend.totalEvents ?? 0);
    const posthogTotalEvents =
        posthog.events.backend.total + posthog.events.frontend.total;

    const handleRefresh = () => {
        setRefreshing(true);
        router.reload({
            data: { refresh: 1 },
            onFinish: () => setRefreshing(false),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                        Monitoring
                    </h2>
                    <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                        <span>
                            Updated{' '}
                            {new Date(generatedAt).toLocaleTimeString()}
                        </span>
                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                        >
                            {refreshing ? 'Refreshing…' : 'Refresh'}
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Monitoring" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl space-y-10 sm:px-6 lg:px-8">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Sentry and PostHog both take a few seconds to a
                        minute to index new events before they show up here
                        — this isn't instant. Data is also cached for 15s
                        server-side; use Refresh to force a new fetch.
                    </p>

                    {/* Sentry summary */}
                    <div>
                        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                            Sentry summary
                        </h3>
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                            <StatCard
                                label="Open Issues"
                                value={sentryTotalIssues}
                            />
                            <StatCard
                                label="Backend Issues"
                                value={sentry.backend.issues.length}
                            />
                            <StatCard
                                label="Frontend Issues"
                                value={sentry.frontend.issues.length}
                            />
                            <StatCard
                                label="Total Error Events (14d)"
                                value={sentryTotalEvents}
                            />
                        </div>
                    </div>

                    {/* PostHog summary */}
                    <div>
                        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                            PostHog summary
                        </h3>
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                            <StatCard
                                label="Unique Users (all time)"
                                value={posthog.overview.uniqueUsers}
                            />
                            <StatCard
                                label="New Users (last 14d)"
                                value={posthog.newUsers.total}
                            />
                            <StatCard
                                label="Active Today (DAU)"
                                value={posthog.activeUsers.dau}
                            />
                            <StatCard
                                label="Active This Week (WAU)"
                                value={posthog.activeUsers.wau}
                            />
                            <StatCard
                                label="Active This Month (MAU)"
                                value={posthog.activeUsers.mau}
                            />
                            <StatCard
                                label="Returning Users (7d, 2+ sessions)"
                                value={posthog.returningUsers.count}
                            />
                            <StatCard
                                label="Bounce Rate"
                                value={`${posthog.bounceRate.ratePct}%`}
                            />
                            <StatCard
                                label="Unique Sessions (all time)"
                                value={posthog.overview.uniqueSessions}
                            />
                            <StatCard
                                label="Total Events (all time)"
                                value={posthog.overview.totalEvents}
                            />
                            <StatCard
                                label="Events (last 14d)"
                                value={posthogTotalEvents}
                            />
                        </div>
                    </div>

                    <section className="overflow-hidden rounded-lg bg-white p-6 shadow-sm dark:bg-gray-800">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            PostHog — Visitors
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Who's identified (logged in, with email) vs.
                            anonymous visitors who never logged in.
                        </p>

                        <div className="mt-6">
                            {posthog.visitors.error ? (
                                <ErrorNotice message={posthog.visitors.error} />
                            ) : (
                                <VisitorsTable
                                    identified={posthog.visitors.identified}
                                    anonymous={posthog.visitors.anonymous}
                                />
                            )}
                        </div>

                        <div className="mt-8 max-w-xs">
                            <h4 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                                New users by day (last 14d)
                            </h4>
                            {posthog.newUsers.error ? (
                                <ErrorNotice message={posthog.newUsers.error} />
                            ) : (
                                <SimpleTable
                                    columns={['Date', 'New users']}
                                    emptyLabel="No new users in this period."
                                    rows={posthog.newUsers.byDay.map((d) => [
                                        d.date,
                                        d.count,
                                    ])}
                                />
                            )}
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-lg bg-white p-6 shadow-sm dark:bg-gray-800">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            Sentry — Errors
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Open issues from the last 14 days, per project.
                        </p>

                        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
                            <SentryColumn
                                source="frontend"
                                data={sentry.frontend}
                            />
                            <SentryColumn
                                source="backend"
                                data={sentry.backend}
                            />
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-lg bg-white p-6 shadow-sm dark:bg-gray-800">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            Sentry — API Response Time
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Backend only. p95 = 95% of requests to this route
                            finished at or below this time (last 14d).
                        </p>

                        <div className="mt-6 max-w-md">
                            {sentry.apiResponseTimes.error ? (
                                <ErrorNotice
                                    message={sentry.apiResponseTimes.error}
                                />
                            ) : (
                                <SimpleTable
                                    columns={['Route', 'p95', 'Requests']}
                                    emptyLabel="No transaction data recorded yet."
                                    rows={sentry.apiResponseTimes.routes.map(
                                        (r) => [
                                            r.route,
                                            `${r.p95Ms}ms`,
                                            r.count,
                                        ],
                                    )}
                                />
                            )}
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-lg bg-white p-6 shadow-sm dark:bg-gray-800">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            Sentry — Web Vitals
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Frontend only, p75. LCP = how fast the main
                            content loads, INP = how responsive clicks feel,
                            CLS = how much the layout jumps around while
                            loading. Just enabled — give it a few real page
                            loads to populate.
                        </p>

                        <div className="mt-6 max-w-lg">
                            {sentry.webVitals.error ? (
                                <ErrorNotice
                                    message={sentry.webVitals.error}
                                />
                            ) : (
                                <SimpleTable
                                    columns={[
                                        'Page',
                                        'LCP',
                                        'CLS',
                                        'INP',
                                        'Samples',
                                    ]}
                                    emptyLabel="No Web Vitals recorded yet — reload a page a few times."
                                    rows={sentry.webVitals.pages.map((p) => [
                                        p.page,
                                        p.lcpMs !== null
                                            ? `${p.lcpMs}ms`
                                            : '—',
                                        p.cls !== null ? p.cls : '—',
                                        p.inpMs !== null
                                            ? `${p.inpMs}ms`
                                            : '—',
                                        p.count,
                                    ])}
                                />
                            )}
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-lg bg-white p-6 shadow-sm dark:bg-gray-800">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            PostHog — Events
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Event volume over the last 14 days, split by
                            where the event originated. Names starting with
                            "$" are PostHog's own automatic events, not
                            custom ones from this app — each row shows what
                            it means underneath.
                        </p>

                        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
                            <PostHogColumn
                                source="frontend"
                                data={posthog.events.frontend}
                            />
                            <PostHogColumn
                                source="backend"
                                data={posthog.events.backend}
                            />
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-lg bg-white p-6 shadow-sm dark:bg-gray-800">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            PostHog — Top Pages
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            "Views" = how many times each path fired a{' '}
                            <code>$pageview</code> (someone loaded that
                            page). A matching <code>$pageleave</code> fires
                            when they navigate away or close the tab — that
                            count feeds Time on Page, Scroll Depth, and Exit
                            Rate below.
                        </p>

                        <div className="mt-6 max-w-md">
                            {posthog.topPages.error ? (
                                <ErrorNotice message={posthog.topPages.error} />
                            ) : (
                                <SimpleTable
                                    columns={['Path', 'Views']}
                                    emptyLabel="No pageviews recorded yet."
                                    rows={posthog.topPages.pages.map((p) => [
                                        p.path,
                                        p.count,
                                    ])}
                                />
                            )}
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-lg bg-white p-6 shadow-sm dark:bg-gray-800">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            PostHog — Time on Page & Scroll Depth
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Computed from PostHog's automatic{' '}
                            <code>$pageleave</code> properties — no extra
                            instrumentation needed. "Samples" is how many
                            page visits contributed to the average.
                        </p>

                        <div className="mt-6 max-w-lg">
                            {posthog.pageEngagement.error ? (
                                <ErrorNotice
                                    message={posthog.pageEngagement.error}
                                />
                            ) : (
                                <SimpleTable
                                    columns={[
                                        'Path',
                                        'Avg. time',
                                        'Avg. scroll',
                                        'Samples',
                                    ]}
                                    emptyLabel="No page-leave data recorded yet."
                                    rows={posthog.pageEngagement.pages.map(
                                        (p) => [
                                            p.path,
                                            `${p.avgSeconds}s`,
                                            p.avgScrollPct !== null
                                                ? `${p.avgScrollPct}%`
                                                : '—',
                                            p.samples,
                                        ],
                                    )}
                                />
                            )}
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-lg bg-white p-6 shadow-sm dark:bg-gray-800">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            PostHog — Exit Rate
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Of all sessions, which page was the last one
                            viewed before leaving. Bounce rate overall is{' '}
                            {posthog.bounceRate.ratePct}% (
                            {posthog.bounceRate.bounced} of{' '}
                            {posthog.bounceRate.totalSessions} sessions
                            viewed exactly one page).
                        </p>

                        <div className="mt-6 max-w-md">
                            {posthog.exitRate.error ? (
                                <ErrorNotice message={posthog.exitRate.error} />
                            ) : (
                                <SimpleTable
                                    columns={['Path', 'Exits', '% of exits']}
                                    emptyLabel="No exit data recorded yet."
                                    rows={posthog.exitRate.pages.map((p) => [
                                        p.path,
                                        p.exits,
                                        `${p.ratePct}%`,
                                    ])}
                                />
                            )}
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-lg bg-white p-6 shadow-sm dark:bg-gray-800">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            PostHog — Browsers & OS
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            All events, broken down by browser and operating
                            system (frontend traffic only).
                        </p>

                        <div className="mt-6 max-w-md">
                            {posthog.browsers.error ? (
                                <ErrorNotice message={posthog.browsers.error} />
                            ) : (
                                <SimpleTable
                                    columns={['Browser', 'OS', 'Events']}
                                    emptyLabel="No browser data recorded yet."
                                    rows={posthog.browsers.breakdown.map(
                                        (b) => [b.browser, b.os, b.count],
                                    )}
                                />
                            )}
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-lg bg-white p-6 shadow-sm dark:bg-gray-800">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            PostHog — Checkout Funnel
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            login → checkout_start → payment_success, last
                            30 days. Conversion % is relative to the first
                            step.
                        </p>

                        <div className="mt-6 max-w-md">
                            {posthog.checkoutFunnel.error ? (
                                <ErrorNotice
                                    message={posthog.checkoutFunnel.error}
                                />
                            ) : (
                                <SimpleTable
                                    columns={['Step', 'Users', 'Conversion']}
                                    emptyLabel="No funnel data yet."
                                    rows={posthog.checkoutFunnel.steps.map(
                                        (s) => [
                                            s.name,
                                            s.count,
                                            `${s.conversionPct}%`,
                                        ],
                                    )}
                                />
                            )}
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-lg bg-white p-6 shadow-sm dark:bg-gray-800">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            PostHog — Heatmaps
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            PostHog builds heatmaps from the same click data
                            already being captured — but they only render
                            inside PostHog's own toolbar, not as raw data,
                            so they can't be embedded here.
                        </p>

                        <div className="mt-6">
                            {posthog.heatmapsUrl ? (
                                <a
                                    href={posthog.heatmapsUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center rounded-md border border-transparent bg-gray-800 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white transition hover:bg-gray-700 dark:bg-gray-200 dark:text-gray-800 dark:hover:bg-white"
                                >
                                    Open Heatmaps in PostHog
                                </a>
                            ) : (
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    PostHog credentials not configured.
                                </p>
                            )}
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-lg bg-white p-6 shadow-sm dark:bg-gray-800">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            PostHog — Session Recordings
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Closest thing to "video" either tool offers —
                            PostHog records real user sessions. Click one to
                            watch the replay on PostHog (embedding the
                            player isn't practical outside their app). No
                            Sentry Replays or screenshot attachments exist
                            for this project.
                        </p>

                        <div className="mt-6">
                            {posthog.recordings.error ? (
                                <ErrorNotice
                                    message={posthog.recordings.error}
                                />
                            ) : posthog.recordings.recordings.length === 0 ? (
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    No session recordings yet.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {posthog.recordings.recordings.map(
                                        (recording) => (
                                            <SessionRecordingCard
                                                key={recording.id}
                                                recording={recording}
                                            />
                                        ),
                                    )}
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
