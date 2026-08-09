<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Throwable;

class MonitoringDashboardService
{
    public function getDashboardData(bool $forceRefresh = false): array
    {
        if ($forceRefresh) {
            Cache::forget('monitoring-dashboard-data');
        }

        return Cache::remember('monitoring-dashboard-data', 15, function () {
            return [
                'sentry' => [
                    'backend' => $this->getSentryIssues(
                        config('services.sentry_api.backend_project_slug'),
                    ),
                    'frontend' => $this->getSentryIssues(
                        config('services.sentry_api.frontend_project_slug'),
                    ),
                    'apiResponseTimes' => $this->getSentryApiResponseTimes(),
                    'webVitals' => $this->getSentryWebVitals(),
                ],
                'posthog' => [
                    'events' => $this->getPostHogEventBreakdown(),
                    'overview' => $this->getPostHogOverview(),
                    'topPages' => $this->getPostHogTopPages(),
                    'browsers' => $this->getPostHogBrowserBreakdown(),
                    'recordings' => $this->getPostHogSessionRecordings(),
                    'visitors' => $this->getPostHogVisitors(),
                    'newUsers' => $this->getPostHogNewUsersByDay(),
                    'activeUsers' => $this->getPostHogActiveUsers(),
                    'returningUsers' => $this->getPostHogReturningUsers(),
                    'pageEngagement' => $this->getPostHogPageEngagement(),
                    'bounceRate' => $this->getPostHogBounceRate(),
                    'exitRate' => $this->getPostHogExitRate(),
                    'checkoutFunnel' => $this->getPostHogCheckoutFunnel(),
                    'heatmapsUrl' => $this->getPostHogHeatmapsUrl(),
                ],
                'generatedAt' => now()->toIso8601String(),
            ];
        });
    }

    private function getSentryIssues(?string $projectSlug): array
    {
        $orgSlug = config('services.sentry_api.org_slug');
        $token = config('services.sentry_api.auth_token');

        if (! $orgSlug || ! $projectSlug || ! $token) {
            return ['issues' => [], 'error' => 'Sentry credentials not configured'];
        }

        try {
            $response = Http::withToken($token)
                ->timeout(10)
                ->get("https://sentry.io/api/0/projects/{$orgSlug}/{$projectSlug}/issues/", [
                    'statsPeriod' => '14d',
                    'limit' => 25,
                ]);

            if (! $response->successful()) {
                return ['issues' => [], 'error' => "Sentry API error: {$response->status()}"];
            }

            $issues = collect($response->json())->map(fn (array $issue) => [
                'id' => $issue['id'],
                'shortId' => $issue['shortId'],
                'title' => $issue['title'],
                'culprit' => $issue['culprit'],
                'level' => $issue['level'],
                'status' => $issue['status'],
                'count' => (int) $issue['count'],
                'userCount' => $issue['userCount'],
                'firstSeen' => $issue['firstSeen'],
                'lastSeen' => $issue['lastSeen'],
                'permalink' => $issue['permalink'],
                'platform' => $issue['platform'] ?? null,
            ])->values()->all();

            return [
                'issues' => $issues,
                'totalEvents' => collect($issues)->sum('count'),
                'totalUsers' => collect($issues)->sum('userCount'),
                'error' => null,
            ];
        } catch (Throwable $e) {
            return ['issues' => [], 'error' => $e->getMessage()];
        }
    }

