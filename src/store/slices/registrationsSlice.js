import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { registrationService } from '../../services/registrationService';
import {
  getMainRegistrations,
  getSubRegistrations,
  getEntryLogs,
  getFoodLogs,
} from '../../utils/storage';

export const fetchAllRegistrations = createAsyncThunk('registrations/fetchAll', async () => {
  return await registrationService.getAllSummary();
});

export const registerForMainEvent = createAsyncThunk(
  'registrations/registerMain',
  async ({ mainEventId, student }) => {
    return await registrationService.registerForMainEvent(mainEventId, student);
  }
);

export const registerForSubEvent = createAsyncThunk(
  'registrations/registerSub',
  async ({ subEventId, student }) => {
    return await registrationService.registerForSubEvent(subEventId, student);
  }
);

export const verifyMainEventEntry = createAsyncThunk(
  'registrations/verifyEntry',
  async ({ codeOrRegNo, staffName }) => {
    return await registrationService.verifyMainEventEntry(codeOrRegNo, staffName);
  }
);

export const verifyFoodDistribution = createAsyncThunk(
  'registrations/verifyFood',
  async ({ codeOrRegNo, staffName }) => {
    return await registrationService.verifyFoodDistribution(codeOrRegNo, staffName);
  }
);

export const markSubEventAttendance = createAsyncThunk(
  'registrations/markAttendance',
  async ({ subTicketOrRegNo, subEventId }) => {
    return await registrationService.markSubEventAttendance(subTicketOrRegNo, subEventId);
  }
);

export const checkInAttendee = verifyMainEventEntry;

const initialMainReg = getMainRegistrations();
const initialSubReg = getSubRegistrations();
const initialEntries = getEntryLogs();
const initialFoods = getFoodLogs();

const registrationsSlice = createSlice({
  name: 'registrations',
  initialState: {
    mainRegistrations: initialMainReg,
    subRegistrations: initialSubReg,
    items: [...initialMainReg, ...initialSubReg],
    entryLogs: initialEntries,
    foodLogs: initialFoods,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllRegistrations.fulfilled, (state, action) => {
        state.mainRegistrations = action.payload.mainRegistrations || [];
        state.subRegistrations = action.payload.subRegistrations || [];
        state.items = [...state.mainRegistrations, ...state.subRegistrations];
        state.entryLogs = action.payload.entryLogs || [];
        state.foodLogs = action.payload.foodLogs || [];
      })
      .addCase(registerForMainEvent.fulfilled, (state, action) => {
        state.mainRegistrations.unshift(action.payload);
        state.items = [...state.mainRegistrations, ...state.subRegistrations];
      })
      .addCase(registerForSubEvent.fulfilled, (state, action) => {
        state.subRegistrations.unshift(action.payload);
        state.items = [...state.mainRegistrations, ...state.subRegistrations];
      })
      .addCase(verifyMainEventEntry.fulfilled, (state, action) => {
        const i = state.mainRegistrations.findIndex((r) => r.id === action.payload.id);
        if (i !== -1) state.mainRegistrations[i] = action.payload;
        state.entryLogs = getEntryLogs();
        state.items = [...state.mainRegistrations, ...state.subRegistrations];
      })
      .addCase(verifyFoodDistribution.fulfilled, (state, action) => {
        const i = state.mainRegistrations.findIndex((r) => r.id === action.payload.id);
        if (i !== -1) state.mainRegistrations[i] = action.payload;
        state.foodLogs = getFoodLogs();
        state.items = [...state.mainRegistrations, ...state.subRegistrations];
      })
      .addCase(markSubEventAttendance.fulfilled, (state, action) => {
        const i = state.subRegistrations.findIndex((r) => r.id === action.payload.id);
        if (i !== -1) state.subRegistrations[i] = action.payload;
        state.items = [...state.mainRegistrations, ...state.subRegistrations];
      });
  },
});

export default registrationsSlice.reducer;
