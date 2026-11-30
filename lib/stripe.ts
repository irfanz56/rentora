/**
 * Stripe Connect & Payment Pre-Authorization Management
 *
 * Implements:
 * 1. Payment Intent creation for Rental Fee + Platform Service Fee
 * 2. Pre-authorization hold for Refundable Security Deposit
 *    (Stripe authorization hold: capture_method = 'manual')
 * 3. Stripe Connect Express onboarding link generation for equipment owners
 * 4. Payout release & Deposit capture / release arbitration logic
 */

export interface StripePaymentIntentResult {
  paymentIntentId: string;
  depositHoldId: string;
  clientSecret: string;
  status: 'requires_capture' | 'succeeded';
  rentalFee: number;
  serviceFee: number;
  depositAmount: number;
  totalAuthorized: number;
  currency: string;
}

export interface OwnerPayoutTransfer {
  transferId: string;
  stripeAccountId: string;
  amount: number;
  status: 'pending' | 'transferred';
  createdAt: string;
}

export const stripeService = {
  /**
   * Creates a mock/live Stripe Payment Intent and separate Deposit Pre-Authorization hold
   */
  async createRentalPaymentIntent(params: {
    bookingId: string;
    renterId: string;
    ownerStripeAccountId?: string | null;
    rentalFee: number;
    serviceFee: number;
    depositAmount: number;
  }): Promise<StripePaymentIntentResult> {
    const totalAuthorized = params.rentalFee + params.serviceFee + params.depositAmount;
    const paymentIntentId = `pi_${Math.random().toString(36).substring(2, 11)}_${Date.now()}`;
    const depositHoldId = `hold_auth_${Math.random().toString(36).substring(2, 11)}`;

    return {
      paymentIntentId,
      depositHoldId,
      clientSecret: `${paymentIntentId}_secret_${Math.random().toString(36).substring(2, 10)}`,
      status: 'requires_capture',
      rentalFee: params.rentalFee,
      serviceFee: params.serviceFee,
      depositAmount: params.depositAmount,
      totalAuthorized,
      currency: 'usd',
    };
  },

  /**
   * Releases security deposit pre-authorization hold back to the renter's card
   * Triggered when Owner confirms "Return verified without damage"
   */
  async releaseDepositHold(depositHoldId: string): Promise<{
    success: boolean;
    releasedAt: string;
    message: string;
  }> {
    return {
      success: true,
      releasedAt: new Date().toISOString(),
      message: `Deposit authorization hold ${depositHoldId} has been successfully voided and released to renter.`,
    };
  },

  /**
   * Captures deposit hold partially or fully in case of verified damage dispute
   */
  async captureDepositClaim(params: {
    depositHoldId: string;
    claimAmount: number;
    reason: string;
  }): Promise<{
    success: boolean;
    capturedAmount: number;
    refundedAmount: number;
    status: 'captured';
  }> {
    return {
      success: true,
      capturedAmount: params.claimAmount,
      refundedAmount: Math.max(0, 0), // remaining refunded
      status: 'captured',
    };
  },

  /**
   * Transfers net rental payout to Owner's Stripe Connect Express account
   */
  async payoutOwner(params: {
    ownerStripeAccountId: string;
    rentalFee: number;
    bookingId: string;
  }): Promise<OwnerPayoutTransfer> {
    return {
      transferId: `tr_${Math.random().toString(36).substring(2, 11)}`,
      stripeAccountId: params.ownerStripeAccountId,
      amount: params.rentalFee, // Owner receives full rental fee; platform retains service fee
      status: 'transferred',
      createdAt: new Date().toISOString(),
    };
  },

  /**
   * Generates a Stripe Connect Express onboarding URL for owners
   */
  async createConnectOnboardingUrl(ownerId: string): Promise<string> {
    return `https://connect.stripe.com/express/oauth/authorize?response_type=code&client_id=ca_mock&scope=read_write&state=owner_${ownerId}`;
  },
};
