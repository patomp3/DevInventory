import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";

export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface p-4">
      <div className="card-lg w-full max-w-[440px] space-y-6 p-8 sm:p-10">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink font-mono text-xs font-bold text-on-ink">DI</div>
            <span className="text-sm font-bold">Dev Inventory</span>
          </div>
          <div className="flex items-start gap-2"><ThemeSwitcher /><LanguageSwitcher /></div>
        </div>
        <div>
          <h1 className="text-[32px] font-medium leading-tight">{title}</h1>
          {subtitle && <p className="mt-1.5 text-base text-muted">{subtitle}</p>}
        </div>
        {children}
      </div>
    </main>
  );
}
