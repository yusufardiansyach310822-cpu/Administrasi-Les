/**
 * Phase 0 Security Verification Specification (Dirty Dozen Rules Test Matrix)
 * Targets @firebase/rules-unit-testing when run against a Firestore Emulator.
 */
import assert from 'node:assert/strict';

export interface DirtyDozenCase {
  id: number;
  name: string;
  actor: { uid: string; email?: string; email_verified?: boolean } | null;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unverified admin email spoof on adminSettings',
    actor: { uid: 'u1', email: 'yusufardiansyach310822@gmail.com', email_verified: false },
    operation: 'get',
    path: 'adminSettings/payment',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-student profile read by another verified parent',
    actor: { uid: 'u2', email: 'parenta@gmail.com', email_verified: true },
    operation: 'get',
    path: 'students/student_b',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Blanket list query on students collection without owner filter',
    actor: { uid: 'u2', email: 'parenta@gmail.com', email_verified: true },
    operation: 'list',
    path: 'students',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Access student record when parentEmail is blank',
    actor: { uid: 'u2', email: 'parenta@gmail.com', email_verified: true },
    operation: 'get',
    path: 'students/student_unlinked',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Student/parent attempting to read Admin-only privateNotes',
    actor: { uid: 'u2', email: 'parenta@gmail.com', email_verified: true },
    operation: 'get',
    path: 'students/student_a/privateNotes/jrn_1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Student attempting to modify sessionRate on own student document',
    actor: { uid: 'u2', email: 'parenta@gmail.com', email_verified: true },
    operation: 'update',
    path: 'students/student_a',
    payload: { sessionRate: 0 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Student updating disallowed field (title) on homework document',
    actor: { uid: 'u2', email: 'parenta@gmail.com', email_verified: true },
    operation: 'update',
    path: 'students/student_a/homeworks/hw_1',
    payload: { title: 'Hacked Homework', completed: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Shadow ghost field injection during student creation',
    actor: { uid: 'admin', email: 'yusufardiansyach310822@gmail.com', email_verified: true },
    operation: 'create',
    path: 'students/student_ghost',
    payload: { name: 'Ghost', isVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Path ID poisoning with invalid characters',
    actor: { uid: 'admin', email: 'yusufardiansyach310822@gmail.com', email_verified: true },
    operation: 'create',
    path: 'students/bad$id$poison',
    payload: { name: 'Bad ID' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Client-forged createdAt timestamp on schedule create',
    actor: { uid: 'admin', email: 'yusufardiansyach310822@gmail.com', email_verified: true },
    operation: 'create',
    path: 'students/student_a/schedules/sch_forged',
    payload: { date: '2026-12-10', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Modifying immutable createdAt field during student update',
    actor: { uid: 'admin', email: 'yusufardiansyach310822@gmail.com', email_verified: true },
    operation: 'update',
    path: 'students/student_a',
    payload: { createdAt: '2025-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Oversized materialSummary string (>4000 chars) on journal write',
    actor: { uid: 'admin', email: 'yusufardiansyach310822@gmail.com', email_verified: true },
    operation: 'create',
    path: 'students/student_a/journals/jrn_huge',
    payload: { materialSummary: 'x'.repeat(4500) },
    expected: 'PERMISSION_DENIED',
  },
];

assert.equal(DIRTY_DOZEN_TESTS.length, 12);
