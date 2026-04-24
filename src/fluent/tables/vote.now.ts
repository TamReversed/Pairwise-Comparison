import { Table, StringColumn, ReferenceColumn, DecimalColumn } from '@servicenow/sdk/core'

export const x_1046545_pairwise_vote = Table({
    name: 'x_1046545_pairwise_vote',
    label: 'Pairwise Stakeholder Vote',
    display: 'stakeholder',
    schema: {
        stakeholder: ReferenceColumn({
            label: 'Stakeholder',
            referenceTable: 'x_1046545_pairwise_stakeholder',
            mandatory: true,
            cascadeRule: 'cascade',
        }),
        comparison: ReferenceColumn({
            label: 'Comparison',
            referenceTable: 'x_1046545_pairwise_comparison',
            hint: 'Populated for pairwise/AHP votes',
        }),
        criterion: ReferenceColumn({
            label: 'Criterion',
            referenceTable: 'x_1046545_pairwise_criterion',
        }),
        alternative: ReferenceColumn({
            label: 'Alternative',
            referenceTable: 'x_1046545_pairwise_alternative',
            hint: 'Populated for alternative-level votes',
        }),
        // For direct rating / BWM methods
        direct_rating: DecimalColumn({
            label: 'Direct Rating',
            hint: '0–100 for direct-rating methods',
        }),
        saaty_value: DecimalColumn({
            label: 'Saaty Value',
            hint: 'Individual stakeholder Saaty judgment (1/9 to 9)',
        }),
        comment: StringColumn({
            label: 'Rationale',
            maxLength: 4000,
            hint: 'Audit trail of reasoning behind the judgment',
        }),
        submitted_at: StringColumn({ label: 'Submitted At', maxLength: 30, hint: 'ISO datetime' }),
    },
    accessibleFrom: 'public',
    allowWebServiceAccess: true,
    audit: true,
})
