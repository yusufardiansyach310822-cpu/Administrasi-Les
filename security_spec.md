# Phase 0 Security Specification — Lentera Privat

## 1. Data Invariants
1. **Default Deny**: Every undefined path and every `list` on `/siteConfig`, `/adminSettings`, `/admins`, and `/students/{studentId}/privateNotes` (for non-admins) is denied.
2. **Verified Email Requirement**: No authenticated operation may rely on `request.auth.token.email` without `request.auth.token.email_verified == true`.
3. **Admin Boundary**: Only the bootstrapped admin (`yusufardiansyach310822@gmail.com` with `email_verified == true`) or a UID document present in `/admins/{uid}` may create/delete students, modify branding, edit payment settings, manage schedules/lesson plans/journals/evaluations, or read/write `privateNotes`.
4. **Student & Parent Isolation**: A verified student/parent account may only `get` or `list` `/students/{studentId}` and its non-private subcollections (`schedules`, `lessonPlans`, `journals`, `homeworks`, `evaluations`) when `student.parentEmail` is non-empty and matches `request.auth.token.email.lower()`.
5. **Private Teacher Notes Isolation**: `/students/{studentId}/privateNotes/{noteId}` is strictly `isAdmin()` for all reads and writes; parents/students never receive private notes over the network.
6. **Tiered Homework Updates**: Linked students/parents may only update `completed` and `updatedAt` on `/students/{studentId}/homeworks/{homeworkId}` (checked via `affectedKeys().hasOnly(['completed', 'updatedAt'])`), while `createdAt` remains immutable and `updatedAt == request.time`.
7. **Strict Schema & Bounds**: Every string field enforces `.size() <= MAX`, every array enforces `.size() <= MAX`, IDs match `^[a-zA-Z0-9_\-]+$`, and `createdAt`/`updatedAt` must equal `request.time`.
8. **Anti-Shadow-Field**: Document creation requires `keys().hasAll(...) && keys().hasOnly(...)` and updates enforce `affectedKeys().hasOnly(...)` plus schema helper validation.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unverified Admin Email Spoof**: `{ auth: { email: "yusufardiansyach310822@gmail.com", email_verified: false } }` reading `/adminSettings/payment` -> `PERMISSION_DENIED`.
2. **Cross-Student Get**: Verified user `parentA@gmail.com` calling `get(/students/student_b)` where `student_b.parentEmail == "parentb@gmail.com"` -> `PERMISSION_DENIED`.
3. **Blanket Student List Scrape**: Verified user `parentA@gmail.com` calling `list(/students)` without `where('parentEmail', '==', 'parenta@gmail.com')` -> `PERMISSION_DENIED`.
4. **Empty ParentEmail Hijack**: User attempting `get(/students/unlinked)` where `parentEmail == ""` -> `PERMISSION_DENIED`.
5. **Private Teacher Notes Read**: Verified owner `parentA@gmail.com` reading `/students/student_a/privateNotes/jrn_1` -> `PERMISSION_DENIED`.
6. **Student Privilege Escalation on Profile**: Verified owner `parentA@gmail.com` updating `/students/student_a` (`sessionRate: 0` or `parentEmail`) -> `PERMISSION_DENIED`.
7. **Homework Field Injection by Student**: `parentA@gmail.com` updating `/students/student_a/homeworks/hw_1` with `{ title: "Hacked", completed: true, updatedAt: request.time }` -> `PERMISSION_DENIED`.
8. **Shadow Ghost Field on Create**: Admin creating `/students/s1` with an extra `{ isVerified: true }` ghost field -> `PERMISSION_DENIED`.
9. **ID Poisoning**: Admin creating `/students/invalid$id_with_1500_chars` -> `PERMISSION_DENIED`.
10. **Client-Forged Timestamp**: Admin creating schedule with `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
11. **Immutable `createdAt` Tampering**: Admin updating `/students/s1` while altering `createdAt` -> `PERMISSION_DENIED`.
12. **Denial-of-Wallet Oversized String / Unbounded Array**: Admin creating journal with `materialSummary` > 4000 chars or `exercises` > 25 items -> `PERMISSION_DENIED`.
