import { Table, StringColumn, ChoiceColumn, ReferenceColumn, DecimalColumn } from '@servicenow/sdk/core'

export const x_1046545_pairwise_stakeholder = Table({
    name: 'x_1046545_pairwise_stakeholder',
    label: 'Pairwise Stakeholder',
    display: 'user',
    schema: {
        decision: ReferenceColumn({
            label: 'Decision',
            referenceTable: 'x_1046545_pairwise_decision',
            mandatory: true,
            cascadeRule: 'cascade',
        }),
        user: ReferenceColumn({
            label: 'User',
            referenceTable: 'sys_user',
            hint: 'Leave blank for external stakeholders invited by email token',
        }),
        role: ChoiceColumn({
            label: 'RACI Role',
            choices: {
                decider:   { label: 'Decider (R)' },
                expert:    { label: 'Expert (A)' },
                consulted: { label: 'Consulted (C)' },
                informed:  { label: 'Informed (I)' },
            },
            default: 'decider',
        }),
        weight: DecimalColumn({
            label: 'AIP Weight',
            hint: 'Relative influence weight for AIP group aggregation. Default 1.0.',
        }),
        invite_token: StringColumn({
            label: 'Invite Token',
            maxLength: 64,
            hint: 'HMAC-signed token for Service Portal access',
        }),
        invite_state: ChoiceColumn({
            label: 'Invite State',
            choices: {
                pending:  { label: 'Pending' },
                invited:  { label: 'Invited' },
                accepted: { label: 'Accepted' },
                voted:    { label: 'Voted' },
                declined: { label: 'Declined' },
            },
            default: 'pending',
        }),
        email_override: StringColumn({
            label: 'Email (external)',
            maxLength: 200,
            hint: 'For external stakeholders not in sys_user',
        }),
    },
    accessibleFrom: 'public',
    allowWebServiceAccess: true,
    audit: true,
})
