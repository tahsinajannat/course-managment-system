export interface User {
  id: number;
  name: string;
  email: string;
  role: "student" | "instructor" | "admin";
  created_at?: string;
}

export interface Course {
  id: number;
  title: string;
  description?: string;
  category?: string;
  created_by: number;
  instructor_name?: string;
  created_at: string;
  materials?: Material[];
}

export interface Material {
  id: number;
  course_id: number;
  type: "video" | "quiz" | "article";
  title: string;
  url?: string;
  created_at: string;
  questions?: Question[];
  is_completed?: boolean;
  completed_at?: string;
}

export interface Enrollment {
  id: number;
  course_id: number;
  student_id: number;
  status: "active" | "completed" | "dropped";
  enrolled_at: string;
  course_title?: string;
  category?: string;
  description?: string;
  student_name?: string;
  student_email?: string;
}

export interface Question {
  id: number;
  question: string;
  options: QuestionOption[];
  created_at: string;
}

export interface QuestionOption {
  id: number;
  option_text: string;
  is_correct: boolean;
}

export interface Certificate {
  id: number;
  student_id: number;
  course_id: number;
  certificate_code: string;
  created_at: string;
  course_title?: string;
  student_name?: string;
  student_email?: string;
}

export interface Progress {
  total: number;
  completed: number;
  percentage: number;
  materials: (Material & { is_completed: boolean; completed_at?: string })[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
}
