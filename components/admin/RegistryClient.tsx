"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { GiftCategory, GiftItem } from "@/lib/types";
import {
  giftCategorySchema,
  registryItemSchema,
  type GiftCategoryValues,
  type RegistryItemValues,
} from "@/lib/schemas";
import { formatNaira } from "@/lib/utils";
import { ConfirmModal } from "@/components/ConfirmModal";
import { StatusBadge } from "./StatusBadge";

const FALLBACK_CATEGORIES = [
  "Kitchen",
  "Home",
  "Bedding",
  "Appliances",
  "Personal",
  "Others",
];

export type RegistryAdminItem = GiftItem & {
  reservedBy?: {
    id: string;
    giver_name: string;
    giver_phone: string;
  } | null;
};

type ConfirmDialogState =
  | { kind: "add_category"; values: GiftCategoryValues }
  | { kind: "delete_category"; category: GiftCategory }
  | { kind: "save_item"; values: RegistryItemValues }
  | { kind: "release_item"; item: RegistryAdminItem }
  | { kind: "delete_item"; item: RegistryAdminItem };

export function RegistryClient({
  items,
  initialCategories,
}: {
  items: RegistryAdminItem[];
  initialCategories: GiftCategory[];
}) {
  const router = useRouter();
  const [categories, setCategories] =
    useState<GiftCategory[]>(initialCategories);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [catError, setCatError] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmDialogState | null>(
    null
  );

  const categoryOptions = useMemo(() => {
    const names =
      categories.length > 0
        ? categories.map((c) => c.name)
        : FALLBACK_CATEGORIES;
    const seen = new Set(names.map((n) => n.toLowerCase()));
    const merged = [...names];
    for (const item of items) {
      const cat = item.category?.trim();
      if (cat && !seen.has(cat.toLowerCase())) {
        seen.add(cat.toLowerCase());
        merged.push(cat);
      }
    }
    return merged;
  }, [categories, items]);

  const defaultCategory = categoryOptions[0] || "Others";

  const {
    register: registerCat,
    handleSubmit: handleCatSubmit,
    reset: resetCat,
    formState: { errors: catErrors },
  } = useForm<GiftCategoryValues>({
    resolver: zodResolver(giftCategorySchema),
    defaultValues: { name: "" },
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<RegistryItemValues>({
    resolver: zodResolver(registryItemSchema),
    defaultValues: {
      title: "",
      category: defaultCategory,
      priceEstimate: "",
      description: "",
    },
  });

  const resetForm = () => {
    setEditingId(null);
    setImageUrl("");
    setImageFile(null);
    setServerError(null);
    reset({
      title: "",
      category: categoryOptions[0] || "Others",
      priceEstimate: "",
      description: "",
    });
  };

  const startEdit = (item: RegistryAdminItem) => {
    setEditingId(item.id);
    setImageUrl(item.image_url || "");
    setImageFile(null);
    setServerError(null);
    reset({
      title: item.title,
      category: item.category?.trim() || defaultCategory,
      priceEstimate: item.price_estimate ? String(item.price_estimate) : "",
      description: item.description || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const executeConfirm = async () => {
    if (!confirmState) return;
    setBusy(true);

    try {
      if (confirmState.kind === "add_category") {
        setCatError(null);
        const res = await fetch("/api/admin/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(confirmState.values),
        });
        const data = await res.json();
        if (!res.ok) {
          setCatError(data.error || "Could not create category.");
          setConfirmState(null);
          return;
        }
        if (data.category) {
          setCategories((prev) => [...prev, data.category as GiftCategory]);
          setValue("category", data.category.name, { shouldValidate: true });
        }
        resetCat({ name: "" });
        setConfirmState(null);
        router.refresh();
      } else if (confirmState.kind === "delete_category") {
        setCatError(null);
        const res = await fetch(
          `/api/admin/categories?id=${encodeURIComponent(confirmState.category.id)}`,
          { method: "DELETE" }
        );
        const data = await res.json();
        if (!res.ok) {
          setCatError(data.error || "Could not remove category.");
          setConfirmState(null);
          return;
        }
        setCategories((prev) =>
          prev.filter((c) => c.id !== confirmState.category.id)
        );
        setConfirmState(null);
        router.refresh();
      } else if (confirmState.kind === "save_item") {
        setServerError(null);
        const values = confirmState.values;
        const formData = new FormData();
        if (editingId) formData.append("id", editingId);
        formData.append("title", values.title);
        formData.append("description", values.description);
        formData.append("category", values.category);
        formData.append("priceEstimate", values.priceEstimate);
        formData.append("imageUrl", imageUrl.trim());
        if (imageFile) formData.append("image", imageFile);

        const res = await fetch("/api/admin/registry", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          setServerError(data.error || "Could not save item.");
          setConfirmState(null);
          return;
        }
        setConfirmState(null);
        resetForm();
        router.refresh();
      } else if (confirmState.kind === "release_item") {
        const res = await fetch("/api/admin/registry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "release",
            itemId: confirmState.item.id,
          }),
        });
        setConfirmState(null);
        if (res.ok) router.refresh();
      } else if (confirmState.kind === "delete_item") {
        const res = await fetch(
          `/api/admin/registry?id=${encodeURIComponent(confirmState.item.id)}`,
          { method: "DELETE" }
        );
        setConfirmState(null);
        if (res.ok) router.refresh();
      }
    } catch {
      setServerError("Network error. Please try again.");
      setConfirmState(null);
    } finally {
      setBusy(false);
    }
  };

  const confirmModalCopy = (() => {
    if (!confirmState) {
      return {
        title: "",
        description: "",
        confirmLabel: "Confirm",
        variant: "primary" as const,
      };
    }
    switch (confirmState.kind) {
      case "add_category":
        return {
          title: "Add Gift Category?",
          description: `Add "${confirmState.values.name}" to your gift registry categories? Guests will see it as a filter on the Gifts page.`,
          confirmLabel: "Add Category",
          variant: "primary" as const,
        };
      case "delete_category":
        return {
          title: "Remove Category?",
          description: `Remove "${confirmState.category.name}" from the category list? Existing items will keep their current label.`,
          confirmLabel: "Remove Category",
          variant: "danger" as const,
        };
      case "save_item":
        return {
          title: editingId ? "Update Gift Item?" : "Add Gift Item?",
          description: editingId
            ? `Save updates to "${confirmState.values.title}" in the ${confirmState.values.category} category?`
            : `Add "${confirmState.values.title}" (${confirmState.values.category}) to the public gift registry?`,
          confirmLabel: editingId ? "Update Item" : "Add Item",
          variant: "primary" as const,
        };
      case "release_item":
        return {
          title: "Release Reservation?",
          description: `Release the active reservation for "${confirmState.item.title}"? This cancels the pledge and makes the item Available again.`,
          confirmLabel: "Release",
          variant: "danger" as const,
        };
      case "delete_item":
        return {
          title: "Delete Gift Item?",
          description: `Permanently delete "${confirmState.item.title}" and any linked pledges? This cannot be undone.`,
          confirmLabel: "Delete Item",
          variant: "danger" as const,
        };
    }
  })();

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-5 py-8 sm:px-8">
      <div>
        <h1 className="font-display text-[28px] text-plum md:text-[36px]">
          Manage Gift Registry
        </h1>
        <p className="mt-1 text-[14px] text-lilac">
          Create gift categories, add or edit registry items, and release
          reservations if needed.
        </p>
      </div>

      {/* Gift Categories Manager */}
      <section
        style={{ boxShadow: "var(--shadow-card)" }}
        className="rounded-[20px] border border-petal bg-white p-6"
      >
        <h2 className="font-display text-[20px] text-plum">Gift Categories</h2>
        <p className="mt-1 text-[13px] text-lilac">
          Add custom categories (e.g. Washing, Clothing Material) — they save to
          Supabase and appear on the public Gifts page immediately.
        </p>

        <form
          onSubmit={handleCatSubmit((values) =>
            setConfirmState({ kind: "add_category", values })
          )}
          noValidate
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start"
        >
          <div className="flex-1">
            <input
              type="text"
              {...registerCat("name")}
              placeholder="e.g. Washing, Clothing Material..."
              className="w-full rounded-xl border border-petal bg-porcelain px-3.5 py-2.5 text-[13px] outline-none focus:border-plum"
            />
            {catErrors.name && (
              <p className="mt-1 text-[12px] text-plum-deep">
                {catErrors.name.message}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={busy}
            style={{ background: "var(--grad-button)" }}
            className="cursor-pointer rounded-full px-6 py-2.5 text-[12px] font-semibold tracking-wider text-porcelain uppercase disabled:opacity-50"
          >
            Add Category
          </button>
        </form>

        {catError && (
          <p className="mt-3 rounded-xl bg-mist px-4 py-2 text-[13px] font-medium text-plum-deep">
            {catError}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {categories.length === 0 ? (
            <span className="text-[12px] text-lilac">
              Using default categories until you add or seed{" "}
              <code>gift_categories</code> in Supabase.
            </span>
          ) : (
            categories.map((cat) => (
              <span
                key={cat.id}
                className="inline-flex items-center gap-2 rounded-full border border-petal bg-porcelain px-3.5 py-1.5 text-[12px] font-semibold text-plum"
              >
                <span>{cat.name}</span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    setConfirmState({ kind: "delete_category", category: cat })
                  }
                  aria-label={`Remove ${cat.name} category`}
                  className="cursor-pointer text-lilac hover:text-berry"
                >
                  ×
                </button>
              </span>
            ))
          )}
        </div>
      </section>

      {/* Add / Edit Item Form */}
      <form
        onSubmit={handleSubmit((values) =>
          setConfirmState({ kind: "save_item", values })
        )}
        noValidate
        style={{ boxShadow: "var(--shadow-card)" }}
        className="rounded-[20px] border border-petal bg-white p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[20px] text-plum">
            {editingId ? "Edit Gift Item" : "Add New Gift Item"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="cursor-pointer text-[12px] font-semibold text-lilac underline"
            >
              Cancel edit
            </button>
          )}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold tracking-wider text-lilac uppercase">
              Title *
            </label>
            <input
              type="text"
              {...register("title")}
              placeholder="e.g. Air Fryer (6L)"
              className="mt-1.5 w-full rounded-xl border border-petal bg-porcelain px-3.5 py-2.5 text-[13px] outline-none focus:border-plum"
            />
            {errors.title && (
              <p className="mt-1 text-[12px] text-plum-deep">
                {errors.title.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-semibold tracking-wider text-lilac uppercase">
              Category
            </label>
            <select
              {...register("category")}
              className="mt-1.5 w-full rounded-xl border border-petal bg-porcelain px-3.5 py-2.5 text-[13px] outline-none focus:border-plum"
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-[12px] text-plum-deep">
                {errors.category.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-semibold tracking-wider text-lilac uppercase">
              Est. Price (₦)
            </label>
            <input
              type="number"
              min="0"
              {...register("priceEstimate")}
              placeholder="e.g. 85000"
              className="mt-1.5 w-full rounded-xl border border-petal bg-porcelain px-3.5 py-2.5 text-[13px] outline-none focus:border-plum"
            />
            {errors.priceEstimate && (
              <p className="mt-1 text-[12px] text-plum-deep">
                {errors.priceEstimate.message}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-semibold tracking-wider text-lilac uppercase">
              Short Description
            </label>
            <input
              type="text"
              {...register("description")}
              placeholder="Preferred size, color, or brand..."
              className="mt-1.5 w-full rounded-xl border border-petal bg-porcelain px-3.5 py-2.5 text-[13px] outline-none focus:border-plum"
            />
            {errors.description && (
              <p className="mt-1 text-[12px] text-plum-deep">
                {errors.description.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-semibold tracking-wider text-lilac uppercase">
              Upload Image (JPG/PNG/WebP, max 5 MB)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="mt-1.5 block w-full cursor-pointer rounded-xl border border-dashed border-petal bg-porcelain px-3 py-2 text-[12px] text-lilac"
            />
          </div>
        </div>

        {serverError && (
          <p className="mt-3 rounded-xl bg-mist px-4 py-2 text-[13px] font-medium text-plum-deep">
            {serverError}
          </p>
        )}

        <div className="mt-5">
          <button
            type="submit"
            disabled={busy}
            style={{ background: "var(--grad-button)" }}
            className="cursor-pointer rounded-full px-6 py-2.5 text-[12px] font-semibold tracking-wider text-porcelain uppercase disabled:opacity-50"
          >
            {editingId ? "Update Gift Item" : "Add Gift Item"}
          </button>
        </div>
      </form>

      {/* Items List */}
      {items.length === 0 ? (
        <div
          style={{ boxShadow: "var(--shadow-card)" }}
          className="rounded-[20px] border border-petal bg-white p-10 text-center text-[15px] text-lilac"
        >
          No registry items yet. Add your first gift item above.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              style={{ boxShadow: "var(--shadow-card)" }}
              className="flex flex-col overflow-hidden rounded-[20px] border border-petal bg-white"
            >
              {item.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="h-40 w-full object-cover"
                />
              )}
              <div className="flex flex-1 flex-col p-5 text-[13px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold tracking-wider text-lilac uppercase">
                    {item.category || "Others"}
                  </span>
                  <StatusBadge
                    variant={
                      item.status === "gifted"
                        ? "confirmed"
                        : item.status === "reserved"
                          ? "cancelled"
                          : "pending"
                    }
                    label={item.status}
                  />
                </div>
                <h3 className="mt-2 font-display text-[20px] text-plum">
                  {item.title}
                </h3>
                {item.price_estimate ? (
                  <p className="font-semibold text-rose">
                    {formatNaira(item.price_estimate)}
                  </p>
                ) : null}
                {item.description && (
                  <p className="mt-1 text-lilac">{item.description}</p>
                )}

                {item.reservedBy && (
                  <p className="mt-3 rounded-xl bg-porcelain px-3 py-2 text-[12px] text-plum-deep">
                    Reserved by{" "}
                    <span className="font-semibold">
                      {item.reservedBy.giver_name}
                    </span>{" "}
                    ({item.reservedBy.giver_phone})
                  </p>
                )}

                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="cursor-pointer rounded-full border border-petal px-3.5 py-1.5 text-[11px] font-semibold text-plum hover:bg-mist/50"
                  >
                    Edit
                  </button>
                  {item.status === "reserved" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        setConfirmState({ kind: "release_item", item })
                      }
                      className="cursor-pointer rounded-full border border-rose px-3.5 py-1.5 text-[11px] font-semibold text-rose hover:bg-mist/50"
                    >
                      Release Reservation
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      setConfirmState({ kind: "delete_item", item })
                    }
                    className="cursor-pointer rounded-full border border-sage-soft px-3.5 py-1.5 text-[11px] font-semibold text-lilac hover:text-berry"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        open={confirmState !== null}
        title={confirmModalCopy.title}
        description={confirmModalCopy.description}
        confirmLabel={confirmModalCopy.confirmLabel}
        variant={confirmModalCopy.variant}
        loading={busy}
        onConfirm={executeConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
