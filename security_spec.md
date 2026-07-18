# Security Specification for FittGenZ

## Data Invariants
1. A user can only access their own profile.
2. A meal MUST belong to a user and can only be accessed by that user.
3. User profile 'goal' must be one of the predefined types.
4. Timestamps (createdAt) must be server-validated.
5. Macro nutrients and calories must be non-negative.

## The Dirty Dozen (Malicious Payloads)
1. **Identity Spoofing**: Attempt to create a profile for another user ID.
2. **Goal Poisoning**: Setting an invalid goal string like "infinite-gain".
3. **Ghost Fields**: Adding `isAdmin: true` to a profile.
4. **Macro Injection**: Setting `protein: -500` or `protein: 1000000`.
5. **Large Payload**: Injecting a 1MB string into the meal name.
6. **Orphaned Meal**: Attempting to write a meal to another user's subcollection.
7. **Time Travel**: Providing a client-side `createdAt` timestamp from the past/future.
8. **Unauthorized List**: A signed-in user trying to list ALL users' profiles.
9. **Status Lock Break**: If we had a terminal state (not applicable here yet, but good to think about).
10. **ID Poisoning**: Using a 2KB string as a document ID.
11. **Type Mismatch**: Sending `calories: "heavy"` instead of a number.
12. **Missing required fields**: Creating a profile without a `goal`.

## Test Runner (firestore.rules.test.ts)
(To be implemented if a test environment is available, but for now we focus on the rules draft)