    private function getSentryApiResponseTimes(): array
    {
        $orgSlug = config('services.sentry_api.org_slug');
        $projectSlug = config('services.sentry_api.backend_project_slug');
        $token = config('services.sentry_api.auth_token');

        if (! $orgSlug || ! $projectSlug || ! $token) {
            return ['routes' => [], 'error' => 'Sentry credentials not configured'];
        }

        try {
            $query = $this->sentryFieldsQueryString([
                'transaction', 'p95()', 'count()',
            ]).'&'.http_build_query([
                'project' => $this->sentryProjectId($projectSlug),
                'statsPeriod' => '14d',
                'query' => 'event.type:transaction',
                'sort' => '-count',
            ]);

            $response = Http::withToken($token)
                ->timeout(20)
                ->get("https://sentry.io/api/0/organizations/{$orgSlug}/events/?{$query}");

            if (! $response->successful()) {
                return ['routes' => [], 'error' => "Sentry API error: {$response->status()}"];
            }

            $routes = collect($response->json('data', []))
                ->map(fn (array $row) => [
                    'route' => $row['transaction'],
                    'p95Ms' => round($row['p95()'], 0),
                    'count' => $row['count()'],
                ])
                ->sortByDesc('p95Ms')
                ->values()->all();

            return ['routes' => $routes, 'error' => null];
        } catch (Throwable $e) {
            return ['routes' => [], 'error' => $e->getMessage()];
        }
    }

    private function sentryFieldsQueryString(array $fields): string
    {
        return collect($fields)
            ->map(fn (string $field) => 'field='.urlencode($field))
            ->implode('&');
    }

    private function getSentryWebVitals(): array
    {
        $orgSlug = config('services.sentry_api.org_slug');
        $projectSlug = config('services.sentry_api.frontend_project_slug');
        $token = config('services.sentry_api.auth_token');

        if (! $orgSlug || ! $projectSlug || ! $token) {
            return ['pages' => [], 'error' => 'Sentry credentials not configured'];
        }

        try {
            $query = $this->sentryFieldsQueryString([
                'transaction',
                'p75(measurements.lcp)',
                'p75(measurements.cls)',
                'p75(measurements.inp)',
                'count()',
            ]).'&'.http_build_query([
                'project' => $this->sentryProjectId($projectSlug),
                'statsPeriod' => '14d',
                'query' => 'event.type:transaction',
            ]);

            $response = Http::withToken($token)
                ->timeout(20)
                ->get("https://sentry.io/api/0/organizations/{$orgSlug}/events/?{$query}");

            if (! $response->successful()) {
                return ['pages' => [], 'error' => "Sentry API error: {$response->status()}"];
            }

            $pages = collect($response->json('data', []))
                ->map(fn (array $row) => [
                    'page' => $row['transaction'],
                    'lcpMs' => $row['p75(measurements.lcp)'] !== '' ? round((float) $row['p75(measurements.lcp)'], 0) : null,
                    'cls' => $row['p75(measurements.cls)'] !== '' ? round((float) $row['p75(measurements.cls)'], 3) : null,
                    'inpMs' => $row['p75(measurements.inp)'] !== '' ? round((float) $row['p75(measurements.inp)'], 0) : null,
                    'count' => $row['count()'],
                ])
                ->values()->all();

            return ['pages' => $pages, 'error' => null];
        } catch (Throwable $e) {
            return ['pages' => [], 'error' => $e->getMessage()];
        }
    }

    private function sentryProjectId(string $projectSlug): ?string
    {
        return match ($projectSlug) {
            config('services.sentry_api.backend_project_slug') => config('services.sentry_api.backend_project_id'),
            config('services.sentry_api.frontend_project_slug') => config('services.sentry_api.frontend_project_id'),
            default => null,
        };
    }

    private function postHogQuery(string $hogql): ?array
    {
        $projectId = config('services.posthog_api.project_id');
        $apiKey = config('services.posthog_api.personal_api_key');
        $host = config('services.posthog_api.host');

        if (! $projectId || ! $apiKey) {
            return null;
        }

        $response = Http::withToken($apiKey)
            ->timeout(10)
            ->post("{$host}/api/projects/{$projectId}/query/", [
                'query' => [
                    'kind' => 'HogQLQuery',
                    'query' => $hogql,
                ],
            ]);

        if (! $response->successful()) {
            throw new \RuntimeException("PostHog API error: {$response->status()}");
        }

        return $response->json('results', []);
    }

