# Integrating Stripe Subscriptions with Supabase and Next.js

This guide provides a comprehensive overview of integrating Stripe for handling subscriptions, including free trials and recurring payments, within a Next.js application using Supabase for the backend.

## Table of Contents

1.  [Core Architecture](#core-architecture)
2.  [Prerequisites & Setup](#prerequisites--setup)
3.  [Database Schema (Supabase)](#database-schema-supabase)
4.  [Stripe Configuration](#stripe-configuration)
5.  [Backend Integration (Next.js API Routes/Server Actions)](#backend-integration-nextjs-api-routesserver-actions)
    *   [Initializing Stripe & Supabase Clients](#initializing-stripe--supabase-clients)
    *   [Creating Stripe Customers](#creating-stripe-customers)
    *   [Creating Checkout Sessions](#creating-checkout-sessions)
    *   [Handling Stripe Webhooks](#handling-stripe-webhooks)
    *   [Customer Portal Integration](#customer-portal-integration)
6.  [Frontend Integration (Next.js Components)](#frontend-integration-nextjs-components)
    *   [Pricing Table](#pricing-table)
    *   [Checkout Button](#checkout-button)
    *   [Displaying Subscription Status](#displaying-subscription-status)
7.  [Implementing Free Trials](#implementing-free-trials)
8.  [Managing Recurring Subscriptions](#managing-recurring-subscriptions)
9.  [Security Best Practices](#security-best-practices)
10. [Testing Strategy](#testing-strategy)
11. [Advanced Patterns & Resources](#advanced-patterns--resources)

---

## 1. Core Architecture

This integration leverages the strengths of each technology:

*   **Next.js (App Router):** Handles server-side rendering, API routes, static site generation, and frontend React components.
*   **Supabase:** Provides PostgreSQL database, user authentication, Row Level Security (RLS), and real-time capabilities.
*   **Stripe:** Manages payment processing, subscription lifecycles, invoicing, and secure customer data handling.

```mermaid
graph TD
  A[Next.js Frontend] -->|User Actions| E{Next.js API/Server Actions}
  E -->|Stripe API Calls| B[Stripe API]
  B -->|Webhooks| E
  E -->|DB Operations| C[Supabase DB]
  C -->|Auth & Data| A
  A -->|Supabase Auth| D[Supabase Auth]
  C -->|Real-time Updates| A
```

---

## 2. Prerequisites & Setup

*   **Stripe Account:** Sign up and get your API keys (Publishable and Secret).
*   **Supabase Project:** Create a project and get your Project URL and `anon` key. Also, obtain the `service_role` key for server-side operations.
*   **Next.js Project:** Set up a Next.js application (preferably using the App Router).
*   **Environment Variables:** Store your keys securely. Create a `.env.local` file:

    ```env
    # Stripe
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_PUBLISHABLE_KEY
    STRIPE_SECRET_KEY=sk_test_YOUR_SECRET_KEY
    STRIPE_WEBHOOK_SECRET=whsec_YOUR_WEBHOOK_SECRET

    # Supabase
    NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
    NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
    SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY # Keep this secret!

    # App URL
    NEXT_PUBLIC_SITE_URL=http://localhost:3000 # Or your production URL
    ```

*   **Install Libraries:**
    ```bash
    npm install stripe @stripe/stripe-js @supabase/supabase-js @supabase/auth-helpers-nextjs
    # or
    yarn add stripe @stripe/stripe-js @supabase/supabase-js @supabase/auth-helpers-nextjs
    ```

---

## 3. Database Schema (Supabase)

Create tables in your Supabase project (via SQL Editor or migrations) to store customer and subscription data.

```sql
-- Enable UUID extension if not already enabled
create extension if not exists "uuid-ossp";

-- Create Profiles table linked to auth.users
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  stripe_customer_id text unique
);

-- Function to automatically create a profile entry when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id)
  values (new.id);
  return new;
end;
$$;

-- Trigger the function after user creation
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Create Products table (mirroring Stripe Products)
create table public.products (
  id text primary key, -- Stripe Product ID
  active boolean,
  name text,
  description text,
  image text,
  metadata jsonb
);

-- Create Prices table (mirroring Stripe Prices)
create table public.prices (
  id text primary key, -- Stripe Price ID
  product_id text references public.products(id),
  active boolean,
  description text,
  unit_amount bigint,
  currency text check (char_length(currency) = 3),
  type text, -- 'one_time' or 'recurring'
  interval text, -- 'day', 'week', 'month', 'year'
  interval_count integer,
  trial_period_days integer,
  metadata jsonb
);

-- Create Subscription Status ENUM
create type public.subscription_status as enum (
  'trialing', 'active', 'canceled', 'incomplete', 'incomplete_expired', 'past_due', 'unpaid', 'paused'
);

-- Create Subscriptions table
create table public.subscriptions (
  id text primary key, -- Stripe Subscription ID
  user_id uuid references public.profiles(id) on delete cascade not null,
  status public.subscription_status,
  metadata jsonb,
  price_id text references public.prices(id),
  quantity integer,
  cancel_at_period_end boolean,
  created timestamptz default timezone('utc'::text, now()) not null,
  current_period_start timestamptz default timezone('utc'::text, now()) not null,
  current_period_end timestamptz default timezone('utc'::text, now()) not null,
  ended_at timestamptz default timezone('utc'::text, now()),
  cancel_at timestamptz default timezone('utc'::text, now()),
  canceled_at timestamptz default timezone('utc'::text, now()),
  trial_start timestamptz default timezone('utc'::text, now()),
  trial_end timestamptz default timezone('utc'::text, now())
);

-- Add Row Level Security (RLS) policies (See Security section)
```

**Note:** You might need helper functions or triggers to keep Supabase data (like `profiles.stripe_customer_id`) in sync with Stripe, often handled via webhooks.

---

## 4. Stripe Configuration

*   **Products and Prices:** Define your subscription plans (e.g., Basic, Pro) as Products in Stripe. Each Product should have one or more Prices (e.g., monthly, yearly). Note the Price IDs (`price_xxx`).
*   **Webhooks:** Create a webhook endpoint in your Stripe dashboard pointing to your Next.js API route (e.g., `https://yourdomain.com/api/stripe-webhook`). Select the events you need to listen to, such as:
    *   `checkout.session.completed`
    *   `customer.subscription.created`
    *   `customer.subscription.updated`
    *   `customer.subscription.deleted`
    *   `invoice.paid`
    *   `invoice.payment_failed`
    *   `customer.subscription.trial_will_end`
    *   Obtain the **Webhook Signing Secret** (`whsec_xxx`) and add it to your `.env.local`.

---

## 5. Backend Integration (Next.js API Routes/Server Actions)

### Initializing Stripe & Supabase Clients

Create utility files to initialize and export your clients.

```typescript
// lib/stripe.ts
import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20', // Use the latest API version
  appInfo: {
    name: 'Your Next.js Supabase Stripe App',
    version: '0.1.0',
  },
});

// lib/supabase-server.ts (for server-side operations)
import { createClient } from '@supabase/supabase-js';

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Use service role key for admin tasks
);
```

### Creating Stripe Customers

When a user signs up (or on first subscription attempt), create a corresponding Stripe Customer and link it to their Supabase profile.

```typescript
// utils/stripe-helpers.ts
import { stripe } from '@/lib/stripe';
import { supabaseAdmin } from '@/lib/supabase-server';
import { User } from '@supabase/supabase-js';

export async function getOrCreateStripeCustomer(user: User): Promise<string> {
  // Check if profile exists and has a stripe_customer_id
  const { data: profile, error: profileError } = await supabaseAdmin
    .from('profiles')
    .select('stripe_customer_id')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) {
    throw new Error('User profile not found.');
  }

  if (profile.stripe_customer_id) {
    return profile.stripe_customer_id;
  }

  // Create a new Stripe customer
  const customer = await stripe.customers.create({
    email: user.email,
    metadata: {
      supabaseUUID: user.id,
    },
  });

  // Update the user's profile in Supabase with the new Stripe Customer ID
  const { error: updateError } = await supabaseAdmin
    .from('profiles')
    .update({ stripe_customer_id: customer.id })
    .eq('id', user.id);

  if (updateError) {
    throw new Error(`Failed to update profile with Stripe Customer ID: ${updateError.message}`);
  }

  console.log(`Created Stripe Customer ${customer.id} for user ${user.id}`);
  return customer.id;
}
```

### Creating Checkout Sessions

Create an API route or Server Action to generate a Stripe Checkout session when a user clicks "Subscribe".

```typescript
// app/api/checkout/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { createServerClient } from '@supabase/ssr'; // Use SSR helper for server components/routes
import { cookies } from 'next/headers';
import { getOrCreateStripeCustomer } from '@/utils/stripe-helpers';

export async function POST(req: NextRequest) {
  const { priceId, trial = false } = await req.json(); // priceId is the Stripe Price ID
  const cookieStore = cookies();

  // Create Supabase client for server-side context
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { get: (name) => cookieStore.get(name)?.value } }
  );

  // Get user session
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: 'User not authenticated' }, { status: 401 });
  }

  try {
    const stripeCustomerId = await getOrCreateStripeCustomer(user);

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      payment_method_types: ['card'],
      billing_address_collection: 'required',
      customer: stripeCustomerId,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      allow_promotion_codes: true,
      subscription_data: {
        metadata: { supabaseUUID: user.id },
        trial_settings: trial ? { end_behavior: { missing_payment_method: 'cancel' } } : undefined,
        trial_period_days: trial ? 14 : undefined, // Example: 14-day trial if requested
      },
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/account?session_id={CHECKOUT_SESSION_ID}`, // Redirect to account page on success
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/pricing`, // Redirect back to pricing on cancel
    };

    const checkoutSession = await stripe.checkout.sessions.create(sessionParams);

    return NextResponse.json({ sessionId: checkoutSession.id });

  } catch (error: any) {
    console.error('Error creating checkout session:', error);
    return NextResponse.json({ error: `Checkout session error: ${error.message}` }, { status: 500 });
  }
}
```

### Handling Stripe Webhooks

Create an API route to listen for events from Stripe and update your Supabase database accordingly. **Crucially, verify the webhook signature.**

```typescript
// app/api/stripe-webhook/route.ts
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { stripe } from '@/lib/stripe';
import { supabaseAdmin } from '@/lib/supabase-server';

// Helper function to update subscription details in Supabase
async function upsertSubscriptionRecord(subscription: Stripe.Subscription) {
  const subscriptionData = {
    id: subscription.id,
    user_id: subscription.metadata.supabaseUUID, // Assumes you store this in metadata
    metadata: subscription.metadata,
    status: subscription.status,
    price_id: subscription.items.data[0].price.id,
    quantity: subscription.items.data.length > 0 ? subscription.items.data[0].quantity : null,
    cancel_at_period_end: subscription.cancel_at_period_end,
    current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
    current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
    ended_at: subscription.ended_at ? new Date(subscription.ended_at * 1000).toISOString() : null,
    cancel_at: subscription.cancel_at ? new Date(subscription.cancel_at * 1000).toISOString() : null,
    canceled_at: subscription.canceled_at ? new Date(subscription.canceled_at * 1000).toISOString() : null,
    trial_start: subscription.trial_start ? new Date(subscription.trial_start * 1000).toISOString() : null,
    trial_end: subscription.trial_end ? new Date(subscription.trial_end * 1000).toISOString() : null,
  };

  const { error } = await supabaseAdmin
    .from('subscriptions')
    .upsert(subscriptionData);

  if (error) {
    console.error(`Error upserting subscription [${subscription.id}]:`, error);
    throw error; // Re-throw to indicate failure
  }
  console.log(`Upserted subscription [${subscription.id}] for user [${subscription.metadata.supabaseUUID}]`);
}

export async function POST(req: NextRequest) {
  const payload = await req.text();
  const signature = req.headers.get('stripe-signature');
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;

  try {
    if (!signature || !webhookSecret) {
      throw new Error('Missing Stripe signature or webhook secret');
    }
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (err: any) {
    console.error(`❌ Error verifying webhook signature: ${err.message}`);
    return NextResponse.json({ error: `Webhook signature verification failed: ${err.message}` }, { status: 400 });
  }

  console.log(`🔔 Received Stripe event: ${event.type}`);

  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': // Handles cancellations immediately
      case 'customer.subscription.trial_will_end':
        const subscription = event.data.object as Stripe.Subscription;
        await upsertSubscriptionRecord(subscription);
        break;

      case 'checkout.session.completed':
        const checkoutSession = event.data.object as Stripe.Checkout.Session;
        if (checkoutSession.mode === 'subscription' && checkoutSession.subscription) {
          const subscription = await stripe.subscriptions.retrieve(checkoutSession.subscription as string);
          await upsertSubscriptionRecord(subscription);
        }
        break;

      case 'invoice.paid':
        // Often used to confirm payment after trial or for renewals
        const invoicePaid = event.data.object as Stripe.Invoice;
        if (invoicePaid.subscription) {
           const subscription = await stripe.subscriptions.retrieve(invoicePaid.subscription as string);
           await upsertSubscriptionRecord(subscription);
        }
        break;

      case 'invoice.payment_failed':
        // Handle failed payments, potentially update status or notify user
        const invoiceFailed = event.data.object as Stripe.Invoice;
         if (invoiceFailed.subscription) {
           const subscription = await stripe.subscriptions.retrieve(invoiceFailed.subscription as string);
           // Update status to 'past_due' or 'unpaid' based on your logic
           await upsertSubscriptionRecord(subscription);
           // TODO: Notify user about payment failure
        }
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
    return NextResponse.json({ received: true });
  } catch (error: any) {
     console.error(`Webhook handler error for event ${event.type}:`, error);
     return NextResponse.json({ error: `Webhook handler failed: ${error.message}` }, { status: 500 });
  }
}
```

### Customer Portal Integration

Allow users to manage their subscriptions (update payment methods, cancel, view invoices) via the Stripe Customer Portal.

```typescript
// app/api/customer-portal/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { supabaseAdmin } from '@/lib/supabase-server'; // Use admin client to get stripe_customer_id

export async function POST(req: NextRequest) {
  const cookieStore = cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { get: (name) => cookieStore.get(name)?.value } }
  );

  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: 'User not authenticated' }, { status: 401 });
  }

  try {
    // Fetch the Stripe Customer ID from the user's profile
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('stripe_customer_id')
      .eq('id', user.id)
      .single();

    if (profileError || !profile || !profile.stripe_customer_id) {
      throw new Error('Stripe customer ID not found for user.');
    }

    const stripeCustomerId = profile.stripe_customer_id;

    const { url } = await stripe.billingPortal.sessions.create({
      customer: stripeCustomerId,
      return_url: `${process.env.NEXT_PUBLIC_SITE_URL}/account`, // Where to redirect after portal session
    });

    return NextResponse.json({ url });

  } catch (error: any) {
    console.error('Error creating customer portal session:', error);
    return NextResponse.json({ error: `Customer portal error: ${error.message}` }, { status: 500 });
  }
}
```

---

## 6. Frontend Integration (Next.js Components)

### Pricing Table

Fetch prices from Stripe (or your Supabase mirror) and display them.

```typescript
// components/PricingTable.tsx
'use client';

import { useState, useEffect } from 'react';
import CheckoutButton from './CheckoutButton'; // Assume this component exists

interface Price {
  id: string;
  name: string;
  price: number | null;
  interval: string | null;
  currency: string;
}

export default function PricingTable() {
  const [prices, setPrices] = useState<Price[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        // Fetch prices from your API route or directly if using Supabase client component
        const res = await fetch('/api/prices'); // Example API route
        if (!res.ok) throw new Error('Failed to fetch prices');
        const data = await res.json();

        // Map Stripe Price object to simpler format
        const formattedPrices = data.map((p: any) => ({
             id: p.id,
             name: p.product.name,
             price: p.unit_amount,
             interval: p.recurring?.interval ?? 'one-time',
             currency: p.currency,
        }));
        setPrices(formattedPrices);
      } catch (error) {
        console.error("Error fetching prices:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPrices();
  }, []);

  if (loading) return <p>Loading pricing...</p>;

  return (
    <div className="grid md:grid-cols-3 gap-6">
      {prices.map((price) => (
        <div key={price.id} className="border p-4 rounded">
          <h3 className="text-xl font-bold">{price.name}</h3>
          <p className="text-2xl">
            {price.price ? `${(price.price / 100).toFixed(2)} ${price.currency.toUpperCase()}` : 'Contact Us'}
            {price.interval !== 'one-time' && ` / ${price.interval}`}
          </p>
          {/* Add feature list here */}
          <CheckoutButton priceId={price.id} />
          {/* Optionally add a button for trial */}
          {/* <CheckoutButton priceId={price.id} trial={true} /> */}
        </div>
      ))}
    </div>
  );
}
```

### Checkout Button

A client component that calls the checkout API route and redirects to Stripe.

```typescript
// components/CheckoutButton.tsx
'use client';

import { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';

// Ensure Stripe Promise is loaded only once
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

interface CheckoutButtonProps {
  priceId: string;
  trial?: boolean; // Optional flag for starting a trial
}

export default function CheckoutButton({ priceId, trial = false }: CheckoutButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId, trial }),
      });

      if (!response.ok) {
        const { error } = await response.json();
        throw new Error(error || 'Checkout failed');
      }

      const { sessionId } = await response.json();
      const stripe = await stripePromise;
      if (!stripe) throw new Error('Stripe.js failed to load.');

      const { error: stripeError } = await stripe.redirectToCheckout({ sessionId });
      if (stripeError) {
        console.error("Stripe redirect error:", stripeError);
        // Handle error display to user
      }
    } catch (error: any) {
      console.error("Checkout error:", error);
      // Handle error display to user
    } finally {
      setLoading(false);
    }
  };

  return (
    <button onClick={handleCheckout} disabled={loading} className="mt-4 bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 disabled:opacity-50">
      {loading ? 'Processing...' : (trial ? 'Start Free Trial' : 'Subscribe')}
    </button>
  );
}
```

### Displaying Subscription Status

Fetch the user's subscription status from Supabase and display it, potentially using real-time updates.

```typescript
// components/SubscriptionStatus.tsx
'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js'; // Use standard client for client components

// Initialize Supabase client (consider using context or a helper)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function SubscriptionStatus() {
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let subscriptionChannel: any; // Type properly based on Supabase library

    const fetchAndListen = async () => {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        // Initial fetch
        const { data: subData, error: subError } = await supabase
          .from('subscriptions')
          .select('status, price_id, prices ( products ( name ) )') // Join to get product name
          .eq('user_id', user.id)
          .in('status', ['trialing', 'active']) // Only fetch active/trialing subs
          .maybeSingle(); // Use maybeSingle if user might not have a sub

        if (subError) console.error("Error fetching subscription:", subError);
        setStatus(subData?.status ?? 'inactive');
        // You can also store/display subData?.prices?.products?.name

        // Set up real-time listener
        subscriptionChannel = supabase
          .channel(`subscription_status_${user.id}`)
          .on(
            'postgres_changes',
            {
              event: '*', // Listen to INSERT, UPDATE, DELETE
              schema: 'public',
              table: 'subscriptions',
              filter: `user_id=eq.${user.id}`,
            },
            (payload) => {
              console.log('Realtime subscription change:', payload);
              // Re-fetch or update status based on payload
              // For simplicity, just update status from payload if available
              if (payload.eventType === 'DELETE') {
                 setStatus('inactive');
              } else if (payload.new && 'status' in payload.new) {
                 setStatus(payload.new.status as string);
              } else {
                 // Optionally re-fetch for complex updates
                 fetchAndListen(); // Re-fetch on unexpected payload
              }
            }
          )
          .subscribe((status, err) => {
             if (err) console.error("Realtime subscription error:", err);
             console.log("Realtime subscription status:", status);
          });

      } else {
        setStatus('unauthenticated');
      }
      setLoading(false);
    };

    fetchAndListen();

    // Cleanup listener on component unmount
    return () => {
      if (subscriptionChannel) {
        supabase.removeChannel(subscriptionChannel);
      }
    };
  }, []); // Re-run if auth state changes (add dependency if needed)

  if (loading) return <p>Loading subscription status...</p>;

  return (
    <div>
      <p>Your Subscription Status: <strong>{status ?? 'N/A'}</strong></p>
      {/* Add Manage Subscription Button here */}
    </div>
  );
}
```

---

## 7. Implementing Free Trials

*   **Stripe Setup:** Ensure your Stripe Price allows trials (can be set in Dashboard or via API).
*   **Checkout Session:** Pass `trial_period_days` in the `subscription_data` when creating the Checkout Session (as shown in the API route example). Alternatively, set `trial_settings: { end_behavior: { missing_payment_method: 'cancel' } }` to automatically cancel if no payment method is added by trial end.
*   **Webhook Handling:** Listen for `customer.subscription.trial_will_end` to potentially notify users. The `status` field in the `subscriptions` table will be `'trialing'`. When the trial ends and payment succeeds, the status updates to `'active'` via the `customer.subscription.updated` or `invoice.paid` events.
*   **UI:** Display the trial end date to the user. Conditionally render features based on the `'trialing'` or `'active'` status.

---

## 8. Managing Recurring Subscriptions

*   **Lifecycle:** Stripe handles the recurring billing automatically based on the Price interval (`month`, `year`, etc.).
*   **Updates:** Webhooks (`customer.subscription.updated`, `invoice.paid`, `invoice.payment_failed`) keep your Supabase `subscriptions` table up-to-date with the current status, period end dates, etc.
*   **Cancellation:**
    *   **User Initiated:** Provide a button that calls your `/api/customer-portal` route, redirecting the user to Stripe's portal to manage their subscription.
    *   **Programmatic:** You can cancel subscriptions via the Stripe API (`stripe.subscriptions.update(subscriptionId, { cancel_at_period_end: true })` or `stripe.subscriptions.cancel(subscriptionId)` for immediate cancellation). Update Supabase accordingly via webhooks.
*   **Payment Failures:** Handle `invoice.payment_failed` webhooks. Stripe's Smart Retries will attempt to collect payment automatically. Update the subscription status in Supabase (e.g., to `'past_due'`) and notify the user.

---

## 9. Security Best Practices

*   **Webhook Signature Verification:** **ALWAYS** verify the `stripe-signature` header using `stripe.webhooks.constructEvent`. This prevents attackers from sending fake events to your endpoint.
*   **Environment Variables:** Never expose your `STRIPE_SECRET_KEY` or `SUPABASE_SERVICE_ROLE_KEY` on the client-side. Use them only in server-side code (API routes, Server Actions, Server Components).
*   **Supabase Row Level Security (RLS):** Protect your data by enabling RLS on your Supabase tables.
    ```sql
    -- Enable RLS on tables
    alter table public.profiles enable row level security;
    alter table public.subscriptions enable row level security;
    alter table public.prices enable row level security; -- If needed
    alter table public.products enable row level security; -- If needed

    -- Policy: Users can view their own profile
    create policy "Allow users to view own profile"
      on public.profiles for select
      using (auth.uid() = id);

    -- Policy: Users can view their own subscriptions
    create policy "Allow users to view own subscriptions"
      on public.subscriptions for select
      using (auth.uid() = user_id);

    -- Policy: Allow read access to prices/products for all authenticated users (adjust as needed)
    create policy "Allow read access to prices"
      on public.prices for select
      using (auth.role() = 'authenticated');

    create policy "Allow read access to products"
      on public.products for select
      using (auth.role() = 'authenticated');

    -- IMPORTANT: Ensure server-side operations (like webhook handlers) bypass RLS
    -- This is typically handled by using the service_role key which bypasses RLS.
    -- If using Supabase functions, define them with `SECURITY DEFINER`.
    ```
*   **Rate Limiting:** Protect your API routes (especially checkout and webhook endpoints) from abuse using rate-limiting strategies.

---

## 10. Testing Strategy

*   **Stripe Test Mode:** Use your Stripe test API keys (`pk_test_...`, `sk_test_...`).
*   **Test Cards:** Use Stripe's provided test card numbers to simulate different payment scenarios (success, failure, 3D Secure, etc.).
*   **Stripe CLI:** Forward webhook events to your local development server:
    ```bash
    stripe listen --forward-to localhost:3000/api/stripe-webhook
    ```
    Trigger specific events manually:
    ```bash
    stripe trigger checkout.session.completed
    stripe trigger customer.subscription.created --add subscription:metadata.supabaseUUID=<user-uuid>
    stripe trigger invoice.payment_failed
    ```
*   **End-to-End Testing:** Simulate the full user flow from signup/login to selecting a plan, checking out via Stripe, and verifying the subscription status update in your application and Supabase.

---

## 11. Advanced Patterns & Resources

*   **Real-time Updates:** Use Supabase Realtime subscriptions (as shown in `SubscriptionStatus` component) to instantly reflect subscription changes in the UI without page reloads.
*   **Metered Billing:** For usage-based pricing, use Stripe's Metered Billing and report usage via the API (`stripe.subscriptionItems.createUsageRecord`).
*   **Tiered Pricing/Feature Gating:** Check the user's active subscription `price_id` or `product_id` (fetched from Supabase) to conditionally enable/disable features in your application.
*   **Analytics:** Combine data from Supabase (user activity) and Stripe (MRR, churn) for business insights.
*   **Starter Templates:** Consider using templates like the [Vercel Subscription Starter](https://vercel.com/templates/next.js/subscription-starter) which pre-integrates many of these concepts.
*   **Error Handling:** Implement robust error handling and logging, especially in webhook handlers, to catch issues during asynchronous processing. Consider retry mechanisms for transient failures when updating Supabase.

---

This guide provides a solid foundation. Remember to consult the official documentation for [Stripe](https://stripe.com/docs), [Supabase](https://supabase.com/docs), and [Next.js](https://nextjs.org/docs) for the most up-to-date details and advanced configurations.
