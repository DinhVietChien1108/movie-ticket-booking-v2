export type User = {
  id: number;
  email: string;
  full_name: string;
  role: 'CUSTOMER' | 'ADMIN';
  created_at: string;
};

export type Movie = {
  id: number;
  title: string;
  slug: string;
  description: string;
  duration_minutes: number;
  age_rating: string;
  poster_url?: string | null;
  trailer_url?: string | null;
  release_date?: string | null;
  status: string;
  created_at: string;
};

export type Cinema = {
  id: number;
  name: string;
  address: string;
  city: string;
};

export type Auditorium = {
  id: number;
  cinema_id: number;
  name: string;
  total_rows: number;
  seats_per_row: number;
  cinema_name?: string;
  cinema_city?: string;
};

export type Showtime = {
  id: number;
  movie_id: number;
  auditorium_id: number;
  start_time: string;
  price: string;
  status: string;
  movie_title: string;
  movie_slug: string;
  cinema_name: string;
  cinema_city: string;
  auditorium_name: string;
};

export type Seat = {
  id: number;
  row_label: string;
  seat_number: number;
  seat_type: string;
  booked: boolean;
};

export type BookingSeat = {
  seat_id: number;
  row_label: string;
  seat_number: number;
  seat_type: string;
  price: string;
};

export type Booking = {
  id: number;
  code: string;
  status: string;
  total_amount: string;
  created_at: string;
  showtime_id: number;
  start_time: string;
  movie_title: string;
  movie_slug: string;
  cinema_name: string;
  cinema_city: string;
  auditorium_name: string;
  seats: BookingSeat[];
};