    private function getPostHogEventBreakdown(): array
    {
        try {
            $rows = collect($this->postHogQuery(
                "SELECT event, properties.\$lib AS lib, count() AS c
                 FROM events
                 WHERE timestamp > now() - INTERVAL 14 DAY
                 GROUP BY event, lib
                 ORDER BY c DESC
                 LIMIT 100",
            ) ?? []);

            $frontendEvents = $rows->filter(fn (array $row) => $row[1] === 'web')
                ->map(fn (array $row) => ['event' => $row[0], 'count' => $row[2]])
                ->values()->all();

            $backendEvents = $rows->filter(fn (array $row) => $row[1] === 'posthog-php')
                ->map(fn (array $row) => ['event' => $row[0], 'count' => $row[2]])
                ->values()->all();

            return [
                'frontend' => [
                    'events' => $frontendEvents,
                    'total' => collect($frontendEvents)->sum('count'),
                    'error' => config('services.posthog_api.project_id') ? null : 'PostHog credentials not configured',
                ],
                'backend' => [
                    'events' => $backendEvents,
                    'total' => collect($backendEvents)->sum('count'),
                    'error' => config('services.posthog_api.project_id') ? null : 'PostHog credentials not configured',
                ],
            ];
        } catch (Throwable $e) {
            return [
                'frontend' => ['events' => [], 'total' => 0, 'error' => $e->getMessage()],
                'backend' => ['events' => [], 'total' => 0, 'error' => $e->getMessage()],
            ];
        }
    }

    private function getPostHogOverview(): array
    {
        try {
            $rows = $this->postHogQuery(
                'SELECT count(DISTINCT person_id) AS uniq_users,
                        count(DISTINCT distinct_id) AS uniq_sessions,
                        count() AS total_events
                 FROM events',
            );

            if ($rows === null) {
                return ['uniqueUsers' => 0, 'uniqueSessions' => 0, 'totalEvents' => 0, 'error' => 'PostHog credentials not configured'];
            }

            [$uniqUsers, $uniqSessions, $totalEvents] = $rows[0] ?? [0, 0, 0];

            return [
                'uniqueUsers' => $uniqUsers,
                'uniqueSessions' => $uniqSessions,
                'totalEvents' => $totalEvents,
                'error' => null,
            ];
        } catch (Throwable $e) {
            return ['uniqueUsers' => 0, 'uniqueSessions' => 0, 'totalEvents' => 0, 'error' => $e->getMessage()];
        }
    }

    private function getPostHogTopPages(): array
    {
        try {
            $rows = $this->postHogQuery(
                "SELECT properties.\$pathname AS page, count() AS c
                 FROM events
                 WHERE event = '\$pageview'
                 GROUP BY page
                 ORDER BY c DESC
                 LIMIT 20",
            );

            if ($rows === null) {
                return ['pages' => [], 'error' => 'PostHog credentials not configured'];
            }

            $pages = collect($rows)
                ->filter(fn (array $row) => $row[0] !== null)
                ->map(fn (array $row) => ['path' => $row[0], 'count' => $row[1]])
                ->values()->all();

            return ['pages' => $pages, 'error' => null];
        } catch (Throwable $e) {
            return ['pages' => [], 'error' => $e->getMessage()];
        }
    }

    private function getPostHogBrowserBreakdown(): array
    {
        try {
            $rows = $this->postHogQuery(
                "SELECT properties.\$browser AS browser, properties.\$os AS os, count() AS c
                 FROM events
                 GROUP BY browser, os
                 ORDER BY c DESC
                 LIMIT 20",
            );

            if ($rows === null) {
                return ['breakdown' => [], 'error' => 'PostHog credentials not configured'];
            }

            $breakdown = collect($rows)
                ->filter(fn (array $row) => $row[0] !== null)
                ->map(fn (array $row) => [
                    'browser' => $row[0],
                    'os' => $row[1] ?? 'Unknown',
                    'count' => $row[2],
                ])
                ->values()->all();

            return ['breakdown' => $breakdown, 'error' => null];
        } catch (Throwable $e) {
            return ['breakdown' => [], 'error' => $e->getMessage()];
        }
    }

