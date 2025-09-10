# Migration to Firebase TODO List

- [x] Install Firebase SDK and dependencies
- [x] Set up Firebase project and get configuration keys (user needs to provide or set up)
  - Instructions added to src/lib/firebase.ts
- [x] Rename src/lib/supabase.ts to src/lib/firebase.ts and update with Firebase config
- [x] Update authentication logic in src/App.tsx to use Firebase Auth
- [x] Update authentication logic in src/components/AuthModal.tsx to use Firebase Auth
- [x] Update data storage operations in src/App.tsx to use Firestore
- [x] Update HistoryPage.tsx for Firestore data fetching
- [x] Update ReminderModal.tsx for Firestore data saving
- [x] Handle auth state changes with Firebase Auth listeners in src/App.tsx
- [ ] Test authentication and data operations (user needs to test after setting up Firebase project)
- [x] Remove Supabase dependencies from package.json
