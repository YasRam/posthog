<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'sentry_api' => [
        'auth_token' => env('SENTRY_AUTH_TOKEN'),
        'org_slug' => env('SENTRY_ORG_SLUG'),
        'backend_project_slug' => env('SENTRY_BACKEND_PROJECT_SLUG'),
        'backend_project_id' => env('SENTRY_BACKEND_PROJECT_ID'),
        'frontend_project_slug' => env('SENTRY_FRONTEND_PROJECT_SLUG'),
        'frontend_project_id' => env('SENTRY_FRONTEND_PROJECT_ID'),
    ],

    'posthog_api' => [
        'personal_api_key' => env('POSTHOG_PERSONAL_API_KEY'),
        'project_id' => env('POSTHOG_PROJECT_ID'),
        'host' => env('POSTHOG_HOST', 'https://us.i.posthog.com'),
    ],

];
