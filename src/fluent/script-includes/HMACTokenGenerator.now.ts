import { ScriptInclude } from '@servicenow/sdk/core'

ScriptInclude({
    $id: Now.ID['si-hmac-token-generator'],
    name: 'HMACTokenGenerator',
    description: 'Generates and validates HMAC-signed (SHA-256 via GlideDigest) invite tokens for Service Portal stakeholder access. Secret configurable via system property x_1046545_pairwise.token_secret.',
    active: true,
    accessibleFrom: 'public',
    script: Now.include('../../server/HMACTokenGenerator.server.js'),
})
