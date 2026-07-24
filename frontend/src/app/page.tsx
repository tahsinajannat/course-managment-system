import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, BookOpen, Award, BarChart3, Users2, PlayCircle, FileQuestion, FileText } from "lucide-react";

const features = [
  {
    icon: BookOpen,
    title: "Structured courses",
    description: "Videos, articles, and quizzes organized into a clear path from start to finish.",
  },
  {
    icon: BarChart3,
    title: "Track your progress",
    description: "See exactly how much of a course you've completed and what's left.",
  },
  {
    icon: Award,
    title: "Earn certificates",
    description: "Finish a course and get a verifiable certificate to show for it.",
  },
  {
    icon: Users2,
    title: "Built for instructors",
    description: "Create courses, add materials, and watch enrollment roll in.",
  },
];

const materialTypes = [
  { icon: PlayCircle, label: "Video lessons" },
  { icon: FileQuestion, label: "Graded quizzes" },
  { icon: FileText, label: "Reading material" },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border">
          <div
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(60% 50% at 80% 0%, color-mix(in srgb, var(--accent) 70%, transparent), transparent)",
            }}
          />
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-2">
              <div>
                <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
                  Now enrolling — new courses added weekly
                </span>
                <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
                  Learn skills that
                  <br />
                  actually stick.
                </h1>
                <p className="mt-6 max-w-md text-lg text-muted-foreground">
                  Pathway is a focused learning platform: structured courses, graded quizzes,
                  and certificates you've actually earned.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/courses">
                    <Button size="lg">
                      Browse courses
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button size="lg" variant="outline">Create an account</Button>
                  </Link>
                </div>
                <div className="mt-10 flex flex-wrap gap-6">
                  {materialTypes.map((m) => (
                    <div key={m.label} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <m.icon className="h-4 w-4 text-primary" />
                      {m.label}
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative">
                <Card className="overflow-hidden">
                  <CardContent className="p-0">
                    <div className="flex items-center justify-between border-b border-border px-5 py-4">
                      <div>
                        <p className="text-sm font-medium">Intro to Data Analysis</p>
                        <p className="text-xs text-muted-foreground">8 materials · 64% complete</p>
                      </div>
                      <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
                        Active
                      </span>
                    </div>
                    <div className="space-y-0">
                      {[
                        { icon: PlayCircle, label: "Welcome & setup", done: true },
                        { icon: PlayCircle, label: "Working with spreadsheets", done: true },
                        { icon: FileQuestion, label: "Quiz: fundamentals", done: true },
                        { icon: FileText, label: "Reading: visualization basics", done: false },
                        { icon: PlayCircle, label: "Building your first chart", done: false },
                      ].map((item, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-3 border-b border-border px-5 py-3 last:border-0"
                        >
                          <div
                            className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full ${
                              item.done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                            }`}
                          >
                            <item.icon className="h-3.5 w-3.5" />
                          </div>
                          <span className={`text-sm ${item.done ? "text-foreground" : "text-muted-foreground"}`}>
                            {item.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-semibold tracking-tight">Everything a course needs</h2>
            <p className="mt-3 text-muted-foreground">
              From enrollment to certificate, the whole learning loop in one place.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <Card key={f.title} className="border-border">
                <CardContent className="p-6">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
                    <f.icon className="h-5 w-5 text-accent-foreground" />
                  </div>
                  <h3 className="font-display font-medium">{f.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{f.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border bg-secondary/40">
          <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8">
            <h2 className="font-display text-3xl font-semibold tracking-tight">Ready to start learning?</h2>
            <p className="mx-auto mt-3 max-w-md text-muted-foreground">
              Create a free account and enroll in your first course in under a minute.
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <Link href="/register">
                <Button size="lg">Get started</Button>
              </Link>
              <Link href="/courses">
                <Button size="lg" variant="outline">Explore courses</Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
