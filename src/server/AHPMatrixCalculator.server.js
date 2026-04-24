/**
 * AHPMatrixCalculator — ServiceNow Script Include
 * Server-side only. ES5 / Mozilla Rhino compatible (no Promises, no typed arrays).
 *
 * Implements:
 *   - Power-iteration Eigenvector Method (EVM)
 *   - Row Geometric Mean Method (RGMM) as primary fallback and for group aggregation
 *   - Input validation (positive values, reciprocity check)
 *   - Rayleigh quotient for λ_max (more stable than column-sum)
 *   - Ill-conditioned matrix detection → RGMM fallback
 *
 * Usage:
 *   var calc = new AHPMatrixCalculator();
 *   var result = calc.solve(matrix2D);
 *   // result = { weights[], lambdaMax, iterations, converged, method, error? }
 */
var AHPMatrixCalculator = Class.create();
AHPMatrixCalculator.prototype = {

    initialize: function() {},

    /**
     * Primary entry point.
     * @param {number[][]} M - Square n×n positive reciprocal matrix
     * @returns {{ weights: number[], lambdaMax: number, iterations: number, converged: boolean, method: string, error?: string }}
     */
    solve: function(M) {
        var n = M.length;

        if (n === 0) {
            return { weights: [], lambdaMax: 1, iterations: 0, converged: true, method: 'trivial' };
        }
        if (n === 1) {
            return { weights: [1.0], lambdaMax: 1, iterations: 0, converged: true, method: 'trivial' };
        }

        // Validate: all values positive and matrix is reciprocal
        var i, j;
        for (i = 0; i < n; i++) {
            for (j = 0; j < n; j++) {
                if (M[i][j] <= 0) {
                    return { weights: null, lambdaMax: null, iterations: 0, converged: false,
                             method: 'none', error: 'Matrix values must be positive; found non-positive at [' + i + '][' + j + ']' };
                }
                if (i !== j && Math.abs(M[i][j] * M[j][i] - 1.0) > 1e-9) {
                    return { weights: null, lambdaMax: null, iterations: 0, converged: false,
                             method: 'none', error: 'Matrix is not reciprocal at [' + i + '][' + j + ']: a[i][j]*a[j][i]=' + (M[i][j] * M[j][i]) };
                }
            }
        }

        // Try EVM first
        var evmResult = this._eigenvector(M, n);

        if (!evmResult.converged || evmResult.iterations > 100) {
            // Fall back to RGMM
            var rgmmResult = this._rgmm(M, n);
            rgmmResult.method = evmResult.converged ? 'rgmm_fallback_illconditioned' : 'rgmm_fallback';
            return rgmmResult;
        }

        evmResult.method = 'evm';
        return evmResult;
    },

    /**
     * Power iteration eigenvector method.
     * Tolerance: L∞ norm 1e-6, max 200 iterations.
     * λ_max via Rayleigh quotient.
     */
    _eigenvector: function(M, n) {
        var MAX_ITER = 200;
        var TOL = 1e-6;
        var i, j, sum, diff, maxDiff;

        // Initialize uniform weights
        var w = [];
        for (i = 0; i < n; i++) { w[i] = 1.0 / n; }

        var converged = false;
        var iterations = 0;
        var wNew = [];

        for (var iter = 0; iter < MAX_ITER; iter++) {
            iterations++;

            // w_new = M * w
            for (i = 0; i < n; i++) {
                sum = 0;
                for (j = 0; j < n; j++) { sum += M[i][j] * w[j]; }
                wNew[i] = sum;
            }

            // Normalize
            sum = 0;
            for (i = 0; i < n; i++) { sum += wNew[i]; }
            for (i = 0; i < n; i++) { wNew[i] /= sum; }

            // L∞ convergence check
            maxDiff = 0;
            for (i = 0; i < n; i++) {
                diff = Math.abs(wNew[i] - w[i]);
                if (diff > maxDiff) { maxDiff = diff; }
            }

            // Copy wNew → w
            for (i = 0; i < n; i++) { w[i] = wNew[i]; }

            if (maxDiff < TOL) { converged = true; break; }
        }

        // λ_max via Rayleigh quotient: (w^T A w) / (w^T w)
        var wAw = 0, ww = 0, Aw_i;
        for (i = 0; i < n; i++) {
            Aw_i = 0;
            for (j = 0; j < n; j++) { Aw_i += M[i][j] * w[j]; }
            wAw += w[i] * Aw_i;
            ww  += w[i] * w[i];
        }
        var lambdaMax = wAw / ww;

        return { weights: w, lambdaMax: lambdaMax, iterations: iterations, converged: converged };
    },

    /**
     * Row Geometric Mean Method (RGMM / Crawford & Williams 1985).
     * Uses log-space arithmetic to avoid overflow at n≈15.
     * Only method that preserves reciprocity under group aggregation (AIJ).
     */
    _rgmm: function(M, n) {
        var i, j, logSum, total;
        var w = [];
        total = 0;

        for (i = 0; i < n; i++) {
            logSum = 0;
            for (j = 0; j < n; j++) { logSum += Math.log(M[i][j]); }
            w[i] = Math.exp(logSum / n);
            total += w[i];
        }
        for (i = 0; i < n; i++) { w[i] /= total; }

        // λ_max via Rayleigh quotient
        var wAw = 0, ww = 0, Aw_i;
        for (i = 0; i < n; i++) {
            Aw_i = 0;
            for (j = 0; j < n; j++) { Aw_i += M[i][j] * w[j]; }
            wAw += w[i] * Aw_i;
            ww  += w[i] * w[i];
        }
        var lambdaMax = wAw / ww;

        return { weights: w, lambdaMax: lambdaMax, iterations: 1, converged: true };
    },

    /**
     * Compute the Geometric Consistency Index (GCI) for RGMM results.
     * Aguarón & Moreno-Jiménez (2003).
     * Thresholds: n=3 → 0.31, n=4 → 0.35, n≥5 → 0.37
     */
    gci: function(M, weights) {
        var n = M.length;
        if (n <= 2) { return 0; }
        var i, j, sum = 0, count = 0;
        for (i = 0; i < n; i++) {
            for (j = i + 1; j < n; j++) {
                var e = Math.log(M[i][j]) + Math.log(weights[j]) - Math.log(weights[i]);
                sum += e * e;
                count++;
            }
        }
        return (2.0 / ((n - 1) * (n - 2))) * sum;
    },

    /**
     * Return the top-3 most inconsistent pairs for UI-assisted repair.
     * Sorted by |ln(a_ij * w_j / w_i)| descending.
     */
    topInconsistentPairs: function(M, weights) {
        var n = M.length;
        var pairs = [];
        var i, j, eps, absLnEps;

        for (i = 0; i < n; i++) {
            for (j = i + 1; j < n; j++) {
                eps       = M[i][j] * weights[j] / weights[i];
                absLnEps  = Math.abs(Math.log(eps));
                pairs.push({ i: i, j: j, eps: eps, absLnEps: absLnEps,
                              currentValue: M[i][j],
                              suggestedValue: weights[i] / weights[j] });
            }
        }

        pairs.sort(function(a, b) { return b.absLnEps - a.absLnEps; });
        return pairs.slice(0, 3);
    },

    type: 'AHPMatrixCalculator'
};
