// The admin: sign in, pick something from the sidebar, edit it, save a draft, publish. Content lives in Shopify and the
// site reads the published copy on every page load, so a publish shows on the next visit without a rebuild.
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { ARTICLE_FIELDS, BATCH_FIELDS, POLICY_FIELDS, PRODUCT_FIELDS } from "../content/kinds";
import type { Field } from "../content/schema";
import { findSection } from "../content/sections";
import { PREVIEW_KEY } from "../lib/content";
import { ApiError, api, type Item, type Status } from "./api";
import { Fields } from "./fields";

const BUTTON =
  "cursor-pointer rounded-full border border-ink bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-frost disabled:cursor-not-allowed disabled:opacity-40";
const PRIMARY =
  "cursor-pointer rounded-full border-0 bg-ink px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ink-hover disabled:cursor-not-allowed disabled:opacity-40";

const GROUP_ORDER = ["Site-wide", "Home page", "Pages", "Products", "Articles", "Batch passports", "Policies"];

const STATUS: Record<Status, { label: string; className: string }> = {
  live: { label: "Live", className: "bg-[#e7f6ec] text-[#166534]" },
  draft: { label: "Unpublished changes", className: "bg-[#fff4e0] text-[#8a5300]" },
  unpublished: { label: "Not published", className: "bg-frost text-ink-muted" },
};

function fieldsFor(item: Item): Field[] {
  switch (item.kind) {
    case "section":
      return findSection(item.id)?.fields ?? [];
    case "batch":
      return BATCH_FIELDS;
    case "product":
      return PRODUCT_FIELDS;
    case "article":
      return ARTICLE_FIELDS;
    case "policy":
      return POLICY_FIELDS;
  }
}

const keyOf = (item: Pick<Item, "kind" | "id">) => `${item.kind}:${item.id}`;

// Where an item shows on the site, for the "View on site" link.
function sitePath(item: Item): string {
  switch (item.kind) {
    case "product":
      return `/products/${item.id}`;
    case "article":
      return `/science/${item.id}`;
    case "policy":
      return `/policies/${item.id}`;
    case "batch":
      return `/batch/${item.id.toUpperCase()}`;
    case "section":
      return { about: "/about", contact: "/contact", shop: "/shop", "not-found": "/this-page-does-not-exist" }[item.id] ?? "/";
  }
}

