# Robusta Bean Rewards Club

ROBUSTA CAFE — PREMIUM DIGITAL LOYALTY & CUSTOMER ENGAGEMENT PLATFORM

Act as a senior full-stack engineer, SaaS architect, database engineer, cybersecurity specialist, and premium UI/UX designer.

Build a complete, functional digital loyalty and customer engagement platform for ROBUSTA CAFE AND MORE.

This is a standalone loyalty system, completely independent of the cafe's accounting and financial POS systems.

The platform has three separate interfaces:

1. Customer Loyalty App.
2. Cashier / Barista Dashboard.
3. Owner / Admin Dashboard.

Use Supabase for authentication, database, backend logic, and secure role-based access.

1. BRAND IDENTITY & DESIGN

Use the attached ROBUSTA logo as the primary visual reference.

Preserve the original logo and brand identity.

Color palette:

- Charcoal Black: #171717
- Dark Gray: #242424
- Champagne Gold: #C5A66A
- Warm White: #F5F3EF
- Gray: #999999

Design direction:

- Premium, luxurious, modern coffeehouse aesthetic.
- Dark interfaces with elegant gold accents.
- Smooth animations and subtle transitions.
- Premium typography and refined cards.
- Mobile-first responsive design.
- Arabic as the primary language with full RTL support.
- English as a secondary language.

Avoid generic SaaS templates and excessive gradients.

2. APPLICATION ARCHITECTURE & PRIVATE ACCESS

Create three completely separate application experiences.

Use these routes:

- "/" — Public customer entry page.
- "/customer" — Customer loyalty dashboard.
- "/staff-portal" — Private cashier portal.
- "/management" — Private admin portal.

CRITICAL REQUIREMENT:

The customer-facing application must NEVER display:

- Admin login buttons or links.
- Cashier login buttons or links.
- Management navigation.
- Any reference to internal management routes.

Customers must only see:

- ROBUSTA welcome screen.
- Create account.
- Login.
- Their personal loyalty dashboard.

The owner accesses the administration dashboard exclusively through "/management".

Cashiers access their dashboard exclusively through "/staff-portal".

Both private portals must have separate branded login screens.

Use Supabase authentication and server-side role verification.

A private URL is NOT a security mechanism by itself. Protect every route and backend operation using authentication, authorization, and RLS policies.

Unauthorized users must be denied access even if they know the private URLs.

Roles:

- Admin
- Cashier
- Customer

Never allow customers to register themselves as administrators or cashiers.

3. CUSTOMER LOYALTY APP

Public QR Entry

The cafe will display a permanent public QR code at the barista counter.

When scanned:

- Open the customer application.
- Display ROBUSTA branding.
- Show a welcome message.
- Display Create Account and Login buttons.

This QR only provides access to the loyalty application. It must never grant stamps or expose customer information.

Registration & Login

Registration fields:

- Full name.
- Mobile number.
- Password.

Requirements:

- Secure authentication.
- Phone number validation and normalization.
- Prevent duplicate accounts.
- Never store plain-text passwords.

After registration, create the customer's profile and loyalty card.

Customer Dashboard

Display:

- Personalized greeting.
- Digital loyalty card.
- Six stamp slots.
- Current stamp count.
- Remaining stamps.
- Reward status.
- Personal QR code.
- Loyalty activity history.
- Previous rewards.
- Notification center.
- Account settings.

Use elegant coffee cup stamp icons and premium animations.

Personal QR Code

Generate a unique QR code for each customer.

Security requirements:

- Never encode personal information inside the QR.
- Use secure, random, signed, short-lived tokens.
- Validate QR tokens server-side.
- Handle expired and invalid tokens.
- Prevent unauthorized reuse.
- Never trust QR data directly from the frontend.

Provide a button to enlarge and refresh the QR code.

4. LOYALTY PROGRAM — CORE BUSINESS LOGIC

Follow these exact rules:

- Every eligible purchase earns one stamp.
- Six stamps unlock one reward.
- The seventh visit is eligible for reward redemption.
- After successful redemption, reset the stamp cycle to zero.

Example:

Visit 1 → Stamp 1.

Visit 2 → Stamp 2.

Visit 3 → Stamp 3.

Visit 4 → Stamp 4.

Visit 5 → Stamp 5.

Visit 6 → Stamp 6 and unlock reward.

Visit 7 → Redeem reward and start a new cycle.

IMPORTANT:
The reward must NOT be automatically redeemed when the sixth stamp is added.

