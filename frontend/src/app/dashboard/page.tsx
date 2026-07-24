"use client";
import { useEffect, useState} from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
import { useAuth } from "@/contexts/AuthContext";
import { enrollmentApi, coursesApi } from "@/lib/api";
import { Enrollment, Course } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { BookOpen, Plus, Users, ArrowRight, GraduationCap, LogOut, Users2 } from "lucide-react";

const statusVariant: Record<string, "default" | "success" | "secondary"> = {
  active: "default",
  completed: "success",
  dropped: "secondary",
};

function StudentDashboard() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchEnrollments = () => {
    setLoading(true);
    enrollmentApi
      .getMyEnrollments()
      .then((res) => setEnrollments(res.data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const handleUnenroll = async (id: number) => {
    try {
      await enrollmentApi.unenroll(id);
      toast({ title: "Unenrolled", description: "You've been removed from this course." });
      fetchEnrollments();
    } catch (err: any) {
      toast({
        title: "Couldn't unenroll",
        description: err.response?.data?.message,
        variant: "destructive",
      });
    }
  };

  const active = enrollments.filter((e) => e.status === "active").length;
  const completed = enrollments.filter((e) => e.status === "completed").length;

  return (
    <>
      <PageHeader
        title="My learning"
        description="Pick up where you left off."
        action={
          <Link href="/courses">
            <Button>
              <Plus className="mr-1.5 h-4 w-4" />
              Browse courses
            </Button>
          </Link>
        }
      />
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Enrolled courses</p>
            <p className="font-display text-2xl font-semibold">{enrollments.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">In progress</p>
            <p className="font-display text-2xl font-semibold">{active}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Completed</p>
            <p className="font-display text-2xl font-semibold">{completed}</p>
          </CardContent>
        </Card>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      ) : enrollments.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses yet"
          description="Enroll in a course to start tracking your progress here."
          action={
            <Link href="/courses">
              <Button>Browse courses</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((e) => (
            <Card key={e.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base leading-snug">{e.course_title}</CardTitle>
                  <Badge variant={statusVariant[e.status]} className="flex-shrink-0">
                    {e.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {e.category && (
                  <p className="text-xs text-muted-foreground">{e.category}</p>
                )}
              </CardContent>
              <CardFooter className="gap-2">
                <Link href={`/courses/${e.course_id}`} className="flex-1">
                  <Button variant="outline" className="w-full">
                    Continue
                    <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Button>
                </Link>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="flex-shrink-0 text-destructive" title="Unenroll">
                      <LogOut className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Unenroll from this course?</AlertDialogTitle>
                      <AlertDialogDescription>
                        You'll lose access to "{e.course_title}" and your progress in it. You can re-enroll later, but progress won't be restored.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleUnenroll(e.id)}>Unenroll</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

function InstructorDashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    coursesApi
      .getCreatorCourses()
      .then((res) => setCourses(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader
        title="My courses"
        description="Manage the courses you teach."
        action={
          <Link href="/instructor/courses/new">
            <Button>
              <Plus className="mr-1.5 h-4 w-4" />
              New course
            </Button>
          </Link>
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No courses yet"
          description="Create your first course to start teaching."
          action={
            <Link href="/instructor/courses/new">
              <Button>Create a course</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <Card key={c.id}>
              <CardHeader>
                <CardTitle className="text-base leading-snug">{c.title}</CardTitle>
                {c.category && <Badge className="w-fit">{c.category}</Badge>}
              </CardHeader>
              <CardContent>
                <p className="line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
              </CardContent>
              <CardFooter className="gap-2">
                <Link href={`/instructor/courses/${c.id}/edit`} className="flex-1">
                  <Button variant="outline" className="w-full">
                    Edit
                  </Button>
                </Link>
                <Link href={`/instructor/courses/${c.id}/materials`} className="flex-1">
                  <Button variant="outline" className="w-full">
                    Materials
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

function AdminDashboard() {
  return (
    <>
      <PageHeader title="Admin overview" description="Manage users and platform content." />
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/admin/users">
          <Card className="transition-shadow hover:shadow-md">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent">
                <Users className="h-6 w-6 text-accent-foreground" />
              </div>
              <div>
                <p className="font-display font-medium">Manage users</p>
                <p className="text-sm text-muted-foreground">View, edit roles, and remove users.</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/courses">
          <Card className="transition-shadow hover:shadow-md">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent">
                <BookOpen className="h-6 w-6 text-accent-foreground" />
              </div>
              <div>
                <p className="font-display font-medium">All courses</p>
                <p className="text-sm text-muted-foreground">Browse and moderate course content.</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            {user?.role === "student" && <StudentDashboard />}
            {user?.role === "instructor" && <InstructorDashboard />}
            {user?.role === "admin" && <AdminDashboard />}
          </div>
        </main>
        <Footer />
      </div>
    </ProtectedRoute>
  );
}
