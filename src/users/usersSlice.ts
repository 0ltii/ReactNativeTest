import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

export type Company = { name: string };
export type Address = { street: string; suite: string; city: string; zipcode: string };
export type User = {
  id: number;
  name: string;
  email: string;
  company?: Company;
  phone?: string;
  website?: string;
  address?: Address;
  _local?: boolean;
};

type UsersState = {
  items: User[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error?: string;
};

const initialState: UsersState = {
  items: [],
  status: 'idle',
};

export const fetchUsers = createAsyncThunk('users/fetchUsers', async () => {
  const res = await fetch('https://jsonplaceholder.typicode.com/users');
  const data = (await res.json()) as User[];
  return data;
});

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    addUserAtTop(state, action: PayloadAction<User>) {
      state.items = [action.payload, ...state.items];
    },
    updateUser(state, action: PayloadAction<User>) {
      state.items = state.items.map(u => (u.id === action.payload.id ? action.payload : u));
    },
    deleteUser(state, action: PayloadAction<number>) {
      state.items = state.items.filter(u => u.id !== action.payload);
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.status = 'loading';
        state.error = undefined;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      });
  },
});

export const { addUserAtTop, updateUser, deleteUser } = usersSlice.actions;
export default usersSlice.reducer;


