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
import { quizApi } from "@/lib/api";
import { Question } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Plus, Trash2, Pencil, Check, FileQuestion, CheckCircle2, Circle, X } from "lucide-react";

interface OptionDraft {
  option_text: string;
  is_correct: boolean;
}

export default function ManageQuestionsPage() {
  const params = useParams();
  const { toast } = useToast();
  const materialId = Number(params.materialId);
  const courseId = params.id;

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState<OptionDraft[]>([
    { option_text: "", is_correct: true },
    { option_text: "", is_correct: false },
  ]);
  const [saving, setSaving] = useState(false);
  const [editingTextId, setEditingTextId] = useState<number | null>(null);
  const [editingTextValue, setEditingTextValue] = useState("");
  const [savingText, setSavingText] = useState(false);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await quizApi.getQuestions(materialId);
      setQuestions(res.data.data);
    } finally {
      setLoading(false);
    }
  }, [materialId]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const openNew = () => {
    setQuestionText("");
    setOptions([
      { option_text: "", is_correct: true },
      { option_text: "", is_correct: false },
    ]);
    setDialogOpen(true);
  };

  const addOption = () => setOptions([...options, { option_text: "", is_correct: false }]);
  const removeOption = (idx: number) => setOptions(options.filter((_, i) => i !== idx));
  const updateOptionText = (idx: number, text: string) => {
    const next = [...options];
    next[idx].option_text = text;
    setOptions(next);
  };
  const setCorrect = (idx: number) => {
    setOptions(options.map((o, i) => ({ ...o, is_correct: i === idx })));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (options.filter((o) => o.option_text.trim()).length < 2) {
      toast({ title: "Add at least 2 options", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      await quizApi.addQuestion(materialId, { question: questionText, options });
      toast({ title: "Question added" });
      setDialogOpen(false);
      fetchQuestions();
    } catch (err: any) {
      toast({
        title: "Couldn't add question",
        description: err.response?.data?.message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const startEditText = (q: Question) => {
    setEditingTextId(q.id);
    setEditingTextValue(q.question);
  };

  const cancelEditText = () => {
    setEditingTextId(null);
    setEditingTextValue("");
  };

  const saveEditText = async (id: number) => {
    if (!editingTextValue.trim()) return;
    setSavingText(true);
    try {
      await quizApi.updateQuestion(id, { question: editingTextValue.trim() });
      toast({ title: "Question updated" });
      setEditingTextId(null);
      fetchQuestions();
    } catch (err: any) {
      toast({
        title: "Couldn't update question",
        description: err.response?.data?.message,
        variant: "destructive",
      });
    } finally {
      setSavingText(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await quizApi.deleteQuestion(id);
      toast({ title: "Question deleted" });
      fetchQuestions();
    } catch (err: any) {
      toast({
        title: "Couldn't delete question",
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
          <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
            <Link
              href={`/instructor/courses/${courseId}/materials`}
              className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to materials
            </Link>
            <PageHeader
              title="Quiz questions"
              description="Add and manage questions for this quiz."
              action={
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <DialogTrigger asChild>
                    <Button onClick={openNew}>
                      <Plus className="mr-1.5 h-4 w-4" />
                      Add question
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>New question</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSave} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="question">Question</Label>
                        <Input id="question" value={questionText} onChange={(e) => setQuestionText(e.target.value)} required />
                      </div>
                      <div className="space-y-2">
                        <Label>Options (select the correct one)</Label>
                        {options.map((opt, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <button type="button" onClick={() => setCorrect(idx)} className="flex-shrink-0">
                              {opt.is_correct ? (
                                <CheckCircle2 className="h-5 w-5 text-primary" />
                              ) : (
                                <Circle className="h-5 w-5 text-muted-foreground" />
                              )}
                            </button>
                            <Input
                              value={opt.option_text}
                              onChange={(e) => updateOptionText(idx, e.target.value)}
                              placeholder={`Option ${idx + 1}`}
                              required
                            />
                            {options.length > 2 && (
                              <button type="button" onClick={() => removeOption(idx)} className="flex-shrink-0 text-muted-foreground hover:text-destructive">
                                <X className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        ))}
                        <Button type="button" variant="outline" size="sm" onClick={addOption}>
                          <Plus className="mr-1.5 h-3.5 w-3.5" />
                          Add option
                        </Button>
                      </div>
                      <Button type="submit" className="w-full" disabled={saving}>
                        Save question
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              }
            />

            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 2 }).map((_, i) => (
                  <Skeleton key={i} className="h-24" />
                ))}
              </div>
            ) : questions.length === 0 ? (
              <EmptyState
                icon={FileQuestion}
                title="No questions yet"
                description="Add at least one question for students to answer."
                action={<Button onClick={openNew}>Add question</Button>}
              />
            ) : (
              <div className="space-y-3">
                {questions.map((q, idx) => (
                  <Card key={q.id}>
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-2">
                        {editingTextId === q.id ? (
                          <div className="flex flex-1 items-center gap-2">
                            <Input
                              value={editingTextValue}
                              onChange={(e) => setEditingTextValue(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") saveEditText(q.id);
                                if (e.key === "Escape") cancelEditText();
                              }}
                              autoFocus
                            />
                            <Button size="icon" variant="ghost" onClick={() => saveEditText(q.id)} disabled={savingText}>
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={cancelEditText}>
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <p className="font-medium">
                            {idx + 1}. {q.question}
                          </p>
                        )}
                        <div className="flex flex-shrink-0 items-center gap-1">
                          {editingTextId !== q.id && (
                            <Button size="icon" variant="ghost" onClick={() => startEditText(q)} title="Edit question text">
                              <Pencil className="h-4 w-4" />
                            </Button>
                          )}
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="icon" variant="ghost" className="text-destructive">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete this question?</AlertDialogTitle>
                                <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(q.id)}>Delete</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        Options can't be edited after creation — delete and re-add the question to change answers.
                      </p>
                      <div className="mt-3 space-y-1.5">
                        {q.options.map((opt) => (
                          <div
                            key={opt.id}
                            className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm ${
                              opt.is_correct ? "bg-accent text-accent-foreground" : "text-muted-foreground"
                            }`}
                          >
                            {opt.is_correct ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                            {opt.option_text}
                          </div>
                        ))}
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
