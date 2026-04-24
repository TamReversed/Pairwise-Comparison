import { Role } from '@servicenow/sdk/core'

export const pairwise_facilitator = Role({
    $id: Now.ID['role-facilitator'],
    name: 'x_1046545_pairwise.facilitator',
    description: 'Can create, configure, and manage decisions, criteria, alternatives, and stakeholders.',
    elevated_privilege: false,
})

export const pairwise_decider = Role({
    $id: Now.ID['role-decider'],
    name: 'x_1046545_pairwise.decider',
    description: 'Can submit pairwise comparisons and vote on decisions.',
    elevated_privilege: false,
})

export const pairwise_viewer = Role({
    $id: Now.ID['role-viewer'],
    name: 'x_1046545_pairwise.viewer',
    description: 'Read-only access to decision results and weight outputs.',
    elevated_privilege: false,
})
