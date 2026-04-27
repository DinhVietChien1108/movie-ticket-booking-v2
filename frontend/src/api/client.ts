import type { Booking, Movie, Seat, Showtime, User } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const TOKEN_KEY = 'movie_ticket_access_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };

  if (options.headers) {
    Object.assign(headers, options.headers as Record<string, string>);
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const data = await response.json();
      message = data.detail || data.message || message;
    } catch {
      // ignore non-json response
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const api = {
  async register(payload: { email: string; full_name: string; password: string; role?: 'CUSTOMER' | 'ADMIN'; admin_code?: string }) {
    return request<User>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  async login(payload: { email: string; password: string }) {
    const data = await request<{ access_token: string; token_type: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    setToken(data.access_token);
    return data;
  },

  me() {
    return request<User>('/api/auth/me');
  },

  movies(search = '') {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    return request<Movie[]>(`/api/movies${query}`);
  },

  movie(slug: string) {
    return request<Movie>(`/api/movies/${slug}`);
  },

  movieShowtimes(movieId: number) {
    return request<Showtime[]>(`/api/movies/${movieId}/showtimes`);
  },

  showtimeSeats(showtimeId: number) {
    return request<Seat[]>(`/api/showtimes/${showtimeId}/seats`);
  },

  createBooking(payload: { showtime_id: number; seat_ids: number[] }) {
    return request<Booking>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  myBookings() {
    return request<Booking[]>('/api/bookings/me');
  },

  cancelBooking(id: number) {
    return request<Booking>(`/api/bookings/${id}/cancel`, { method: 'PATCH' });
  },

  adminCreateMovie(payload: {
    title: string;
    description: string;
    duration_minutes: number;
    age_rating?: string;
    poster_url?: string | null;
    trailer_url?: string | null;
    release_date?: string | null;
    status?: string;
  }) {
    return request<Movie>('/api/admin/movies', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  adminUpdateMovie(id: number, payload: {
    title?: string;
    description?: string;
    duration_minutes?: number;
    age_rating?: string;
    poster_url?: string | null;
    trailer_url?: string | null;
    release_date?: string | null;
    status?: string;
  }) {
    return request<Movie>(`/api/admin/movies/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    });
  },

  adminDeleteMovie(id: number) {
    return request<void>(`/api/admin/movies/${id}`, {
      method: 'DELETE'
    });
  },

  adminBookings() {
    return request<Booking[]>('/api/admin/bookings');
  }
};

export function formatMoney(value: number | string) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(value));
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value));
}
