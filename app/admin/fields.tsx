// Form controls generated from a content schema. Each control edits one value and reports a new copy upward.
import { useId, useState, type ReactNode } from "react";
import type { Field } from "../content/schema";
import { uploadImage } from "./api";

type Obj = Record<string, unknown>;

const INPUT =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink outline-none transition-colors focus:border-ink";
const SMALL_BUTTON =
  "cursor-pointer rounded-full border border-line bg-white px-3 py-1.5 text-[13px] font-semibold text-ink transition-colors hover:bg-frost disabled:cursor-not-allowed disabled:opacity-40";

// A blank value for a new list item.
export function emptyValue(fields: Field[]): Obj {
  const out: Obj = {};
  for (const f of fields) {
    if (f.type === "list" || f.type === "strings") out[f.key] = [];
    else if (f.type === "boolean") out[f.key] = false;
    else if (f.type === "number") out[f.key] = null;
    else if (f.type === "select") out[f.key] = f.options[0];
    else if (f.type === "group") out[f.key] = f.optional ? null : emptyValue(f.fields);
    else out[f.key] = "";
  }
  return out;
}

function Label({ field, htmlFor, children }: { field: Field; htmlFor?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="text-[13px] font-semibold text-ink">
        {field.label}
        {"optional" in field && field.optional && <span className="font-normal text-ink-muted"> (optional)</span>}
      </label>
      {field.help && <span className="text-xs leading-[1.45] text-ink-muted">{field.help}</span>}
      {children}
    </div>
  );
}

function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function ImageInput({ field, value, onChange }: { field: Field; value: string; onChange: (v: string) => void }) {
  const id = useId();
  const [stage, setStage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      onChange(await uploadImage(file, setStage));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setStage(null);
    }
  };
  return (
    <Label field={field} htmlFor={id}>
      <div className="flex items-start gap-3">
        <div className="relative h-20 w-28 flex-none overflow-hidden rounded-xl border border-line bg-frost">
          {value ? <img src={value} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <span className="absolute inset-0 flex items-center justify-center text-xs text-ink-muted">No image</span>}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <input id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://… or /assets/…" className={INPUT} />
          <div className="flex flex-wrap items-center gap-2">
            <label className={`${SMALL_BUTTON} inline-flex items-center`}>
              {stage ? `${stage}…` : "Upload image"}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={stage !== null} onChange={(e) => void pick(e.target.files?.[0])} />
            </label>
            {value && (
              <button type="button" className={SMALL_BUTTON} onClick={() => onChange("")}>
                Remove
              </button>
            )}
          </div>
          {error && <span role="alert" className="text-xs text-[#b42318]">{error}</span>}
        </div>
      </div>
    </Label>
  );
}

function HtmlInput({ field, value, onChange }: { field: Field; value: string; onChange: (v: string) => void }) {
  const id = useId();
  const [preview, setPreview] = useState(false);
  return (
    <Label field={field} htmlFor={id}>
      <div className="flex gap-2 pb-1">
        <button type="button" className={SMALL_BUTTON} disabled={!preview} onClick={() => setPreview(false)}>
          Edit HTML
        </button>
        <button type="button" className={SMALL_BUTTON} disabled={preview} onClick={() => setPreview(true)}>
          Preview
        </button>
      </div>
      {preview ? (
        // Admin-authored HTML, shown only to the signed-in admin who wrote it. The site renders the same markup.
        <div className="prose-admin max-h-[520px] overflow-auto rounded-xl border border-line bg-white p-5 text-[15px] leading-[1.7]" dangerouslySetInnerHTML={{ __html: value }} />
      ) : (
        <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} rows={16} className={`${INPUT} font-mono text-[13px] leading-[1.6]`} />
      )}
    </Label>
  );
}

function StringsInput({ field, value, onChange }: { field: Field & { type: "strings" }; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <Label field={field}>
      <div className="flex flex-col gap-2">
        {value.map((s, i) => (
          <div key={i} className="flex gap-2">
            <textarea
              value={s}
              rows={Math.min(6, Math.max(1, Math.ceil(s.length / 70)))}
              onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))}
              className={`${INPUT} resize-y`}
            />
            <div className="flex flex-none flex-col gap-1">
              <button type="button" aria-label="Move up" className={SMALL_BUTTON} disabled={i === 0} onClick={() => onChange(move(value, i, i - 1))}>
                ↑
              </button>
              <button type="button" aria-label="Remove" className={SMALL_BUTTON} onClick={() => onChange(value.filter((_, j) => j !== i))}>
                ×
              </button>
            </div>
          </div>
        ))}
        <button type="button" className={`${SMALL_BUTTON} self-start`} disabled={value.length >= (field.max ?? 60)} onClick={() => onChange([...value, ""])}>
          + Add
        </button>
      </div>
    </Label>
  );
}

