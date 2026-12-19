import { createSlice } from "@reduxjs/toolkit";

export interface userType {
  name: string;
  id: number;
  email?: string;
  phone: string;
  address: string;
  role?: string;
  createdAt?: Date;
}

const initialState: userType | null = null;

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action) => {
      console.log(action.payload);

      return action.payload;
    },
  },
});

export const { setUser } = userSlice.actions;
export default userSlice.reducer;
