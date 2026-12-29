import React, { useCallback, useEffect, useState } from "react";
import emailjs from "emailjs-com";
import Recaptcha from "./Recaptcha";
import {
  CAPTCHA_READY,
  CAPTCHA_TEMPLATE_ID,
  FREE_SENDS_PER_DAY,
  LIMITS,
  RECAPTCHA_SITE_KEY,
  recentSends,
  recordSend,
  secondsToWait,
} from "./spamGuard";

const captchaNeeded = () => CAPTCHA_READY && recentSends().length >= FREE_SENDS_PER_DAY;

const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [status, setStatus] = useState("");
  const [statusType, setStatusType] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [needsCaptcha, setNeedsCaptcha] = useState(captchaNeeded);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaRound, setCaptchaRound] = useState(0);

  const [countdown, setCountdown] = useState(0);
  const counting = countdown > 0;

  // Re-reads the time left several times a second so the number never skips or stalls.
  useEffect(() => {
    if (!counting) return undefined;
    const timer = setInterval(() => setCountdown(secondsToWait()), 200);
    return () => clearInterval(timer);
  }, [counting]);

  const showStatus = (text, type) => {
    setStatus(text);
    setStatusType(type);
  };

  const handleCaptchaError = useCallback(() => {
    setStatus("The CAPTCHA could not load. Please use the email link below.");
    setStatusType("error");
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending) return;

    const wait = secondsToWait();
    if (wait) {
      showStatus("", "");
      setCountdown(wait);
      return;
    }
    // Checked again here, in case messages were sent from another tab.
    const captcha = captchaNeeded();
    setNeedsCaptcha(captcha);
    if (captcha && !captchaToken) {
      showStatus("Please tick “I’m not a robot” below, then send again.", "error");
      return;
    }

    setIsSending(true);
    showStatus("", "");

    try {
      await emailjs.send(
        "service_s3eh3hi", // Existing EmailJS service ID
        captcha ? CAPTCHA_TEMPLATE_ID : "template_7i16ush", // Existing EmailJS template ID
        captcha ? { ...formData, "g-recaptcha-response": captchaToken } : formData, // Existing form field names
        "mnQpaviz3_3d37L_1", // Existing public key (safe to include in client code)
      );

      recordSend();
      setNeedsCaptcha(captchaNeeded());
      showStatus("Message sent successfully!", "success");
      setFormData({ name: "", email: "", message: "" });
    } catch (error) {
      // EmailJS returns status and text for most API failures. Preserve them
      // in the browser console so the real cause can be diagnosed.
      console.error("EmailJS contact form failed:", {
        status: error?.status ?? "unknown",
        text: error?.text || error?.message || "No details returned",
      });
      setStatus("Message could not be sent. Please use the email link below.");
      setStatusType("error");
    } finally {
      // Each CAPTCHA answer works once.
      setCaptchaToken("");
      setCaptchaRound((round) => round + 1);
      setIsSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="contact-form">
      <h4 className="pixel-text pixel-bold-title contact-title">Contact Me</h4>
      <div style={{ marginBottom: "1rem" }}>
        <input
          type="text"
          name="name"
          maxLength={LIMITS.name}
          placeholder="Your Name"
          value={formData.name}
          onChange={handleChange}
          required
          className="contact-input"
        />
      </div>
      <div style={{ marginBottom: "1rem" }}>
        <input
          type="email"
          name="email"
          maxLength={LIMITS.email}
          placeholder="Your Email"
          value={formData.email}
          onChange={handleChange}
          required
          className="contact-input"
        />
      </div>
      <div style={{ marginBottom: "1rem" }}>
        <textarea
          name="message"
          maxLength={LIMITS.message}
          placeholder="Your Message"
          value={formData.message}
          onChange={handleChange}
          required
          className="contact-textarea"
        />
        {/* Without this, a long pasted message would be cut off without warning. */}
        {formData.message.length >= LIMITS.message && (
          <p className="contact-status error">
            Message limit reached ({LIMITS.message.toLocaleString("en-US")} characters).
          </p>
        )}
      </div>
      {needsCaptcha && (
        <Recaptcha
          key={captchaRound}
          siteKey={RECAPTCHA_SITE_KEY}
          onToken={setCaptchaToken}
          onError={handleCaptchaError}
        />
      )}
      <div className="send-button-container">
        <button className="contact-button" type="submit" disabled={isSending}>
          {isSending ? "Sending..." : "Send Message"}
        </button>
      </div>

      {counting && (
        <p className="contact-status error" role="timer">
          Please wait {countdown} {countdown === 1 ? "second" : "seconds"} before sending another message.
        </p>
      )}

      {status && (
        <p className={`contact-status ${statusType}`} role="status" aria-live="polite">
          {status}
        </p>
      )}

      <div className="contact-fallback">
        <p>If the form does not work, you can contact me directly:</p>
        <p>
          Email: <a href="mailto:mingw.zhang123@gmail.com">mingw.zhang123@gmail.com</a>
        </p>
      </div>
    </form>
  );
};

export default ContactForm;
