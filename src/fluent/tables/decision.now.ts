import { Table, StringColumn, ChoiceColumn, ReferenceColumn } from '@servicenow/sdk/core'

export const x_1046545_pairwise_decision = Table({
    name: 'x_1046545_pairwise_decision',
    label: 'Pairwise Decision',
    display: 'name',
    autoNumber: { prefix: 'DEC', numberOfDigits: 7, number: 1000 },
    schema: {
        name: StringColumn({ label: 'Name', mandatory: true, maxLength: 120 }),
        description: StringColumn({ label: 'Description', maxLength: 4000 }),
        owner: ReferenceColumn({
            label: 'Facilitator',
            referenceTable: 'sys_user',
            mandatory: true,
        }),
        state: ChoiceColumn({
            label: 'State',
            choices: {
                draft:       { label: 'Draft' },
                elicitation: { label: 'Elicitation' },
                calculation: { label: 'Calculation' },
                review:      { label: 'Review' },
                decided:     { label: 'Decided' },
                archived:    { label: 'Archived' },
            },
            default: 'draft',
        }),
        method: ChoiceColumn({
            label: 'Method',
            choices: {
                ahp:          { label: 'AHP (Analytic Hierarchy Process)' },
                bwm:          { label: 'BWM (Best-Worst Method)' },
                hybrid:       { label: 'Hybrid AHP + BWM' },
                direct_rating:{ label: 'Direct Rating' },
                swing:        { label: 'SWING' },
            },
            default: 'ahp',
        }),
        synthesis_mode: ChoiceColumn({
            label: 'Synthesis Mode',
            choices: {
                ideal:        { label: 'Ideal (pick single winner)' },
                distributive: { label: 'Distributive (budget allocation)' },
            },
            default: 'ideal',
        }),
        goal_statement: StringColumn({ label: 'Goal Statement', maxLength: 400 }),
        deadline: StringColumn({ label: 'Deadline', maxLength: 30, hint: 'ISO datetime string for aggregation trigger' }),
        portfolio: ReferenceColumn({
            label: 'Portfolio',
            referenceTable: 'pm_portfolio',
        }),
        tbm_layer: ChoiceColumn({
            label: 'TBM Layer',
            choices: {
                cost_pool: { label: 'Cost Pool' },
                tower:     { label: 'Tower' },
                solution:  { label: 'Solution' },
                business:  { label: 'Business' },
            },
        }),
        active_scenario: ReferenceColumn({
            label: 'Active Scenario',
            referenceTable: 'x_1046545_pairwise_scenario',
        }),
    },
    accessibleFrom: 'public',
    allowWebServiceAccess: true,
    audit: true,
    textIndex: true,
})
