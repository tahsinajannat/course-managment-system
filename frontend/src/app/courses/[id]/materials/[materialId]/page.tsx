"use client";
import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { materialsApi, progressApi } from "@/lib/api";
import { Material } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, CheckCircle2, PlayCircle, FileText, ExternalLink } from "lucide-react";

export default function MaterialViewerPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const courseId = Number(params.id);
  const materialId = Number(params.materialId);

  const [material, setMaterial] = useState<Material | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  const fetchMaterial = useCallback(async () => {
    setLoading(true);
    try {
      const res = await materialsApi.getById(courseId, materialId);
      setMaterial(res.data.data);
    } catch {
      setMaterial(null);
    } finally {
      setLoading(false);
    }
  }, [courseId, materialId]);

  useEffect(() => {
    fetchMaterial();
  }, [fetchMaterial]);

  const handleMarkComplete = async () => {
    setCompleting(true);
    try {
      await progressApi.markComplete(materialId);
      toast({ title: "Marked complete" });
      router.push(`/courses/${courseId}`);
    } catch (err: any) {
      toast({
        title: "Couldn't update progress",
        description: err.response?.data?.message,
        variant: "destructive",
      });
    } finally {
      setCompleting(false);
    }
  };

  const getEmbedUrl = (url?: string) => {
    if (!url) return null;
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
    if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
    return null;
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
          <Link
            href={`/courses/${courseId}`}
            className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to course
          </Link>

          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-8 w-1/2" />
              <Skeleton className="h-64 w-full" />
            </div>
          ) : !material ? (
            <p className="text-muted-foreground">Material not found.</p>
          ) : (
            <>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
                  {material.type === "video" ? (
                    <PlayCircle className="h-5 w-5 text-accent-foreground" />
                  ) : (
                    <FileText className="h-5 w-5 text-accent-foreground" />
                  )}
                </div>
                <div>
                  <h1 className="font-display text-2xl font-semibold tracking-tight">{material.title}</h1>
                  <p className="text-sm capitalize text-muted-foreground">{material.type}</p>
                </div>
              </div>

              <Card>
                <CardContent className="p-6">
                  {material.type === "video" && material.url ? (
                    getEmbedUrl(material.url) ? (
                      <div className="aspect-video w-full overflow-hidden rounded-lg">
                        <iframe
                          src={getEmbedUrl(material.url)!}
                          className="h-full w-full"
                          allowFullScreen
                          title={material.title}
                        />
                      </div>
                    ) : (
                      <a
                        href={material.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-primary hover:underline"
                      >
                        Open video link <ExternalLink className="h-4 w-4" />
                      </a>
                    )
                  ) : material.url ? (
                    <a
                      href={material.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-primary hover:underline"
                    >
                      Open article <ExternalLink className="h-4 w-4" />
                    </a>
                  ) : (
                    <p className="text-muted-foreground">No content URL was provided for this material.</p>
                  )}
                </CardContent>
              </Card>

              <div className="mt-6 flex justify-end">
                <Button onClick={handleMarkComplete} disabled={completing}>
                  <CheckCircle2 className="mr-1.5 h-4 w-4" />
                  Mark as complete
                </Button>
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
