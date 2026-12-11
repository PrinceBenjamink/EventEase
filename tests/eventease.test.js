import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  checkTimeOverlap,
  isValidSeceEmail,
  isValidRegisterNumber,
} from '../src/utils/validators.js';

describe('Venue Booking Time-Slot Conflict Rules', () => {
  it('allows consecutive adjacent bookings without conflict', () => {
    assert.equal(checkTimeOverlap('10:00', '12:00', '12:00', '14:00'), false);
    assert.equal(checkTimeOverlap('12:00', '14:00', '10:00', '12:00'), false);
  });

  it('detects partial and contained overlapping bookings', () => {
    assert.equal(checkTimeOverlap('10:00', '13:30', '12:00', '15:00'), true);
    assert.equal(checkTimeOverlap('11:00', '12:00', '10:00', '14:00'), true);
    assert.equal(checkTimeOverlap('09:00', '13:00', '09:00', '13:00'), true);
  });
});

describe('SECE Institutional Student Validation', () => {
  it('accepts valid @sece.ac.in student emails', () => {
    assert.equal(isValidSeceEmail('rahul.23cs@sece.ac.in'), true);
    assert.equal(isValidSeceEmail('ANANYA.23IT@SECE.AC.IN'), true);
  });

  it('rejects external consumer emails', () => {
    assert.equal(isValidSeceEmail('student@gmail.com'), false);
    assert.equal(isValidSeceEmail(''), false);
  });

  it('accepts exactly 12-digit register numbers and rejects invalid formats', () => {
    assert.equal(isValidRegisterNumber('711523104088'), true);
    assert.equal(isValidRegisterNumber('71152310408'), false);
    assert.equal(isValidRegisterNumber('71152310408A'), false);
  });
});
