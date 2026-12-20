export type VerificationRequest = {
  id: number;
  user_id: number;
  status: string;
  rejection_reason?: string;
  reviewed_by_id?: number;
  applied_at: string;
  reviewed_at?: string;
  createdAt: string;
  updatedAt: string;
  user: {
    name: string;
    email: string | null;
    id: number;
    createdAt: Date;
    address: string;
    phone: string;
  };
};
