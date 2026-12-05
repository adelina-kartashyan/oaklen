"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { TextField } from "@/components/ui/TextField";
import { Checkbox } from "@/components/shop/FilterControls";
import { Dialog, ghostBtn, primaryBtn, pagePad, useToast } from "./accountKit";
import { Chip, DataPair, smallBtn as cardBtn, cardLift } from "./cardKit";
import { btn } from "@/components/ui/buttons";

// Figma "User dashboard_Address book" (desktop 1920, tablet 1200, mobile 390): address cards in a
// two-column grid (one column on the phone), the default card outlined in gold, and an
// "Add another address" slot.

type Address = {
  id: number;
  name: string;
  street: string;
  apt: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
};

const start: Address[] = [
  { id: 1, name: "Jerome Jones", street: "742 Evergreen Terrace", apt: "", city: "Los Angeles", state: "CA", zip: "90001", country: "United States", phone: "+1 (555) 214-8830" },
  { id: 2, name: "Jerome Jones", street: "1200 Ocean Ave", apt: "Suite 410", city: "Santa Monica", state: "CA", zip: "90401", country: "United States", phone: "+1 (555) 214-8830" },
  { id: 3, name: "Maya Jones", street: "58 Orange Grove Blvd", apt: "", city: "Pasadena", state: "CA", zip: "91105", country: "United States", phone: "+1 (555) 381-0927" },
];

const empty: Omit<Address, "id"> = { name: "", street: "", apt: "", city: "", state: "", zip: "", country: "United States", phone: "" };

