/**
 * SolverOrchestrator — ServiceNow Script Include
 * Reads pairwise comparisons from the DB, builds matrices, runs AHP/RGMM,
 * aggregates group judgments (AIJ), and writes weight results back.
 *
 * ES5 / Mozilla Rhino compatible.
 *
 * Tables used:
 *   x_1046545_pairwise_criterion, x_1046545_pairwise_alternative,
 *   x_1046545_pairwise_comparison, x_1046545_pairwise_stakeholder,
 *   x_1046545_pairwise_weight_result
 */
var SolverOrchestrator = Class.create();
SolverOrchestrator.prototype = {

    initialize: function() {
        this.calc      = new AHPMatrixCalculator();
        this.checker   = new ConsistencyChecker();
        this.aggregator = new GroupAggregator();
        this.completer  = new HarkerCompleter();
        this.T = {
            decision:     'x_1046545_pairwise_decision',
            criterion:    'x_1046545_pairwise_criterion',
            alternative:  'x_1046545_pairwise_alternative',
            comparison:   'x_1046545_pairwise_comparison',
            stakeholder:  'x_1046545_pairwise_stakeholder',
            weight_result:'x_1046545_pairwise_weight_result',
        };
    },

    /**
     * Main entry point. Run the full AHP solver for a decision.
     * @param {string} decisionSysId
     * @param {string} [scenarioSysId] - null/undefined for baseline
     * @returns {{ success: boolean, error?: string, warnings: string[] }}
     */
    solve: function(decisionSysId, scenarioSysId) {
        var warnings = [];

        try {
            var decGr = new GlideRecord(this.T.decision);
            if (!decGr.get(decisionSysId)) {
                return { success: false, error: 'Decision not found: ' + decisionSysId, warnings: [] };
            }
            var synthesisMode = decGr.getValue('synthesis_mode') || 'ideal';

            // ── 1. Load criteria tree ──────────────────────────────────────────
            var criteria = this._loadCriteria(decisionSysId);
            if (criteria.length === 0) {
                return { success: false, error: 'No criteria defined for this decision.', warnings: [] };
            }

            // ── 2. Load in-scope alternatives ─────────────────────────────────
            var alternatives = this._loadAlternatives(decisionSysId);
            if (alternatives.length === 0) {
                return { success: false, error: 'No alternatives defined for this decision.', warnings: [] };
            }

            // ── 3. Load stakeholder weights (for AIJ group aggregation) ────────
            var stakeholderWeights = this._loadStakeholderWeights(decisionSysId);
            var isGroup = Object.keys(stakeholderWeights).length > 1;

            // ── 4. Delete previous results for this decision+scenario ──────────
            this._deleteOldResults(decisionSysId, scenarioSysId);

            // ── 5. Compute criterion weights at every level ────────────────────
            var criterionGlobalWeights = {}; // sys_id → global_weight
            var clusterWarnings = this._solveCriterionClusters(
                decisionSysId, scenarioSysId, criteria,
                stakeholderWeights, isGroup, criterionGlobalWeights
            );
            warnings = warnings.concat(clusterWarnings);

            // ── 6. Compute alternative weights under each leaf criterion ────────
            var altLocalWeights = {}; // criterionSysId → { altSysId: local_weight }
            var altWarnings = this._solveAlternativeClusters(
                decisionSysId, scenarioSysId, criteria, alternatives,
                stakeholderWeights, isGroup, altLocalWeights
            );
            warnings = warnings.concat(altWarnings);

            // ── 7. Compute global alternative weights ──────────────────────────
            var altGlobalWeights = this._computeGlobalAltWeights(
                alternatives, criteria, criterionGlobalWeights, altLocalWeights
            );

            // ── 8. Apply synthesis mode ────────────────────────────────────────
            if (synthesisMode === 'ideal') {
                var maxW = 0;
                for (var altId in altGlobalWeights) {
                    if (altGlobalWeights[altId] > maxW) { maxW = altGlobalWeights[altId]; }
                }
                if (maxW > 0) {
                    for (var altId2 in altGlobalWeights) {
                        altGlobalWeights[altId2] /= maxW;
                    }
                }
            }

            // ── 9. Rank and save alternative results ───────────────────────────
            var now = new GlideDateTime().getDisplayValue();
            this._saveAlternativeResults(
                decisionSysId, scenarioSysId, alternatives, altGlobalWeights, now
            );

            gs.info('SolverOrchestrator: solved ' + decisionSysId +
                    ' | alts=' + alternatives.length + ' | criteria=' + criteria.length);

            return { success: true, warnings: warnings };

        } catch(e) {
            gs.error('SolverOrchestrator.solve exception: ' + e + '\n' + e.stack);
            return { success: false, error: String(e), warnings: warnings };
        }
    },

    // ────────────────────────────────────────────────────────────────────────────
    // CRITERION SOLVER
    // ────────────────────────────────────────────────────────────────────────────

    _solveCriterionClusters: function(decisionSysId, scenarioSysId, criteria,
                                      stakeholderWeights, isGroup, criterionGlobalWeightsOut) {
        var warnings = [];
        var self = this;

        // Group criteria by parent (null = top-level)
        var clusters = {}; // parentSysId (or '__root__') → [criterion]
        for (var i = 0; i < criteria.length; i++) {
            var c = criteria[i];
            var key = c.parent || '__root__';
            if (!clusters[key]) { clusters[key] = []; }
            clusters[key].push(c);
        }

        // Process each cluster (BFS: root first, then children)
        var queue = ['__root__'];
        while (queue.length > 0) {
            var parentKey = queue.shift();
            var cluster = clusters[parentKey];
            if (!cluster || cluster.length === 0) { continue; }

            // Enqueue child clusters
            for (var ci = 0; ci < cluster.length; ci++) {
                if (clusters[cluster[ci].sys_id]) {
                    queue.push(cluster[ci].sys_id);
                }
            }

            // Skip single-item clusters (weight = 1.0 by definition)
            if (cluster.length === 1) {
                var parentGW = (parentKey === '__root__') ? 1.0
                               : (criterionGlobalWeightsOut[parentKey] || 1.0);
                criterionGlobalWeightsOut[cluster[0].sys_id] = parentGW;
                self._saveWeightResult(decisionSysId, scenarioSysId, 'criterion',
                    cluster[0].sys_id, 1.0, parentGW, 1, 0, 'trivial', new GlideDateTime().getDisplayValue());
                continue;
            }

            // Build matrix for this cluster
            var n = cluster.length;
            var idxMap = {};
            for (var k = 0; k < n; k++) { idxMap[cluster[k].sys_id] = k; }

            var result;
            if (isGroup) {
                result = self._solveGroupMatrix(decisionSysId, scenarioSysId,
                    'criterion', cluster, null, idxMap, stakeholderWeights, warnings);
            } else {
                result = self._solveSingleMatrix(decisionSysId, scenarioSysId,
                    'criterion', cluster, null, idxMap, null, warnings);
            }

            if (!result) {
                warnings.push('No comparisons for criterion cluster under parent ' + parentKey);
                // Assign equal weights as fallback
                for (var ei = 0; ei < cluster.length; ei++) {
                    criterionGlobalWeightsOut[cluster[ei].sys_id] = 1.0 / n;
                }
                continue;
            }

            // Consistency check
            var cr = self.checker.consistencyRatio(n, result.lambdaMax);
            var acceptable = self.checker.isAcceptable(n, result.lambdaMax);
            if (acceptable === false) {
                warnings.push('High CR=' + (cr || '?').toFixed(3) +
                              ' for criterion cluster under parent ' + parentKey);
            }

            // Compute global weights
            var parentGW2 = (parentKey === '__root__') ? 1.0
                            : (criterionGlobalWeightsOut[parentKey] || 1.0);

            for (var wi = 0; wi < n; wi++) {
                var lw = result.weights[wi];
                var gw = lw * parentGW2;
                var cSysId = cluster[wi].sys_id;
                criterionGlobalWeightsOut[cSysId] = gw;
                self._saveWeightResult(decisionSysId, scenarioSysId, 'criterion',
                    cSysId, lw, gw, wi + 1, cr !== null ? cr : -1,
                    result.method, new GlideDateTime().getDisplayValue());
            }
        }

        return warnings;
    },

    // ────────────────────────────────────────────────────────────────────────────
    // ALTERNATIVE SOLVER
    // ────────────────────────────────────────────────────────────────────────────

    _solveAlternativeClusters: function(decisionSysId, scenarioSysId, criteria, alternatives,
                                         stakeholderWeights, isGroup, altLocalWeightsOut) {
        var warnings = [];
        var self = this;
        var n = alternatives.length;
        var idxMap = {};
        for (var k = 0; k < n; k++) { idxMap[alternatives[k].sys_id] = k; }

        // Find leaf criteria (those with no children)
        var leafCriteria = this._findLeafCriteria(criteria);

        for (var ci = 0; ci < leafCriteria.length; ci++) {
            var crit = leafCriteria[ci];
            var result;

            if (isGroup) {
                result = self._solveGroupMatrix(decisionSysId, scenarioSysId,
                    'alternative', alternatives, crit.sys_id, idxMap, stakeholderWeights, warnings);
            } else {
                result = self._solveSingleMatrix(decisionSysId, scenarioSysId,
                    'alternative', alternatives, crit.sys_id, idxMap, null, warnings);
            }

            if (!result) {
                // No comparisons under this criterion — equal weights
                altLocalWeightsOut[crit.sys_id] = {};
                for (var ai = 0; ai < alternatives.length; ai++) {
                    altLocalWeightsOut[crit.sys_id][alternatives[ai].sys_id] = 1.0 / n;
                }
                continue;
            }

            var cr = self.checker.consistencyRatio(n, result.lambdaMax);
            if (self.checker.isAcceptable(n, result.lambdaMax) === false) {
                warnings.push('High CR=' + (cr || '?').toFixed(3) +
                              ' for alternatives under criterion ' + crit.sys_id);
            }

            altLocalWeightsOut[crit.sys_id] = {};
            for (var wi = 0; wi < n; wi++) {
                altLocalWeightsOut[crit.sys_id][alternatives[wi].sys_id] = result.weights[wi];
            }
        }

        return warnings;
    },

    _computeGlobalAltWeights: function(alternatives, criteria, criterionGlobalWeights, altLocalWeights) {
        var globalWeights = {};
        var i, altId, critId, lw, gw;

        for (i = 0; i < alternatives.length; i++) {
            altId = alternatives[i].sys_id;
            globalWeights[altId] = 0;
        }

        var leafCriteria = this._findLeafCriteria(criteria);

        for (var ci = 0; ci < leafCriteria.length; ci++) {
            var crit = leafCriteria[ci];
            critId = crit.sys_id;
            gw = criterionGlobalWeights[critId] || 0;

            for (i = 0; i < alternatives.length; i++) {
                altId = alternatives[i].sys_id;
                lw = (altLocalWeights[critId] && altLocalWeights[critId][altId]) || 0;
                globalWeights[altId] += gw * lw;
            }
        }

        return globalWeights;
    },

    _saveAlternativeResults: function(decisionSysId, scenarioSysId, alternatives,
                                       altGlobalWeights, now) {
        // Sort by global weight DESC to assign rank
        var sorted = alternatives.slice().sort(function(a, b) {
            return (altGlobalWeights[b.sys_id] || 0) - (altGlobalWeights[a.sys_id] || 0);
        });

        for (var i = 0; i < sorted.length; i++) {
            var altId = sorted[i].sys_id;
            var gw = altGlobalWeights[altId] || 0;
            this._saveWeightResult(
                decisionSysId, scenarioSysId, 'alternative',
                altId, gw, gw, i + 1, null, 'aggregated', now
            );
        }
    },

    // ────────────────────────────────────────────────────────────────────────────
    // MATRIX BUILDERS
    // ────────────────────────────────────────────────────────────────────────────

    /**
     * Solve a single-user (or facilitator-consensus) matrix.
     */
    _solveSingleMatrix: function(decisionSysId, scenarioSysId, context,
                                  items, parentCriterionSysId, idxMap,
                                  stakeholderSysId, warnings) {
        var n = items.length;
        var partialMatrix = this._buildPartialMatrix(
            decisionSysId, scenarioSysId, context,
            items, idxMap, parentCriterionSysId, stakeholderSysId
        );

        if (this._matrixIsEmpty(partialMatrix, n)) { return null; }

        var fullMatrix = this._completeMatrix(partialMatrix, n, items, warnings);
        return this.calc.solve(fullMatrix);
    },

    /**
     * Solve a group matrix using AIJ (Aggregate Individual Judgments).
     */
    _solveGroupMatrix: function(decisionSysId, scenarioSysId, context,
                                 items, parentCriterionSysId, idxMap,
                                 stakeholderWeights, warnings) {
        var n = items.length;
        var stakeholderIds = Object.keys(stakeholderWeights);
        var matrices = [];
        var weights = [];
        var anyData = false;

        for (var si = 0; si < stakeholderIds.length; si++) {
            var stId = stakeholderIds[si];
            var partial = this._buildPartialMatrix(
                decisionSysId, scenarioSysId, context,
                items, idxMap, parentCriterionSysId, stId
            );
            if (!this._matrixIsEmpty(partial, n)) {
                var full = this._completeMatrix(partial, n, items, warnings);
                matrices.push(full);
                weights.push(stakeholderWeights[stId] || 1.0);
                anyData = true;
            }
        }

        if (!anyData) {
            // Fall back to consensus (no stakeholder field on comparison)
            return this._solveSingleMatrix(
                decisionSysId, scenarioSysId, context,
                items, parentCriterionSysId, idxMap, null, warnings
            );
        }

        if (matrices.length === 1) {
            return this.calc.solve(matrices[0]);
        }

        var aggregated = this.aggregator.aggregateJudgments(matrices, weights);
        return this.calc.solve(aggregated);
    },

    /**
     * Build a partial (possibly incomplete) n×n matrix from DB comparisons.
     * Returns array of arrays with null for missing entries.
     */
    _buildPartialMatrix: function(decisionSysId, scenarioSysId, context,
                                   items, idxMap, parentCriterionSysId, stakeholderSysId) {
        var n = items.length;
        var M = [];
        var i, j;
        for (i = 0; i < n; i++) {
            M[i] = [];
            for (j = 0; j < n; j++) { M[i][j] = (i === j) ? 1.0 : null; }
        }

        var gr = new GlideRecord(this.T.comparison);
        gr.addQuery('decision', decisionSysId);
        gr.addQuery('context', context);
        if (scenarioSysId) {
            gr.addQuery('scenario', scenarioSysId);
        } else {
            gr.addNullQuery('scenario');
        }
        if (parentCriterionSysId) {
            gr.addQuery('parent_criterion', parentCriterionSysId);
        } else {
            gr.addNullQuery('parent_criterion');
        }
        if (stakeholderSysId) {
            gr.addQuery('stakeholder', stakeholderSysId);
        } else {
            gr.addNullQuery('stakeholder');
        }
        gr.query();

        while (gr.next()) {
            var itemA = gr.getValue('item_a');
            var itemB = gr.getValue('item_b');
            var val   = parseFloat(gr.getValue('saaty_value'));

            if (isNaN(val) || val <= 0) { continue; }
            if (!(itemA in idxMap) || !(itemB in idxMap)) { continue; }

            i = idxMap[itemA];
            j = idxMap[itemB];
            M[i][j] = val;
            M[j][i] = 1.0 / val;
        }

        return M;
    },

    _matrixIsEmpty: function(M, n) {
        var i, j;
        for (i = 0; i < n; i++) {
            for (j = 0; j < n; j++) {
                if (i !== j && M[i][j] !== null) { return false; }
            }
        }
        return true;
    },

    _completeMatrix: function(partial, n, items, warnings) {
        // Check if fully defined
        var i, j, missingPairs = [], allFilled = true;
        for (i = 0; i < n; i++) {
            for (j = i + 1; j < n; j++) {
                if (partial[i][j] === null) {
                    missingPairs.push([i, j]);
                    allFilled = false;
                }
            }
        }

        if (allFilled) { return partial; }

        // Use HarkerCompleter
        var knownPairs = [];
        for (i = 0; i < n; i++) {
            for (j = i + 1; j < n; j++) {
                if (partial[i][j] !== null) { knownPairs.push([i, j]); }
            }
        }

        try {
            return this.completer.complete(partial, n);
        } catch(e) {
            warnings.push('HarkerCompleter: ' + e + ' — using equal weights.');
            // Return identity-like matrix (equal weights)
            var eq = [];
            for (i = 0; i < n; i++) {
                eq[i] = [];
                for (j = 0; j < n; j++) { eq[i][j] = 1.0; }
            }
            return eq;
        }
    },

    // ────────────────────────────────────────────────────────────────────────────
    // DB HELPERS
    // ────────────────────────────────────────────────────────────────────────────

    _loadCriteria: function(decisionSysId) {
        var criteria = [];
        var gr = new GlideRecord(this.T.criterion);
        gr.addQuery('decision', decisionSysId);
        gr.orderBy('display_order');
        gr.query();
        while (gr.next()) {
            criteria.push({
                sys_id: gr.getUniqueValue(),
                name:   gr.getValue('name'),
                parent: gr.getValue('parent') || null,
            });
        }
        return criteria;
    },

    _loadAlternatives: function(decisionSysId) {
        var alts = [];
        var gr = new GlideRecord(this.T.alternative);
        gr.addQuery('decision', decisionSysId);
        gr.addEncodedQuery('statusINproposed,in_scope');
        gr.query();
        while (gr.next()) {
            alts.push({ sys_id: gr.getUniqueValue(), name: gr.getValue('name') });
        }
        return alts;
    },

    _loadStakeholderWeights: function(decisionSysId) {
        var map = {};
        var gr = new GlideRecord(this.T.stakeholder);
        gr.addQuery('decision', decisionSysId);
        gr.addEncodedQuery('roleINdecider,expert');
        gr.addEncodedQuery('invite_stateINvoted,accepted');
        gr.query();
        while (gr.next()) {
            map[gr.getUniqueValue()] = parseFloat(gr.getValue('weight')) || 1.0;
        }
        return map;
    },

    _findLeafCriteria: function(criteria) {
        var parentIds = {};
        for (var i = 0; i < criteria.length; i++) {
            if (criteria[i].parent) { parentIds[criteria[i].parent] = true; }
        }
        var leaves = [];
        for (var j = 0; j < criteria.length; j++) {
            if (!parentIds[criteria[j].sys_id]) { leaves.push(criteria[j]); }
        }
        return leaves;
    },

    _deleteOldResults: function(decisionSysId, scenarioSysId) {
        var gr = new GlideRecord(this.T.weight_result);
        gr.addQuery('decision', decisionSysId);
        if (scenarioSysId) {
            gr.addQuery('scenario', scenarioSysId);
        } else {
            gr.addNullQuery('scenario');
        }
        gr.deleteMultiple();
    },

    _saveWeightResult: function(decisionSysId, scenarioSysId, itemType,
                                 itemSysId, localWeight, globalWeight,
                                 rank, cr, method, now) {
        var gr = new GlideRecord(this.T.weight_result);
        gr.newRecord();
        gr.setValue('decision',      decisionSysId);
        if (scenarioSysId) { gr.setValue('scenario', scenarioSysId); }
        gr.setValue('item_type',     itemType);
        gr.setValue('item_sys_id',   itemSysId);
        gr.setValue('local_weight',  localWeight);
        gr.setValue('global_weight', globalWeight);
        gr.setValue('rank',          rank);
        if (cr !== null) { gr.setValue('consistency_ratio', cr); }
        gr.setValue('method_used',   method);
        gr.setValue('computed_at',   now);
        gr.insert();
    },

    type: 'SolverOrchestrator'
};
