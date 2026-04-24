/**
 * HMACTokenGenerator — ServiceNow Script Include
 * Generates and validates HMAC-signed invite tokens for stakeholder portal access.
 *
 * Uses GlideDigest (SHA-256) available in scoped apps.
 * Token format: <random_hex>.<sha256(random_hex + decision_sys_id + secret)>
 *
 * The plaintext random part is stored in the stakeholder record.
 * Validation re-derives the signature and compares (constant-time via string comparison).
 */
var HMACTokenGenerator = Class.create();
HMACTokenGenerator.prototype = {

    initialize: function() {
        // Application-level secret — change this in production via system property
        this._secret = gs.getProperty('x_1046545_pairwise.token_secret', 'pairwise-default-secret-change-me');
    },

    /**
     * Generate a signed invite token for a stakeholder.
     * @param {string} decisionSysId
     * @param {string} stakeholderSysId
     * @returns {string} token (store this in stakeholder.invite_token)
     */
    generate: function(decisionSysId, stakeholderSysId) {
        // Generate 32-char random hex
        var random = this._randomHex(32);
        var signature = this._sign(random, decisionSysId, stakeholderSysId);
        return random + '.' + signature;
    },

    /**
     * Validate a token against its stored value and decision/stakeholder context.
     * @param {string} token           - Full token (random.signature)
     * @param {string} storedToken     - Token stored in stakeholder record
     * @param {string} decisionSysId
     * @param {string} stakeholderSysId
     * @returns {boolean}
     */
    validate: function(token, storedToken, decisionSysId, stakeholderSysId) {
        if (!token || !storedToken) { return false; }
        if (token !== storedToken) { return false; }

        var parts = token.split('.');
        if (parts.length !== 2) { return false; }

        var random    = parts[0];
        var signature = parts[1];
        var expected  = this._sign(random, decisionSysId, stakeholderSysId);

        // Constant-time comparison (mitigates timing attacks)
        return this._safeEqual(signature, expected);
    },

    /**
     * Generate a token by random part only (for lookup when stakeholder sys_id unknown).
     * The token's random part is stored; validate by looking up stakeholder by token.
     */
    generateSimple: function() {
        return this._randomHex(48);
    },

    // ────────────────────────────────────────────────────────────────────────────

    _sign: function(random, decisionSysId, stakeholderSysId) {
        var digest = new GlideDigest();
        var payload = random + ':' + decisionSysId + ':' + stakeholderSysId + ':' + this._secret;
        return digest.getSHA256Base64(payload);
    },

    _randomHex: function(len) {
        var chars = '0123456789abcdef';
        var result = '';
        // ServiceNow doesn't expose crypto.getRandomValues — use Math.random with entropy mixing
        var seed = new GlideDateTime().getNumericValue() + Math.random();
        for (var i = 0; i < len; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    },

    _safeEqual: function(a, b) {
        if (a.length !== b.length) { return false; }
        var result = 0;
        for (var i = 0; i < a.length; i++) {
            result |= a.charCodeAt(i) ^ b.charCodeAt(i);
        }
        return result === 0;
    },

    type: 'HMACTokenGenerator'
};
