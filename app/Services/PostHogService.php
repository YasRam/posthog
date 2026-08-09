<?php

namespace App\Services;

use PostHog\PostHog;
use RuntimeException;

class PostHogService
{
    protected static bool $initialized = false;

    public function __construct()
    {
        if (config('posthog.disabled')) {
            return;
        }

        $apiKey = config('posthog.api_key');
        $host = config('posthog.host');

        if (! $apiKey) {
            $this->missingConfiguration('POSTHOG_PROJECT_TOKEN');
            return;
        }

        if (! $host) {
            $this->missingConfiguration('POSTHOG_HOST');
            return;
        }

        if (! self::$initialized) {
            PostHog::init($apiKey, ['host' => $host]);
            self::$initialized = true;
        }
    }

    public function identify(string $distinctId, array $properties = []): void
    {
        if (! $this->ready()) {
            return;
        }

        PostHog::identify(['distinctId' => $distinctId, 'properties' => $properties]);
    }

    public function capture(string $distinctId, string $event, array $properties = []): void
    {
        if (! $this->ready()) {
            return;
        }

        PostHog::capture(['distinctId' => $distinctId, 'event' => $event, 'properties' => $properties]);
    }

    public function captureException(\Throwable $exception, ?string $distinctId = null): void
    {
        if (! $this->ready()) {
            return;
        }

        PostHog::captureException($exception, $distinctId ?? 'anonymous');
    }

    protected function ready(): bool
    {
        return ! config('posthog.disabled') && self::$initialized;
    }

    protected function missingConfiguration(string $variable): void
    {
        if (config('app.debug')) {
            throw new RuntimeException("{$variable} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once {$variable} is configured");
        }
    }
}
