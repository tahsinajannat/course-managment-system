"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { enrollmentApi, coursesApi } from "@/lib/api";
import { Enrollment, Course } from "@/types";
import { ArrowLeft, Users } from "lucide-react";

const statusVariant: Record<string, "default" | "success" | "secondary"> = {
  active: "default",
  completed: "success",
  dropped: "secondary",
};

export default function CourseEnrollmentsPage() {
  const params = useParams();
  const courseId = Number(params.id);
  const [course, setCourse] = useState<Course | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([coursesApi.getById(courseId), enrollmentApi.getCourseEnrollments(courseId)])
      .then(([courseRes, enrollRes]) => {
        setCourse(courseRes.data.data);
        setEnrollments(enrollRes.data.data);
      })
      .finally(() => setLoading(false));
  }, [courseId]);

  return (
    <ProtectedRoute allowedRoles={["instructor", "admin"]}>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
            <Link
              href={`/courses/${courseId}`}
              className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to course
            </Link>
            <PageHeader
              title={course ? `${course.title} — enrollments` : "Enrollments"}
              description={`${enrollments.length} student${enrollments.length === 1 ? "" : "s"} enrolled`}
            />

            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
              </div>
            ) : enrollments.length === 0 ? (
              <EmptyState icon={Users} title="No enrollments yet" description="Students who enroll will show up here." />
            ) : (
              <div className="space-y-2">
                {enrollments.map((e) => {
                  const initials = e.student_name
                    ?.split(" ")
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase();
                  return (
                    <Card key={e.id}>
                      <CardContent className="flex items-center gap-4 p-4">
                        <Avatar>
                          <AvatarFallback>{initials}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{e.student_name}</p>
                          <p className="text-xs text-muted-foreground">{e.student_email}</p>
                        </div>
                        <Badge variant={statusVariant[e.status]}>{e.status}</Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(e.enrolled_at).toLocaleDateString()}
                        </span>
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