Six stamps unlock the reward. The cashier must explicitly redeem it during the next eligible visit.

Transaction Security

- Prevent multiple stamps for the same purchase.
- Use unique transaction identifiers.
- Implement atomic database operations.
- Prevent duplicate operations and race conditions.
- Never allow negative stamp balances.
- Never allow redemption without an unlocked reward.
- Never allow duplicate reward redemption.
- Record timestamps and cashier IDs.

All loyalty operations must be validated and executed server-side.

If an operation fails, the customer's loyalty balance must remain unchanged.

5. CASHIER / BARISTA DASHBOARD

Build a separate protected cashier interface.

The cashier logs in through "/staff-portal".

Design it for fast use on tablets and mobile devices.

Display:

- ROBUSTA branding.
- Cashier name.
- QR scanner.
- Recent operations.
- Logout button.

QR Scanning Workflow

1. Cashier opens the scanner.
2. Browser requests camera permission.
3. Camera scans customer QR.
4. Token is sent to a secure backend function.
5. Backend validates the token.
6. Customer name and loyalty status are displayed.

If customer has fewer than six stamps:

Display:

- Customer name.
- Current stamp count.
- Remaining stamps.
- Loyalty card.

Show an Add Stamp button.

After cashier confirmation:

- Execute backend operation.
- Add one stamp.
- Update customer dashboard.
- Record operation.
- Show success confirmation.

If customer has six stamps:

Display:
"مبروك! مكافأتك جاهزة"

Show a Redeem Reward button.

After cashier confirmation:

- Record redemption.
- Reset loyalty cycle.
- Update customer dashboard.
- Show success confirmation.

Cashier Restrictions

Cashiers cannot:

- Edit stamp balances manually.
- Manage customer accounts.
- Create rewards.
- Access admin dashboard.
- Change their permissions.
- Create administrators.

Provide secure manual QR token entry as a fallback if camera scanning is unavailable.

6. ADMIN DASHBOARD

The owner accesses the dashboard exclusively through "/management".

Only authorized administrators can access it.

Overview & Analytics

Display real database statistics:

- Total registered customers.
- Active customers.
- New registrations.
- Total stamps issued.
- Rewards unlocked.
- Rewards redeemed.
- Recent activity.

Include charts for:

- Customer registrations.
- Stamp activity.
- Reward redemptions.
- Customer engagement.

Do not use static sample numbers in production.

Customer Management

Allow administrators to:

- View all customers.
- Search by name or phone number.
- View customer details.
- View loyalty progress.
- View stamp history.
- View reward history.
- Suspend and reactivate accounts.

Manual stamp corrections must require administrator authorization, a reason, and an audit log.

Cashier Management

Allow administrators to:

- Create cashier accounts.
- Assign credentials securely.
- Activate and deactivate accounts.
- View cashier activity.
- Review stamps and redemptions performed by each cashier.

Only administrators can manage cashier accounts.

7. NOTIFICATION SYSTEM

Build a complete notification management system inside the admin dashboard.

The owner must be able to communicate with customers and encourage repeat visits.

Manual Notifications

Allow administrators to:

- Create notifications.
- Set title and message.
- Select audience.
- Send immediately.
- Schedule future delivery.
- View delivery history.
- Pause or cancel scheduled campaigns.

Audience options:

- All opted-in customers.
- Recently registered customers.
- Customers close to earning a reward.
- Customers with available rewards.
- Inactive customers.
- Specific customer segments.

Automated Notifications

Implement configurable automated campaigns.

Welcome Notification

Automatically sent after registration.

Loyalty Progress

Sent when a customer reaches a configurable stamp milestone.

Reward Unlocked

Sent after the sixth stamp is successfully added.

Inactive Customer Reminder

Sent after a configurable period without a visit.

Example:
"اشتقنالك في روبوستا! ☕ مرّ علينا وخلي قهوتك الجاية علينا."

Periodic Reminders

Allow the owner to configure reminders every 7, 14, or 30 days, or a custom interval.

Promotional Campaigns

Allow the owner to create and schedule special offers and announcements.

Real Push Notification Infrastructure

This must be real functionality, not just a visual interface.

Implement:

- Service Worker.
- Web Push API.
- Push subscriptions.
- VAPID keys.
- Secure backend delivery.
- Supabase Edge Functions.
- Server-side scheduled jobs.
- Database-backed campaign scheduling.
- Delivery logs.

