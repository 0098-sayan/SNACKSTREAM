import { Link } from "react-router-dom";
import { Icon, Logo } from "../components/ui";

const PERKS = {
  user: [
    ["heart", "Like and save the dishes you crave"],
    ["comment", "Chat with kitchens in the comments"],
    ["compass", "Discover local food you'd never find on a menu"],
  ],
  partner: [
    ["video", "Show off your dishes with short videos"],
    ["chart", "Track views, likes and saves in real time"],
    ["store", "Get a shareable store page for free"],
  ],
};

export default function AuthLayout({ title, subtitle, variant = "user", children, footer }) {
  return (
    <div className="flex min-h-screen bg-ink">
      <aside className="relative hidden w-[44%] overflow-hidden border-r border-line lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-primary/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-secondary/20 blur-3xl" />
        <Logo />
        <div className="relative">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            {variant === "partner" ? (
              <>Turn scrollers into <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">customers.</span></>
            ) : (
              <>Food you can <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">see</span> before you order.</>
            )}
          </h2>
          <ul className="mt-8 space-y-4">
            {PERKS[variant].map(([icon, text]) => (
              <li key={text} className="flex items-center gap-3 text-white/80">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-primary">
                  <Icon name={icon} size={20} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-muted">© {new Date().getFullYear()} SnackStream</p>
      </aside>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <Link to="/" className="mb-6 inline-flex items-center gap-1 text-sm text-muted hover:text-white">
            <Icon name="back" size={16} /> Back to feed
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-2 text-muted">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 space-y-3 text-center text-sm text-muted">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
