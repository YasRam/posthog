# Analytics Lab

A Laravel + Inertia (React) sandbox app used to practice adding error
monitoring and product analytics **by hand**. No analytics or monitoring
SDK is installed yet — every place where instrumentation will eventually
go is marked with a `// TODO: Analytics — ...` comment.

## Stack

- Laravel 11
- Laravel Breeze (React + Inertia stack), Tailwind CSS
- SQLite (zero-config local dev)

## Setup

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
npm run dev
```

In a second terminal:

```bash
php artisan serve
```

Visit `http://localhost:8000`.

## Test login

```
Email:    test@example.com
Password: password
```

## Pages

- `/features` — five feature-card buttons, each fires a fake action and a
  success toast.
- `/article` — a long placeholder article to scroll through, with an
  "The End" marker at the bottom.
- `/checkout` — a fake 3-step checkout wizard (plan → details →
  confirmation), no real payment.
- `/break` — a page dedicated to intentionally throwing errors, for
  testing error monitoring later.

## Next steps: where the analytics TODOs live

Search the codebase for `TODO: Analytics` to find every marker. As of
now they are:

**Features (`resources/js/Pages/Features.jsx`)**
- `handleExportReport` — capture `export_report_used`
- `handleAdvancedSearch` — capture `advanced_search_used`
- `handleInviteMember` — capture `invite_member_used`
- `handleDuplicateProject` — capture `duplicate_project_used`
- `handleArchiveItem` — capture `archive_item_used`

**Article (`resources/js/Pages/Article.jsx`)**
- Near the "The End" marker — fire `article_read_completed` when the
  marker (`#article-end-marker`) enters the viewport. Scroll depth
  itself is expected to be autocaptured by whatever tool is installed.

**Checkout (`resources/js/Pages/Checkout/PlanStep.jsx` and
`resources/js/Pages/Checkout/ConfirmStep.jsx`)**
- `PlanStep` continue button — capture `checkout_started` with the
  selected plan.
- `ConfirmStep` "Complete Purchase" button — capture
  `purchase_completed` with the selected plan.

**Break Things (`resources/js/Pages/BreakThings.jsx`)**
- Top of the component — all three buttons (JS error, backend error via
  `GET /api/boom`, unhandled promise rejection) are expected to surface
  in error monitoring once it's installed.

**Auth**
- `app/Http/Controllers/Auth/AuthenticatedSessionController.php` —
  `store()` marks where to call `identify(user)` on login,
  `destroy()` marks where to call `reset()` on logout.
- `resources/js/app.jsx` — the Inertia app bootstrap, for identifying a
  user who is already logged in when the app loads.

## Notes

- The checkout wizard is entirely client-side state — nothing is
  persisted.
- `GET /api/boom` (see `routes/api.php`) intentionally throws a
  `RuntimeException` so the "Throw Backend Error" button on `/break`
  has a real failing endpoint to call.
