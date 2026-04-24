/**
 * GroupAggregator — ServiceNow Script Include
 * Implements group judgment aggregation per Forman & Peniwati (1998).
 *
 * Two modes:
 *   AIJ — Aggregate Individual Judgments (geometric mean of pairwise values).
 *         The ONLY reciprocity-preserving aggregator. Use for intra-org teams.
 *         AIJ + RGMM inherits group consistency (Escobar et al. 2004).
 *
 *   AIP — Aggregate Individual Priorities (WGM or WAM of priority vectors).
 *         Use when stakeholders have distinct value systems (cross-org panels).
 *
 * NOTE: Arithmetic mean of pairwise values is mathematically prohibited for AIJ
 *       because it does not preserve reciprocity.
 */
var GroupAggregator = Class.create();
GroupAggregator.prototype = {

    initialize: function() {},

    /**
     * AIJ: Aggregate Individual Judgments via weighted geometric mean of pairwise values.
     * Each matrix in matrices[] must be n×n.
     * stakeholderWeights[] defaults to equal weighting if omitted.
     *
     * @param {number[][][]} matrices         - Array of n×n pairwise matrices
     * @param {number[]}     stakeholderWeights - Per-stakeholder weights (must sum > 0)
     * @returns {number[][]} Aggregated n×n matrix (reciprocal)
     */
    aggregateJudgments: function(matrices, stakeholderWeights) {
        var k = matrices.length;
        if (k === 0) { return []; }

        var n = matrices[0].length;
        var i, j, s, logSum, totalWeight;

        // Default to equal weights
        var weights = stakeholderWeights || [];
        if (weights.length !== k) {
            weights = [];
            for (s = 0; s < k; s++) { weights[s] = 1.0; }
        }

        // Normalize weights
        totalWeight = 0;
        for (s = 0; s < k; s++) { totalWeight += weights[s]; }
        var wNorm = [];
        for (s = 0; s < k; s++) { wNorm[s] = weights[s] / totalWeight; }

        // Build aggregated matrix
        var agg = [];
        for (i = 0; i < n; i++) {
            agg[i] = [];
            for (j = 0; j < n; j++) {
                if (i === j) {
                    agg[i][j] = 1.0;
                } else {
                    // Weighted geometric mean: exp(Σ w_s * ln(a_ij^(s)))
                    logSum = 0;
                    for (s = 0; s < k; s++) {
                        var val = matrices[s][i][j];
                        if (val <= 0) {
                            gs.error('GroupAggregator.aggregateJudgments: non-positive value at stakeholder ' + s + ' [' + i + '][' + j + ']');
                            val = 1e-9;
                        }
                        logSum += wNorm[s] * Math.log(val);
                    }
                    agg[i][j] = Math.exp(logSum);
                }
            }
        }

        // Enforce reciprocity: agg[j][i] = 1/agg[i][j] (upper triangle drives lower)
        for (i = 0; i < n; i++) {
            for (j = i + 1; j < n; j++) {
                agg[j][i] = 1.0 / agg[i][j];
            }
        }

        return agg;
    },

    /**
     * AIP: Aggregate Individual Priority vectors via Weighted Geometric Mean (WGM).
     * Each vector in vectors[] must be length n and sum to 1.
     *
     * @param {number[][]} vectors             - Array of priority vectors
     * @param {number[]}   stakeholderWeights  - Per-stakeholder weights
     * @param {boolean}    useArithmetic       - Use WAM instead of WGM (not recommended for AHP)
     * @returns {number[]} Aggregated normalized priority vector
     */
    aggregatePriorities: function(vectors, stakeholderWeights, useArithmetic) {
        var k = vectors.length;
        if (k === 0) { return []; }

        var n = vectors[0].length;
        var i, s, total;

        var weights = stakeholderWeights || [];
        if (weights.length !== k) {
            weights = [];
            for (s = 0; s < k; s++) { weights[s] = 1.0; }
        }

        var totalWeight = 0;
        for (s = 0; s < k; s++) { totalWeight += weights[s]; }
        var wNorm = [];
        for (s = 0; s < k; s++) { wNorm[s] = weights[s] / totalWeight; }

        var agg = [];

        if (useArithmetic) {
            // WAM: Σ w_s * v_i^(s)
            for (i = 0; i < n; i++) {
                agg[i] = 0;
                for (s = 0; s < k; s++) { agg[i] += wNorm[s] * vectors[s][i]; }
            }
        } else {
            // WGM: exp(Σ w_s * ln(v_i^(s)))
            for (i = 0; i < n; i++) {
                var logSum = 0;
                for (s = 0; s < k; s++) {
                    var val = vectors[s][i];
                    logSum += wNorm[s] * Math.log(val > 0 ? val : 1e-15);
                }
                agg[i] = Math.exp(logSum);
            }
        }

        // Normalize
        total = 0;
        for (i = 0; i < n; i++) { total += agg[i]; }
        for (i = 0; i < n; i++) { agg[i] /= total; }

        return agg;
    },

    type: 'GroupAggregator'
};
