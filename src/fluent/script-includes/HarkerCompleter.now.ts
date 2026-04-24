import { ScriptInclude } from '@servicenow/sdk/core'

ScriptInclude({
    $id: Now.ID['si-harker-completer'],
    name: 'HarkerCompleter',
    description: 'Completes incomplete pairwise matrices via Harker\'s method (1987). Validates comparison graph connectivity (Bozóki et al. 2010) before running solver. Missing entries filled with w_i/w_j ratios from Perron eigenvector.',
    active: true,
    accessibleFrom: 'public',
    script: Now.include('../../server/HarkerCompleter.server.js'),
})
