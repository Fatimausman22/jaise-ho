"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CategoryRecord } from "@/lib/db/queries";

export function AdminCategoriesClient({ initialCategories }: { initialCategories: CategoryRecord[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [collectionType, setCollectionType] = useState<"western" | "festive" | "other">("other");
  const [msg, setMsg] = useState<string | null>(null);

  async function createCat(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, collectionType }),
    });
    const data = await res.json();
    if (!res.ok) setMsg(data.error || "Could not create category.");
    else {
      setName("");
      setDescription("");
      setMsg("Category added.");
      router.refresh();
    }
  }

  async function toggle(id: string, isActive: number) {
    await fetch("/api/admin/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive: !Boolean(isActive) }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-3xl font-semibold text-[var(--color-plum)]">Categories</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-white p-6">
          {initialCategories.map((c) => (
            <div key={c.id} className="flex items-center justify-between rounded-xl border border-[var(--color-border)] p-3 text-sm">
              <div>
                <p className="font-semibold text-[var(--color-plum)]">{c.name}</p>
                <p className="text-xs text-[var(--color-muted)]">/{c.slug} · {c.collection_type}</p>
              </div>
              <button
                type="button"
                onClick={() => toggle(c.id, c.is_active)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  c.is_active ? "bg-emerald-100 text-emerald-900" : "bg-neutral-200 text-neutral-700"
                }`}
              >
                {c.is_active ? "Active" : "Hidden"}
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={createCat} className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-white p-6 text-sm">
          <h2 className="font-editorial text-xl font-semibold text-[var(--color-plum)]">Add Category</h2>
          <input required placeholder="Category Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-[var(--color-border)] px-3 py-2" />
          <select value={collectionType} onChange={(e) => setCollectionType(e.target.value as "western" | "festive" | "other")} className="w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2">
            <option value="western">Western</option>
            <option value="festive">Festive</option>
            <option value="other">Other</option>
          </select>
          <textarea rows={2} placeholder="Short description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-xl border border-[var(--color-border)] px-3 py-2" />
          <button type="submit" className="rounded-full bg-[var(--color-plum)] px-6 py-2.5 text-xs font-semibold text-white">Create Category</button>
          {msg && <p className="text-xs text-emerald-800">{msg}</p>}
        </form>
      </div>
    </div>
  );
}