    private function getPostHogVisitors(): array
    {
        try {
            $rows = $this->postHogQuery(
                'SELECT person.properties.email AS email,
                        person.properties.name AS name,
                        count(DISTINCT properties.$session_id) AS sessions,
                        count() AS events,
                        min(timestamp) AS first_seen,
                        max(timestamp) AS last_seen
                 FROM events
                 GROUP BY email, name
                 ORDER BY last_seen DESC
                 LIMIT 50',
            );

            if ($rows === null) {
                return ['identified' => [], 'anonymous' => null, 'error' => 'PostHog credentials not configured'];
            }

            $identified = [];
            $anonymous = null;

            foreach ($rows as $row) {
                [$email, $name, $sessions, $events, $firstSeen, $lastSeen] = $row;

                if ($email === null) {
                    $anonymous = [
                        'sessions' => $sessions,
                        'events' => $events,
                        'firstSeen' => $firstSeen,
                        'lastSeen' => $lastSeen,
                    ];

                    continue;
                }

                $identified[] = [
                    'email' => $email,
                    'name' => $name,
                    'sessions' => $sessions,
                    'events' => $events,
                    'firstSeen' => $firstSeen,
                    'lastSeen' => $lastSeen,
                ];
            }

            return ['identified' => $identified, 'anonymous' => $anonymous, 'error' => null];
        } catch (Throwable $e) {
            return ['identified' => [], 'anonymous' => null, 'error' => $e->getMessage()];
        }
    }

    private function getPostHogNewUsersByDay(int $days = 14): array
    {
        try {
            $rows = $this->postHogQuery(
                "SELECT toDate(t) AS signup_date, count() AS new_users
                 FROM (
                     SELECT person_id, min(timestamp) AS t
                     FROM events
                     GROUP BY person_id
                 )
                 WHERE t > now() - INTERVAL {$days} DAY
                 GROUP BY signup_date
                 ORDER BY signup_date DESC",
            );

            if ($rows === null) {
                return ['byDay' => [], 'total' => 0, 'error' => 'PostHog credentials not configured'];
            }

            $byDay = collect($rows)
                ->map(fn (array $row) => ['date' => $row[0], 'count' => $row[1]])
                ->values()->all();

            return [
                'byDay' => $byDay,
                'total' => collect($byDay)->sum('count'),
                'error' => null,
            ];
        } catch (Throwable $e) {
            return ['byDay' => [], 'total' => 0, 'error' => $e->getMessage()];
        }
    }

    private function getPostHogActiveUsers(): array
    {
        try {
            $summaryRow = $this->postHogQuery(
                'SELECT countIf(t > now() - INTERVAL 1 DAY) AS dau,
                        countIf(t > now() - INTERVAL 7 DAY) AS wau,
                        countIf(t > now() - INTERVAL 30 DAY) AS mau
                 FROM (
                     SELECT person_id, max(timestamp) AS t
                     FROM events
                     GROUP BY person_id
                 )',
            );

            if ($summaryRow === null) {
                return [
                    'dau' => 0, 'wau' => 0, 'mau' => 0,
                    'byDay' => [], 'error' => 'PostHog credentials not configured',
                ];
            }

            [$dau, $wau, $mau] = $summaryRow[0] ?? [0, 0, 0];

            $byDayRows = $this->postHogQuery(
                'SELECT toDate(timestamp) AS day, count(DISTINCT person_id) AS active_users
                 FROM events
                 WHERE timestamp > now() - INTERVAL 14 DAY
                 GROUP BY day
                 ORDER BY day DESC',
            ) ?? [];

            $byDay = collect($byDayRows)
                ->map(fn (array $row) => ['date' => $row[0], 'count' => $row[1]])
                ->values()->all();

            return [
                'dau' => $dau,
                'wau' => $wau,
                'mau' => $mau,
                'byDay' => $byDay,
                'error' => null,
            ];
        } catch (Throwable $e) {
            return ['dau' => 0, 'wau' => 0, 'mau' => 0, 'byDay' => [], 'error' => $e->getMessage()];
        }
    }

