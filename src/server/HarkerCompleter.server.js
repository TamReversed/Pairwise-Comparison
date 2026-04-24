/**
 * HarkerCompleter — ServiceNow Script Include
 * Completes incomplete pairwise comparison matrices via Harker's method (1987).
 *
 * For a missing entry a_ij, Harker's method replaces it with the ratio w_i/w_j
 * derived from the Perron (principal) eigenvector of the incomplete matrix
 * (with missing entries substituted by 1 on the diagonal contribution side).
 *
 * Prerequisite: validate that the comparison graph is connected
 * (Bozóki et al. 2010) before calling the solver. ~1.5n–1.8n judgments
 * on two overlapping spanning trees suffice for weight stability.
 *
 * Usage:
 *   var hc = new HarkerCompleter();
 *   if (!hc.isConnected(knownPairs, n)) { // handle disconnected }
 *   var completed = hc.complete(partialMatrix, n);
 */
var HarkerCompleter = Class.create();
HarkerCompleter.prototype = {

    initialize: function() {},

    /**
     * Check if the comparison graph is connected.
     * knownPairs: array of [i, j] index pairs for which a judgment exists.
     * Uses BFS/DFS on the undirected graph.
     *
     * @param {number[][]} knownPairs - Array of [i, j] pairs (0-indexed, i < j)
     * @param {number}     n          - Number of criteria/alternatives
     * @returns {boolean}
     */
    isConnected: function(knownPairs, n) {
        if (n <= 1) { return true; }

        // Build adjacency list
        var adj = [];
        var i;
        for (i = 0; i < n; i++) { adj[i] = []; }
        for (var p = 0; p < knownPairs.length; p++) {
            var a = knownPairs[p][0], b = knownPairs[p][1];
            adj[a].push(b);
            adj[b].push(a);
        }

        // BFS from node 0
        var visited = [];
        for (i = 0; i < n; i++) { visited[i] = false; }
        var queue = [0];
        visited[0] = true;
        var visitedCount = 1;

        while (queue.length > 0) {
            var node = queue.shift();
            for (var ni = 0; ni < adj[node].length; ni++) {
                var neighbor = adj[node][ni];
                if (!visited[neighbor]) {
                    visited[neighbor] = true;
                    visitedCount++;
                    queue.push(neighbor);
                }
            }
        }

        return visitedCount === n;
    },

    /**
     * Complete a partial pairwise matrix using Harker's method.
     *
     * @param {(number|null)[][]} partial - n×n matrix with null for missing entries
     * @param {number}            n       - Matrix dimension
     * @returns {number[][]} Completed n×n positive reciprocal matrix
     * @throws {string} If comparison graph is disconnected
     */
    complete: function(partial, n) {
        var i, j;

        // Build list of known pairs for connectivity check
        var knownPairs = [];
        for (i = 0; i < n; i++) {
            for (j = i + 1; j < n; j++) {
                if (partial[i][j] !== null && partial[i][j] !== undefined) {
                    knownPairs.push([i, j]);
                }
            }
        }

        if (!this.isConnected(knownPairs, n)) {
            throw 'HarkerCompleter: comparison graph is disconnected — cannot complete matrix. ' +
                  'Add at least one judgment connecting each isolated component.';
        }

        // Harker's modified matrix: for each row i, count missing entries (m_i)
        // and add m_i to the diagonal element (M_ii = 1 + m_i)
        var H = [];
        for (i = 0; i < n; i++) {
            H[i] = [];
            var missing = 0;
            for (j = 0; j < n; j++) {
                if (i === j) {
                    H[i][j] = 1.0; // will adjust after counting
                } else if (partial[i][j] === null || partial[i][j] === undefined) {
                    H[i][j] = 0.0; // placeholder; replace after eigenvector solve
                    missing++;
                } else {
                    H[i][j] = partial[i][j];
                }
            }
            H[i][i] = 1.0 + missing; // Harker's diagonal adjustment
        }

        // Power iteration on modified matrix to get approximate weights
        var MAX_ITER = 200, TOL = 1e-6;
        var w = [];
        for (i = 0; i < n; i++) { w[i] = 1.0 / n; }

        for (var iter = 0; iter < MAX_ITER; iter++) {
            var wNew = [];
            var sum = 0, diff, maxDiff = 0;
            for (i = 0; i < n; i++) {
                wNew[i] = 0;
                for (j = 0; j < n; j++) { wNew[i] += H[i][j] * w[j]; }
                sum += wNew[i];
            }
            for (i = 0; i < n; i++) { wNew[i] /= sum; }
            for (i = 0; i < n; i++) {
                diff = Math.abs(wNew[i] - w[i]);
                if (diff > maxDiff) { maxDiff = diff; }
                w[i] = wNew[i];
            }
            if (maxDiff < TOL) { break; }
        }

        // Build completed matrix: fill missing entries with w_i/w_j ratios
        var completed = [];
        for (i = 0; i < n; i++) {
            completed[i] = [];
            for (j = 0; j < n; j++) {
                if (i === j) {
                    completed[i][j] = 1.0;
                } else if (partial[i][j] === null || partial[i][j] === undefined) {
                    completed[i][j] = w[i] / w[j];
                } else {
                    completed[i][j] = partial[i][j];
                }
            }
        }

        // Enforce strict reciprocity on known entries
        for (i = 0; i < n; i++) {
            for (j = i + 1; j < n; j++) {
                if (partial[i][j] !== null && partial[i][j] !== undefined) {
                    completed[j][i] = 1.0 / completed[i][j];
                } else if (partial[j][i] !== null && partial[j][i] !== undefined) {
                    completed[i][j] = 1.0 / completed[j][i];
                } else {
                    // Both missing: use ratio from weights (already set above)
                    completed[j][i] = 1.0 / completed[i][j];
                }
            }
        }

        return completed;
    },

    type: 'HarkerCompleter'
};
