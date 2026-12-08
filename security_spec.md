# Firestore Security Specification

## 1. Data Invariants
1. `users/{userId}` contains PII (`email`) and may only be read or written by the authenticated user matching `userId`.
2. `users/{userId}.verifiedStatus` must reflect `request.auth.token.email_verified == true` so a client cannot spoof verification status.
3. `leaderboard/{userId}` contains no PII (no `email`) and may only be read by verified signed-in users and written only by the owner matching `userId`.
4. `quizHistory/{historyId}` and `savedQuizzes/{savedId}` are strictly owned by `userId == request.auth.uid`, require email verification (`request.auth.token.email_verified == true`), and bound `questions` and `userAnswers` arrays to `<= 10`.
5. All `createdAt` / `updatedAt` timestamps must match `request.time`.

## 2. Dirty Dozen Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. Unauthenticated read of `/users/u1` -> DENIED.
2. Authenticated user `u2` reading `/users/u1` (PII blanket test) -> DENIED.
3. Unverified user setting `verifiedStatus: true` in `/users/u1` -> DENIED.
4. Shadow field injection `{ uid: "u1", ..., isAdmin: true }` in `/users/u1` -> DENIED.
5. Client-forged `createdAt` timestamp on `/quizHistory/h1` -> DENIED.
6. Unverified user creating a document in `/quizHistory/h1` -> DENIED.
7. User `u2` creating `/quizHistory/h1` with `userId: "u1"` (identity spoofing) -> DENIED.
8. Oversized ID `/quizHistory/<150-char-id>` (resource poisoning) -> DENIED.
9. Oversized topic string (> 120 chars) in `/savedQuizzes/s1` -> DENIED.
10. Unbounded questions array (> 10 elements) in `/quizHistory/h1` -> DENIED.
11. User `u2` updating `/leaderboard/u1` -> DENIED.
12. Unscoped `list` query on `/quizHistory` without matching `userId == request.auth.uid` -> DENIED.
