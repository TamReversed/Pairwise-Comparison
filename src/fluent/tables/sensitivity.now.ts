import { Table, StringColumn, ChoiceColumn, ReferenceColumn, IntegerColumn } from '@servicenow/sdk/core'

export const x_1046545_pairwise_sensitivity = Table({
    name: 'x_1046545_pairwise_sensitivity',
    label: 'Pairwise Sensitivity Analysis',
    display: 'decision',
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
        type: ChoiceColumn({
            label: 'Analysis Type',
            choices: {
                one_at_a_time: { label: 'One-at-a-Time (Tornado)' },
                monte_carlo:   { label: 'Monte Carlo' },
            },
            default: 'one_at_a_time',
        }),
        // Phase 1: capped at 500 iterations (Rhino quota guard)
        iterations: IntegerColumn({
            label: 'Iterations',
            default: 0,
            hint: 'Monte Carlo iteration count. Capped at 500 in Phase 1.',
        }),
        input_distribution_json: StringColumn({
            label: 'Input Distribution (JSON)',
            maxLength: 8000,
            hint: 'Per-judgment distribution spec: {item_sys_id: {dist: "triangular", min, mode, max}}',
        }),
        result_summary_json: StringColumn({
            label: 'Result Summary (JSON)',
            maxLength: 16000,
            hint: 'Crossover points, rank-acceptability index, top-rank probability per alternative',
        }),
        rank_reversal_count: IntegerColumn({
            label: 'Rank Reversals Detected',
            default: 0,
        }),
        computed_at: StringColumn({ label: 'Computed At', maxLength: 30 }),
    },
    accessibleFrom: 'public',
    allowWebServiceAccess: true,
    audit: false,
})
