// Spam limits for the contact form. They slow down misuse of this page only;
// a program that calls EmailJS directly is not stopped here (see security/README.md).
export const LIMITS = { name: 100, email: 254, message: 5000 };
export const WAIT_SECONDS = 30;
export const FREE_SENDS_PER_DAY = 2;

// CAPTCHA stays off until both of these are filled in.
export const RECAPTCHA_SITE_KEY = ""; // The public "site key". Never put the secret key here.
export const CAPTCHA_TEMPLATE_ID = ""; // A copy of the EmailJS template with reCAPTCHA turned on.
export const CAPTCHA_READY = Boolean(RECAPTCHA_SITE_KEY && CAPTCHA_TEMPLATE_ID);

// Only the times of sent messages are kept, in the visitor's own browser.
const STORAGE_KEY = "contact-send-times";
const DAY = 24 * 60 * 60 * 1000;
let remembered = []; // Used when the browser does not allow storage.

export function recentSends(now = Date.now()) {
  let times = remembered;
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) times = saved;
  } catch {
    // Storage is blocked or damaged: fall back to this visit.
  }
  return times.filter((time) => now - time < DAY);
}

export function recordSend(now = Date.now()) {
  remembered = [...recentSends(now), now];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(remembered));
  } catch {
    // Nothing to do: the list above still counts for this visit.
  }
}

export function secondsToWait(now = Date.now()) {
  const last = Math.max(0, ...recentSends(now));
  return Math.max(0, Math.ceil((last + WAIT_SECONDS * 1000 - now) / 1000));
}