function ListInput({ field, value, onChange }: { field: Field & { type: "list" }; value: Obj[]; onChange: (v: Obj[]) => void }) {
  const [open, setOpen] = useState<number | null>(value.length === 1 ? 0 : null);
  const titleOf = (item: Obj, i: number) => {
    const raw = field.itemLabel ? String(item[field.itemLabel] ?? "") : "";
    return raw.trim() ? raw : `Item ${i + 1}`;
  };
  return (
    <Label field={field}>
      <div className="flex flex-col gap-2">
        {value.map((item, i) => (
          <div key={i} className="rounded-2xl border border-line bg-mist">
            <div className="flex items-center gap-2 px-3 py-2">
              <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 border-0 bg-transparent p-1 text-left text-sm font-semibold text-ink">
                <span className="text-ink-muted">{open === i ? "▾" : "▸"}</span>
                <span className="truncate">{titleOf(item, i)}</span>
              </button>
              <button type="button" aria-label="Move up" className={SMALL_BUTTON} disabled={i === 0} onClick={() => onChange(move(value, i, i - 1))}>
                ↑
              </button>
              <button type="button" aria-label="Move down" className={SMALL_BUTTON} disabled={i === value.length - 1} onClick={() => onChange(move(value, i, i + 1))}>
                ↓
              </button>
              <button
                type="button"
                className={SMALL_BUTTON}
                onClick={() => {
                  if (window.confirm(`Remove “${titleOf(item, i)}”?`)) onChange(value.filter((_, j) => j !== i));
                }}
              >
                Remove
              </button>
            </div>
            {open === i && (
              <div className="flex flex-col gap-4 border-t border-line bg-white px-4 py-4">
                <Fields fields={field.item} value={item} onChange={(next) => onChange(value.map((x, j) => (j === i ? next : x)))} />
              </div>
            )}
          </div>
        ))}
        <button
          type="button"
          className={`${SMALL_BUTTON} self-start`}
          disabled={value.length >= (field.max ?? 60)}
          onClick={() => {
            onChange([...value, emptyValue(field.item)]);
            setOpen(value.length);
          }}
        >
          + Add {field.label.toLowerCase().replace(/s$/, "")}
        </button>
      </div>
    </Label>
  );
}

function FieldInput({ field, value, onChange }: { field: Field; value: unknown; onChange: (v: unknown) => void }) {
  const id = useId();
  switch (field.type) {
    case "text":
    case "url":
      return (
        <Label field={field} htmlFor={id}>
          <input id={id} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} className={INPUT} />
        </Label>
      );
    case "textarea":
      return (
        <Label field={field} htmlFor={id}>
          <textarea id={id} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} rows={Math.min(10, Math.max(3, Math.ceil(String(value ?? "").length / 80)))} className={`${INPUT} resize-y leading-[1.55]`} />
        </Label>
      );
    case "html":
      return <HtmlInput field={field} value={String(value ?? "")} onChange={onChange} />;
    case "image":
      return <ImageInput field={field} value={String(value ?? "")} onChange={onChange} />;
    case "number":
      return (
        <Label field={field} htmlFor={id}>
          <input id={id} type="number" value={value === null || value === undefined ? "" : String(value)} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} className={`${INPUT} max-w-[200px]`} />
        </Label>
      );
    case "boolean":
      return (
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-ink">
          <input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[#26497a]" />
          {field.label}
        </label>
      );
    case "select":
      return (
        <Label field={field} htmlFor={id}>
          <select id={id} value={String(value ?? field.options[0])} onChange={(e) => onChange(e.target.value)} className={`${INPUT} max-w-[320px]`}>
            {field.options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </Label>
      );
    case "strings":
      return <StringsInput field={field} value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} />;
    case "list":
      return <ListInput field={field} value={Array.isArray(value) ? (value as Obj[]) : []} onChange={onChange} />;
    case "group": {
      const on = value !== null && value !== undefined;
      return (
        <fieldset className="m-0 flex flex-col gap-4 rounded-2xl border border-line p-4">
          <legend className="px-1.5 text-[13px] font-bold tracking-[0.06em] text-ink uppercase">{field.label}</legend>
          {field.help && <span className="-mt-2 text-xs text-ink-muted">{field.help}</span>}
          {field.optional && (
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-ink">
              <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked ? emptyValue(field.fields) : null)} className="h-4 w-4 accent-[#26497a]" />
              Show this section
            </label>
          )}
          {on && <Fields fields={field.fields} value={value as Obj} onChange={onChange} />}
        </fieldset>
      );
    }
  }
}

export function Fields({ fields, value, onChange }: { fields: Field[]; value: Obj; onChange: (v: Obj) => void }) {
  return (
    <>
      {fields.map((field) => (
        <FieldInput key={field.key} field={field} value={value?.[field.key]} onChange={(v) => onChange({ ...value, [field.key]: v })} />
      ))}
    </>
  );
}