export function AddressView() {
  const [list, setList] = useState(start);
  const [def, setDef] = useState(1);
  const [editing, setEditing] = useState<Address | "new" | null>(null);
  const [removing, setRemoving] = useState<Address | null>(null);
  const [leaving, setLeaving] = useState<number | null>(null);
  const { say, toast } = useToast();

  // Default first, then the rest in the order they were added.
  const sorted = [...list].sort((a, b) => (a.id === def ? -1 : b.id === def ? 1 : 0));

  return (
    <div className={pagePad}>
      <nav aria-label="Breadcrumb" className="hidden md:block">
        <ol className="flex flex-wrap items-center font-body text-base leading-6">
          {["Orders", "Shopping & History"].map((l) => (
            <li key={l} className="flex items-center">
              <Link href="/account/orders" className="text-border-input hover:text-text-primary hover:underline">
                {l}
              </Link>
              <span aria-hidden="true" className="px-1.5 text-text-primary">
                /
              </span>
            </li>
          ))}
          <li aria-current="page" className="font-medium text-text-primary">
            Address book
          </li>
        </ol>
      </nav>

      <header className="flex items-start justify-between gap-4 md:mt-10">
        <div>
          <h1 className="type-page text-text-primary">
            <span className="md:hidden">Address book</span>
            <span className="hidden md:inline">Address Book</span>
          </h1>
          <p className="mt-3 hidden font-body text-lg leading-6 text-text-secondary md:block">Manage your saved delivery addresses for faster checkout.</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="group inline-flex min-h-12 shrink-0 items-center gap-1 rounded-full border border-[rgb(166_162_158/0.82)] bg-white p-3 font-heading text-base text-text-secondary transition-colors hover:border-transparent hover:bg-[rgb(237_209_170/0.28)] hover:text-text-primary"
        >
          <Icon name="ab-plus" size={24} tint="currentColor" className="transition-transform duration-300 group-hover:rotate-90" />
          <span className="md:hidden">Add</span>
          <span className="hidden md:inline">Add address</span>
        </button>
      </header>

      <ul className="mt-4 grid grid-cols-1 gap-4 md:mt-10 md:grid-cols-2 md:gap-6">
        {sorted.map((a) => {
          const isDef = a.id === def;
          return (
            <li
              key={a.id}
              className={`flex flex-col rounded-2xl border bg-nav p-6 md:p-8 ${cardLift} ${
                leaving === a.id ? "scale-95 opacity-0" : "animate-[fade-in_300ms_ease-out]"
              } ${isDef ? "border-[rgb(153_116_61/0.45)]" : "border-[rgb(181_170_159/0.35)]"}`}
            >
              <div className="flex items-start gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[rgb(121_114_103/0.08)]">
                  <Icon name="ab-location" size={22} />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="flex flex-wrap items-center gap-2 font-heading text-lg leading-6 text-text-primary md:text-xl md:leading-7">
                    <span className="min-w-0 truncate">{a.name}</span>
                    {isDef && <Chip tone="ok">Default</Chip>}
                  </h2>
                  <p className="mt-0.5 font-body text-sm leading-5 text-text-secondary">{isDef ? "Used first at checkout" : "Saved for delivery"}</p>
                </div>
              </div>

              <dl className="mt-6 grid flex-1 grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-[1fr_auto]">
                <DataPair label="Address">
                  <address className="not-italic">
                    {a.street}
                    {a.apt && `, ${a.apt}`}
                    <br />
                    {a.city}, {a.state} {a.zip}
                    <br />
                    {a.country}
                  </address>
                </DataPair>
                <DataPair label="Phone">
                  <span className="whitespace-nowrap">{a.phone}</span>
                </DataPair>
              </dl>

              <div className="mt-6 flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => setEditing(a)} className={cardBtn} aria-label={`Edit address at ${a.street}`}>
                  <Icon name="ab-edit" size={18} tint="currentColor" />
                  Edit
                </button>
                {!isDef && (
                  <button
                    type="button"
                    onClick={() => {
                      setDef(a.id);
                      say("Default address updated");
                    }}
                    className={cardBtn}
                  >
                    Make default
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setRemoving(a)}
                  aria-label={`Delete address at ${a.street}`}
                  className="ml-auto inline-flex h-10 items-center rounded-full px-4 font-heading text-sm text-[#b42828] transition-colors hover:bg-[rgb(255_234_234/0.7)]"
                >
                  Delete
                </button>
              </div>
            </li>
          );
        })}

        <li className="max-md:hidden">
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="group flex size-full min-h-[280px] flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-[rgb(166_162_158/0.6)] p-6 transition-[border-color,background-color] duration-300 hover:border-text-accent hover:bg-[rgb(237_209_170/0.14)]"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-[rgb(121_114_103/0.08)] transition-[transform,background-color] duration-300 group-hover:scale-105">
              <Icon name="ab-plus" size={24} className="transition-transform duration-300 group-hover:rotate-90" />
            </span>
            <span className="mt-1 font-body text-lg leading-6 text-text-primary">Add another address</span>
            <span className="max-w-[224px] text-center font-body text-sm leading-[18px] text-[#6d6561]">Saved addresses make checkout quicker and easier.</span>
          </button>
        </li>
      </ul>

      {list.length === 0 && (
        <p className="mt-4 rounded-xl border border-dashed border-[rgb(181_170_159/0.65)] p-8 text-center font-body text-base text-text-secondary md:hidden">
          No saved addresses yet. Add one to check out faster.
        </p>
      )}

      {editing && (
        <AddressDialog
          initial={editing === "new" ? null : editing}
          isDefault={editing !== "new" && editing.id === def}
          first={list.length === 0}
          onClose={() => setEditing(null)}
          onSave={(a, makeDefault) => {
            if (editing === "new") {
              const id = Date.now();
              setList((l) => [...l, { ...a, id }]);
              if (makeDefault || list.length === 0) setDef(id);
              say("Address added");
            } else {
              setList((l) => l.map((x) => (x.id === editing.id ? { ...a, id: x.id } : x)));
              if (makeDefault) setDef(editing.id);
              say("Address updated");
            }
            setEditing(null);
          }}
        />
      )}

      {removing && (
        <Dialog
          title="Delete this address?"
          onClose={() => setRemoving(null)}
          icon={
            <span className="flex size-12 items-center justify-center rounded-xl bg-[rgb(255_234_234/0.56)]">
              <Icon name="ab-trash" size={24} />
            </span>
          }
        >
          <p className="mt-2 font-body text-base text-text-secondary">
            <strong className="font-medium text-text-primary">
              {removing.street}, {removing.city}
            </strong>{" "}
            will be removed from your address book.
            {removing.id === def && list.length > 1 ? " Your next saved address will become the default." : ""}
          </p>
          <div className="dlg-actions mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setRemoving(null)} className={`${ghostBtn} h-12`}>
              Keep it
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => {
                const id = removing.id;
                setRemoving(null);
                setLeaving(id);
                window.setTimeout(() => {
                  setList((l) => {
                    const next = l.filter((x) => x.id !== id);
                    if (id === def && next[0]) setDef(next[0].id);
                    return next;
                  });
                  setLeaving(null);
                }, 250);
                say("Address deleted");
              }}
              className={btn("destructive", "md")}
            >
              Delete address
            </button>
          </div>
        </Dialog>
      )}

      {toast}
    </div>
  );
}

