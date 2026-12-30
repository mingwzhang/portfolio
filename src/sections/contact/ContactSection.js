import React from "react";
import SectionHeading from "../../shared/SectionHeading";
import ContactForm from "./ContactForm";

export default function ContactSection() {
  return (
    <section
      id="contact"
      className="portfolio-section portfolio-contact-section"
      aria-labelledby="portfolio-contact-heading"
    >
      {/* Side by side in a wide panel: how to reach me on the left, the form on the right. */}
      <div className="portfolio-contact-layout">
        <div className="portfolio-contact-info">
          <SectionHeading
            kicker="05 / GET IN TOUCH"
            id="portfolio-contact-heading"
            title="Contact"
            intro="Feel free to reach out about software engineering, gameplay development, or collaboration."
          />
          <div className="portfolio-contact-actions">
            <a href="mailto:mingw.zhang123@gmail.com" className="portfolio-action">
              Email
            </a>
            <a
              href="https://www.linkedin.com/in/mingwei-zhang1/"
              className="portfolio-action"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
          </div>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
