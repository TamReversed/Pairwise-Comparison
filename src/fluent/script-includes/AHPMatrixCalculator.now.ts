import { ScriptInclude } from '@servicenow/sdk/core'

ScriptInclude({
    $id: Now.ID['si-ahp-matrix-calculator'],
    name: 'AHPMatrixCalculator',
    description: 'AHP solver: power-iteration EVM + RGMM fallback. Rayleigh quotient λ_max. Saaty 1–9 scale. Returns weights, lambdaMax, convergence info, and top inconsistent pairs.',
    active: true,
    accessibleFrom: 'public',
    script: Now.include('../../server/AHPMatrixCalculator.server.js'),
})
