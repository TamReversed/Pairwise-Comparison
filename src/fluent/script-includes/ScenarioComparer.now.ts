import { ScriptInclude } from '@servicenow/sdk/core'

ScriptInclude({
    $id: Now.ID['si-scenario-comparer'],
    name: 'ScenarioComparer',
    description: 'Diffs two scenarios\' weight results. Returns per-alternative rank deltas, rank reversal detection, and top-rank change flag.',
    active: true,
    accessibleFrom: 'public',
    script: Now.include('../../server/ScenarioComparer.server.js'),
})
