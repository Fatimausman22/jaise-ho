"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { SiteSettingsMap } from "@/lib/db/seed-data";
import { paisaToPKR, pkrToPaisa } from "@/lib/utils";

export function AdminSettingsClient({ settings }: { settings: SiteSettingsMap }) {
  const router = useRouter();
  const [announcement, setAnnouncement] = useState(settings.announcement);
  const [shippingFeePKR, setShippingFeePKR] = useState(paisaToPKR(settings.shipping.standardFeePaisa));
  const [freeThresholdPKR, setFreeThresholdPKR] = useState(
    paisaToPKR(settings.shipping.freeShippingThresholdPaisa)
  );
  const [estimatedDays, setEstimatedDays] = useState(settings.shipping.estimatedDaysText);
  const [tbypEnabled, setTbypEnabled] = useState(settings.tryBeforePay.enabled);
  const [tbypCitiesText, setTbypCitiesText] = useState(settings.tryBeforePay.eligibleCities.join(", "));
  const [tbypWindow, setTbypWindow] = useState(settings.tryBeforePay.tryWindowMinutes);
  const [tbypSummary, setTbypSummary] = useState(settings.tryBeforePay.policySummary);
  const [contact, setContact] = useState(settings.contact);
  const [policies, setPolicies] = useState(settings.policies);
  const [payments, setPayments] = useState(settings.payments);
  const [msg, setMsg] = useState<string | null>(null);

  async function saveSection(key: keyof SiteSettingsMap, value: Record<string, unknown>) {
    setMsg(null);
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
    if (res.ok) {
      setMsg(`Saved ${key} settings.`);
      router.refresh();
    } else {
      setMsg("Failed to save settings.");
    }
  }

  return (
    <div className="space-y-8 text-sm">
      <h1 className="font-editorial text-3xl font-semibold text-[var(--color-plum)]">
        Store Settings, Shipping &amp; Policies
      </h1>

      {msg && <div className="rounded-xl bg-emerald-50 p-3 text-emerald-900">{msg}</div>}

      {/* Announcement Bar */}
      <section className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-white p-6">
        <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">Homepage Announcement Bar</h2>
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={announcement.enabled} onChange={(e) => setAnnouncement({ ...announcement, enabled: e.target.checked })} />
          Show announcement bar
        </label>
        <input value={announcement.text} onChange={(e) => setAnnouncement({ ...announcement, text: e.target.value })} className="w-full rounded-xl border px-3 py-2" />
        <button type="button" onClick={() => saveSection("announcement", announcement)} className="rounded-full bg-[var(--color-plum)] px-5 py-2 text-xs font-semibold text-white">
          Save Announcement
        </button>
      </section>

      {/* Shipping & COD */}
      <section className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-white p-6">
        <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">Shipping &amp; COD (PKR)</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold uppercase text-[var(--color-muted)]">Standard Shipping Fee (PKR)</label>
            <input type="number" min={0} value={shippingFeePKR} onChange={(e) => setShippingFeePKR(Number(e.target.value))} className="mt-1 w-full rounded-xl border px-3 py-2" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-[var(--color-muted)]">Free Shipping Threshold (PKR)</label>
            <input type="number" min={0} value={freeThresholdPKR} onChange={(e) => setFreeThresholdPKR(Number(e.target.value))} className="mt-1 w-full rounded-xl border px-3 py-2" />
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold uppercase text-[var(--color-muted)]">Delivery Estimate Copy</label>
          <input value={estimatedDays} onChange={(e) => setEstimatedDays(e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2" />
        </div>
        <button
          type="button"
          onClick={() =>
            saveSection("shipping", {
              ...settings.shipping,
              standardFeePaisa: pkrToPaisa(shippingFeePKR),
              freeShippingThresholdPaisa: pkrToPaisa(freeThresholdPKR),
              estimatedDaysText: estimatedDays,
            })
          }
          className="rounded-full bg-[var(--color-plum)] px-5 py-2 text-xs font-semibold text-white"
        >
          Save Shipping Rules
        </button>
      </section>

      {/* Try Before You Pay Config */}
      <section className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-white p-6">
        <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">Try Before You Pay Configuration</h2>
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={tbypEnabled} onChange={(e) => setTbypEnabled(e.target.checked)} />
          Enable Try Before You Pay request option at checkout
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold uppercase text-[var(--color-muted)]">Eligible Cities (comma separated)</label>
            <input value={tbypCitiesText} onChange={(e) => setTbypCitiesText(e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-[var(--color-muted)]">Try-On Window (Minutes)</label>
            <input type="number" min={5} max={60} value={tbypWindow} onChange={(e) => setTbypWindow(Number(e.target.value))} className="mt-1 w-full rounded-xl border px-3 py-2" />
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold uppercase text-[var(--color-muted)]">Policy Summary</label>
          <textarea rows={3} value={tbypSummary} onChange={(e) => setTbypSummary(e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2" />
        </div>
        <button
          type="button"
          onClick={() =>
            saveSection("tryBeforePay", {
              ...settings.tryBeforePay,
              enabled: tbypEnabled,
              eligibleCities: tbypCitiesText.split(",").map((c) => c.trim()).filter(Boolean),
              tryWindowMinutes: tbypWindow,
              policySummary: tbypSummary,
            })
          }
          className="rounded-full bg-[var(--color-plum)] px-5 py-2 text-xs font-semibold text-white"
        >
          Save Try Before You Pay Settings
        </button>
      </section>

      {/* Payment Accounts (COD, JazzCash, EasyPaisa, Bank/Raast) */}
      <section className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-white p-6">
        <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">
          Payment Accounts (COD, JazzCash, EasyPaisa &amp; Bank / Raast)
        </h2>
        <div className="flex flex-wrap gap-4 text-xs">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={payments.codEnabled} onChange={(e) => setPayments({ ...payments, codEnabled: e.target.checked })} />
            COD
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={payments.jazzcashEnabled} onChange={(e) => setPayments({ ...payments, jazzcashEnabled: e.target.checked })} />
            JazzCash
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={payments.easypaisaEnabled} onChange={(e) => setPayments({ ...payments, easypaisaEnabled: e.target.checked })} />
            EasyPaisa
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={payments.bankTransferEnabled} onChange={(e) => setPayments({ ...payments, bankTransferEnabled: e.target.checked })} />
            Bank / Raast
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input value={payments.jazzcashAccountTitle} onChange={(e) => setPayments({ ...payments, jazzcashAccountTitle: e.target.value })} placeholder="JazzCash Account Title" className="rounded-xl border px-3 py-2" />
          <input value={payments.jazzcashNumber} onChange={(e) => setPayments({ ...payments, jazzcashNumber: e.target.value })} placeholder="JazzCash Mobile Number" className="rounded-xl border px-3 py-2" />
          <input value={payments.easypaisaAccountTitle} onChange={(e) => setPayments({ ...payments, easypaisaAccountTitle: e.target.value })} placeholder="EasyPaisa Account Title" className="rounded-xl border px-3 py-2" />
          <input value={payments.easypaisaNumber} onChange={(e) => setPayments({ ...payments, easypaisaNumber: e.target.value })} placeholder="EasyPaisa Mobile Number" className="rounded-xl border px-3 py-2" />
          <input value={payments.bankName} onChange={(e) => setPayments({ ...payments, bankName: e.target.value })} placeholder="Bank Name" className="rounded-xl border px-3 py-2" />
          <input value={payments.bankAccountTitle} onChange={(e) => setPayments({ ...payments, bankAccountTitle: e.target.value })} placeholder="Bank Account Title" className="rounded-xl border px-3 py-2" />
          <input value={payments.bankIban} onChange={(e) => setPayments({ ...payments, bankIban: e.target.value })} placeholder="IBAN / Raast ID" className="rounded-xl border px-3 py-2 sm:col-span-2" />
        </div>
        <button type="button" onClick={() => saveSection("payments", payments)} className="rounded-full bg-[var(--color-plum)] px-5 py-2 text-xs font-semibold text-white">
          Save Payment Accounts
        </button>
      </section>

      {/* Contact & Policies */}
      <section className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-white p-6">
        <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">Contact Details &amp; Draft Policies</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} placeholder="Support Email" className="rounded-xl border px-3 py-2" />
          <input value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} placeholder="Support Phone" className="rounded-xl border px-3 py-2" />
          <input value={contact.supportHours} onChange={(e) => setContact({ ...contact, supportHours: e.target.value })} placeholder="Support Hours" className="rounded-xl border px-3 py-2 sm:col-span-2" />
        </div>
        <button type="button" onClick={() => saveSection("contact", contact)} className="rounded-full bg-[var(--color-plum)] px-5 py-2 text-xs font-semibold text-white">
          Save Contact Info
        </button>

        <div className="space-y-2 border-t border-[var(--color-border)] pt-4">
          <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">Shipping &amp; Returns Draft Policy</label>
          <textarea rows={3} value={policies.shippingReturns} onChange={(e) => setPolicies({ ...policies, shippingReturns: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-xs" />
          <label className="block text-xs font-semibold uppercase text-[var(--color-muted)]">Privacy Draft Policy</label>
          <textarea rows={3} value={policies.privacy} onChange={(e) => setPolicies({ ...policies, privacy: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-xs" />
          <button type="button" onClick={() => saveSection("policies", policies)} className="rounded-full bg-[var(--color-plum)] px-5 py-2 text-xs font-semibold text-white">
            Save Policies
          </button>
        </div>
      </section>
    </div>
  );
}
