import { Table, StringColumn, ChoiceColumn, ReferenceColumn, DecimalColumn } from '@servicenow/sdk/core'

export const x_1046545_pairwise_comparison = Table({
    name: 'x_1046545_pairwise_comparison',
    label: 'Pairwise Comparison',
    display: 'name',
    schema: {
        decision: ReferenceColumn({
            label: 'Decision',
            referenceTable: 'x_1046545_pairwise_decision',
            mandatory: true,
            cascadeRule: 'cascade',
        }),
        scenario: ReferenceColumn({
            label: 'Scenario',
            referenceTable: 'x_1046545_pairwise_scenario',
        }),
        context: ChoiceColumn({
            label: 'Context',
            choices: {
                criterion:   { label: 'Criterion vs Criterion' },
                alternative: { label: 'Alternative vs Alternative' },
            },
            mandatory: true,
        }),
        parent_criterion: ReferenceColumn({
            label: 'Parent Criterion',
            referenceTable: 'x_1046545_pairwise_criterion',
            hint: 'For alternative-level comparisons: the criterion under which alternatives are compared',
        }),
        // Polymorphic: sys_id of a criterion or alternative
        item_a: StringColumn({ label: 'Item A (sys_id)', maxLength: 32, mandatory: true }),
        item_b: StringColumn({ label: 'Item B (sys_id)', maxLength: 32, mandatory: true }),
        // Saaty scale: 1/9 ≈ 0.1111 to 9.0000 (reciprocals auto-filled by solver)
        saaty_value: DecimalColumn({
            label: 'Saaty Value (A over B)',
            mandatory: true,
            hint: '1/9 to 9 on Saaty scale; values < 1 mean B is preferred',
        }),
        stakeholder: ReferenceColumn({
            label: 'Stakeholder',
            referenceTable: 'sys_user',
            hint: 'Null = group/facilitator consensus value',
        }),
    },
    accessibleFrom: 'public',
    allowWebServiceAccess: true,
    audit: true,
})
