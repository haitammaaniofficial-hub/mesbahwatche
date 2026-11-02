"use client";

import { useState } from "react";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { cn } from "@/lib/cn";
import { ImageUpload } from "./image-upload";

export type Option = { value: string | number; label: string };

export interface FieldDef {
  name: string;
  label: string;
  type: "text" | "textarea" | "markdown" | "number" | "checkbox" | "select" | "datetime" | "image" | "tags" | "multiselect";
  options?: Option[];
  required?: boolean;
  hint?: string;
  wide?: boolean;
  folder?: string;
  placeholder?: string;
  nullable?: boolean;
}

type Values = Record<string, unknown>;

function TagsInput({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (v && !value.includes(v)) onChange([...value, v]);
    setDraft("");
  };
  return (
    <div className="flex min-h-12 flex-wrap items-center gap-1.5 border border-border bg-surface px-3 py-2">
      {value.map((t) => (
        <span key={t} className="flex items-center gap-1 bg-surface-2 px-2.5 py-1 text-xs">
          {t}
          <button type="button" onClick={() => onChange(value.filter((x) => x !== t))} aria-label={`Retirer ${t}`}>×</button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add();
          }
        }}
        onBlur={add}
        placeholder={placeholder ?? "Ajouter puis Entrée"}
        className="min-w-24 flex-1 bg-transparent text-sm outline-none"
      />
    </div>
  );
}

function MultiSelect({ value, onChange, options }: { value: (string | number)[]; onChange: (v: (string | number)[]) => void; options: Option[] }) {
  const [q, setQ] = useState("");
  const filtered = options.filter((o) => o.label.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="border border-border bg-surface">
      {options.length > 8 && <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrer…" className="w-full border-b border-border bg-transparent px-3 py-2 text-sm outline-none" />}
      <ul className="max-h-48 overflow-y-auto p-1.5">
        {filtered.map((o) => {
          const on = value.includes(o.value);
          return (
            <li key={o.value}>
              <label className={cn("flex cursor-pointer items-center gap-2 px-2 py-1.5 text-sm", on && "bg-surface-2")}>
                <input type="checkbox" checked={on} onChange={() => onChange(on ? value.filter((v) => v !== o.value) : [...value, o.value])} className="accent-[var(--accent)]" />
                {o.label}
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const toLocalInput = (v: unknown) => (typeof v === "string" && v ? v.slice(0, 16) : "");

export function FieldControl({ def, values, setValue, error }: { def: FieldDef; values: Values; setValue: (name: string, value: unknown) => void; error?: string }) {
  const v = values[def.name];

  if (def.type === "checkbox") {
    return <Checkbox label={def.label} checked={Boolean(v)} onChange={(e) => setValue(def.name, e.target.checked)} className={def.wide ? "sm:col-span-2" : undefined} />;
  }

  return (
    <Field label={def.label} required={def.required} error={error} hint={def.hint} className={def.wide || ["textarea", "markdown", "image", "multiselect"].includes(def.type) ? "sm:col-span-2" : undefined}>
      {(a) => {
        switch (def.type) {
          case "textarea":
          case "markdown":
            return <Textarea {...a} rows={def.type === "markdown" ? 12 : 3} value={(v as string) ?? ""} onChange={(e) => setValue(def.name, e.target.value)} className={def.type === "markdown" ? "font-mono text-xs" : undefined} placeholder={def.placeholder} />;
          case "number":
            return <Input {...a} type="number" step="any" value={v === null || v === undefined ? "" : String(v)} onChange={(e) => setValue(def.name, e.target.value === "" ? null : Number(e.target.value))} placeholder={def.placeholder} />;
          case "select":
            return (
              <Select {...a} value={v === null || v === undefined ? "" : String(v)} onChange={(e) => {
                const opt = def.options?.find((o) => String(o.value) === e.target.value);
                setValue(def.name, opt ? opt.value : null);
              }}>
                {(def.nullable || !def.required) && <option value="">—</option>}
                {def.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            );
          case "datetime":
            return <Input {...a} type="datetime-local" value={toLocalInput(v)} onChange={(e) => setValue(def.name, e.target.value || null)} />;
          case "image":
            return <ImageUpload value={v as string | null} onChange={(p) => setValue(def.name, p)} folder={def.folder ?? "banners"} label={def.label} />;
          case "tags":
            return <TagsInput value={(v as string[]) ?? []} onChange={(t) => setValue(def.name, t)} placeholder={def.placeholder} />;
          case "multiselect":
            return <MultiSelect value={(v as (string | number)[]) ?? []} onChange={(t) => setValue(def.name, t)} options={def.options ?? []} />;
          default:
            return <Input {...a} value={(v as string) ?? ""} onChange={(e) => setValue(def.name, e.target.value)} placeholder={def.placeholder} />;
        }
      }}
    </Field>
  );
}
