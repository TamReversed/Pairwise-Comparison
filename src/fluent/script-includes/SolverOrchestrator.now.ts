import { ScriptInclude } from '@servicenow/sdk/core'

ScriptInclude({
    $id: Now.ID['si-solver-orchestrator'],
    name: 'SolverOrchestrator',
    description: 'Reads pairwise comparisons from the DB, builds matrices, runs AIJ group aggregation + AHP/RGMM, handles incomplete matrices via HarkerCompleter, and writes weight results + ranks back to x_1046545_pairwise_weight_result.',
    active: true,
    accessibleFrom: 'public',
    script: Now.include('../../server/SolverOrchestrator.server.js'),
})
