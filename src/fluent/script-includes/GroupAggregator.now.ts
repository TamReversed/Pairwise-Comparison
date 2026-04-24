import { ScriptInclude } from '@servicenow/sdk/core'

ScriptInclude({
    $id: Now.ID['si-group-aggregator'],
    name: 'GroupAggregator',
    description: 'AIJ (Aggregate Individual Judgments) via weighted geometric mean of pairwise values — only reciprocity-preserving aggregator. AIP (Aggregate Individual Priorities) via WGM or WAM. Per Forman & Peniwati (1998).',
    active: true,
    accessibleFrom: 'public',
    script: Now.include('../../server/GroupAggregator.server.js'),
})
