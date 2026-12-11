import apiClient, { USE_BACKEND } from './api';
import {
  getMainRegistrations,
  saveMainRegistrations,
  getSubRegistrations,
  saveSubRegistrations,
  getMainEvents,
  saveMainEvents,
  getSubEvents,
  saveSubEvents,
  getEntryLogs,
  saveEntryLogs,
  getFoodLogs,
  saveFoodLogs,
  addNotification,
} from '../utils/storage';

const delay = (ms = 100) => new Promise((resolve) => setTimeout(resolve, ms));

export const registrationService = {
  async getAllSummary() {
    if (USE_BACKEND) {
      const { data } = await apiClient.get('/registrations/summary');
      saveMainRegistrations(data.mainRegistrations || []);
      saveSubRegistrations(data.subRegistrations || []);
      saveEntryLogs(data.entryLogs || []);
      saveFoodLogs(data.foodLogs || []);
      return data;
    }
    return {
      mainRegistrations: getMainRegistrations(),
      subRegistrations: getSubRegistrations(),
      entryLogs: getEntryLogs(),
      foodLogs: getFoodLogs(),
    };
  },

  async getEntryLogs() {
    if (USE_BACKEND) {
      const { data } = await apiClient.get('/registrations/entry-logs');
      saveEntryLogs(data);
      return data;
    }
    return getEntryLogs();
  },

  async getFoodLogs() {
    if (USE_BACKEND) {
      const { data } = await apiClient.get('/registrations/food-logs');
      saveFoodLogs(data);
      return data;
    }
    return getFoodLogs();
  },

  // 1. Student registers for Main Event (generates Main Event Entry QR - Type 1)
  async registerForMainEvent(mainEventId, student) {
    if (USE_BACKEND) {
      const { data } = await apiClient.post('/registrations/main', {
        mainEventId,
        studentId: student.id,
      });
      return data;
    }

    await delay();
    const mainEvents = getMainEvents();
    const mainEvent = mainEvents.find((m) => m.id === mainEventId);
    if (!mainEvent) throw new Error('Main Event not found');

    if (mainEvent.registeredCount >= mainEvent.capacity) {
      throw new Error('Main event capacity is full!');
    }

    const mainRegs = getMainRegistrations();
    const existing = mainRegs.find(
      (r) =>
        r.mainEventId === mainEventId &&
        r.studentId === student.id &&
        r.registrationStatus === 'confirmed'
    );
    if (existing) {
      throw new Error('You are already registered for this Main Event!');
    }

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const entryTicketId = `ME-ENTRY-INF27-${randomCode}`;

    const newReg = {
      id: `mreg_${Date.now()}`,
      mainEventId: mainEvent.id,
      mainEventName: mainEvent.name,
      studentId: student.id,
      studentName: student.name,
      registerNumber: student.registerNumber,
      department: student.department,
      year: student.year || '3rd Year',
      email: student.email,
      phone: student.phone || 'N/A',
      entryTicketId,
      registrationStatus: 'confirmed',
      entryStatus: 'not_entered',
      entryTimestamp: null,
      entryStaffName: null,
      foodStatus: 'eligible',
      foodCollectedAt: null,
      foodStaffName: null,
      registrationDate: new Date().toISOString().split('T')[0],
    };

    mainRegs.unshift(newReg);
    saveMainRegistrations(mainRegs);

    mainEvent.registeredCount += 1;
    saveMainEvents(mainEvents);

    addNotification({
      title: 'Main Event Entry Pass Issued',
      message: `Your Entry QR #${entryTicketId} for ${mainEvent.name} is ready.`,
      type: 'success',
      role: 'student',
    });

    return newReg;
  },

  // 2. Student registers for Sub-Event (generates Sub-Event Registration QR - Type 2)
  async registerForSubEvent(subEventId, student) {
    if (USE_BACKEND) {
      const { data } = await apiClient.post('/registrations/sub', {
        subEventId,
        studentId: student.id,
      });
      return data;
    }

    await delay();
    const subEvents = getSubEvents();
    const subEvent = subEvents.find((s) => s.id === subEventId);
    if (!subEvent) throw new Error('Sub-event not found');

    if (subEvent.status !== 'published') {
      throw new Error('Sub-event is not open for registration.');
    }

    if (subEvent.registeredCount >= subEvent.maxParticipants) {
      throw new Error('This sub-event has reached maximum participant capacity.');
    }

    const subRegs = getSubRegistrations();
    const existing = subRegs.find(
      (r) =>
        r.subEventId === subEventId &&
        r.studentId === student.id &&
        r.registrationStatus === 'confirmed'
    );
    if (existing) {
      throw new Error('You have already registered for this sub-event!');
    }

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const prefix = (subEvent.name || 'SE').split(' ')[0].toUpperCase();
    const ticketId = `SE-TKT-${prefix}-${randomSuffix}`;

    const newSubReg = {
      id: `sreg_${Date.now()}`,
      parentMainEventId: subEvent.parentMainEventId,
      subEventId: subEvent.id,
      subEventName: subEvent.name,
      venueName: subEvent.venueName,
      eventDate: subEvent.eventDate,
      studentId: student.id,
      studentName: student.name,
      registerNumber: student.registerNumber,
      department: student.department,
      email: student.email,
      ticketId,
      registrationStatus: 'confirmed',
      attendanceStatus: 'not_marked',
      attendedAt: null,
      registeredDate: new Date().toISOString().split('T')[0],
    };

    subRegs.unshift(newSubReg);
    saveSubRegistrations(subRegs);

    subEvent.registeredCount += 1;
    saveSubEvents(subEvents);

    addNotification({
      title: 'Sub-Event Registration Pass Issued',
      message: `Registered for "${subEvent.name}". Ticket #${ticketId}`,
      type: 'success',
      role: 'student',
    });

    return newSubReg;
  },

  // 3. Registration Staff verifies Main Event Entry (QR Type 1)
  async verifyMainEventEntry(codeOrRegNo, staffName) {
    if (USE_BACKEND) {
      const { data } = await apiClient.post('/registrations/verify-entry', {
        codeOrRegNo,
        staffName,
      });
      await this.getEntryLogs();
      return data;
    }

    await delay();
    const mainRegs = getMainRegistrations();
    const clean = codeOrRegNo.trim().toUpperCase();

    const reg = mainRegs.find(
      (r) =>
        r.entryTicketId.toUpperCase() === clean ||
        r.registerNumber.toUpperCase() === clean ||
        r.id.toUpperCase() === clean
    );

    if (!reg) {
      throw new Error(
        `Invalid Entry QR / Register Number "${clean}". Student is not registered for the Main Event.`
      );
    }

    if (reg.registrationStatus === 'cancelled') {
      throw new Error(`Registration for ${reg.studentName} was cancelled. Entry denied.`);
    }

    if (reg.entryStatus === 'entered') {
      throw new Error(
        `DUPLICATE ENTRY DETECTED! ${reg.studentName} (${reg.registerNumber}) already entered at ${reg.entryTimestamp} (Verified by ${reg.entryStaffName}).`
      );
    }

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const fullDate = new Date().toISOString().split('T')[0];
    const timestampStr = `${fullDate} ${now}`;

    reg.entryStatus = 'entered';
    reg.entryTimestamp = timestampStr;
    reg.entryStaffName = staffName || 'Gate Staff';

    saveMainRegistrations(mainRegs);

    const logs = getEntryLogs();
    logs.unshift({
      id: `elog_${Date.now()}`,
      ticketId: reg.entryTicketId,
      studentName: reg.studentName,
      registerNumber: reg.registerNumber,
      mainEvent: reg.mainEventName,
      timestamp: timestampStr,
      status: 'Verified Entry',
      staffName: reg.entryStaffName,
    });
    saveEntryLogs(logs);

    return reg;
  },

  // 4. Food Staff verifies Food Eligibility (QR Type 1)
  async verifyFoodDistribution(codeOrRegNo, staffName) {
    if (USE_BACKEND) {
      const { data } = await apiClient.post('/registrations/verify-food', {
        codeOrRegNo,
        staffName,
      });
      await this.getFoodLogs();
      return data;
    }

    await delay();
    const mainRegs = getMainRegistrations();
    const clean = codeOrRegNo.trim().toUpperCase();

    const reg = mainRegs.find(
      (r) =>
        r.entryTicketId.toUpperCase() === clean ||
        r.registerNumber.toUpperCase() === clean ||
        r.id.toUpperCase() === clean
    );

    if (!reg) {
      throw new Error(
        `Invalid QR / Ticket ID "${clean}". Student has not registered for this college event.`
      );
    }

    if (reg.registrationStatus === 'cancelled') {
      throw new Error(
        `Registration cancelled for ${reg.studentName}. Ineligible for food distribution.`
      );
    }

    if (reg.foodStatus === 'collected') {
      throw new Error(
        `ALREADY COLLECTED! Food was already distributed to ${reg.studentName} at ${reg.foodCollectedAt} (Distributed by ${reg.foodStaffName}). Duplicate distribution blocked.`
      );
    }

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const fullDate = new Date().toISOString().split('T')[0];
    const timestampStr = `${fullDate} ${now}`;

    reg.foodStatus = 'collected';
    reg.foodCollectedAt = timestampStr;
    reg.foodStaffName = staffName || 'Food Counter Staff';

    saveMainRegistrations(mainRegs);

    const foodLogs = getFoodLogs();
    foodLogs.unshift({
      id: `flog_${Date.now()}`,
      ticketId: reg.entryTicketId,
      studentName: reg.studentName,
      registerNumber: reg.registerNumber,
      timestamp: timestampStr,
      status: 'Meal Distributed',
      staffName: reg.foodStaffName,
    });
    saveFoodLogs(foodLogs);

    return reg;
  },

  // 5. Event Manager marks Sub-event attendance (QR Type 2 or Type 3 code)
  async markSubEventAttendance(subTicketOrRegNo, subEventId) {
    if (USE_BACKEND) {
      const { data } = await apiClient.post('/registrations/mark-attendance', {
        subTicketOrRegNo,
        subEventId,
      });
      return data;
    }

    await delay();
    const subRegs = getSubRegistrations();
    const clean = subTicketOrRegNo.trim().toUpperCase();

    const reg = subRegs.find(
      (r) =>
        r.subEventId === subEventId &&
        (r.ticketId.toUpperCase() === clean ||
          r.registerNumber.toUpperCase() === clean ||
          r.id.toUpperCase() === clean)
    );

    if (!reg) {
      throw new Error(
        `Student ticket "${clean}" is NOT registered for this specific sub-event.`
      );
    }

    if (reg.attendanceStatus === 'present') {
      throw new Error(
        `Duplicate scan! ${reg.studentName} was already marked PRESENT at ${reg.attendedAt}.`
      );
    }

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    reg.attendanceStatus = 'present';
    reg.attendedAt = now;

    saveSubRegistrations(subRegs);
    return reg;
  },
};
