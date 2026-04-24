import { ScriptInclude } from '@servicenow/sdk/core'

ScriptInclude({
    $id: Now.ID['si-consistency-checker'],
    name: 'ConsistencyChecker',
    description: 'Computes CI, CR, and GCI. Hardcoded Saaty RI table n=1..15. Thresholds: n=3→0.05, n=4→0.08, n≥5→0.10. GCI thresholds per Aguarón & Moreno-Jiménez (2003). Generates full consistency report with UI warnings.',
    active: true,
    accessibleFrom: 'public',
    script: Now.include('../../server/ConsistencyChecker.server.js'),
})
