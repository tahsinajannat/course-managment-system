"use client";
import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { certificateApi } from "@/lib/api";
import { Certificate } from "@/types";
import { ShieldCheck, Loader2, Search, XCircle } from "lucide-react";

export default function VerifyCertificatePage() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<Certificate | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    setSearched(true);
    try {
      const res = await certificateApi.verify(code.trim());
      setResult(res.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Certificate not found.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 lg:px-8">
          <PageHeader title="Verify a certificate" description="Enter a certificate code to confirm it's valid." />

          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              placeholder="e.g. CERT-A1B2C3D4-1718000000000"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
            <Button type="submit" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            </Button>
          </form>

          {searched && !loading && (
            <div className="mt-6">
              {result ? (
                <Card className="border-green-200 bg-green-50">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 text-green-700">
                      <ShieldCheck className="h-5 w-5" />
                      <span className="font-medium">Valid certificate</span>
                    </div>
                    <div className="mt-4 space-y-1 text-sm">
                      <p>
                        <span className="text-muted-foreground">Course: </span>
                        <span className="font-medium">{result.course_title}</span>
                      </p>
                      <p>
                        <span className="text-muted-foreground">Issued to: </span>
                        <span className="font-medium">{result.student_name}</span>
                      </p>
                      <p>
                        <span className="text-muted-foreground">Issued on: </span>
                        <span className="font-medium">{new Date(result.created_at).toLocaleDateString()}</span>
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Alert variant="destructive">
                  <XCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
