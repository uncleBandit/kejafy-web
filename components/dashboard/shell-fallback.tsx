import { Logo } from "@/components/navigation/logo";

export function ShellFallback() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border/70">
        <div className="flex h-16 items-center px-6">
          <Logo />
        </div>
      </header>
    </div>
  );
}
