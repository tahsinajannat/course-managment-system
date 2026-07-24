import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <GraduationCap className="h-4 w-4" />
          <span>Pathway — Learn at your pace</span>
        </div>
        <div className="flex gap-6 text-sm text-muted-foreground">
          <Link href="/courses" className="hover:text-foreground">Courses</Link>
          <Link href="/certificates/verify" className="hover:text-foreground">Verify certificate</Link>
        </div>
      </div>
    </footer>
  );
}
