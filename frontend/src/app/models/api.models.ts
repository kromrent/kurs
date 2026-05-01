export type ReservationStatus = 'CREATED' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
export type UserRole = 'ADMIN' | 'MANAGER' | 'CLIENT';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  phone: string;
  email: string;
  password: string;
}

export interface AuthSession {
  token: string;
  username: string;
  role: UserRole;
  clientId: number | null;
}

export interface RestaurantSummary {
  id: number;
  name: string;
  address: string;
  cuisine: string;
  workingHours: string;
  rating: number;
  images: RestaurantImage[];
}

export interface RestaurantImage {
  id: number;
  url: string;
  originalFileName: string;
}

export interface TableModel {
  id: number;
  restaurantId: number;
  tableNumber: string;
  seats: number;
  location: string;
}

export interface DishModel {
  id: number;
  restaurantId: number;
  name: string;
  description: string;
  price: number;
  calories: number;
}

export interface RestaurantDetails extends RestaurantSummary {
  tables: TableModel[];
  dishes: DishModel[];
}

export interface TableOccupation {
  tableId: number;
  startTime: string;
  endTime: string;
}

export interface RestaurantAvailability {
  restaurantId: number;
  reservationDate: string;
  occupiedSlots: TableOccupation[];
}

export interface CreateReservationPayload {
  tableId: number;
  reservationDate: string;
  startTime: string;
  endTime: string;
  guestCount: number;
  comment: string;
  dishIds: number[];
}

export interface UpdateReservationPayload {
  guestCount: number;
  comment: string;
  dishIds: number[];
}

export interface ReservationModel {
  id: number;
  tableId: number;
  restaurantId: number;
  restaurantName: string;
  tableNumber: string;
  clientId: number;
  clientName: string;
  reservationDate: string;
  startTime: string;
  endTime: string;
  guestCount: number;
  comment: string;
  status: ReservationStatus;
  dishes: DishModel[];
  createdAt: string;
}

export interface RestaurantUpsertPayload {
  name: string;
  address: string;
  cuisine: string;
  workingHours: string;
  rating: number;
}

export interface TableUpsertPayload {
  tableNumber: string;
  seats: number;
  location: string;
}

export interface DishUpsertPayload {
  name: string;
  description: string;
  price: number;
  calories: number;
}

export interface ApiErrorResponse {
  message?: string;
  error?: string;
  status?: number;
}
