"use client";
import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { quizApi, progressApi } from "@/lib/api";
import { Question } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, CheckCircle2, XCircle, Loader2 } from "lucide-react";

export default function QuizPage() {
  const params = useParams();
  console.log(params)
  const router = useRouter();
  const { toast } = useToast();
  const courseId = Number(params.id);
  const materialId = Number(params.materialId);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await quizApi.getQuestions(materialId);
      setQuestions(res.data.data);
    } catch {
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  }, [materialId]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const handleSelect = (questionId: number, optionId: number) => {
    if (result) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      toast({ title: "Answer all questions", description: "Please select an answer for every question.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const payload = Object.entries(answers).map(([question_id, option_id]) => ({
        question_id: Number(question_id),
        option_id,
      }));
      const res = await quizApi.submitQuiz(materialId, payload);
      setResult(res.data.data);
      await progressApi.markComplete(materialId);
      toast({ title: "Quiz submitted", description: `You scored ${res.data.data.score}%.` });
    } catch (err: any) {
      toast({
        title: "Couldn't submit quiz",
        description: err.response?.data?.message,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const resultFor = (questionId: number) => result?.results.find((r: any) => r.question_id === questionId);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
          <Link
            href={`/courses/${courseId}`}
            className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to course
          </Link>

          <h1 className="font-display text-2xl font-semibold tracking-tight">Quiz</h1>

          {result && (
            <Card className="mt-4 border-primary/30 bg-accent/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Your score</p>
                    <p className="font-display text-3xl font-semibold">{result.score}%</p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {result.correct} of {result.total} correct
                  </p>
                </div>
                <Progress value={result.score} className="mt-4" />
              </CardContent>
            </Card>
          )}

          {loading ? (
            <div className="mt-6 space-y-4">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          ) : questions.length === 0 ? (
            <p className="mt-6 text-muted-foreground">This quiz has no questions yet.</p>
          ) : (
            <div className="mt-6 space-y-6">
              {questions.map((q, idx) => {
                const qResult = resultFor(q.id);
                return (
                  <Card key={q.id}>
                    <CardContent className="p-6">
                      <p className="font-medium">
                        {idx + 1}. {q.question}
                      </p>
                      <div className="mt-4 space-y-2">
                        {q.options.map((opt) => {
                          const selected = answers[q.id] === opt.id;
                          const showCorrect = result && opt.is_correct;
                          const showWrong = result && selected && !opt.is_correct;
                          return (
                            <button
                              key={opt.id}
                              onClick={() => handleSelect(q.id, opt.id)}
                              disabled={!!result}
                              className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                                showCorrect
                                  ? "border-green-300 bg-green-50 text-green-900"
                                  : showWrong
                                  ? "border-red-300 bg-red-50 text-red-900"
                                  : selected
                                  ? "border-primary bg-accent"
                                  : "border-border hover:bg-secondary/50"
                              }`}
                            >
                              {opt.option_text}
                              {showCorrect && <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-green-600" />}
                              {showWrong && <XCircle className="h-4 w-4 flex-shrink-0 text-red-600" />}
                            </button>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}

              {!result ? (
                <Button onClick={handleSubmit} disabled={submitting} className="w-full" size="lg">
                  {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Submit quiz
                </Button>
              ) : (
                <Link href={`/courses/${courseId}`}>
                  <Button className="w-full" size="lg" variant="outline">
                    Back to course
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
