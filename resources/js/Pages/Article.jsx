import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import posthog from 'posthog-js';
import { useEffect, useRef } from 'react';

export default function Article() {
    const endMarkerRef = useRef(null);
    const fired = useRef(false);

    useEffect(() => {
        const el = endMarkerRef.current;
        if (!el) {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !fired.current) {
                    fired.current = true;
                    posthog.capture('article_read_completed');
                }
            },
            { threshold: 0.5 },
        );

        observer.observe(el);

        return () => observer.disconnect();
    }, []);

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Article
                </h2>
            }
        >
            <Head title="Article" />

            {/* Scroll depth is autocaptured by PostHog; article_read_completed
                fires once when #article-end-marker enters the viewport (see below) */}

            <div className="py-12">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <article className="overflow-hidden bg-white px-6 py-8 shadow-sm sm:rounded-lg dark:bg-gray-800">
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                            Caching Strategies for Distributed Systems
                        </h1>
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                            A practical tour of why caches exist, where they
                            go wrong, and how to reason about them.
                        </p>

                        <div className="mt-8 space-y-6 text-base leading-7 text-gray-700 dark:text-gray-300 [&>h2]:mt-10 [&>h2]:text-xl [&>h2]:font-semibold [&>h2]:text-gray-900 [&>h2]:dark:text-gray-100">
                            <h2>Why Caching Matters</h2>
                            <p>
                                Every distributed system eventually runs into
                                the same wall: the database is too slow, too
                                far away, or too busy to answer every request
                                directly. Caching exists to close that gap.
                                Instead of recomputing or refetching the same
                                answer over and over, a cache stores the
                                result once and hands it back on demand. The
                                idea sounds simple, but the details of where
                                to cache, what to cache, and for how long
                                shape the reliability of an entire
                                architecture. A well-placed cache can turn a
                                200 millisecond round trip into a
                                sub-millisecond lookup. A poorly placed one
                                can quietly serve stale data for hours while
                                everything looks healthy on the surface.
                            </p>

                            <h2>Where Caches Live</h2>
                            <p>
                                Caches show up at almost every layer of a
                                system. Browsers cache static assets so a
                                page does not re-download the same
                                stylesheet on every visit. Content delivery
                                networks cache responses close to users so
                                requests never have to reach the origin
                                server. Application servers keep in-memory
                                caches for hot objects, and dedicated systems
                                like Redis or Memcached sit between the
                                application and the database to absorb
                                repeated reads. Even databases themselves
                                cache query plans and pages in memory. Each
                                layer trades a bit of staleness for a large
                                amount of speed, and understanding which
                                layer is responsible for which guarantee is
                                the first step toward debugging a caching
                                bug.
                            </p>

                            <h2>Cache-Aside, the Default Pattern</h2>
                            <p>
                                The most common caching pattern is
                                cache-aside, sometimes called lazy loading.
                                When a request comes in, the application
                                first checks the cache. On a hit, it returns
                                the cached value immediately. On a miss, it
                                queries the source of truth, stores the
                                result in the cache, and then returns it.
                                This pattern is popular because it is easy
                                to reason about: the cache is never
                                authoritative, and if it disappears entirely
                                the system keeps working, just more slowly.
                                The tradeoff is that the first request after
                                a miss always pays the full cost, and a
                                sudden wave of misses, known as a cold cache,
                                can overwhelm the source of truth all at
                                once.
                            </p>

                            <h2>Write-Through and Write-Behind</h2>
                            <p>
                                Cache-aside handles reads well but says
                                nothing about writes. Write-through caching
                                closes that gap by updating the cache at the
                                same time as the source of truth, so every
                                write keeps both in sync. It is simple and
                                safe but adds latency to every write, since
                                the request has to wait for both operations
                                to complete. Write-behind, by contrast,
                                writes to the cache immediately and pushes
                                the update to the source of truth
                                asynchronously. This makes writes feel
                                instant but introduces a window where the
                                two stores disagree, and a crash during that
                                window can lose data if it is not handled
                                carefully.
                            </p>

                            <h2>The Problem of Invalidation</h2>
                            <p>
                                There is an old joke that there are only two
                                hard problems in computer science: cache
                                invalidation, naming things, and off-by-one
                                errors. Invalidation is hard because a cache
                                entry is a promise that a value is still
                                correct, and that promise has no natural
                                expiration unless you build one. Time-based
                                expiration is the simplest approach: every
                                entry gets a time-to-live, after which it is
                                considered stale and refreshed. Event-based
                                invalidation is more precise but more
                                complex, requiring every code path that
                                changes data to also remember to clear the
                                related cache entries. Miss one path, and a
                                stale value can linger indefinitely.
                            </p>

                            <h2>Thundering Herds and Stampedes</h2>
                            <p>
                                A subtle failure mode appears when a
                                popular cache entry expires at the exact
                                moment a large number of requests arrive for
                                it. Instead of one request rebuilding the
                                value, hundreds or thousands do it at once,
                                all hitting the source of truth
                                simultaneously. This is called a thundering
                                herd or a cache stampede, and it can take
                                down a database that was otherwise perfectly
                                capable of handling the steady-state load.
                                Common mitigations include staggering
                                expiration times so entries do not all die
                                together, using a lock so only one request
                                rebuilds a given key while others wait, and
                                serving a slightly stale value while a
                                background refresh happens out of the
                                critical path.
                            </p>

                            <h2>Choosing What to Cache</h2>
                            <p>
                                Not everything benefits from caching. Data
                                that changes on every request offers no
                                reuse and is not worth the overhead. Data
                                that is cheap to compute in the first place
                                does not need the extra layer either. The
                                best candidates are values that are
                                expensive to produce, read far more often
                                than they are written, and tolerate at least
                                a small amount of staleness. Aggregations,
                                rendered pages, search results, and
                                permission checks are classic examples. It
                                helps to think in terms of a hit ratio: if a
                                cache is missed nearly as often as it is
                                hit, the extra layer is adding complexity
                                without adding much value.
                            </p>

                            <h2>Sizing and Eviction</h2>
                            <p>
                                Memory is finite, so every cache eventually
                                has to decide what to throw away. The
                                classic strategy is least-recently-used
                                eviction, which assumes that a value nobody
                                has asked for in a while is unlikely to be
                                asked for again soon. Least-frequently-used
                                eviction instead tracks how often a key is
                                accessed, which can behave better for
                                workloads with a small set of very hot keys.
                                Sizing a cache is part art and part
                                measurement: too small and the hit ratio
                                collapses under normal load, too large and
                                the memory could have been spent elsewhere.
                                Most teams start conservative and grow the
                                cache once real traffic data shows where the
                                misses are concentrated.
                            </p>

                            <h2>Observability for Caches</h2>
                            <p>
                                A cache that nobody is watching is a cache
                                that will eventually fail silently. The
                                metrics worth tracking are the hit ratio,
                                the eviction rate, the average and tail
                                latency of both hits and misses, and the age
                                distribution of entries currently stored.
                                A sudden drop in hit ratio often points to a
                                deploy that changed cache keys, an
                                expiration policy that is too aggressive, or
                                a traffic pattern shift that the cache was
                                never sized for. Treating the cache as a
                                first-class part of the system, with its own
                                dashboards and alerts, turns a mysterious
                                slowdown into a five-minute diagnosis.
                            </p>

                            <h2>Caching Across Regions</h2>
                            <p>
                                Systems that serve users in multiple parts
                                of the world add another dimension to the
                                problem: a cache that lives in one region
                                does nothing for a request that lands in
                                another. Some teams solve this by replicating
                                the cache itself, accepting that different
                                regions may briefly disagree about a value.
                                Others push caching further out, to edge
                                locations that sit close to the user and
                                fetch from a regional origin only on a miss.
                                The right choice depends on how often data
                                changes and how much staleness a product can
                                tolerate. A pricing page that updates once a
                                day can be replicated aggressively. A live
                                inventory count usually cannot.
                            </p>

                            <h2>Testing Cache Behavior</h2>
                            <p>
                                Cache bugs rarely show up in a quick manual
                                check because the first request always
                                misses and returns a correct, freshly
                                computed value. The bug appears on the
                                second request, or the tenth, once a stale
                                or incorrectly scoped entry starts being
                                served. Good test suites exercise both
                                paths deliberately: one test for the cold
                                path that populates the cache, and a
                                separate test that forces a hit and asserts
                                the returned value still matches what the
                                source of truth would produce. Teams that
                                skip this usually discover their cache
                                invalidation bug in production, from a
                                confused support ticket, rather than in a
                                pull request review.
                            </p>

                            <h2>Closing Thoughts</h2>
                            <p>
                                Caching is one of the highest-leverage tools
                                available for making a system feel fast, but
                                it is not a free lunch. Every cache adds a
                                second source of truth that has to be kept
                                honest, a new failure mode when it disagrees
                                with the original data, and a new piece of
                                infrastructure to operate. The systems that
                                use caching well tend to treat it as a
                                deliberate design decision rather than a
                                reflexive fix, choosing carefully what to
                                cache, for how long, and how to notice when
                                it goes wrong. Everything else is a variation
                                on that same theme.
                            </p>
                        </div>

                        <div
                            id="article-end-marker"
                            ref={endMarkerRef}
                            className="mt-12 border-t border-gray-200 pt-6 text-center text-sm font-semibold uppercase tracking-wide text-gray-400 dark:border-gray-700 dark:text-gray-500"
                        >
                            The End
                        </div>
                    </article>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
