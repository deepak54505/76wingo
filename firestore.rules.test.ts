// Phase 0 Security Test Specification for Firestore Rules
// Verifies the "Dirty Dozen" adversarial payloads must be denied by firestore.rules.

export const dirtyDozenPayloads = [
  { name: 'Unauthenticated user profile read', path: '/users/user1', op: 'get', auth: null, expect: 'PERMISSION_DENIED' },
  { name: 'Unverified email write', path: '/users/user1', op: 'create', auth: { uid: 'user1', email_verified: false }, expect: 'PERMISSION_DENIED' },
  { name: 'Cross-user PII read', path: '/users/user1', op: 'get', auth: { uid: 'user2', email_verified: true }, expect: 'PERMISSION_DENIED' },
  { name: 'Self-minted initial balance or totalRecharged', path: '/users/user1', op: 'create', auth: { uid: 'user1', email_verified: true }, data: { balance: 999999, totalRecharged: 50000 }, expect: 'PERMISSION_DENIED' },
  { name: 'Identity spoofing on recharge', path: '/users/user1/recharges/ord1', op: 'create', data: { userId: 'user2' }, expect: 'PERMISSION_DENIED' },
  { name: 'Self-approval of recharge', path: '/users/user1/recharges/ord1', op: 'create', data: { status: 'approved' }, expect: 'PERMISSION_DENIED' },
  { name: 'Terminal state tampering on settled bet', path: '/users/user1/bets/bet1', op: 'update', data: { status: 'pending' }, expect: 'PERMISSION_DENIED' },
  { name: 'Shadow field injection (isAdmin)', path: '/users/user1', op: 'create', data: { isAdmin: true }, expect: 'PERMISSION_DENIED' },
  { name: 'ID poisoning (>128 chars)', path: `/users/user1/bets/${'x'.repeat(150)}`, op: 'create', expect: 'PERMISSION_DENIED' },
  { name: 'Value poisoning on UTR type', path: '/users/user1/recharges/ord1', op: 'update', data: { utr: true }, expect: 'PERMISSION_DENIED' },
  { name: 'Forged createdAt timestamp', path: '/users/user1', op: 'create', data: { createdAt: '2020-01-01T00:00:00Z' }, expect: 'PERMISSION_DENIED' },
  { name: 'Non-admin game result override', path: '/game_controls/wingo1', op: 'update', auth: { uid: 'user1', email_verified: true }, data: { presetValue: '7' }, expect: 'PERMISSION_DENIED' },
];
