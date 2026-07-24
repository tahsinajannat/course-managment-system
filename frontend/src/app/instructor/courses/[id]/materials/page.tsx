"use client";
import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { materialsApi, coursesApi } from "@/lib/api";
import { Material, Course } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Plus, PlayCircle, FileQuestion, FileText, Trash2, Pencil, Loader2, FileQuestionIcon } from "lucide-react";

const materialIcon = { video: PlayCircle, quiz: FileQuestion, article: FileText };

export default function ManageMaterialsPage() {
  const params = useParams();
  const { toast } = useToast();
  const courseId = Number(params.id);

  const [course, setCourse] = useState<Course | null>(null);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Material | null>(null);
  const [type, setType] = useState("video");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [courseRes, materialsRes] = await Promise.all([
        coursesApi.getById(courseId),
        materialsApi.getAll(courseId),
      ]);
      setCourse(courseRes.data.data);
      setMaterials(materialsRes.data.data);
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openNew = () => {
    setEditing(null);
    setType("video");
    setTitle("");
    setUrl("");
    setDialogOpen(true);
  };

  const openEdit = (m: Material) => {
    setEditing(m);
    setType(m.type);
    setTitle(m.title);
    setUrl(m.url || "");
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await materialsApi.update(courseId, editing.id, { title, url });
        toast({ title: "Material updated" });
      } else {
        await materialsApi.create(courseId, { type, title, url: url || undefined });
        toast({ title: "Material added" });
      }
      setDialogOpen(false);
      fetchData();
    } catch (err: any) {
      toast({
        title: "Couldn't save material",
        description: err.response?.data?.message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await materialsApi.delete(courseId, id);
      toast({ title: "Material deleted" });
      fetchData();
    } catch (err: any) {
      toast({
        title: "Couldn't delete material",
        description: err.response?.data?.message,
        variant: "destructive",
      });
    }
  };

  return (
    <ProtectedRoute allowedRoles={["instructor", "admin"]}>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
            <Link
              href="/dashboard"
              className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to dashboard
            </Link>
            <PageHeader
              title={course ? `${course.title} — materials` : "Course materials"}
              description="Add videos, articles, and quizzes to your course."
              action={
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <DialogTrigger asChild>
                    <Button onClick={openNew}>
                      <Plus className="mr-1.5 h-4 w-4" />
                      Add material
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{editing ? "Edit material" : "Add material"}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSave} className="space-y-4">
                      {!editing && (
                        <div className="space-y-2">
                          <Label htmlFor="type">Type</Label>
                          <Select value={type} onValueChange={setType}>
                            <SelectTrigger id="type">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="video">Video</SelectItem>
                              <SelectItem value="article">Article</SelectItem>
                              <SelectItem value="quiz">Quiz</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                      <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
                      </div>
                      {type !== "quiz" && (
                        <div className="space-y-2">
                          <Label htmlFor="url">{type === "video" ? "Video URL" : "Article URL"}</Label>
                          <Input
                            id="url"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            placeholder={type === "video" ? "https://youtube.com/watch?v=…" : "https://…"}
                          />
                        </div>
                      )}
                      <Button type="submit" className="w-full" disabled={saving}>
                        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {editing ? "Save changes" : "Add material"}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              }
            />

            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
              </div>
            ) : materials.length === 0 ? (
              <EmptyState
                icon={FileQuestionIcon}
                title="No materials yet"
                description="Add your first video, article, or quiz."
                action={<Button onClick={openNew}>Add material</Button>}
              />
            ) : (
              <div className="space-y-2">
                {materials.map((m, idx) => {
                  const Icon = materialIcon[m.type] || FileText;
                  return (
                    <Card key={m.id}>
                      <CardContent className="flex items-center gap-4 p-4">
                        <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-medium text-muted-foreground">
                          {idx + 1}
                        </span>
                        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-accent">
                          <Icon className="h-4.5 w-4.5 text-accent-foreground" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{m.title}</p>
                          <p className="text-xs capitalize text-muted-foreground">{m.type}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          {m.type === "quiz" && (
                            <Link href={`/instructor/courses/${courseId}/materials/${m.id}/questions`}>
                              <Button size="sm" variant="outline">
                                Questions
                              </Button>
                            </Link>
                          )}
                          <Button size="icon" variant="ghost" onClick={() => openEdit(m)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="icon" variant="ghost" className="text-destructive">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete this material?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will remove "{m.title}" and any associated quiz questions.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(m.id)}>Delete</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </ProtectedRoute>
  );
}
