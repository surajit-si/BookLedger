export type UserType = {
  name: string;
  id: number;
  createdAt: Date;
  updatedAt: Date;
  address: string;
  email?: string | null;
  phone: string;
  role: "MEMBER" | "STAFF" | "ADMIN" | null;
};
