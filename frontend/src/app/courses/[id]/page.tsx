"use client";
import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { coursesApi, enrollmentApi, progressApi, certificateApi } from "@/lib/api";
import { Course, Progress as ProgressType } from "@/types";
import { useToast } from "@/hooks/use-toast";
import {
  PlayCircle,
  FileQuestion,
  FileText,
  CheckCircle2,
  Circle,
  Loader2,
  Award,
  Users,
  ArrowLeft,
} from "lucide-react";

const materialIcon = { video: PlayCircle, quiz: FileQuestion, article: FileText };

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const courseId = Number(params.id);

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollment, setEnrollment] = useState<any>(null);
  const [progress, setProgress] = useState<ProgressType | null>(null);
  const [generatingCert, setGeneratingCert] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const courseRes = await coursesApi.getById(courseId);
      setCourse(courseRes.data.data);

      if (user?.role === "student") {
        const enrollRes = await enrollmentApi.getMyEnrollments();
        const found = enrollRes.data.data.find((e: any) => e.course_id === courseId);
        setEnrollment(found || null);
        if (found) {
          const progRes = await progressApi.getCourseProgress(courseId);
          setProgress(progRes.data.data);
        }
      }
    } catch {
      setCourse(null);
    } finally {
      setLoading(false);
    }
  }, [courseId, user]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleEnroll = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setEnrolling(true);
    try {
      await enrollmentApi.enroll(courseId);
      toast({ title: "Enrolled!", description: "You're now enrolled in this course." });
      fetchAll();
    } catch (err: any) {
      toast({
        title: "Couldn't enroll",
        description: err.response?.data?.message || "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setEnrolling(false);
    }
  };

  const handleMarkComplete = async (materialId: number) => {
    try {
      await progressApi.markComplete(materialId);
      toast({ title: "Marked complete" });
      fetchAll();
    } catch (err: any) {
      toast({
        title: "Couldn't update progress",
        description: err.response?.data?.message,
        variant: "destructive",
      });
    }
  };

  const handleGenerateCertificate = async () => {
    setGeneratingCert(true);
    try {
      await certificateApi.generate(courseId);
      toast({ title: "Certificate generated!", description: "Find it in your certificates page." });
      router.push("/certificates");
    } catch (err: any) {
      toast({
        title: "Couldn't generate certificate",
        description: err.response?.data?.message,
        variant: "destructive",
      });
    } finally {
      setGeneratingCert(false);
    }
  };

  const isCompleted = (materialId: number) =>
    progress?.materials.find((m) => m.id === materialId)?.is_completed;

  const isOwner = user && course && (user.id === course.created_by || user.role === "admin");

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        {loading ? (
          <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="mt-4 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-3/4" />
          </div>
        ) : !course ? (
          <div className="mx-auto max-w-5xl px-4 py-20 text-center">
            <h1 className="font-display text-2xl font-semibold">Course not found</h1>
            <Link href="/courses">
              <Button variant="outline" className="mt-4">
                Back to courses
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-border bg-secondary/30">
              <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
                <Link
                  href="/courses"
                  className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  All courses
                </Link>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    {course.category && <Badge className="mb-3">{course.category}</Badge>}
                    <h1 className="font-display text-3xl font-semibold tracking-tight">{course.title}</h1>
                    {course.instructor_name && (
                      <p className="mt-2 text-sm text-muted-foreground">
                        Taught by <span className="font-medium text-foreground">{course.instructor_name}</span>
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {isOwner && (
                      <>
                        <Link href={`/instructor/courses/${course.id}/materials`}>
                          <Button variant="outline">Manage materials</Button>
                        </Link>
                        <Link href={`/instructor/courses/${course.id}/enrollments`}>
                          <Button variant="outline">
                            <Users className="mr-1.5 h-4 w-4" />
                            Enrollments
                          </Button>
                        </Link>
                      </>
                    )}
                    {user?.role === "student" && !enrollment && (
                      <Button onClick={handleEnroll} disabled={enrolling}>
                        {enrolling && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Enroll now
                      </Button>
                    )}
                    {user?.role === "student" && enrollment?.status === "completed" && (
                      <Button onClick={handleGenerateCertificate} disabled={generatingCert}>
                        {generatingCert ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Award className="mr-1.5 h-4 w-4" />
                        )}
                        Get certificate
                      </Button>
                    )}
                  </div>
                </div>
                {course.description && <p className="mt-4 max-w-2xl text-muted-foreground">{course.description}</p>}

                {enrollment && progress && (
                  <div className="mt-6 max-w-sm">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">Your progress</span>
                      <span className="text-muted-foreground">{progress.percentage}%</span>
                    </div>
                    <Progress value={progress.percentage} className="mt-2" />
                  </div>
                )}
              </div>
            </div>

            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
              <h2 className="font-display text-xl font-semibold">Course materials</h2>
              {(!course.materials || course.materials.length === 0) ? (
                <p className="mt-4 text-sm text-muted-foreground">No materials added to this course yet.</p>
              ) : (
                <div className="mt-4 space-y-2">
                  {course.materials.map((material, idx) => {
                    const Icon = materialIcon[material.type] || FileText;
                    const completed = isCompleted(material.id);
                    const canAccess = !!enrollment || isOwner;
                    return (
                      <Card key={material.id} className={!canAccess ? "opacity-60" : ""}>
                        <CardContent className="flex items-center gap-4 p-4">
                          <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-medium text-muted-foreground">
                            {idx + 1}
                          </span>
                          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-accent">
                            <Icon className="h-4.5 w-4.5 text-accent-foreground" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{material.title}</p>
                            <p className="text-xs capitalize text-muted-foreground">{material.type}</p>
                          </div>
                          {canAccess ? (
                            <div className="flex items-center gap-2">
                              {material.type === "quiz" ? (
                                <Link href={`/courses/${courseId}/materials/${material.id}/quiz`}>
                                  <Button size="sm" variant="outline">
                                    {completed ? "Review quiz" : "Take quiz"}
                                  </Button>
                                </Link>
                              ) : (
                                <Link href={`/courses/${courseId}/materials/${material.id}`}>
                                  <Button size="sm" variant="outline">
                                    {material.type === "video" ? "Watch" : "Read"}
                                  </Button>
                                </Link>
                              )}
                              {user?.role === "student" && enrollment && (
                                <button
                                  onClick={() => !completed && handleMarkComplete(material.id)}
                                  className="flex h-7 w-7 items-center justify-center rounded-full"
                                  title={completed ? "Completed" : "Mark complete"}
                                >
                                  {completed ? (
                                    <CheckCircle2 className="h-5 w-5 text-primary" />
                                  ) : (
                                    <Circle className="h-5 w-5 text-muted-foreground hover:text-foreground" />
                                  )}
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">Enroll to access</span>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
