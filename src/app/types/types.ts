export type UserType = {
  name: string;
  id: number;
  createdAt: Date;
  updatedAt: Date;
  address: string;
  email: string | null;
  password: string;
  phone: string;
  refreshToken: string | null;
  role: "MEMBER" | "STAFF" | "ADMIN" | null;
};
