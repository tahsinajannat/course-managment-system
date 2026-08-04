"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { certificateApi } from "@/lib/api";
import { Certificate } from "@/types";
import { Award, Copy, Check } from "lucide-react";

export default function CertificatesPage() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  useEffect(() => {
    certificateApi
      .getMyCertificates()
      .then((res) => setCertificates(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  const copyCode = (cert: Certificate) => {
    navigator.clipboard.writeText(cert.certificate_code);
    setCopiedId(cert.id);
    setTimeout(() => setCopiedId(null), 1500);
  };
 console.log(certificates)
  return (
    <ProtectedRoute allowedRoles={["student"]}>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
            <PageHeader title="My certificates" description="Certificates you've earned by completing courses." />

            {loading ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {Array.from({ length: 2 }).map((_, i) => (
                  <Skeleton key={i} className="h-36" />
                ))}
              </div>
            ) : certificates.length === 0 ? (
              <EmptyState
                icon={Award}
                title="No certificates yet"
                description="Complete a course to earn your first certificate."
                action={
                  <Link href="/courses">
                    <Button>Browse courses</Button>
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2">
  {certificates.map((cert) => (
    <Card
      key={cert.id}
      className="group relative overflow-hidden border-2 border-amber-200/60 bg-gradient-to-br from-amber-50 via-orange-50/40 to-amber-50 dark:from-amber-950/20 dark:via-neutral-900 dark:to-amber-950/10"
    >
      {/* Corner flourishes */}
      <svg className="absolute left-0 top-0 h-10 w-10 text-amber-400/70" viewBox="0 0 40 40" fill="none">
        <path d="M2 2v14M2 2h14" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="2" cy="2" r="2.5" fill="currentColor" />
      </svg>
      <svg className="absolute right-0 top-0 h-10 w-10 rotate-90 text-amber-400/70" viewBox="0 0 40 40" fill="none">
        <path d="M2 2v14M2 2h14" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="2" cy="2" r="2.5" fill="currentColor" />
      </svg>
      <svg className="absolute bottom-0 left-0 h-10 w-10 -rotate-90 text-amber-400/70" viewBox="0 0 40 40" fill="none">
        <path d="M2 2v14M2 2h14" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="2" cy="2" r="2.5" fill="currentColor" />
      </svg>
      <svg className="absolute bottom-0 right-0 h-10 w-10 rotate-180 text-amber-400/70" viewBox="0 0 40 40" fill="none">
        <path d="M2 2v14M2 2h14" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="2" cy="2" r="2.5" fill="currentColor" />
      </svg>

      {/* Double gold border inset */}
      <div className="pointer-events-none absolute inset-2 rounded-sm border border-amber-300/50" />

      <CardContent className="relative p-8 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-amber-600/80">
          Certificate of Completion
        </p>

        {/* Seal / medallion */}
        <div className="relative mx-auto mt-5 flex h-16 w-16 items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-gradient-to-b from-amber-400 to-amber-600 shadow-md" />
          <div className="absolute inset-[3px] rounded-full border border-amber-200/70" />
          <Award className="relative h-7 w-7 text-amber-50" strokeWidth={1.75} />
        </div>

        <p className="mt-5 text-xs uppercase tracking-wide text-muted-foreground">
          This certifies that
        </p>

        <p className="mt-1 font-signature text-3xl leading-tight text-amber-700 dark:text-amber-400">
          {cert.student_name}
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          has successfully completed
        </p>

        <p className="mt-2 font-serif text-xl font-semibold leading-snug text-neutral-800 dark:text-neutral-100">
          {cert.course_title}
        </p>

        <div className="mx-auto mt-4 h-px w-16 bg-amber-300/70" />

        <p className="mt-3 text-[11px] text-muted-foreground">
          {new Date(cert.created_at).toLocaleDateString(undefined, {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>

      {/* Certificate code / serial */}
        <div className="mx-auto mt-5 flex max-w-[220px] items-center justify-between rounded-full border border-amber-300/60 bg-white/60 px-3 py-1.5 dark:bg-black/20">
          <code className="truncate text-[10px] tracking-wide text-neutral-600 dark:text-neutral-300">
            {cert.certificate_code}
          </code>
          <button
            onClick={() => copyCode(cert)}
            className="ml-2 shrink-0 text-muted-foreground hover:text-foreground"
            aria-label="Copy certificate code"
          >
            {copiedId === cert.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        </div>
      </CardContent>
    </Card>
  ))}
</div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </ProtectedRoute>
  );
}
