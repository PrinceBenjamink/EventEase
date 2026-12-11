import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { bookingService } from '../../services/bookingService';

export const fetchBookings = createAsyncThunk('bookings/fetchBookings', async () => {
  return await bookingService.getAllBookings();
});

export const createNewBooking = createAsyncThunk('bookings/createNewBooking', async (bookingData) => {
  return await bookingService.createBooking(bookingData);
});

export const approveBooking = createAsyncThunk(
  'bookings/approveBooking',
  async ({ bookingId, approverName }) => {
    return await bookingService.approveBooking(bookingId, approverName);
  }
);

export const rejectBooking = createAsyncThunk(
  'bookings/rejectBooking',
  async ({ bookingId, reason, approverName }) => {
    return await bookingService.rejectBooking(bookingId, reason, approverName);
  }
);

const bookingsSlice = createSlice({
  name: 'bookings',
  initialState: {
    items: [],
    loading: false,
    error: null,
    filterStatus: 'all',
  },
  reducers: {
    setFilterStatus: (state, action) => {
      state.filterStatus = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBookings.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchBookings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(createNewBooking.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(approveBooking.fulfilled, (state, action) => {
        const index = state.items.findIndex((b) => b.id === action.payload.id);
        if (index >= 0) {
          state.items[index] = action.payload;
        }
      })
      .addCase(rejectBooking.fulfilled, (state, action) => {
        const index = state.items.findIndex((b) => b.id === action.payload.id);
        if (index >= 0) {
          state.items[index] = action.payload;
        }
      });
  },
});

export const { setFilterStatus } = bookingsSlice.actions;
export default bookingsSlice.reducer;
