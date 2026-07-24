import axios from "axios";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export const api = axios.create({
  baseURL: API_BASE,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// Auth
export const authApi = {
  register: (data: { name: string; email: string; password: string; role?: string }) =>
    api.post("/auth/register", data),
  login: (data: { email: string; password: string }) => api.post("/auth/login", data),
  getMe: () => api.get("/auth/me"),
  updateMe: (data: { name?: string; password?: string }) => api.put("/auth/me", data),
};

// Courses
export const coursesApi = {
  getAll: (params?: { category?: string; search?: string; page?: number; limit?: number }) =>
    api.get("/courses", { params }),
  getById: (id: number) => api.get(`/courses/${id}`),
  create: (data: { title: string; description?: string; category?: string }) =>
    api.post("/courses", data),
  update: (id: number, data: { title?: string; description?: string; category?: string }) =>
    api.put(`/courses/${id}`, data),
  delete: (id: number) => api.delete(`/courses/${id}`),
  getCreatorCourses: () => api.get("/courses/creator"),
};

// Enrollments
export const enrollmentApi = {
  enroll: (course_id: number) => api.post("/enrollments", { course_id }),
  getMyEnrollments: () => api.get("/enrollments/my"),
  getCourseEnrollments: (courseId: number) => api.get(`/enrollments/course/${courseId}`),
  updateStatus: (id: number, status: string) => api.put(`/enrollments/${id}/status`, { status }),
  unenroll: (id: number) => api.delete(`/enrollments/${id}`),
};

// Materials
export const materialsApi = {
  getAll: (courseId: number) => api.get(`/courses/${courseId}/materials`),
  getById: (courseId: number, id: number) => api.get(`/courses/${courseId}/materials/${id}`),
  create: (courseId: number, data: { type: string; title: string; url?: string }) =>
    api.post(`/courses/${courseId}/materials`, data),
  update: (courseId: number, id: number, data: { title?: string; url?: string }) =>
    api.put(`/courses/${courseId}/materials/${id}`, data),
  delete: (courseId: number, id: number) => api.delete(`/courses/${courseId}/materials/${id}`),
};

// Progress
export const progressApi = {
  markComplete: (material_id: number) => api.post("/progress/complete", { material_id }),
  getCourseProgress: (courseId: number) => api.get(`/progress/course/${courseId}`),
};

// Quiz
export const quizApi = {
  getQuestions: (materialId: number) => api.get(`/materials/${materialId}/questions`),
  addQuestion: (materialId: number, data: { question: string; options: { option_text: string; is_correct: boolean }[] }) =>
    api.post(`/materials/${materialId}/questions`, data),
  updateQuestion: (id: number, data: { question: string }) => api.put(`/questions/${id}`, data),
  deleteQuestion: (id: number) => api.delete(`/questions/${id}`),
  submitQuiz: (materialId: number, answers: { question_id: number; option_id: number }[]) =>
    api.post(`/materials/${materialId}/quiz/submit`, { answers }),
};

// Certificates
export const certificateApi = {
  generate: (course_id: number) => api.post("/certificates/generate", { course_id }),
  getMyCertificates: () => api.get("/certificates/my"),
  verify: (code: string) => api.get(`/certificates/verify/${code}`),
  getCourseCertificates: (courseId: number) => api.get(`/courses/${courseId}/certificates`),
};

// Users (admin)
export const usersApi = {
  getAll: (params?: { role?: string; page?: number; limit?: number }) =>
    api.get("/users", { params }),
  getById: (id: number) => api.get(`/users/${id}`),
  update: (id: number, data: { name?: string; email?: string; role?: string }) =>
    api.put(`/users/${id}`, data),
  delete: (id: number) => api.delete(`/users/${id}`),
};