function AddressDialog({
  initial,
  isDefault,
  first,
  onClose,
  onSave,
}: {
  initial: Address | null;
  isDefault: boolean;
  first: boolean;
  onClose: () => void;
  onSave: (a: Omit<Address, "id">, makeDefault: boolean) => void;
}) {
  const [f, setF] = useState<Omit<Address, "id">>(initial ? { ...initial } : empty);
  const [makeDefault, setMakeDefault] = useState(isDefault || first);
  const [tried, setTried] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF((o) => ({ ...o, [k]: v }));

  const errors: Partial<Record<keyof typeof f, string>> = {
    name: !f.name.trim() ? "Enter the recipient's name" : undefined,
    street: !f.street.trim() ? "Enter a street address" : undefined,
    city: !f.city.trim() ? "Enter a city" : undefined,
    state: !/^[A-Za-z]{2}$/.test(f.state.trim()) ? "Use 2 letters, like CA" : undefined,
    zip: !/^\d{5}(-\d{4})?$/.test(f.zip.trim()) ? "Enter a 5-digit ZIP" : undefined,
    phone: f.phone.replace(/\D/g, "").length < 10 ? "Enter a phone number for the courier" : undefined,
  };
  const valid = Object.values(errors).every((e) => !e);
  const err = (k: keyof typeof f) => (tried ? errors[k] : undefined);

  return (
    <Dialog title={initial ? "Edit address" : "Add an address"} onClose={onClose}>
      <form
        noValidate
        className="mt-5 flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (!valid) return;
          onSave({ ...f, state: f.state.trim().toUpperCase(), name: f.name.trim(), street: f.street.trim(), city: f.city.trim(), zip: f.zip.trim(), apt: f.apt.trim() }, makeDefault);
        }}
      >
        <TextField label="Full name" required value={f.name} onChange={set("name")} autoComplete="name" autoFocus error={err("name")} />
        <TextField label="Street address" required value={f.street} onChange={set("street")} autoComplete="address-line1" error={err("street")} />
        <TextField label="Apartment, suite" optional value={f.apt} onChange={set("apt")} autoComplete="address-line2" />
        <TextField label="City" required value={f.city} onChange={set("city")} autoComplete="address-level2" error={err("city")} />
        <div className="grid grid-cols-2 gap-3">
          <TextField label="State" required value={f.state} onChange={set("state")} autoComplete="address-level1" placeholder="CA" error={err("state")} />
          <TextField label="ZIP code" required value={f.zip} onChange={set("zip")} autoComplete="postal-code" inputMode="numeric" error={err("zip")} />
        </div>
        <TextField label="Phone" required type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" placeholder="+1 (555) 000-0000" error={err("phone")} />

        <label className={`group/row flex items-center gap-3 font-body text-base text-text-primary ${isDefault ? "cursor-default opacity-70" : "cursor-pointer"}`}>
          <input type="checkbox" className="sr-only" checked={makeDefault} disabled={isDefault} onChange={(e) => setMakeDefault(e.target.checked)} />
          <Checkbox checked={makeDefault} />
          {isDefault ? "This is your default address" : "Use as my default address"}
        </label>

        <div className="dlg-actions mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={`${ghostBtn} h-12`}>
            Cancel
          </button>
          <button type="submit" className={primaryBtn}>
            {initial ? "Save changes" : "Save address"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
