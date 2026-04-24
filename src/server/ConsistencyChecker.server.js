/**
 * ConsistencyChecker — ServiceNow Script Include
 * Computes Consistency Index (CI), Consistency Ratio (CR), and GCI thresholds.
 *
 * Uses Saaty's canonical Random Consistency Index (RI) table n=1..15 (hardcoded).
 * Thresholds per Saaty with documented relaxations:
 *   n=3 → CR ≤ 0.05
 *   n=4 → CR ≤ 0.08
 *   n≥5 → CR ≤ 0.10
 *
 * For RGMM: GCI thresholds (Aguarón & Moreno-Jiménez 2003):
 *   n=3 → 0.31, n=4 → 0.35, n≥5 → 0.37
 *
 * n ≤ 2: CR is undefined — returns null (suppress UI warning).
 */
var ConsistencyChecker = Class.create();
ConsistencyChecker.prototype = {

    initialize: function() {
        // Saaty canonical RI table, index = n (1-based), n=1..15
        this._RI = [
            0,     // n=0 (unused)
            0.00,  // n=1
            0.00,  // n=2
            0.58,  // n=3
            0.90,  // n=4
            1.12,  // n=5
            1.24,  // n=6
            1.32,  // n=7
            1.41,  // n=8
            1.45,  // n=9
            1.49,  // n=10
            1.51,  // n=11
            1.48,  // n=12
            1.56,  // n=13
            1.57,  // n=14
            1.59   // n=15
        ];
    },

    /**
     * Compute Consistency Index.
     * CI = (λ_max − n) / (n − 1)
     * Returns null for n ≤ 1.
     */
    consistencyIndex: function(n, lambdaMax) {
        if (n <= 1) { return null; }
        return (lambdaMax - n) / (n - 1);
    },

    /**
     * Compute Consistency Ratio.
     * CR = CI / RI(n)
     * Returns null for n ≤ 2 (RI = 0, CR undefined).
     */
    consistencyRatio: function(n, lambdaMax) {
        if (n <= 2) { return null; }
        if (n > 15) {
            // Extrapolate cautiously — RI asymptotes near 1.6
            gs.warn('ConsistencyChecker: n=' + n + ' exceeds RI table. Using RI=1.60 approximation.');
        }
        var ri = n <= 15 ? this._RI[n] : 1.60;
        if (ri === 0) { return null; }
        var ci = this.consistencyIndex(n, lambdaMax);
        return ci / ri;
    },

    /**
     * Threshold for acceptable CR given n.
     * Saaty relaxations: n=3 → 0.05, n=4 → 0.08, n≥5 → 0.10
     */
    threshold: function(n) {
        if (n === 3) { return 0.05; }
        if (n === 4) { return 0.08; }
        return 0.10;
    },

    /**
     * Returns true if CR is within acceptable bounds.
     * Returns null (treat as acceptable) when CR is undefined (n ≤ 2).
     */
    isAcceptable: function(n, lambdaMax) {
        var cr = this.consistencyRatio(n, lambdaMax);
        if (cr === null) { return null; }
        return cr <= this.threshold(n);
    },

    /**
     * GCI threshold (Aguarón & Moreno-Jiménez 2003) for RGMM results.
     */
    gciThreshold: function(n) {
        if (n === 3) { return 0.31; }
        if (n === 4) { return 0.35; }
        return 0.37;
    },

    /**
     * Full consistency report for a solved matrix.
     * @param {number}   n         - matrix dimension
     * @param {number}   lambdaMax - principal eigenvalue
     * @param {string}   method    - 'evm' | 'rgmm*'
     * @param {number}   [gci]     - GCI value (only when method is rgmm*)
     * @returns {{ ci, cr, threshold, acceptable, warning?, gci?, gciThreshold? }}
     */
    report: function(n, lambdaMax, method, gci) {
        var ci  = this.consistencyIndex(n, lambdaMax);
        var cr  = this.consistencyRatio(n, lambdaMax);
        var thr = this.threshold(n);
        var ok  = (cr === null) ? null : (cr <= thr);

        var result = {
            n: n,
            lambdaMax: lambdaMax,
            ci: ci,
            cr: cr,
            threshold: thr,
            acceptable: ok,
            method: method
        };

        if (cr !== null && cr > thr) {
            result.warning = 'CR=' + cr.toFixed(3) + ' exceeds threshold ' + thr +
                             '. Review the top inconsistent pairs and revise judgments.';
        }

        if (n > 9) {
            result.cognitiveOverloadWarning = 'Matrix dimension n=' + n + ' exceeds recommended maximum of 9. ' +
                                              'Consider hierarchical decomposition or switching to BWM.';
        }

        if (method && method.indexOf('rgmm') === 0 && typeof gci !== 'undefined') {
            result.gci          = gci;
            result.gciThreshold = this.gciThreshold(n);
            result.gciAcceptable = gci <= this.gciThreshold(n);
        }

        return result;
    },

    type: 'ConsistencyChecker'
};
