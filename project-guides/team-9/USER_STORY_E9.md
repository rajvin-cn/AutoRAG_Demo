# User Story — E-9: Authentication UI

**Task ID**: E-9 ✅
**Epic**: Sprint 4 — Frontend Integration
**Team**: Team 9 | **Lead**: Saurabh Kumar | **Member**: Manju Yadav
**Branch**: `feature/E-9-auth-ui`
**Design Reference**: [AutoRAG_UI_UX_DESIGN_SYSTEM_v1_0.md §6](../Frontend-Engineering-Handbook-v2.0.md)
**Status**: ✅ DONE
**Priority**: 🔴 CRITICAL — blocks all protected routes (E-10, E-11, E-12, E-13, E-14)
**Updated**: 29-Jun-2026

---

## Overview

Authentication UI is the entry point to the AutoRAG Architect platform. Without it, no user can access `/dashboard`, `/configurator`, `/retrieve`, `/evaluation`, `/deploy`, `/audit`, or `/settings`. This task must merge before any other pending Phase E frontend task can be tested end-to-end.

**Auth provider**: Supabase Auth (email/password only)
**Social Login**: Explicitly out of scope for Sprint 4 — backlog post-launch

---

## User Stories

---

### US-E9-1 — Login

**As a** Retrieval Engineer or Pipeline Lead,
**I want** to log in to AutoRAG Architect using my email address and password,
**So that** I can securely access my organisation's RAG pipelines, evaluation runs, and deployment controls.

#### Acceptance Criteria (Given / When / Then)

```
Given I am on the /(auth)/login page
When I enter a valid email and password and click "Sign In"
Then I am redirected to /dashboard

Given I enter an incorrect password
When I click "Sign In"
Then I see the error: "Incorrect email or password."

Given I enter an email not registered in the system
When I click "Sign In"
Then I see the error: "No account found with this email."

Given my email is registered but not yet confirmed
When I click "Sign In"
Then I see the error: "Please confirm your email before logging in."

Given I check "Remember Me"
When I close and reopen the browser
Then I remain logged in (Supabase session persists)

Given I am not authenticated
When I navigate directly to /dashboard or any protected route
Then I am redirected to /(auth)/login
```

---

### US-E9-2 — Signup

**As a** new team member joining the AutoRAG Architect platform,
**I want** to create an account by providing my name, email, password, organisation, and role,
**So that** I can join my team and start building and evaluating RAG pipelines.

#### Acceptance Criteria (Given / When / Then)

```
Given I am on the /(auth)/signup page
When I fill in Name, Email, Password, Organisation, and Role and click "Create Account"
Then Supabase creates my account and sends a confirmation email

Given I enter an email already registered
When I click "Create Account"
Then I see an error: "An account with this email already exists."

Given I enter a password shorter than 8 characters
When I click "Create Account"
Then I see a validation error before the API call is made

Given my account is created successfully
When I confirm my email via the Supabase confirmation link
Then I can log in using /(auth)/login

Role options available:
  - Engineer
  - Lead
  - Viewer
```

---

### US-E9-3 — Forgot Password

**As a** user who has forgotten my password,
**I want** to enter my registered email address and receive a password reset link,
**So that** I can regain access to my AutoRAG Architect account without contacting an administrator.

#### Acceptance Criteria (Given / When / Then)

```
Given I am on the /(auth)/forgot-password page
When I enter my registered email and click "Send Reset Link"
Then Supabase sends a password reset email to that address

Given I click the reset link from the email
When the link has not expired
Then I am taken to the password reset flow and can set a new password

Given I click a reset link that has expired
When I attempt to use it
Then I see the error: "Reset link has expired. Please request a new one."

Given I enter an email that is not registered
When I click "Send Reset Link"
Then I see a generic confirmation ("If this email exists, a reset link has been sent")
  — no user enumeration (security requirement)
```

---

### US-E9-4 — Post-Login Redirect

**As a** returning user who has just logged in,
**I want** to be automatically sent to /dashboard after a successful login,
**So that** I can immediately see my pipeline overview without extra navigation.

#### Acceptance Criteria

```
Given successful login via /(auth)/login
Then redirect to /dashboard (not to / or any other page)

Given I was redirected to /(auth)/login from a protected route (e.g. /evaluation)
When I log in successfully
Then redirect back to /evaluation (preserve intended destination — optional, best-effort)
```

---

### US-E9-5 — Accessible and Responsive Auth Pages

**As any** user on a mobile device or with motion sensitivity,
**I want** the auth pages to work at 375px width and respect my system's reduce-motion preference,
**So that** I can use AutoRAG Architect without accessibility barriers.

