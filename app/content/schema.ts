// Content schemas. Each editable section of the site is described once here, and that description drives three things:
// the admin's form, the check the server runs before saving, and the fallback the site uses before Shopify answers.

export type Field =
  | { type: "text" | "textarea" | "html" | "image" | "url"; key: string; label: string; help?: string; optional?: boolean }
  | { type: "number"; key: string; label: string; help?: string; optional?: boolean }
  | { type: "boolean"; key: string; label: string; help?: string; optional?: boolean }
  | { type: "select"; key: string; label: string; options: string[]; help?: string; optional?: boolean }
  | { type: "list"; key: string; label: string; item: Field[]; itemLabel?: string; help?: string; max?: number }
  | { type: "strings"; key: string; label: string; help?: string; max?: number }
  // A nested object. An optional group can be switched off entirely, which saves it as null.
  | { type: "group"; key: string; label: string; fields: Field[]; help?: string; optional?: boolean };

export type Section<T = Record<string, unknown>> = {
  key: string; // also the Shopify metaobject handle
  title: string;
  group: string;
  description?: string;
  fields: Field[];
  defaults: T;
};

export const LIMITS = { text: 300, textarea: 3000, html: 60000, url: 500, list: 60 };

// Checks a value against fields and returns a cleaned copy holding only known keys. Throws on the first problem, with
// a message the admin can show next to the form.
export function validate(fields: Field[], input: unknown, path = ""): Record<string, unknown> {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error(`${path || "Content"} must be an object.`);
  const source = input as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const field of fields) {
    const where = path ? `${path} › ${field.label}` : field.label;
    const value = source[field.key];
    switch (field.type) {
      case "text":
      case "textarea":
      case "html":
      case "image":
      case "url": {
        if (value === undefined || value === null || value === "") {
          if (!field.optional && field.type !== "image" && field.type !== "url") throw new Error(`${where} is required.`);
          out[field.key] = "";
          break;
        }
        if (typeof value !== "string") throw new Error(`${where} must be text.`);
        const max = field.type === "image" ? LIMITS.url : LIMITS[field.type];
        if (value.length > max) throw new Error(`${where} is too long (max ${max} characters).`);
        if ((field.type === "image" || field.type === "url") && !/^(https:\/\/|\/|#|mailto:|tel:)/.test(value)) {
          throw new Error(`${where} must be a link starting with https://, / or #.`);
        }
        out[field.key] = value;
        break;
      }
      case "number": {
        if (value === undefined || value === null || value === "") {
          if (!field.optional) throw new Error(`${where} is required.`);
          out[field.key] = null;
          break;
        }
        const n = Number(value);
        if (!Number.isFinite(n)) throw new Error(`${where} must be a number.`);
        out[field.key] = n;
        break;
      }
      case "boolean":
        out[field.key] = value === true;
        break;
      case "select":
        if (typeof value !== "string" || !field.options.includes(value)) throw new Error(`${where} must be one of ${field.options.join(", ")}.`);
        out[field.key] = value;
        break;
      case "strings": {
        const list = value ?? [];
        if (!Array.isArray(list) || list.some((s) => typeof s !== "string" || s.length > LIMITS.textarea)) {
          throw new Error(`${where} must be a list of short texts.`);
        }
        if (list.length > (field.max ?? LIMITS.list)) throw new Error(`${where} has too many items.`);
        out[field.key] = list.filter((s) => s.trim() !== "");
        break;
      }
      case "group":
        if ((value === null || value === undefined) && field.optional) {
          out[field.key] = null;
          break;
        }
        out[field.key] = validate(field.fields, value, where);
        break;
      case "list": {
        const list = value ?? [];
        if (!Array.isArray(list)) throw new Error(`${where} must be a list.`);
        if (list.length > (field.max ?? LIMITS.list)) throw new Error(`${where} has too many items.`);
        out[field.key] = list.map((item, i) => validate(field.item, item, `${where} ${i + 1}`));
        break;
      }
    }
  }
  return out;
}

// Saved content may predate a field that was added later. Missing keys take the default, so old data still renders.
export function withDefaults<T>(defaults: T, saved: unknown): T {
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return defaults;
  return { ...defaults, ...(saved as Partial<T>) };
}
