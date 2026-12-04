"use client";

import { motion, useReducedMotion } from "framer-motion";
import { WEDDING } from "@/lib/constants";
import { SectionDivider } from "./SectionDivider";

const COLOR_SWATCHES = [
  { name: "Lilac Mist", hex: "#F7E3FE" },
  { name: "Pale Periwinkle", hex: "#E0C3FB" },
  { name: "Royal Plum", hex: "#71588F" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Burgundy", hex: "#6E1E32" },
];

export function Details() {
  const prefersReduced = useReducedMotion();

  const cardVariants = {
    hidden: prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        delay: prefersReduced ? 0 : i * 0.12,
        ease: "easeOut" as const,
      },
    }),
  };

  return (
    <section
      id="details"
      aria-labelledby="details-heading"
      style={{ background: "var(--grad-section)" }}
      className="relative z-20 px-5 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="text-center"
        >
          <p className="font-sans text-[12px] font-medium tracking-[0.2em] text-lilac uppercase">
            Everything You Need
          </p>
          <h2
            id="details-heading"
            className="mt-2 font-display text-[28px] text-plum md:text-[44px]"
          >
            Wedding Details
          </h2>
          <SectionDivider />
        </motion.div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {/* When */}
          <motion.article
            custom={0}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={cardVariants}
            style={{ boxShadow: "var(--shadow-card)" }}
            className="rounded-[20px] border border-petal bg-white p-7 sm:p-8"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-mist text-rose">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </span>
              <h3 className="font-display text-[22px] text-plum">When</h3>
            </div>
            <p className="mt-4 font-body text-[20px] font-semibold text-berry">
              {WEDDING.dateFull}
            </p>
            <ul className="mt-3 space-y-1.5 font-body text-[18px] text-lilac">
              <li>
                <span className="font-semibold text-plum-deep">
                  &lsquo;Aqd &amp; Waleematun-Nikaah:
                </span>{" "}
                {WEDDING.times.aqd}
              </li>
              <li>
                <span className="font-semibold text-plum-deep">
                  Invited by the families of:
                </span>{" "}
                {WEDDING.families}
              </li>
            </ul>
          </motion.article>

          {/* Where + Embedded Google Maps */}
          <motion.article
            custom={1}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={cardVariants}
            style={{ boxShadow: "var(--shadow-card)" }}
            className="rounded-[20px] border border-petal bg-white p-7 sm:p-8"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-mist text-rose">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 21s-6-5.33-6-11a6 6 0 1 1 12 0c0 5.67-6 11-6 11z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
              </span>
              <h3 className="font-display text-[22px] text-plum">Where</h3>
            </div>
            <p className="mt-4 font-body text-[20px] font-semibold text-berry">
              {WEDDING.venue.name}
            </p>
            <p className="mt-1 font-body text-[18px] text-lilac">
              {WEDDING.venue.address}
            </p>

            <div className="mt-4 overflow-hidden rounded-2xl border border-petal/70 bg-porcelain">
              <iframe
                title="Google Map — Isa Williams Memorial High School Hall, Iponri, Lagos"
                src={WEDDING.venue.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-44 w-full border-0"
              />
            </div>

            <div className="mt-4">
              <a
                href={WEDDING.venue.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ background: "var(--grad-button)" }}
                className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-sans text-[12px] font-semibold tracking-[0.12em] text-porcelain uppercase transition-transform hover:-translate-y-0.5"
              >
                <span>Open in Google Maps</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </motion.article>

          {/* Dress Code / Colour Code */}
          <motion.article
            custom={2}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={cardVariants}
            style={{ boxShadow: "var(--shadow-card)" }}
            className="rounded-[20px] border border-petal bg-white p-7 sm:p-8"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-mist text-rose">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                </svg>
              </span>
              <h3 className="font-display text-[22px] text-plum">
                Colour Code
              </h3>
            </div>
            <ul className="mt-4 space-y-1.5 font-body text-[18px] text-berry">
              <li>
                <span className="font-semibold text-plum-deep">
                  Bride&rsquo;s Side:
                </span>{" "}
                {WEDDING.dressCode.bride}
              </li>
              <li>
                <span className="font-semibold text-plum-deep">
                  Groom&rsquo;s Side:
                </span>{" "}
                {WEDDING.dressCode.groom}
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-2.5">
              {COLOR_SWATCHES.map((swatch) => (
                <div
                  key={swatch.hex}
                  className="flex items-center gap-2 rounded-full border border-petal/70 bg-porcelain px-3 py-1.5"
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: swatch.hex }}
                    className="h-4 w-4 rounded-full border border-plum/25"
                  />
                  <span className="font-sans text-[11px] font-medium text-berry">
                    {swatch.name}
                  </span>
                </div>
              ))}
            </div>
          </motion.article>

          {/* Contacts */}
          <motion.article
            custom={3}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={cardVariants}
            style={{ boxShadow: "var(--shadow-card)" }}
            className="rounded-[20px] border border-petal bg-white p-7 sm:p-8"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-mist text-rose">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </span>
              <h3 className="font-display text-[22px] text-plum">
                Enquiries &amp; RSVP Contact
              </h3>
            </div>
            <div className="mt-4 space-y-3 font-body text-[18px]">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-porcelain px-4 py-3">
                <div>
                  <p className="font-sans text-[11px] font-semibold tracking-[0.15em] text-lilac uppercase">
                    Groom (Mustopha)
                  </p>
                  <p className="font-semibold text-berry">
                    {WEDDING.groom.phone}
                  </p>
                </div>
                <div className="flex gap-2">
                  <a
                    href={`tel:${WEDDING.groom.phone}`}
                    className="rounded-full border border-petal bg-white px-3.5 py-1.5 font-sans text-[11px] font-semibold tracking-wider text-plum uppercase hover:bg-mist/50"
                  >
                    Call
                  </a>
                  <a
                    href={`https://wa.me/${WEDDING.groom.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-plum px-3.5 py-1.5 font-sans text-[11px] font-semibold tracking-wider text-porcelain uppercase hover:bg-plum-deep"
                  >
                    WhatsApp
                  </a>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {WEDDING.groom.rsvp.map((contact) => (
                  <div
                    key={contact.phone}
                    className="flex items-center justify-between gap-2 rounded-xl bg-porcelain px-3.5 py-2.5"
                  >
                    <div>
                      <p className="font-sans text-[10px] font-semibold tracking-[0.14em] text-lilac uppercase">
                        RSVP · {contact.name}
                      </p>
                      <p className="text-[16px] font-semibold text-berry">
                        {contact.phone}
                      </p>
                    </div>
                    <a
                      href={`tel:${contact.phone}`}
                      className="rounded-full border border-petal bg-white px-3 py-1 font-sans text-[10px] font-semibold tracking-wider text-plum uppercase hover:bg-mist/50"
                    >
                      Call
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
