import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { venueService } from '../../services/venueService';
import { getVenues, getVenueRequests } from '../../utils/storage';

export const fetchVenuesAndRequests = createAsyncThunk('venues/fetchAll', async () => {
  const [venues, requests] = await Promise.all([
    venueService.getAllVenues(),
    venueService.getAllVenueRequests(),
  ]);
  return { venues, requests };
});

export const addVenue = createAsyncThunk('venues/addVenue', async (data) => {
  return await venueService.addVenue(data);
});

export const updateVenue = createAsyncThunk('venues/updateVenue', async ({ id, data }) => {
  return await venueService.updateVenue(id, data);
});

export const deleteVenue = createAsyncThunk('venues/deleteVenue', async (id) => {
  return await venueService.deleteVenue(id);
});

export const submitVenueRequest = createAsyncThunk('venues/submitRequest', async (data) => {
  return await venueService.submitVenueRequest(data);
});

export const approveVenueRequest = createAsyncThunk(
  'venues/approveRequest',
  async ({ requestId, approverName }) => {
    return await venueService.approveVenueRequest(requestId, approverName);
  }
);

export const rejectVenueRequest = createAsyncThunk(
  'venues/rejectRequest',
  async ({ requestId, reason, approverName }) => {
    return await venueService.rejectVenueRequest(requestId, reason, approverName);
  }
);

const initialVenues = getVenues();
const initialRequests = getVenueRequests();

const venuesSlice = createSlice({
  name: 'venues',
  initialState: {
    venues: initialVenues,
    items: initialVenues, // compatibility alias
    venueRequests: initialRequests,
    allBookings: initialRequests, // compatibility alias
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchVenuesAndRequests.fulfilled, (state, action) => {
        state.venues = action.payload.venues;
        state.items = action.payload.venues;
        state.venueRequests = action.payload.requests;
        state.allBookings = action.payload.requests;
      })
      .addCase(addVenue.fulfilled, (state, action) => {
        state.venues.unshift(action.payload);
        state.items = state.venues;
      })
      .addCase(updateVenue.fulfilled, (state, action) => {
        const i = state.venues.findIndex((v) => v.id === action.payload.id);
        if (i !== -1) {
          state.venues[i] = action.payload;
          state.items = state.venues;
        }
      })
      .addCase(deleteVenue.fulfilled, (state, action) => {
        state.venues = state.venues.filter((v) => v.id !== action.payload.id);
        state.items = state.venues;
      })
      .addCase(submitVenueRequest.fulfilled, (state, action) => {
        state.venueRequests.unshift(action.payload);
        state.allBookings = state.venueRequests;
      })
      .addCase(approveVenueRequest.fulfilled, (state, action) => {
        const i = state.venueRequests.findIndex((r) => r.id === action.payload.id);
        if (i !== -1) {
          state.venueRequests[i] = action.payload;
          state.allBookings = state.venueRequests;
        }
      })
      .addCase(rejectVenueRequest.fulfilled, (state, action) => {
        const i = state.venueRequests.findIndex((r) => r.id === action.payload.id);
        if (i !== -1) {
          state.venueRequests[i] = action.payload;
          state.allBookings = state.venueRequests;
        }
      });
  },
});

export default venuesSlice.reducer;
