import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { updateProfilePlan, cancelSubscription, downgradeProfileByCustomer } from '../../../../lib/db/service';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_dummy', {
  apiVersion: '2025-02-02-preview' as any, // Use standard or latest apiVersion
});

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature') || '';

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;

  try {
    if (webhookSecret && sig) {
      event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
    } else {
      // In local dev without webhook secret configured, try parsing directly to make testing easier
      console.warn('Stripe Webhook Secret not configured. Parsing raw event body directly.');
      event = JSON.parse(body);
    }
  } catch (err: any) {
    console.error(`Webhook signature verification failed: ${err.message}`);
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;
        const priceId = subscription.items.data[0]?.price.id;

        // Determine plan based on Price ID
        let plan = 'free';
        if (priceId === process.env.STRIPE_PRO_PRICE_ID) {
          plan = 'pro';
        } else if (priceId === process.env.STRIPE_TEAM_PRICE_ID) {
          plan = 'team';
        }

        // Find profile by stripe_customer_id or email
        const customer = await stripe.customers.retrieve(customerId);
        if ('email' in customer && customer.email) {
          await updateProfilePlan(customer.email, plan, customerId, subscription.id);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await cancelSubscription(subscription.id);
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;
        
        const customer = await stripe.customers.retrieve(customerId);
        if ('email' in customer && customer.email) {
          await downgradeProfileByCustomer(customerId);
        }
        break;
      }

      default:
        console.log(`Unhandled stripe event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error('Error handling stripe webhook:', err);
    return NextResponse.json({ error: 'Webhook Handler Failed' }, { status: 500 });
  }
}
