# Security Specification - Teacher Call Helper

## Data Invariants
1. A Call must have a valid `teacherId` that exists in the `teachers` collection.
2. Only teachers (authenticated users) can read calls directed to them.
3. Students (unauthenticated or authenticated) can create calls.
4. Teachers can update call status to 'received'.
5. Teacher profiles can only be updated by the teacher themselves (if we implement auth) or we'll allow public creation/read for this simple app, but restricted writes.

## Identity & Role Mapping
- **Student**: Unauthenticated user. Can read `teachers` and create `calls`.
- **Teacher**: Authenticated user. Can update their own `teachers` document and read/update `calls` assigned to them.

## Dirty Dozen Payloads (Targeting Rejection)
1. Call with missing `teacherId`.
2. Call with invalid `timestamp` (not server time).
3. Call with oversized `message` (prevent resource exhaustion).
4. Call with `status` set to 'received' initially.
5. Unauthorized update of a teacher's name by a student.
6. Reading calls belonging to another teacher.
7. Deleting a call by a student.
8. Injecting a 1MB string as a `teacherId`.
9. Creating a call for a non-existent teacher.
10. Updating `updatedAt` without using server timestamp.
11. Changing `teacherId` on an existing call.
12. Attempting to list all calls as a student.

## Test Runner (Schema)
I'll implement the rules and verify them.
