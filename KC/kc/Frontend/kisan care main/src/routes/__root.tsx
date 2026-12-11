import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  useNavigate,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { applySettingsGlobals, loadSettings } from "../lib/settings";
import { fetchCurrentUser, getToken } from "../lib/api";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Kisan Care — Smart Farming Platform" },
      {
        name: "description",
        content:
          "Kisan Care unifies weather, crops, soil, mandi prices and farming guidance for farmers.",
      },
      { name: "author", content: "Kisan Care" },
      { property: "og:title", content: "Kisan Care — Smart Farming Platform" },
      {
        property: "og:description",
        content:
          "Weather, crop tracking, soil insights and farming guidance in one platform for Indian farmers.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://kisancare-india.vercel.app/" },
      {
        property: "og:image",
        content: "https://kisancare-india.vercel.app/assets/dashboard-hero.jpg",
      },
      { property: "og:image:alt", content: "Green terraced farmland in the hills" },
      { property: "og:image:type", content: "image/jpeg" },
      { property: "og:image:width", content: "1376" },
      { property: "og:image:height", content: "768" },
      { property: "og:site_name", content: "Kisan Care" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Kisan Care — Smart Farming Platform" },
      {
        name: "twitter:description",
        content:
          "Weather, crop tracking, soil insights and farming guidance in one platform for Indian farmers.",
      },
      {
        name: "twitter:image",
        content: "https://kisancare-india.vercel.app/assets/dashboard-hero.jpg",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@200;300;400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap",
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/** Applies saved theme, text size and language on every page load, and guards authenticated routes. */
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/crops",
  "/ai-assistant",
  "/crop-doctor",
  "/soil",
  "/calendar",
  "/notifications",
  "/settings",
  "/store",
];

function GlobalSettingsAndAuthApplier() {
  const location = useLocation();
  const navigate = useNavigate();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    applySettingsGlobals(loadSettings());
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applySettingsGlobals(loadSettings());
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    const path = location.pathname;
    const needsAuth = PROTECTED_PREFIXES.some((p) => path === p || path.startsWith(p + "/"));
    const token = getToken();

    if (needsAuth && !token) {
      navigate({ to: "/login", replace: true });
      return;
    }

    if (token) {
      fetchCurrentUser().then((user) => {
        if (needsAuth && !user) {
          navigate({ to: "/login", replace: true });
        }
        setChecked(true);
      });
    } else {
      setChecked(true);
    }
  }, [location.pathname, navigate]);

  void checked;
  return null;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <GlobalSettingsAndAuthApplier />
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
