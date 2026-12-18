import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/db/queries";
import { ContactForm } from "@/components/contact/ContactForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Support",
  description: "Reach Jaise Ho customer care for sizing advice, orders, exchanges, and collaborations.",
};

export default function ContactPage() {
  const settings = getSiteSettings();
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">
        Customer Care
      </p>
      <h1 className="mt-1 font-editorial text-4xl font-semibold text-[var(--color-plum)]">
        Contact Jaise Ho
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="rounded-3xl border border-[var(--color-border)] bg-white p-6 sm:p-8 lg:col-span-7">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--color-plum)]">
            Send Us a Message
          </h2>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Between sizes, checking an order, or have feedback? Write to us below.
          </p>
          <div className="mt-6">
            <ContactForm />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-3xl border border-[var(--color-border)] bg-white p-6">
            <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">
              Support Channels
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">Email</dt>
                <dd className="mt-0.5 font-medium text-[var(--color-charcoal)]">{settings.contact.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">Phone / WhatsApp</dt>
                <dd className="mt-0.5 font-medium text-[var(--color-charcoal)]">{settings.contact.phone}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">Support Hours</dt>
                <dd className="mt-0.5 font-medium text-[var(--color-charcoal)]">{settings.contact.supportHours}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">Location</dt>
                <dd className="mt-0.5 font-medium text-[var(--color-charcoal)]">{settings.contact.city}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
