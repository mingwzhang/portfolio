import React, { useEffect, useRef } from "react";

const SCRIPT = "https://www.google.com/recaptcha/api.js?render=explicit";
let loading;

// Google's script is only loaded for visitors who actually need the CAPTCHA.
function loadRecaptcha() {
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SCRIPT;
      script.async = true;
      script.onload = () => window.grecaptcha.ready(() => resolve(window.grecaptcha));
      script.onerror = () => {
        loading = undefined;
        script.remove();
        reject(new Error("reCAPTCHA did not load"));
      };
      document.head.appendChild(script);
    });
  }
  return loading;
}

// The "I'm not a robot" box. Give it a new "key" to get a fresh one after sending.
export default function Recaptcha({ siteKey, onToken, onError }) {
  const holder = useRef(null);

  useEffect(() => {
    let gone = false;
    const element = holder.current;
    loadRecaptcha()
      .then((grecaptcha) => {
        if (gone) return;
        const box = document.createElement("div");
        element.appendChild(box);
        grecaptcha.render(box, {
          sitekey: siteKey,
          // The normal box is 304px wide, too wide for small phones.
          size: element.clientWidth < 304 ? "compact" : "normal",
          theme: "dark",
          callback: onToken,
          "expired-callback": () => onToken(""),
          "error-callback": () => onToken(""),
        });
      })
      .catch(() => {
        if (!gone) onError();
      });
    return () => {
      gone = true;
      element.replaceChildren();
    };
  }, [siteKey, onToken, onError]);

  return <div ref={holder} className="contact-captcha" />;
}
