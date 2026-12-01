
export type UserRole = "admin" | "auditor" | "technician";

// --------------------
// Authentication and User
// --------------------

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  is_active: boolean;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

// --------------------
// Warehouse
// --------------------

export interface WarehousePallet {
  id: number;
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
}

export interface WarehouseLocation {
  id: number;
  code: string;
  row_number: number;
  column_letter: string;
  location_type: "transfer" | "storage";
  is_occupied: boolean;
  pallet: WarehousePallet | null;
}

export interface Shuttle {
  id: number;
  shuttle_id: string;
  status:
    | "idle"
    | "moving"
    | "loading"
    | "unloading"
    | "maintenance"
    | "error";
  battery_level: number;
  updated_at: string;
}

// --------------------
// Pallets
// --------------------

export interface Pallet extends WarehousePallet {
  location: number;
  location_code: string;
  created_at: string;
  updated_at: string;
}

export interface PalletLoadRequest {
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
  destination_location_id: number;
}

export interface PalletUnloadRequest {
  pallet_id: number;
}

export interface PalletLoadResponse {
  message: string;
  pallet: Pallet;
}

export interface PalletUnloadResponse {
  message: string;
  pallet: {
    id: number;
    pallet_number: string;
  };
}

// --------------------
// Dashboard
// --------------------

export interface DashboardSummary {
  total_locations: number;
  occupied_locations: number;
  free_locations: number;
  occupancy_percentage: number;
}

export interface DailyWarehouseSnapshot {
  snapshot_date: string;
  occupied_locations: number;
  free_locations: number;
  occupancy_percentage: number;
}

// --------------------
// Admin User Management
// --------------------

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  role: "auditor" | "technician";
}

export interface UpdateUserRequest {
  email?: string;
  first_name?: string;
  last_name?: string;
  role?: "auditor" | "technician";
  is_active?: boolean;
}
