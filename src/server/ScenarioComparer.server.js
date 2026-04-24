/**
 * ScenarioComparer — ServiceNow Script Include
 * Diffs two scenarios' weight results and detects rank reversals.
 *
 * Rank reversal definition: the top-ranked alternative in scenario A
 * is not ranked first in scenario B.
 */
var ScenarioComparer = Class.create();
ScenarioComparer.prototype = {

    initialize: function() {},

    /**
     * Compare two arrays of weight result objects.
     * Each result must have: { item_sys_id, global_weight, rank, item_type }
     *
     * @param {object[]} resultsA - Weight results from scenario A
     * @param {object[]} resultsB - Weight results from scenario B
     * @returns {{
     *   deltas: Array<{item_sys_id, item_type, rankA, rankB, rankDelta, weightA, weightB, weightDelta}>,
     *   rankReversals: Array<{item_sys_id, rankA, rankB}>,
     *   topRankChanged: boolean,
     *   topItemA: string,
     *   topItemB: string
     * }}
     */
    diff: function(resultsA, resultsB) {
        // Index by item_sys_id
        var mapA = this._indexByItem(resultsA);
        var mapB = this._indexByItem(resultsB);

        var deltas = [];
        var item_sys_id, entryA, entryB;

        // Collect all unique item IDs across both scenarios
        var allIds = {};
        for (item_sys_id in mapA) { allIds[item_sys_id] = true; }
        for (item_sys_id in mapB) { allIds[item_sys_id] = true; }

        for (item_sys_id in allIds) {
            entryA = mapA[item_sys_id] || { global_weight: 0, rank: null };
            entryB = mapB[item_sys_id] || { global_weight: 0, rank: null };

            var rankA   = entryA.rank;
            var rankB   = entryB.rank;
            var deltaRank   = (rankA !== null && rankB !== null) ? rankB - rankA : null;
            var deltaWeight = (entryB.global_weight || 0) - (entryA.global_weight || 0);

            deltas.push({
                item_sys_id:   item_sys_id,
                item_type:     (entryA.item_type || entryB.item_type),
                rankA:         rankA,
                rankB:         rankB,
                rankDelta:     deltaRank,
                weightA:       entryA.global_weight || 0,
                weightB:       entryB.global_weight || 0,
                weightDelta:   deltaWeight
            });
        }

        // Sort by absolute rank delta descending
        deltas.sort(function(a, b) {
            var adA = a.rankDelta !== null ? Math.abs(a.rankDelta) : 0;
            var adB = b.rankDelta !== null ? Math.abs(b.rankDelta) : 0;
            return adB - adA;
        });

        // Detect rank reversals (rank 1 changed)
        var topA = this._topRanked(resultsA);
        var topB = this._topRanked(resultsB);
        var topRankChanged = topA !== topB;

        // All items that swapped rank relative to top
        var rankReversals = [];
        for (var d = 0; d < deltas.length; d++) {
            var delta = deltas[d];
            if (delta.item_type === 'alternative' && delta.rankA !== null && delta.rankB !== null && delta.rankDelta !== 0) {
                // Check if this item crossed rank 1 boundary
                if ((delta.rankA === 1 || delta.rankB === 1) && delta.rankDelta !== 0) {
                    rankReversals.push({ item_sys_id: delta.item_sys_id, rankA: delta.rankA, rankB: delta.rankB });
                }
            }
        }

        return {
            deltas:          deltas,
            rankReversals:   rankReversals,
            topRankChanged:  topRankChanged,
            topItemA:        topA,
            topItemB:        topB
        };
    },

    _indexByItem: function(results) {
        var map = {};
        for (var i = 0; i < results.length; i++) {
            map[results[i].item_sys_id] = results[i];
        }
        return map;
    },

    _topRanked: function(results) {
        var top = null, topRank = Infinity;
        for (var i = 0; i < results.length; i++) {
            if (results[i].item_type === 'alternative' && results[i].rank < topRank) {
                topRank = results[i].rank;
                top     = results[i].item_sys_id;
            }
        }
        return top;
    },

    type: 'ScenarioComparer'
};
