import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { READING_MODE_KEY } from "@/components/shell";
import { LANG_KEY } from "@/lib/i18n";
import appCss from "../styles.css?url";

// Runs before first paint so a saved (or system-dark) reading mode never flashes the light palette.
// Also picks the language: the saved choice, else Portuguese for pt-* browsers, else English.
const READING_MODE_SCRIPT = `try{var m=localStorage.getItem(${JSON.stringify(READING_MODE_KEY)});if(m!=="claro"&&m!=="sepia"&&m!=="escuro")m=matchMedia("(prefers-color-scheme: dark)").matches?"escuro":"claro";document.documentElement.dataset.theme=m}catch(e){}try{var l=localStorage.getItem(${JSON.stringify(LANG_KEY)});if(l!=="en"&&l!=="pt")l=/^pt/i.test(navigator.language)?"pt":"en";document.documentElement.dataset.lang=l;document.documentElement.lang=l==="pt"?"pt-BR":"en"}catch(e){}`;

const APP_NAME = "howtocodewithai.app";

// Material Symbols is subset to the icons the site uses: add a name here when you use a new icon (list must stay alphabetical).
const ICONS =
  "account_tree,add,arrow_back,arrow_forward,article,auto_stories,autorenew,cancel,check,check_circle,close,content_copy,dark_mode,description,eco,forum,groups,info,light_mode,lightbulb,lock,login,logout,menu_book,mic,north_east,podcasts,public,route,save,science,search,shield,smart_toy,spa,terminal,view_agenda,visibility_off,warning";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      {
        name: "description",
        content:
          "Practical guides and summaries on coding with AI — clear enough for beginners, useful enough for experienced developers.",
      },
      { name: "theme-color", content: "#FBF9F6" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Crimson+Pro:ital,wght@0,400;0,600;1,400&family=Commissioner:wght@400;500;600&family=Spline+Sans+Mono:wght@400;500&display=swap",
      },
      {
        rel: "stylesheet",
        href: `https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@400,0&icon_names=${ICONS}&display=block`,
      },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
    ],
  }),
  component: () => (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: READING_MODE_SCRIPT }} />
        <HeadContent />
      </head>
      <body className="bg-light-surface text-light-on-surface font-body antialiased selection:bg-light-secondary-container selection:text-light-on-secondary-container">
        <PreviewHostBridge />
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});
