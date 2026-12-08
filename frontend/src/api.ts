export type Registration = {
  id: string;
  name: string;
  email: string;
  track: string;
  experience: string;
  registeredAt: string;
};

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8787/api";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(body.error || "Something went wrong.", response.status);
  return body as T;
}

export function submitRegistration(input: Omit<Registration, "id" | "registeredAt">) {
  return request<{ registration: Registration; emailSent: boolean; emailWarning?: string }>("/registrations", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function resendConfirmation(email: string) {
  return request<{ emailSent: boolean }>("/registrations/resend-confirmation", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function loginAdmin(email: string, password: string) {
  return request<{ token: string; admin: { email: string; role: string } }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function fetchRegistrations(token: string) {
  return request<{ registrations: Registration[] }>("/registrations", {
    headers: { Authorization: `Bearer ${token}` },
  });
}