function Chip({ status }: { status: Status }) {
  const s = STATUS[status];
  return <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${s.className}`}>{s.label}</span>;
}

function SignIn({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.signIn(password);
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-5">
      <form onSubmit={submit} className="flex w-full max-w-[380px] flex-col gap-5 rounded-[28px] border border-line bg-white p-8 shadow-[0_32px_64px_-40px_rgba(27,54,93,0.35)]">
        <img src="/assets/vytae-logo-black.svg" alt="VYTAE" className="h-6 w-auto self-start" />
        <div className="flex flex-col gap-1.5">
          <h1 className="m-0 text-2xl font-normal tracking-[-0.02em]">Site admin</h1>
          <p className="m-0 text-sm text-ink-soft">Edit the copy, images and products on the VYTAE site.</p>
        </div>
        <label className="flex flex-col gap-1.5 text-[13px] font-semibold">
          Password
          <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-xl border border-line px-3.5 py-3 text-[15px] outline-none focus:border-ink" />
        </label>
        {error && (
          <p role="alert" className="m-0 text-sm text-[#b42318]">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className={PRIMARY}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}

function NewBatch({ batches, onCreated }: { batches: Item[]; onCreated: (id: string) => void }) {
  const [code, setCode] = useState("");
  const [from, setFrom] = useState(batches[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.createBatch(code.trim(), from || undefined);
      onCreated(code.trim().toLowerCase());
      setCode("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add the batch.");
    }
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-2 rounded-2xl border border-dashed border-line p-3">
      <span className="text-xs font-semibold text-ink">New batch passport</span>
      <input value={code} onChange={(e) => setCode(e.target.value)} required placeholder="Batch code, e.g. MBGNL102607A" className="rounded-lg border border-line px-2.5 py-2 text-[13px] outline-none focus:border-ink" />
      {batches.length > 0 && (
        <select value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-line px-2 py-2 text-[13px]">
          <option value="">Start empty</option>
          {batches.map((b) => (
            <option key={b.id} value={b.id}>
              Copy {b.title}
            </option>
          ))}
        </select>
      )}
      {error && <span className="text-xs text-[#b42318]">{error}</span>}
      <button type="submit" className="cursor-pointer rounded-full border-0 bg-ink px-3 py-2 text-xs font-semibold text-white">
        Add batch
      </button>
    </form>
  );
}

function Editor({ item, onChanged }: { item: Item; onChanged: (select?: string) => Promise<void> }) {
  const fields = useMemo(() => fieldsFor(item), [item]);
  const [value, setValue] = useState<Record<string, unknown>>((item.draft as Record<string, unknown>) ?? {});
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  // After a save, publish or discard the list reloads. Pick up the stored draft unless there are edits in progress.
  useEffect(() => {
    if (!dirty) setValue((item.draft as Record<string, unknown>) ?? {});
    // Only a new version of the item should reset the form.
  }, [item.version, item.status]);

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const run = async (label: string, task: () => Promise<void>, done: string) => {
    setBusy(label);
    setMessage(null);
    try {
      await task();
      setMessage({ tone: "ok", text: done });
    } catch (err) {
      setMessage({ tone: "error", text: err instanceof Error ? err.message : "Something went wrong." });
      if (err instanceof ApiError && err.status === 401) window.location.reload();
    } finally {
      setBusy(null);
    }
  };

  const save = () =>
    run(
      "save",
      async () => {
        await api.save(item, value);
        setDirty(false);
        await onChanged();
      },
      "Draft saved. It is not on the site yet: publish when you're ready.",
    );

  const publish = () =>
    run(
      "publish",
      async () => {
        if (dirty) {
          await api.save(item, value);
          setDirty(false);
          await onChanged();
        }
        await api.publish({ ...item });
        await onChanged();
      },
      "Published. The site shows it on the next page load.",
    );

  const discard = () => {
    if (!window.confirm("Throw away your unpublished changes and go back to what is live?")) return;
    void run(
      "discard",
      async () => {
        await api.discard(item);
        await onChanged();
      },
      "Changes discarded.",
    );
  };

  const removeBatch = () => {
    if (!window.confirm(`Delete batch ${item.title}? Its passport disappears from the site straight away.`)) return;
    void run(
      "delete",
      async () => {
        await api.deleteBatch(item.id);
        await onChanged("");
      },
      "Batch deleted.",
    );
  };

  const enablePreview = () => {
    try {
      sessionStorage.setItem(PREVIEW_KEY, "1");
    } catch {
      // Storage blocked: preview cannot be turned on in this browser.
    }
    window.open(sitePath(item), "_blank", "noopener");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="sticky top-0 z-10 -mx-6 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-[rgba(255,255,255,0.96)] px-6 py-4 backdrop-blur">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-semibold tracking-[0.1em] text-ink-muted uppercase">{item.group}</span>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="m-0 truncate text-[26px] font-normal tracking-[-0.02em]">{item.title}</h1>
            <Chip status={dirty ? "draft" : item.status} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={enablePreview} className={BUTTON}>
            Preview drafts
          </button>
          {item.status !== "live" && item.live !== null && (
            <button type="button" onClick={discard} disabled={busy !== null} className={BUTTON}>
              Discard changes
            </button>
          )}
          <button type="button" onClick={() => void save()} disabled={busy !== null || !dirty} className={BUTTON}>
            {busy === "save" ? "Saving…" : "Save draft"}
          </button>
          <button type="button" onClick={() => void publish()} disabled={busy !== null || (!dirty && item.status === "live")} className={PRIMARY}>
            {busy === "publish" ? "Publishing…" : "Publish"}
          </button>
        </div>
      </div>

      {message && (
        <p role={message.tone === "error" ? "alert" : "status"} className={`m-0 rounded-xl px-4 py-3 text-sm ${message.tone === "ok" ? "bg-[#e7f6ec] text-[#166534]" : "bg-[#fdecea] text-[#b42318]"}`}>
          {message.text}
        </p>
      )}

      {item.kind === "section" && findSection(item.id)?.description && <p className="m-0 text-sm text-ink-soft">{findSection(item.id)?.description}</p>}
      {item.kind === "product" && (
        <p className="m-0 text-sm text-ink-soft">
          Name, price, photos, stock and categories are edited in Shopify admin. Everything else on the product page is here.
        </p>
      )}
      {item.draft === null ? (
        <p className="m-0 text-sm text-ink-soft">This item has no content yet.</p>
      ) : (
        <div className="flex max-w-[860px] flex-col gap-5">
          <Fields
            fields={fields}
            value={value}
            onChange={(next) => {
              setValue(next);
              setDirty(true);
            }}
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4 border-t border-line pt-5 text-sm">
        <a href={sitePath(item)} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">
          View on site ↗
        </a>
        {item.kind === "batch" && (
          <button type="button" onClick={removeBatch} disabled={busy !== null} className="cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold text-[#b42318] underline underline-offset-4">
            Delete this batch
          </button>
        )}
      </div>
    </div>
  );
}

function Dashboard({ onSignOut }: { onSignOut: () => void }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string>(() => (typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("item") ?? "" : ""));
  const [menuOpen, setMenuOpen] = useState(false);

  const load = useCallback(async (select?: string) => {
    try {
      const { items: list } = await api.list();
      setItems(list);
      setError(null);
      if (select !== undefined) setSelected(select);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the content.");
      if (err instanceof ApiError && err.status === 401) onSignOut();
    }
  }, [onSignOut]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (selected) url.searchParams.set("item", selected);
    else url.searchParams.delete("item");
    window.history.replaceState(null, "", url);
  }, [selected]);

  const groups = useMemo(() => {
    const map = new Map<string, Item[]>();
    for (const item of items ?? []) map.set(item.group, [...(map.get(item.group) ?? []), item]);
    return [...map].sort(([a], [b]) => GROUP_ORDER.indexOf(a) - GROUP_ORDER.indexOf(b));
  }, [items]);

  const current = items?.find((i) => keyOf(i) === selected) ?? null;
  const waiting = items?.filter((i) => i.status !== "live").length ?? 0;
  const batches = items?.filter((i) => i.kind === "batch") ?? [];

  const signOut = async () => {
    await api.signOut().catch(() => {});
    try {
      sessionStorage.removeItem(PREVIEW_KEY);
    } catch {
      // ignore
    }
    onSignOut();
  };

  return (
    <div className="flex min-h-screen bg-mist text-ink">
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-[290px] flex-col border-r border-line bg-white transition-transform max-[899px]:shadow-xl min-[900px]:sticky min-[900px]:top-0 min-[900px]:h-screen min-[900px]:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <button type="button" onClick={() => setSelected("")} className="flex cursor-pointer items-center gap-2 border-0 bg-transparent p-0">
            <img src="/assets/vytae-logo-black.svg" alt="VYTAE" className="h-5 w-auto" />
            <span className="text-xs font-semibold text-ink-muted">Admin</span>
          </button>
          <button type="button" onClick={() => setMenuOpen(false)} className="cursor-pointer border-0 bg-transparent text-lg min-[900px]:hidden" aria-label="Close menu">
            ×
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {groups.map(([group, list]) => (
            <div key={group} className="mb-5">
              <span className="px-2 text-[10px] font-bold tracking-[0.18em] text-ink-muted uppercase">{group}</span>
              <ul className="m-0 mt-1.5 flex list-none flex-col gap-0.5 p-0">
                {list.map((item) => (
                  <li key={keyOf(item)}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(keyOf(item));
                        setMenuOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border-0 px-2.5 py-2 text-left text-sm transition-colors ${keyOf(item) === selected ? "bg-frost font-semibold" : "bg-transparent hover:bg-mist"}`}
                    >
                      <span className="truncate">{item.title}</span>
                      {item.status !== "live" && <span title={STATUS[item.status].label} className="h-2 w-2 flex-none rounded-full bg-[#e8a33d]" />}
                    </button>
                  </li>
                ))}
              </ul>
              {group === "Batch passports" && (
                <div className="mt-2 px-1">
                  <NewBatch batches={batches} onCreated={(id) => void load(`batch:${id}`)} />
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="flex items-center justify-between border-t border-line px-5 py-3 text-[13px]">
          <a href="/" target="_blank" rel="noopener noreferrer" className="font-semibold">
            View site ↗
          </a>
          <button type="button" onClick={() => void signOut()} className="cursor-pointer border-0 bg-transparent p-0 text-[13px] font-semibold text-ink-muted hover:text-ink">
            Sign out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-6 pb-16">
        <button type="button" onClick={() => setMenuOpen(true)} className="mt-4 cursor-pointer rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold min-[900px]:hidden">
          ☰ Content
        </button>
        {error && (
          <p role="alert" className="mt-6 rounded-xl bg-[#fdecea] px-4 py-3 text-sm text-[#b42318]">
            {error}
          </p>
        )}
        {!items && !error && <p className="mt-10 text-sm text-ink-soft">Loading content from Shopify…</p>}
        {items && current && <Editor key={keyOf(current)} item={current} onChanged={load} />}
        {items && !current && (
          <div className="flex max-w-[860px] flex-col gap-6 pt-8">
            <div className="flex flex-col gap-2">
              <h1 className="m-0 text-[32px] font-normal tracking-[-0.02em]">Content</h1>
              <p className="m-0 text-sm text-ink-soft">
                Pick anything on the left to edit it. Saving keeps a draft that only you can see; publishing puts it on the site, where it shows on the next page load.
              </p>
            </div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
              <div className="rounded-2xl border border-line bg-white p-5">
                <span className="text-[32px] tracking-[-0.02em]">{waiting}</span>
                <p className="m-0 text-sm text-ink-soft">{waiting === 1 ? "item has" : "items have"} unpublished changes</p>
              </div>
              <div className="rounded-2xl border border-line bg-white p-5">
                <span className="text-[32px] tracking-[-0.02em]">{items.length}</span>
                <p className="m-0 text-sm text-ink-soft">editable items</p>
              </div>
            </div>
            {waiting > 0 && (
              <div className="flex flex-col gap-2">
                <h2 className="m-0 text-lg font-semibold">Waiting to be published</h2>
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {items
                    .filter((i) => i.status !== "live")
                    .map((i) => (
                      <li key={keyOf(i)}>
                        <button type="button" onClick={() => setSelected(keyOf(i))} className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3 text-left text-sm hover:bg-frost">
                          <span>
                            <span className="text-ink-muted">{i.group} · </span>
                            {i.title}
                          </span>
                          <Chip status={i.status} />
                        </button>
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export function AdminApp() {
  const [state, setState] = useState<"loading" | "in" | "out" | { error: string }>("loading");
  const check = useCallback(() => {
    api
      .session()
      .then((s) => setState(s.signedIn ? "in" : "out"))
      .catch((err: unknown) => setState({ error: err instanceof Error ? err.message : "The admin is not reachable." }));
  }, []);
  useEffect(check, [check]);

  if (state === "loading") return <main className="flex min-h-screen items-center justify-center bg-mist text-sm text-ink-soft">Loading…</main>;
  if (typeof state === "object") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-mist px-5">
        <p role="alert" className="max-w-[420px] rounded-2xl border border-line bg-white p-6 text-sm text-ink">
          {state.error}
        </p>
      </main>
    );
  }
  if (state === "out") return <SignIn onDone={() => setState("in")} />;
  return <Dashboard onSignOut={() => setState("out")} />;
}
