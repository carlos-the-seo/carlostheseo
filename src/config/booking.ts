// ============================================================================
// BOOKING / FORM DESTINATION SWITCH  (one place to change)
// ============================================================================
// Where the "Book a free call" forms and buttons send people is NOT decided yet
// (Calendly or email). Change BOOKING_MODE below when Carlos decides.
//
//   'preview'  (current) Nothing is sent anywhere. Forms check the required fields and
//              show PREVIEW_NOTICE. Safe for the preview.
//   'email'    Forms POST to EMAIL_ENDPOINT, the site's existing /api/contact handler,
//              which emails seo@carlosmorones.com through Resend. Extra fields (trade,
//              city, etc.) are packed into the message.
//   'calendly' Booking buttons (header, footer, in-page CTAs) open CALENDLY_URL in a new
//              tab. The forms still follow FORM_MODE_WHEN_CALENDLY below, because a
//              calendar link can't carry the audit details (website, trade, city).
//
// Nothing else needs editing to switch: the forms and buttons read these values.
// ============================================================================

export type BookingMode = 'preview' | 'email' | 'calendly';

export const BOOKING_MODE: BookingMode = 'preview';

export const EMAIL_ENDPOINT = '/api/contact';

// Paste the Calendly link here before switching BOOKING_MODE to 'calendly'.
export const CALENDLY_URL = '';

// What the forms do while BOOKING_MODE is 'calendly': 'email' or 'preview'.
export const FORM_MODE_WHEN_CALENDLY: 'email' | 'preview' = 'preview';

// Shown after a submit while the form is in preview mode. Placeholder text, not final copy.
export const PREVIEW_NOTICE = 'Preview only: this form is not connected yet, so nothing was sent.';

// Where the existing handler sends people after a successful email submit.
export const THANK_YOU_PATH = '/thank-you/';
