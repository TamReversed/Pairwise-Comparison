import { Table, StringColumn, ChoiceColumn, ReferenceColumn } from '@servicenow/sdk/core'

// Forward-declare the decision table reference (circular dep: decision → scenario → decision)
// We use a string reference to avoid circular imports.

export const x_1046545_pairwise_scenario = Table({
    name: 'x_1046545_pairwise_scenario',
    label: 'Pairwise Scenario',
    display: 'name',
    schema: {
        name: StringColumn({ label: 'Name', mandatory: true, maxLength: 120 }),
        decision: ReferenceColumn({
            label: 'Decision',
            referenceTable: 'x_1046545_pairwise_decision',
            mandatory: true,
        }),
        base_scenario: ReferenceColumn({
            label: 'Base Scenario',
            referenceTable: 'x_1046545_pairwise_scenario',
        }),
        state: ChoiceColumn({
            label: 'State',
            choices: {
                draft:    { label: 'Draft' },
                locked:   { label: 'Locked' },
                archived: { label: 'Archived' },
            },
            default: 'draft',
        }),
        overrides_json: StringColumn({
            label: 'Weight Overrides (JSON)',
            maxLength: 8000,
            hint: 'JSON object of weight deltas keyed by item sys_id',
        }),
    },
    accessibleFrom: 'public',
    allowWebServiceAccess: true,
    audit: true,
})
