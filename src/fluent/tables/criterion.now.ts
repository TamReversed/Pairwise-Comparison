import { Table, StringColumn, ChoiceColumn, ReferenceColumn, DecimalColumn, IntegerColumn } from '@servicenow/sdk/core'

export const x_1046545_pairwise_criterion = Table({
    name: 'x_1046545_pairwise_criterion',
    label: 'Pairwise Criterion',
    display: 'name',
    schema: {
        decision: ReferenceColumn({
            label: 'Decision',
            referenceTable: 'x_1046545_pairwise_decision',
            mandatory: true,
            cascadeRule: 'cascade',
        }),
        parent: ReferenceColumn({
            label: 'Parent Criterion',
            referenceTable: 'x_1046545_pairwise_criterion',
            hint: 'Leave blank for top-level criteria',
        }),
        name: StringColumn({ label: 'Name', mandatory: true, maxLength: 120 }),
        description: StringColumn({ label: 'Description', maxLength: 1000 }),
        type: ChoiceColumn({
            label: 'Type',
            choices: {
                benefit:  { label: 'Benefit (higher is better)' },
                cost:     { label: 'Cost (lower is better)' },
                risk:     { label: 'Risk (lower is better)' },
                enabler:  { label: 'Enabler (threshold)' },
            },
            default: 'benefit',
        }),
        measurement_scale: ChoiceColumn({
            label: 'Measurement Scale',
            choices: {
                pairwise:         { label: 'Pairwise Comparison' },
                direct:           { label: 'Direct Rating (0–100)' },
                utility_function: { label: 'Utility Function' },
            },
            default: 'pairwise',
        }),
        min_value: DecimalColumn({ label: 'Min Value (for direct scale normalization)' }),
        max_value: DecimalColumn({ label: 'Max Value (for direct scale normalization)' }),
        display_order: IntegerColumn({ label: 'Display Order', default: 0 }),
    },
    accessibleFrom: 'public',
    allowWebServiceAccess: true,
    audit: true,
})
