import { v4 as uuid } from 'uuid'

/**
 * Starting data for a fresh install.
 *
 * The workspace boots empty on purpose: no sample projects, issues, comments
 * or activity. Only the bootstrap administrator exists so someone can sign in
 * and create the first project. Everything else is built by the user.
 *
 * `SEED_VERSION` in constants.js is bumped whenever this file changes, which
 * lets existing browsers discard data seeded by an older version.
 */

const DAY = 24 * 60 * 60 * 1000
const now = Date.now()

export const SEED_USERS = [
  {
    id: 'u_admin',
    username: 'admin',
    displayName: 'Administrator',
    password: '1234',
    role: 'admin',
    email: 'admin@projectflow.app',
    avatarId: null,
    title: 'Administrator',
    createdAt: now - DAY,
  },
]

export const SEED_PROJECTS = []

export function buildSeedIssues() {
  return []
}

export function buildSeedComments() {
  return []
}

export function buildSeedActivity() {
  return []
}

export function buildSeedNotifications() {
  return []
}

/** Creates a fresh blank workspace: one admin account and nothing else. */
export function buildBlankWorkspace() {
  return {
    users: SEED_USERS.map((u) => ({ ...u })),
    projects: [],
    issues: [],
    comments: [],
    activity: [],
    notifications: [],
    activeProjectId: null,
  }
}

/** Convenience helper for generating ids outside of the seed module. */
export function newId(prefix = 'id') {
  return `${prefix}_${uuid().slice(0, 8)}`
}