IMPORTANT:

- Never use frontend timers for scheduled notifications.
- Never send notifications without customer permission.
- Allow customers to manage notification preferences.
- Prevent duplicate notifications.
- Track failed and successful deliveries.
- Handle expired subscriptions.
- Never claim a notification was delivered without confirmation.

If external credentials or configuration are required, clearly explain what is missing.

8. DATABASE ARCHITECTURE

Use Supabase PostgreSQL.

Create these tables:

1. profiles
2. customer_profiles
3. cashier_profiles
4. loyalty_cards
5. loyalty_transactions
6. rewards
7. reward_redemptions
8. notifications
9. notification_campaigns
10. push_subscriptions
11. notification_logs
12. audit_logs

Use:

- UUID primary keys.
- Foreign keys.
- Unique constraints.
- Timestamps.
- Database indexes.
- Appropriate relationships.

Keep a complete loyalty transaction history.

9. SECURITY — NON-NEGOTIABLE

Security is a priority.

Implement:

Authentication

- Supabase Auth.
- Role-based authorization.
- Server-side role verification.
- Protected routes.
- Secure sessions.

Row Level Security

Enable RLS on every table containing private or operational data.

Customers:

- Access only their own profiles, cards, transactions, and notification preferences.

Cashiers:

- Access only authorized customer information and loyalty operations.

Administrators:

- Access authorized management features.

Never use unrestricted authenticated-user policies.

Sensitive Credentials

- Never expose Supabase service_role keys in frontend code.
- Never expose VAPID private keys.
- Store secrets securely in Supabase.
- Never store passwords manually.
- Validate all sensitive operations on the backend.

Required Security Tests

Test:

1. Customer attempting to access another customer's account.
2. Customer attempting to add their own stamp.
3. Cashier attempting to access admin routes.
4. Cashier attempting to modify balances directly.
5. Invalid and expired QR tokens.
6. Duplicate scans.
7. Repeated reward redemption.
8. Unauthorized API requests.
9. Direct database access attempts.

Fix discovered issues before considering the system ready.

Do not claim production readiness without testing.

10. PWA & MOBILE EXPERIENCE

Build a responsive Progressive Web App where practical.

Implement:

- Installable application.
- ROBUSTA application icon.
- Web manifest.
- Service Worker.
- Responsive layouts.
- Mobile-friendly QR scanner.
- Optimized loading.
- Offline fallback.

Critical loyalty operations must always require successful backend validation.

11. DEVELOPMENT PLAN

Build in structured phases.

PHASE 1 — UI & DESIGN

Build all three interfaces, design system, navigation, responsive layouts, and animations.

PHASE 2 — SUPABASE

Create database, authentication, roles, RLS policies, and customer profiles.

PHASE 3 — LOYALTY ENGINE

Implement public QR entry, personal QR codes, scanning, stamps, reward unlocking, redemption, and transaction history.

PHASE 4 — ADMIN MANAGEMENT

Implement analytics, customer management, cashier management, and audit logs.

PHASE 5 — NOTIFICATIONS

Implement real push notifications, automated campaigns, scheduling, and delivery logs.

PHASE 6 — SECURITY & TESTING

Test all workflows, permissions, QR validation, database integrity, and notification delivery.

After each phase:

- Explain what was implemented.
- Identify what actually works.
- Identify missing configurations.
- Identify external credentials or services required.
- Do not pretend unfinished features are functional.

Do not skip phases.

FINAL PRODUCT OBJECTIVE

Deliver a premium, functional digital loyalty ecosystem specifically designed for ROBUSTA CAFE AND MORE.

CUSTOMER:
Scan public QR → Register / Login → View Loyalty Card → Display Personal QR → Collect Stamps → Unlock Reward → Redeem.

CASHIER:
Open private portal → Login → Scan Customer QR → Verify → Add Stamp / Redeem Reward.

OWNER:
Open private admin URL → Login → Manage Customers → Manage Cashiers → Monitor Analytics → Manage Notifications → Automate Campaigns.

The customer interface must NEVER contain admin or cashier access links.

The administration portal must only be accessible through "/management", and the cashier portal through "/staff-portal", with independent authentication and strict server-side authorization.

Prioritize security, functionality, and premium visual quality equally.

Preserve ROBUSTA's original brand identity throughout the entire application.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://robusta-bean-rewards-club.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/4cc59e15-a644-44e0-9057-5cafdbc6231e).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
