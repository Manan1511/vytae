import { useEffect, type ReactNode } from "react";
import { Links, Meta, Outlet, Scripts, ScrollRestoration, useLoaderData, useLocation, type LinkDescriptor } from "react-router";
import { initAnalytics, trackPageView } from "./lib/analytics";
import { CartProvider } from "./lib/cart";
import { SiteContentProvider, loadSiteContent } from "./lib/content";
import { MotionFx } from "./lib/motion";
import "@fontsource/hanken-grotesk/400.css";
import "@fontsource/hanken-grotesk/500.css";
import "@fontsource/hanken-grotesk/600.css";
import "@fontsource/hanken-grotesk/700.css";
import "./styles/app.css";

// The SVG is the modern icon. The .ico and touch icon cover older browsers and iOS.
export function links(): LinkDescriptor[] {
  return [
    { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
    { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    { rel: "manifest", href: "/site.webmanifest" },
  ];
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#26497a" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

// Page views follow the route, so each page is counted once as it opens.
function PageTracking() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    initAnalytics();
  }, []);
  useEffect(() => {
    trackPageView();
  }, [pathname, search]);
  return null;
}

// Published site copy, read at build so it is in each page's HTML. The provider refreshes it in the browser.
export async function loader() {
  const content = await loadSiteContent().catch(() => ({}));
  return { content };
}

export default function App() {
  const { content } = useLoaderData<typeof loader>();
  const admin = useLocation().pathname.startsWith("/admin");
  return (
    <SiteContentProvider baked={content}>
      <CartProvider>
        <PageTracking />
        {!admin && <MotionFx />}
        <Outlet />
      </CartProvider>
    </SiteContentProvider>
  );
}
