import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { eventService } from '../../services/eventService';
import { getMainEvents, getSubEvents } from '../../utils/storage';

export const fetchAllEvents = createAsyncThunk('events/fetchAll', async () => {
  const [mainEvents, subEvents] = await Promise.all([
    eventService.getAllMainEvents(),
    eventService.getAllSubEvents(),
  ]);
  return { mainEvents, subEvents };
});

export const createMainEvent = createAsyncThunk('events/createMain', async (data) => {
  return await eventService.createMainEvent(data);
});

export const updateMainEvent = createAsyncThunk('events/updateMain', async ({ id, data }) => {
  return await eventService.updateMainEvent(id, data);
});

export const deleteMainEvent = createAsyncThunk('events/deleteMain', async (id) => {
  return await eventService.deleteMainEvent(id);
});

export const createSubEvent = createAsyncThunk('events/createSub', async (data) => {
  return await eventService.createSubEvent(data);
});

export const updateSubEvent = createAsyncThunk('events/updateSub', async ({ id, data }) => {
  return await eventService.updateSubEvent(id, data);
});

export const deleteSubEvent = createAsyncThunk('events/deleteSub', async (id) => {
  return await eventService.deleteSubEvent(id);
});

// Backward-compatibility aliases
export const addEvent = createMainEvent;
export const updateEvent = updateMainEvent;

const initialMain = getMainEvents();
const initialSub = getSubEvents();

const eventsSlice = createSlice({
  name: 'events',
  initialState: {
    mainEvents: initialMain,
    subEvents: initialSub,
    items: [...initialMain, ...initialSub], // compatibility alias
    loading: false,
    error: null,
    searchQuery: '',
    selectedCategory: 'All',
  },
  reducers: {
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllEvents.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAllEvents.fulfilled, (state, action) => {
        state.loading = false;
        state.mainEvents = action.payload.mainEvents;
        state.subEvents = action.payload.subEvents;
        state.items = [...action.payload.mainEvents, ...action.payload.subEvents];
      })
      .addCase(fetchAllEvents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(createMainEvent.fulfilled, (state, action) => {
        state.mainEvents.unshift(action.payload);
        state.items = [...state.mainEvents, ...state.subEvents];
      })
      .addCase(updateMainEvent.fulfilled, (state, action) => {
        const i = state.mainEvents.findIndex((e) => e.id === action.payload.id);
        if (i !== -1) {
          state.mainEvents[i] = action.payload;
          state.items = [...state.mainEvents, ...state.subEvents];
        }
      })
      .addCase(deleteMainEvent.fulfilled, (state, action) => {
        state.mainEvents = state.mainEvents.filter((e) => e.id !== action.payload.id);
        state.items = [...state.mainEvents, ...state.subEvents];
      })
      .addCase(createSubEvent.fulfilled, (state, action) => {
        state.subEvents.unshift(action.payload);
        state.items = [...state.mainEvents, ...state.subEvents];
      })
      .addCase(updateSubEvent.fulfilled, (state, action) => {
        const i = state.subEvents.findIndex((s) => s.id === action.payload.id);
        if (i !== -1) {
          state.subEvents[i] = action.payload;
          state.items = [...state.mainEvents, ...state.subEvents];
        }
      })
      .addCase(deleteSubEvent.fulfilled, (state, action) => {
        state.subEvents = state.subEvents.filter((s) => s.id !== action.payload.id);
        state.items = [...state.mainEvents, ...state.subEvents];
      });
  },
});

export const { setSearchQuery, setSelectedCategory } = eventsSlice.actions;
export default eventsSlice.reducer;
