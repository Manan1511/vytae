import { AdminApp } from "../admin/AdminApp";

export function meta() {
  return [{ title: "Admin | VYTAE" }, { name: "robots", content: "noindex, nofollow" }];
}

// Client-only: the page checks the session with the admin functions, then shows sign-in or the editor.
export default function AdminPage() {
  return (
    <div data-admin="">
      <AdminApp />
    </div>
  );
}
