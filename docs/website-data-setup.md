# Website Data Setup

This project now supports first-party lead capture and traffic/event storage in Supabase.

## Required environment variables

Add these in Vercel:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

For contact lead email notifications, also add:

- `RESEND_API_KEY`
- `LEAD_NOTIFICATION_TO`
- `LEAD_NOTIFICATION_FROM`

## Database setup

1. Open your Supabase project.
2. Go to the SQL editor.
3. Run the SQL in:

`docs/supabase-website-tracking.sql`

That creates:

- `website_visitors`
- `website_sessions`
- `website_events`
- `website_leads`

## What gets stored

### Lead form

The contact/goal form stores:

- name
- email
- phone
- goal
- interests
- source
- visitor/session ids
- IP/user agent
- current page URL + UTM values when available

If `RESEND_API_KEY` is set, the same submission also triggers an email notification for the inboxes in `LEAD_NOTIFICATION_TO`.

## Contact email setup

Use Resend for the contact form notification.

Example values:

- `RESEND_API_KEY`
- `LEAD_NOTIFICATION_TO=eric@mmptperformance.com`
- `LEAD_NOTIFICATION_TO=ops@mmptperformance.com,eric@mmptperformance.com`
- `LEAD_NOTIFICATION_FROM=MMPT Website <notifications@mmptperformance.com>`

Notes:

- `LEAD_NOTIFICATION_TO` supports one or many recipients separated by commas.
- `LEAD_NOTIFICATION_FROM` should use a sender from a verified Resend domain in production.
- Without `RESEND_API_KEY`, the email step is skipped. Only a saved lead can then succeed.

## Inquiry outcomes

The homepage and Contact form use the same acceptance rule for the message, field reset and
`inquiry_submit`. This preserves the email fallback used by the original analytics check.
Resend accepting a message for processing does not establish inbox delivery.

| CRM insert | Email API | HTTP | Form and analytics |
| --- | --- | --- | --- |
| Saved | Accepted | 201 | Confirm save, clear, count once |
| Saved | Failed or skipped | 201 | Confirm save, clear, count once |
| Failed or skipped | Accepted with message ID | 202 | Explain delivery is unconfirmed, clear, count once |
| Failed or skipped | Failed, invalid or skipped | 503 | Retain answers, offer retry and clinic phone, no conversion |

Inputs stay locked during submission and become editable again after a response.
Until JavaScript is ready, the page offers a phone link and direct booking instead of
sending a native form submission to the JSON endpoint.

A network failure or unrecognized response also retains the answers. An identity failure
allows a save with null visitor and session links, as supported by the checked-in schema.
For returning visitors, the API requests an exact affected-row count. A successful
update with no matching record leaves the lead independent of stale tracking cookies.
The server records the submission time on the CRM row. The email omits the changing timestamp
to keep retries identical.

The mounted form keeps one random retry token in memory until acceptance. The server binds it
to the normalized answers. Identical retries use the same primary key with
[PostgREST duplicate ignoring](https://docs.postgrest.org/en/stable/references/api/tables_views.html#upsert)
and the same [Resend idempotency key](https://resend.com/docs/dashboard/emails/idempotency-keys)
for the provider’s 24-hour window. Changed answers produce a separate inquiry.
Reloading or opening another tab starts a new attempt. This does not guarantee exactly-once
delivery across reloads, provider timeouts or changed notification content.

## Local verification

Use Node 22.23 or later in the Node 22 line and installed Google Chrome. In a clean checkout
without live credentials, build and run the tests from the repository root.

```sh
npm ci
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-DEV000 npm run build
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-DEV000 node --test tests/*.test.mjs
node tests/inquiry.browser.mjs
```

The browser test starts a loopback-only server, substitutes fake provider responses and
blocks external browser requests. It exercises Contact → Ask a question and the homepage.
Do not point synthetic submissions at a deployed form.

### Site tracking

The tracking endpoint stores:

- page views
- CTA clicks
- intent + label
- path/referrer
- viewport
- visitor/session ids
- IP/user agent
- current page URL + UTM values when available

## Diagnostics

Lead and tracking routes log only a fresh request ID, subsystem, outcome and bounded error
category. Missing configuration is reported as skipped. Logs cannot be used to recover a lead.
