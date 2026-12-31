# Developer ID

The introduction, as a card over the control room. It opens on a first visit (or an address with no
section), and from the name button or the Home button.

| File | What it does |
| --- | --- |
| `DeveloperID.js` | The card: header, introduction, closing by X, outside click and Escape |
| `developer-id.css` | Dimming, frame, header, narrow and short screens |
| `config/developerIDSettings.js` | Times, easing, dimming, blur, width, opening turn |
| `hooks/useDeveloperIDAnimation.js` | Comes down from above; shrinks into the name button |
| `hooks/useIntroSequence.js` | Opening or refreshing: turn (if set), then card. Any input skips it |

What the card says is in `sections/intro/` (`Intro.js`, `featuredTechnologies.js`, `intro.css`).

- Both movements can be interrupted: the next one starts from where the card is.
- With the menu folded away, the card shrinks into the "Show Menu" strip.
- "Reduced motion" shows and hides it at once.
- Kept until the tab is closed: whether the technologies are open.
- A refresh starts over with the card, unless the address is a section link that was followed or typed.
- If it feels slow on a computer without a graphics card, set `blur` to 0.