    private function getPostHogReturningUsers(int $days = 7): array
    {
        try {
            $rows = $this->postHogQuery(
                "SELECT count() FROM (
                     SELECT person_id, count(DISTINCT properties.\$session_id) AS sessions
                     FROM events
                     WHERE timestamp > now() - INTERVAL {$days} DAY
                     GROUP BY person_id
                     HAVING sessions > 1
                 )",
            );

            if ($rows === null) {
                return ['count' => 0, 'error' => 'PostHog credentials not configured'];
            }

            return ['count' => $rows[0][0] ?? 0, 'error' => null];
        } catch (Throwable $e) {
            return ['count' => 0, 'error' => $e->getMessage()];
        }
    }

    private function getPostHogPageEngagement(): array
    {
        try {
            $rows = $this->postHogQuery(
                "SELECT
                     properties.\$pathname AS page,
                     avg(properties.\$prev_pageview_duration) AS avg_duration_ms,
                     avg(properties.\$prev_pageview_max_scroll_percentage) AS avg_scroll_pct,
                     count() AS samples
                 FROM events
                 WHERE event = '\$pageleave'
                     AND properties.\$prev_pageview_duration IS NOT NULL
                 GROUP BY page
                 ORDER BY samples DESC
                 LIMIT 20",
            );

            if ($rows === null) {
                return ['pages' => [], 'error' => 'PostHog credentials not configured'];
            }

            $pages = collect($rows)
                ->filter(fn (array $row) => $row[0] !== null)
                ->map(fn (array $row) => [
                    'path' => $row[0],
                    'avgSeconds' => round($row[1] / 1000, 1),
                    'avgScrollPct' => $row[2] !== null ? round($row[2] * 100, 1) : null,
                    'samples' => $row[3],
                ])
                ->values()->all();

            return ['pages' => $pages, 'error' => null];
        } catch (Throwable $e) {
            return ['pages' => [], 'error' => $e->getMessage()];
        }
    }

    private function getPostHogBounceRate(): array
    {
        try {
            $rows = $this->postHogQuery(
                "SELECT
                     countIf(pageviews = 1) AS bounced,
                     count() AS total_sessions,
                     round(100.0 * countIf(pageviews = 1) / count(), 1) AS bounce_rate_pct
                 FROM (
                     SELECT properties.\$session_id AS sid, countIf(event = '\$pageview') AS pageviews
                     FROM events
                     WHERE properties.\$session_id IS NOT NULL
                     GROUP BY sid
                 )",
            );

            if ($rows === null) {
                return ['bounced' => 0, 'totalSessions' => 0, 'ratePct' => 0, 'error' => 'PostHog credentials not configured'];
            }

            [$bounced, $totalSessions, $ratePct] = $rows[0] ?? [0, 0, 0];

            return [
                'bounced' => $bounced,
                'totalSessions' => $totalSessions,
                'ratePct' => $ratePct,
                'error' => null,
            ];
        } catch (Throwable $e) {
            return ['bounced' => 0, 'totalSessions' => 0, 'ratePct' => 0, 'error' => $e->getMessage()];
        }
    }

    private function getPostHogExitRate(): array
    {
        try {
            $rows = $this->postHogQuery(
                "SELECT last_page, count() AS exits
                 FROM (
                     SELECT properties.\$session_id AS sid, argMax(properties.\$pathname, timestamp) AS last_page
                     FROM events
                     WHERE event = '\$pageview' AND properties.\$session_id IS NOT NULL
                     GROUP BY sid
                 )
                 GROUP BY last_page
                 ORDER BY exits DESC
                 LIMIT 20",
            );

            if ($rows === null) {
                return ['pages' => [], 'totalSessions' => 0, 'error' => 'PostHog credentials not configured'];
            }

            $pages = collect($rows)->filter(fn (array $row) => $row[0] !== null)->values();
            $total = $pages->sum(fn (array $row) => $row[1]);

            $result = $pages->map(fn (array $row) => [
                'path' => $row[0],
                'exits' => $row[1],
                'ratePct' => $total > 0 ? round(100 * $row[1] / $total, 1) : 0,
            ])->values()->all();

            return ['pages' => $result, 'totalSessions' => $total, 'error' => null];
        } catch (Throwable $e) {
            return ['pages' => [], 'totalSessions' => 0, 'error' => $e->getMessage()];
        }
    }

    private function getPostHogCheckoutFunnel(): array
    {
        $projectId = config('services.posthog_api.project_id');
        $apiKey = config('services.posthog_api.personal_api_key');
        $host = config('services.posthog_api.host');

        if (! $projectId || ! $apiKey) {
            return ['steps' => [], 'error' => 'PostHog credentials not configured'];
        }

        try {
            $response = Http::withToken($apiKey)
                ->timeout(10)
                ->post("{$host}/api/projects/{$projectId}/query/", [
                    'query' => [
                        'kind' => 'FunnelsQuery',
                        'series' => [
                            ['kind' => 'EventsNode', 'event' => 'user_logged_in'],
                            ['kind' => 'EventsNode', 'event' => 'checkout_start'],
                            ['kind' => 'EventsNode', 'event' => 'payment_success'],
                        ],
                        'dateRange' => ['date_from' => '-30d'],
                    ],
                ]);

            if (! $response->successful()) {
                return ['steps' => [], 'error' => "PostHog API error: {$response->status()}"];
            }

            $steps = collect($response->json('results', []))
                ->map(fn (array $step) => [
                    'name' => $step['name'],
                    'count' => $step['count'],
                ])
                ->values()->all();

            $firstCount = $steps[0]['count'] ?? 0;

            $steps = collect($steps)->map(fn (array $step) => [
                ...$step,
                'conversionPct' => $firstCount > 0 ? round(100 * $step['count'] / $firstCount, 1) : 0,
            ])->values()->all();

            return ['steps' => $steps, 'error' => null];
        } catch (Throwable $e) {
            return ['steps' => [], 'error' => $e->getMessage()];
        }
    }

    private function getPostHogHeatmapsUrl(): ?string
    {
        $projectId = config('services.posthog_api.project_id');
        $host = config('services.posthog_api.host');

        if (! $projectId) {
            return null;
        }

        return "{$host}/project/{$projectId}/heatmaps";
    }

    private function getPostHogSessionRecordings(): array
    {
        $projectId = config('services.posthog_api.project_id');
        $apiKey = config('services.posthog_api.personal_api_key');
        $host = config('services.posthog_api.host');

        if (! $projectId || ! $apiKey) {
            return ['recordings' => [], 'error' => 'PostHog credentials not configured'];
        }

        try {
            $response = Http::withToken($apiKey)
                ->timeout(10)
                ->get("{$host}/api/projects/{$projectId}/session_recordings/", [
                    'limit' => 20,
                ]);

            if (! $response->successful()) {
                return ['recordings' => [], 'error' => "PostHog API error: {$response->status()}"];
            }

            $recordings = collect($response->json('results', []))->map(fn (array $r) => [
                'id' => $r['id'],
                'personName' => $r['person']['name'] ?? $r['distinct_id'],
                'durationSeconds' => $r['recording_duration'],
                'clickCount' => $r['click_count'],
                'startUrl' => $r['start_url'],
                'startTime' => $r['start_time'],
                'consoleErrorCount' => $r['console_error_count'],
                'watchUrl' => "{$host}/project/{$projectId}/replay/{$r['id']}",
            ])->values()->all();

            return ['recordings' => $recordings, 'error' => null];
        } catch (Throwable $e) {
            return ['recordings' => [], 'error' => $e->getMessage()];
        }
    }
}
