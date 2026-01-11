export function ActionMenu({ children }: { children: React.ReactNode }) {
  return (
    <nav className="shrink-0 text-end flex flex-col sm:flex-row gap-4">
      {children}
    </nav>
  );
}
