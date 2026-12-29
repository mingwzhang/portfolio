# Security

## What runs by itself

| When | What happens |
|---|---|
| `git push` | Files being uploaded are checked. The push is cancelled if something private is found. |
| `npm run deploy` | The built website is checked. Nothing is published if something private is found. |
| `npm run build` | A Content Security Policy is added to the page (`add-csp.mjs`). |

The check looks for phone numbers, street addresses, passwords and secret keys,
photo GPS locations, PDFs with an author name, and PDFs it cannot read.

**After cloning or pulling, run `npm install` once.** That turns on the push check.

It cannot read text inside pictures or videos. Look at those yourself.

## Checklist

**Every change**

- This repository is public. Never put a password or secret key in any file.
- Resume on the website: no phone number, no street address.
- Look at new screenshots and videos for private information.

**Once a month**

- `npm run check-links`
- `npm audit` (do not use `npm audit fix --force`, it can break the project)
- Open the live website and check that it looks right.

**Accounts (set once, then review)**

- GitHub and email: authenticator app, recovery codes saved.
- GitHub: block force pushes and deletion for `main`, `new_change` and `gh-pages`
  (Settings, Rules, Rulesets). Turn on Dependabot alerts.
- EmailJS: turn on MFA, send only to your own address, use `{{message}}`
  (two braces), and limit allowed domains if your plan offers it.
- Never run code or open attachments from a stranger who calls it a "test project".

## Contact form limits

Set in `src/sections/contact/spamGuard.js`: length limits, a 30-second wait, and a
CAPTCHA after 2 messages in a day. These only slow down use of the website itself.
They do not stop a program that calls EmailJS directly.

**Turning the CAPTCHA on** (it is off until both values are filled in):

1. Create reCAPTCHA v2 ("I'm not a robot") keys for `mingwzhang.github.io` and `localhost`.
2. In EmailJS, copy the contact template. In the copy's settings, turn on reCAPTCHA
   and paste the **secret key** there, and nowhere else.
3. In `spamGuard.js`, fill in `RECAPTCHA_SITE_KEY` and `CAPTCHA_TEMPLATE_ID`.

To stop programs too, turn the CAPTCHA on for the original template and require it
for every message.
