/**
 * Example scores for the Explore page: illustrative postings, their totals
 * and tiers. Generated; do not edit.
 */

export const TIERS = Object.freeze({
  "priority": 85,
  "apply": 75,
  "queue": 60,
  "nearMiss": 50
});

export const PERSONA_SCORES = Object.freeze({
  "software": {
    "total": 87,
    "tier": "Priority"
  },
  "security": {
    "total": 86,
    "tier": "Priority"
  },
  "regulatory": {
    "total": 82,
    "tier": "Apply"
  },
  "engineer": {
    "total": 78,
    "tier": "Apply"
  },
  "nurse": {
    "total": 86,
    "tier": "Priority"
  },
  "designer": {
    "total": 78,
    "tier": "Apply"
  },
  "marketer": {
    "total": 81,
    "tier": "Apply"
  },
  "accountant": {
    "total": 80,
    "tier": "Apply"
  },
  "teacher": {
    "total": 76,
    "tier": "Apply"
  },
  "sales": {
    "total": 81,
    "tier": "Apply"
  }
});

export const BOARD_SCORES = Object.freeze({
  "Full Stack Engineer": {
    "total": 78,
    "tier": "Apply"
  },
  "DevOps Engineer": {
    "total": 64,
    "tier": "Queue"
  },
  "Drug Safety Associate": {
    "total": 66,
    "tier": "Queue"
  }
});

export const PRESETS = Object.freeze([
  {
    "id": "good",
    "name": "A good match"
  },
  {
    "id": "gated",
    "name": "Strong fit, sponsorship unknown"
  },
  {
    "id": "floor",
    "name": "Strong fit, requirement not met"
  },
  {
    "id": "stale",
    "name": "Right title, thin overlap"
  }
]);

export const PRESET_SCORES = Object.freeze({
  "gated": {
    "total": 88,
    "tier": "Queue",
    "held": true,
    "rawTier": "Priority",
    "heldReason": "The score qualifies, and sponsorship is not confirmed. It waits in Queue for you to verify."
  },
  "floor": {
    "total": 90,
    "tier": "Queue",
    "held": true,
    "rawTier": "Priority",
    "heldReason": "The score qualifies, and a stated requirement is not met. It stays in Queue with the reason shown."
  },
  "stale": {
    "total": 48,
    "tier": "Discard"
  }
});
