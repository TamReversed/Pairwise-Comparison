import { Table, StringColumn, ChoiceColumn, ReferenceColumn, DecimalColumn, IntegerColumn } from '@servicenow/sdk/core'

export const x_1046545_pairwise_weight_result = Table({
    name: 'x_1046545_pairwise_weight_result',
    label: 'Pairwise Weight Result',
    display: 'item_sys_id',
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
        item_type: ChoiceColumn({
            label: 'Item Type',
            choices: {
                criterion:   { label: 'Criterion' },
                alternative: { label: 'Alternative' },
            },
            mandatory: true,
        }),
        item_sys_id: StringColumn({ label: 'Item sys_id', maxLength: 32, mandatory: true }),
        local_weight: DecimalColumn({
            label: 'Local Weight',
            hint: 'Priority within its parent cluster (sums to 1 within cluster)',
        }),
        global_weight: DecimalColumn({
            label: 'Global Weight',
            hint: 'Rolled-up priority against the overall goal',
        }),
        rank: IntegerColumn({ label: 'Rank' }),
        consistency_ratio: DecimalColumn({
            label: 'Consistency Ratio',
            hint: 'CR of the originating matrix. -1 = non-convergent sentinel.',
        }),
        method_used: ChoiceColumn({
            label: 'Method Used',
            choices: {
                evm:          { label: 'Eigenvector Method (EVM)' },
                rgmm:         { label: 'Row Geometric Mean (RGMM)' },
                rgmm_fallback:{ label: 'RGMM Fallback (EVM non-convergent)' },
                bwm_linear:   { label: 'BWM Linear' },
                direct:       { label: 'Direct Rating' },
            },
        }),
        computed_at: StringColumn({ label: 'Computed At', maxLength: 30, hint: 'ISO datetime of last calculation run' }),
    },
    accessibleFrom: 'public',
    allowWebServiceAccess: true,
    audit: false,
})