#### Acceptance Criteria

```
Given I open any auth page on a phone (375px viewport)
Then all inputs, labels, and buttons are fully usable (no horizontal overflow)

Given my OS has "Reduce Motion" enabled
Then all CSS transitions and animations have duration 0.01ms
  (prefers-reduced-motion: reduce guard applied globally in globals.css)

Given I use keyboard-only navigation
Then I can tab through all form fields in logical order
Then focus indicators are visible (ring ring-[#4C1D95])
```

---

## Out of Scope (Sprint 4)

The following are **explicitly excluded** from this task. Any PR including these will be rejected.

| Feature | Reason |
|---------|--------|
| Google OAuth | Backlog — post-launch |
| Microsoft OAuth | Backlog — post-launch |
| GitHub OAuth | Backlog — post-launch |
| Billing page | Backlog — out of Phase E scope |
| Two-factor authentication (2FA) | Backlog |
| Social profile picture upload | Backlog |

---

## Design Specifications

Source: [AutoRAG_UI_UX_DESIGN_SYSTEM_v1_0.md §6](../Frontend-Engineering-Handbook-v2.0.md#6-page--auth-e-9)

### Layout

```
Full-height page background: #030712
No sidebar — auth pages use a separate layout (app/(auth)/layout.tsx)
Centered card: max-w-md mx-auto, vertically centered
```

### Color Tokens

| Token | Value | Usage |
|-------|-------|-------|
| Page background | `#030712` | Full-height auth page |
| Card background | `#0F172A` | Auth card container |
| Card border | `#1E293B` | `border border-[#1E293B]` |
| Input background | `#0D1629` | All form inputs |
| Input focus ring | `#4C1D95` | `ring ring-[#4C1D95]` |
| Accent (button) | `#7C3AED` | Primary CTA buttons |
| Accent hover | `#A78BFA` | Button hover state |
| Text primary | `#F8FAFC` | Labels, headings |
| Text secondary | `#94A3B8` | Helper text, links |

> **Rule 25 SOT**: Use `#7C3AED` — NOT `#6D4AFF`. The earlier draft value has been superseded.

### Typography

```tsx
// Card wordmark (top of AuthCard)
<h1>
  <span className="font-bold text-orange-500">AutoRAG</span>
  <span className="text-slate-100"> Architect</span>
</h1>

// Form title (per page)
<h2 className="text-2xl font-semibold text-slate-50">Sign in</h2>

// Labels
<label className="text-sm text-slate-400">Email</label>

// Error messages
<p className="text-sm text-red-400">{errorMessage}</p>
```

### Component Breakdown

> **Next.js Route Group note:** `(auth)` is a route group — it is URL-transparent.
> `app/(auth)/login/page.tsx` serves at URL `/login`, NOT `/(auth)/login`.
> The middleware guards `/login`, `/signup`, `/forgot-password` (no route group prefix).

```
app/(auth)/            ← filesystem only — URL-transparent route group
  ├── layout.tsx                 — No sidebar; centered card layout
  ├── login/page.tsx             → URL: /login — Uses <AuthCard> + <LoginForm>
  ├── signup/page.tsx            → URL: /signup — Uses <AuthCard> + <SignupForm>
  └── forgot-password/page.tsx  → URL: /forgot-password — Uses <AuthCard> + <ForgotPasswordForm>

components/auth/
  ├── AuthCard.tsx               — Logo + wordmark + card shell (shared by all 3)
  ├── LoginForm.tsx              — Email, Password, Remember Me, Sign In button
  ├── SignupForm.tsx             — Name, Email, Password, Organisation, Role, Create Account
  └── ForgotPasswordForm.tsx    — Email, Send Reset Link, "Back to login" link
```

---

## Supabase Auth API Reference

> **Package update (2026-06-28):** `@supabase/auth-helpers-nextjs` is deprecated.
> The correct package for Next.js App Router is **`@supabase/ssr`**.
> Use `createBrowserClient` (client components) and `createServerClient` (middleware/Server Components).
> Factory lives in `autorag-client/lib/supabase.ts`.

```typescript
// lib/supabase.ts — browser client factory
import { createBrowserClient } from '@supabase/ssr'

export function createSupabaseClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}

// --- In 'use client' components ---
const supabase = createSupabaseClient()

// ---- Login ----
const { data, error } = await supabase.auth.signInWithPassword({
  email,
  password,
})

// ---- Signup ----
const { data, error } = await supabase.auth.signUp({
  email,
  password,
  options: {
    data: { full_name, organisation, role },
  },
})

// ---- Forgot Password ----
const { error } = await supabase.auth.resetPasswordForEmail(email, {
  redirectTo: `${window.location.origin}/auth/callback`,
})

// ---- Sign Out ----
await supabase.auth.signOut()
```

**Install**:

```bash
cd autorag-client
npm install @supabase/ssr @supabase/supabase-js
```

**Required env vars** (already in `autorag-client/.env.dev`):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

---

## TypeScript Types (types/auth.ts)

```typescript
export interface LoginFormData {
  email: string
  password: string
  rememberMe: boolean
}

export interface SignupFormData {
  fullName: string
  email: string
  password: string
  organisation: string
  role: 'engineer' | 'lead' | 'viewer'
}

export interface ForgotPasswordFormData {
  email: string
}

export type AuthErrorCode =
  | 'invalid_credentials'
  | 'account_not_found'
  | 'expired_link'
  | 'email_not_confirmed'
  | 'email_already_registered'
  | 'unknown'

export const AUTH_ERROR_MESSAGES: Record<AuthErrorCode, string> = {
  invalid_credentials: 'Incorrect email or password.',
  account_not_found: 'No account found with this email.',
  expired_link: 'Reset link has expired. Please request a new one.',
  email_not_confirmed: 'Please confirm your email before logging in.',
  email_already_registered: 'An account with this email already exists.',
  unknown: 'Something went wrong. Please try again.',
}
```

---

## Testing Requirements

### Vitest (unit)

```typescript
// autorag-client/tests/auth/LoginForm.test.tsx

describe('LoginForm', () => {
  it('renders email and password fields', () => { ... })
  it('shows invalid_credentials error on wrong password', () => { ... })
  it('shows account_not_found error for unregistered email', () => { ... })
  it('disables submit button while loading', () => { ... })
  it('calls signInWithPassword with correct args', () => { ... })
})
```

### Manual Browser Checklist

```
✓ Login flow — localhost:3000/(auth)/login
  - valid credentials → redirects to /dashboard
  - wrong password → error message appears
  - unknown email → error message appears

✓ Signup flow — localhost:3000/(auth)/signup
  - all fields filled → confirmation email sent (check Supabase dashboard)
  - missing required field → client-side validation fires before API call

✓ Forgot password — localhost:3000/(auth)/forgot-password
  - valid email → success confirmation shown
  - reset link in email opens password update flow

✓ Mobile at 375px — all pages
✓ Dark mode — #030712 background present
✓ prefers-reduced-motion — verify animations disabled in browser accessibility settings
```

---

## Definition of Done

```
✓ All 5 user stories (US-E9-1 through US-E9-5) acceptance criteria pass
✓ Login, Signup, Forgot Password pages live at correct routes
✓ AuthCard.tsx shared wrapper used on all 3 pages
✓ Supabase Auth wired for all 3 flows
✓ All error states from AuthErrorCode handled in UI
✓ No Social Login buttons (strict — PR rejected otherwise)
✓ Accent button color is #7C3AED (Rule 25 SOT)
✓ prefers-reduced-motion guard in globals.css
✓ Mobile-first responsive at 375px
✓ TypeScript: zero `any` types
✓ types/auth.ts created with all interfaces and error map
✓ Vitest tests pass for LoginForm
✓ npm run typecheck — 0 errors
✓ npm run lint — 0 warnings
✓ Branch → development (not main/staging)
✓ TASK_TRACKER.md E-9 ✅ status updated to DONE
```

---

## Related Documents

| Document | Link |
|----------|------|
| Design System (full auth spec §6) | [AutoRAG_UI_UX_DESIGN_SYSTEM_v1_0.md](../Frontend-Engineering-Handbook-v2.0.md) |
| Team 9 Starter Kit | [STARTER_KIT.md](./STARTER_KIT.md) |
| Task Tracker | [.claude/TASK_TRACKER.md](../../.claude/TASK_TRACKER.md) |
| Frontend Rules (Rule 20) | [.claude/rules/20-frontend-nextjs.md](../../.claude/rules/20-frontend-nextjs.md) |
| UI Design Rules (Rule 25) | [.claude/rules/25-frontend-ui-design.md](../../.claude/rules/25-frontend-ui-design.md) |
| API Spec | [.claude/docs/API_SPEC.md](../../.claude/docs/API_SPEC.md) |
| Security Rules (Rule 70) | [.claude/rules/70-security.md](../../.claude/rules/70-security.md) |
