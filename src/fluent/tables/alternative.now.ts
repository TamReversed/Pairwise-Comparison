import { Table, StringColumn, ChoiceColumn, ReferenceColumn } from '@servicenow/sdk/core'

export const x_1046545_pairwise_alternative = Table({
    name: 'x_1046545_pairwise_alternative',
    label: 'Pairwise Alternative',
    display: 'name',
    schema: {
        decision: ReferenceColumn({
            label: 'Decision',
            referenceTable: 'x_1046545_pairwise_decision',
            mandatory: true,
            cascadeRule: 'cascade',
        }),
        name: StringColumn({ label: 'Name', mandatory: true, maxLength: 120 }),
        description: StringColumn({ label: 'Description', maxLength: 2000 }),
        // Polymorphic reference: store table name + sys_id for CMDB CI, project, demand, etc.
        ref_table: StringColumn({
            label: 'Source Table',
            maxLength: 80,
            hint: 'e.g. cmdb_ci_business_app, pm_project, dmn_demand',
        }),
        ref_record: StringColumn({
            label: 'Source Record (sys_id)',
            maxLength: 32,
        }),
        cost_estimate: StringColumn({
            label: 'Cost Estimate',
            maxLength: 30,
            hint: 'Numeric cost in account currency',
        }),
        tbm_solution: ReferenceColumn({
            label: 'TBM Solution',
            referenceTable: 'cmdb_ci_service',
        }),
        status: ChoiceColumn({
            label: 'Status',
            choices: {
                proposed:   { label: 'Proposed' },
                in_scope:   { label: 'In Scope' },
                eliminated: { label: 'Eliminated' },
                selected:   { label: 'Selected' },
            },
            default: 'proposed',
        }),
    },
    accessibleFrom: 'public',
    allowWebServiceAccess: true,
    audit: true,
})
