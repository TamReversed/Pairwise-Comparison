import { SPWidget } from '@servicenow/sdk/core'

/**
 * Decision Summary Widget
 * Full analytics dashboard with:
 *  - Executive recommendation box with plain-English interpretation
 *  - Criteria priorities chart with weight explanations
 *  - Ranked alternatives with margin callout and winner highlight
 *  - Consistency ratio with plain-English verdict
 *  - Sensitivity analysis
 *  - State-appropriate next-action panel
 */
export const decisionSummaryWidget = SPWidget({
    $id: Now.ID['widget-decision-summary'],
    name: 'Pairwise Decision Summary',
    id: 'pairwise-decision-summary',
    description: 'Analytics dashboard — recommendation box, criteria weights, ranked alternatives, CR status, sensitivity, and state-appropriate actions.',
    category: 'custom',
    public: false,

    serverScript: /* javascript */`
(function() {
    var decSysId   = $sp.getParameter('decision') || (input && input.decisionSysId);
    var scenarioId = $sp.getParameter('scenario');

    if (!decSysId) { data.error = 'No decision specified. Return to the portal and select a decision.'; return; }

    var decGr = new GlideRecord('x_1046545_pairwise_decision');
    if (!decGr.get(decSysId)) { data.error = 'Decision not found. It may have been deleted or you may not have access.'; return; }

    // Criteria count
    var critAgg = new GlideAggregate('x_1046545_pairwise_criterion');
    critAgg.addQuery('decision', decSysId);
    critAgg.addAggregate('COUNT');
    critAgg.query();
    var criteriaCount = 0;
    if (critAgg.next()) criteriaCount = parseInt(critAgg.getAggregate('COUNT')) || 0;

    // Alternatives count
    var altAgg = new GlideAggregate('x_1046545_pairwise_alternative');
    altAgg.addQuery('decision', decSysId);
    altAgg.addAggregate('COUNT');
    altAgg.query();
    var altCount = 0;
    if (altAgg.next()) altCount = parseInt(altAgg.getAggregate('COUNT')) || 0;

    data.decision = {
        sys_id:         decGr.getUniqueValue(),
        name:           decGr.getValue('name'),
        state:          decGr.getValue('state'),
        method:         decGr.getValue('method'),
        synthesis_mode: decGr.getValue('synthesis_mode'),
        goal:           decGr.getValue('goal_statement'),
        ownerName:      decGr.getDisplayValue('owner'),
        criteriaCount:  criteriaCount,
        altCount:       altCount,
    };

    // Criteria (with names for explanations)
    var criteria = [];
    var crGr = new GlideRecord('x_1046545_pairwise_criterion');
    crGr.addQuery('decision', decSysId);
    crGr.addNullQuery('parent');
    crGr.orderBy('display_order');
    crGr.query();
    while (crGr.next()) {
        criteria.push({
            sys_id:      crGr.getUniqueValue(),
            name:        crGr.getValue('name'),
            type:        crGr.getValue('type'),
            description: crGr.getValue('description') || '',
        });
    }
    data.criteria = criteria;

    // Criteria weight results
    var criteriaWeights = [];
    var topCritName = '';
    var topCritWeight = 0;
    var cwGr = new GlideRecord('x_1046545_pairwise_weight_result');
    cwGr.addQuery('decision', decSysId);
    cwGr.addQuery('item_type', 'criterion');
    if (scenarioId) cwGr.addQuery('scenario', scenarioId);
    cwGr.orderBy('rank');
    cwGr.query();
    while (cwGr.next()) {
        var cwName = cwGr.getValue('item_sys_id');
        var cwDesc = '';
        var cwGrLookup = new GlideRecord('x_1046545_pairwise_criterion');
        if (cwGrLookup.get(cwGr.getValue('item_sys_id'))) {
            cwName = cwGrLookup.getValue('name');
            cwDesc = cwGrLookup.getValue('description') || '';
        }
        var cw = parseFloat(cwGr.getValue('global_weight')) || 0;
        if (criteriaWeights.length === 0) { topCritName = cwName; topCritWeight = cw; }
        criteriaWeights.push({
            name:          cwName,
            description:   cwDesc,
            global_weight: cw,
            rank:          parseInt(cwGr.getValue('rank')) || 0,
        });
    }
    data.criteriaWeights = criteriaWeights;

    // Alternative weight results
    var results = [];
    var hasCR = false;
    var maxCR = 0;
    var crStatus = 'ok';

    var wrGr = new GlideRecord('x_1046545_pairwise_weight_result');
    wrGr.addQuery('decision', decSysId);
    wrGr.addQuery('item_type', 'alternative');
    if (scenarioId) wrGr.addQuery('scenario', scenarioId);
    wrGr.orderBy('rank');
    wrGr.query();

    while (wrGr.next()) {
        var cr = parseFloat(wrGr.getValue('consistency_ratio'));
        if (!isNaN(cr) && cr >= 0) {
            hasCR = true;
            if (cr > maxCR) maxCR = cr;
        }
        var altName = wrGr.getValue('item_sys_id');
        var altDesc = '';
        var altStatus = '';
        var altGr = new GlideRecord('x_1046545_pairwise_alternative');
        if (altGr.get(wrGr.getValue('item_sys_id'))) {
            altName   = altGr.getValue('name');
            altDesc   = altGr.getValue('description') || '';
            altStatus = altGr.getValue('status') || '';
        }
        results.push({
            sys_id:        wrGr.getValue('item_sys_id'),
            name:          altName,
            description:   altDesc,
            status:        altStatus,
            global_weight: parseFloat(wrGr.getValue('global_weight')) || 0,
            local_weight:  parseFloat(wrGr.getValue('local_weight')) || 0,
            rank:          parseInt(wrGr.getValue('rank')) || 0,
            cr:            isNaN(cr) ? null : cr,
            method_used:   wrGr.getValue('method_used'),
            computed_at:   wrGr.getValue('computed_at'),
        });
    }
    data.results = results;

    if (hasCR && maxCR > 0.10) crStatus = 'warning';
    if (hasCR && maxCR > 0.20) crStatus = 'danger';
    data.crStatus = crStatus;
    data.maxCR    = maxCR;
    data.hasCR    = hasCR;

    // Build executive summary text
    if (results.length > 0) {
        var winner  = results[0];
        var margin  = results.length > 1 ? winner.global_weight - results[1].global_weight : 0;
        var marginPct = (margin * 100).toFixed(1);
        var runnerUp = results.length > 1 ? results[1].name : '';
        data.recommendation = {
            winnerName:    winner.name,
            winnerScore:   (winner.global_weight * 100).toFixed(1),
            runnerUpName:  runnerUp,
            runnerUpScore: results.length > 1 ? (results[1].global_weight * 100).toFixed(1) : '',
            marginPct:     marginPct,
            topCritName:   topCritName,
            topCritPct:    (topCritWeight * 100).toFixed(1),
        };
    }

    // Sensitivity
    var sensGr = new GlideRecord('x_1046545_pairwise_sensitivity');
    sensGr.addQuery('decision', decSysId);
    sensGr.addQuery('type', 'one_at_a_time');
    if (scenarioId) sensGr.addQuery('scenario', scenarioId);
    sensGr.orderByDesc('computed_at');
    sensGr.setLimit(1);
    sensGr.query();
    data.sensitivity = null;
    if (sensGr.next()) {
        var raw = sensGr.getValue('result_summary_json');
        try { data.sensitivity = JSON.parse(raw); } catch(e) {}
        data.rankReversalCount = parseInt(sensGr.getValue('rank_reversal_count')) || 0;
    }

    // Stakeholder vote counts
    var votedAgg = new GlideAggregate('x_1046545_pairwise_stakeholder');
    votedAgg.addQuery('decision', decSysId);
    votedAgg.addQuery('invite_state', 'voted');
    votedAgg.addAggregate('COUNT');
    votedAgg.query();
    data.votedCount = 0;
    if (votedAgg.next()) data.votedCount = parseInt(votedAgg.getAggregate('COUNT')) || 0;

    var totalAgg = new GlideAggregate('x_1046545_pairwise_stakeholder');
    totalAgg.addQuery('decision', decSysId);
    totalAgg.addAggregate('COUNT');
    totalAgg.query();
    data.totalStakeholders = 0;
    if (totalAgg.next()) data.totalStakeholders = parseInt(totalAgg.getAggregate('COUNT')) || 0;

    data.instanceUrl  = gs.getProperty('glide.servlet.uri', '');
    data.isAdmin      = gs.hasRole('admin') || gs.hasRole('x_1046545_pairwise.facilitator');
})();
`,

    clientScript: /* javascript */`
function($scope) {
    $scope.showDataTable      = false;
    $scope.showCritDescriptions = false;

    $scope.toggleDataTable      = function() { $scope.showDataTable = !$scope.showDataTable; };
    $scope.toggleCritDesc       = function() { $scope.showCritDescriptions = !$scope.showCritDescriptions; };

    $scope.weightPercent = function(w) {
        return (w * 100).toFixed(1) + '%';
    };

    // Bar width relative to highest-weighted item (always fills to 100% for #1)
    $scope.altBarWidth = function(w) {
        var results = $scope.data.results || [];
        var max = results.length > 0 ? results[0].global_weight : 1;
        return max > 0 ? ((w / max) * 100).toFixed(1) + '%' : '0%';
    };

    $scope.criteriaBarWidth = function(w) {
        var weights = $scope.data.criteriaWeights || [];
        var max = weights.length > 0 ? weights[0].global_weight : 1;
        return max > 0 ? ((w / max) * 100).toFixed(1) + '%' : '0%';
    };

    // Margin between #1 and #2 as a percentage string
    $scope.marginLabel = function() {
        var rec = $scope.data.recommendation;
        if (!rec) return '';
        var m = parseFloat(rec.marginPct);
        if (m < 2) return 'very narrow margin \u2014 robust validation recommended';
        if (m < 5) return 'narrow margin (' + rec.marginPct + ' pp ahead of ' + rec.runnerUpName + ')';
        return rec.marginPct + ' percentage points ahead of ' + rec.runnerUpName;
    };

    $scope.marginClass = function() {
        var rec = $scope.data.recommendation;
        if (!rec) return '';
        var m = parseFloat(rec.marginPct);
        if (m < 2) return 'ps-margin--narrow';
        if (m < 8) return 'ps-margin--moderate';
        return 'ps-margin--clear';
    };

    $scope.crClass = function() {
        var s = $scope.data.crStatus;
        if (s === 'danger')  return 'ps-cr--danger';
        if (s === 'warning') return 'ps-cr--warning';
        return 'ps-cr--good';
    };

    $scope.crVerdict = function() {
        var s = $scope.data.crStatus;
        var cr = $scope.data.maxCR;
        if (!cr && cr !== 0) return '';
        var crFmt = cr.toFixed(3);
        if (s === 'danger')  return 'Poor consistency (CR = ' + crFmt + ' > 0.20). The judgments contain significant contradictions and should be revised before the result is relied upon.';
        if (s === 'warning') return 'Borderline consistency (CR = ' + crFmt + ', threshold 0.10). Results are usable but some judgments may benefit from review.';
        return 'Excellent consistency (CR = ' + crFmt + '). The stakeholder judgments are coherent and internally consistent \u2014 results can be trusted.';
    };

    $scope.stateLabel = function(state) {
        var m = { draft:'Draft', elicitation:'Voting Open', calculation:'Calculating',
                  review:'In Review', decided:'Decided', archived:'Archived' };
        return m[state] || state;
    };

    $scope.stateClass = function(state) {
        var m = { draft:'badge-default', elicitation:'badge-info', calculation:'badge-warning',
                  review:'badge-primary', decided:'badge-success', archived:'badge-default' };
        return m[state] || 'badge-default';
    };

    $scope.backendUrl = function() {
        var url  = ($scope.data.instanceUrl || '');
        var id   = ($scope.data.decision && $scope.data.decision.sys_id) || '';
        return url + '/x_1046545_pairwise_decision.do?sys_id=' + id;
    };

    // State-specific next action guidance
    $scope.nextActionText = function() {
        var state = $scope.data.decision && $scope.data.decision.state;
        var guide = {
            draft:       'This decision is still in Draft. Add criteria, alternatives, and stakeholders, then open voting.',
            elicitation: 'Voting is in progress. Once all stakeholders have submitted, move the decision to Calculation state.',
            calculation: 'The AHP engine is computing weights. This page will update automatically when results are ready.',
            review:      'Results are ready for review. Examine the ranked alternatives below. If satisfied, approve the decision in the backend.',
            decided:     'This decision is finalised. Share this page with stakeholders and link it to related records.',
            archived:    'This decision is archived.',
        };
        return guide[state] || '';
    };

    $scope.nextActionClass = function() {
        var state = $scope.data.decision && $scope.data.decision.state;
        var m = { draft:'ps-action--default', elicitation:'ps-action--info',
                  calculation:'ps-action--warning', review:'ps-action--primary', decided:'ps-action--success' };
        return m[state] || 'ps-action--default';
    };
}
`,

    htmlTemplate: /* html */`
<div class="ps-summary" role="main" aria-label="Decision Summary">

  <!-- ── Error ─────────────────────────────────────────────────── -->
  <div ng-if="data.error" class="ps-error">
    <div class="ps-error-icon">&#9888;</div>
    <h2>Unable to load decision</h2>
    <p>{{data.error}}</p>
    <a href="/pairwise" class="btn btn-default">&#8592; Back to Portal</a>
  </div>

  <div ng-if="!data.error">

    <!-- ── Breadcrumb ────────────────────────────────────────── -->
    <div class="ps-breadcrumb">
      <a href="/pairwise" class="ps-back">&#8592; All Decisions</a>
    </div>

    <!-- ── Decision title + state ────────────────────────────── -->
    <div class="ps-heading">
      <div class="ps-heading-left">
        <h1 class="ps-title">{{data.decision.name}}</h1>
        <p ng-if="data.decision.goal" class="ps-goal">
          <span class="ps-goal-label">Goal</span>
          {{data.decision.goal}}
        </p>
      </div>
      <span class="badge ps-state-badge" ng-class="stateClass(data.decision.state)">
        {{stateLabel(data.decision.state)}}
      </span>
    </div>

    <!-- ── Meta row ──────────────────────────────────────────── -->
    <div class="ps-meta">
      <span ng-if="data.decision.method">
        <strong>Method:</strong> {{data.decision.method | uppercase}}
      </span>
      <span class="ps-meta-sep" ng-if="data.decision.synthesis_mode">&middot;</span>
      <span ng-if="data.decision.synthesis_mode">
        <strong>Synthesis:</strong> {{data.decision.synthesis_mode}}
      </span>
      <span class="ps-meta-sep" ng-if="data.decision.ownerName">&middot;</span>
      <span ng-if="data.decision.ownerName">
        <strong>Owner:</strong> {{data.decision.ownerName}}
      </span>
      <span class="ps-meta-sep" ng-if="data.totalStakeholders > 0">&middot;</span>
      <span ng-if="data.totalStakeholders > 0">
        <strong>{{data.votedCount}}/{{data.totalStakeholders}}</strong> stakeholders voted
      </span>
      <span class="ps-meta-sep">&middot;</span>
      <span>{{data.decision.criteriaCount}} criteria &middot; {{data.decision.altCount}} alternatives</span>
    </div>

    <!-- ── Rank reversal notice ───────────────────────────────── -->
    <div ng-if="data.rankReversalCount > 0" class="alert alert-warning ps-alert" role="note">
      <strong>&#9888; {{data.rankReversalCount}} rank reversal(s) detected.</strong>
      The top-ranked option changes under some sensitivity scenarios.
      Consider reviewing the synthesis mode (current: <em>{{data.decision.synthesis_mode}}</em>)
      or collecting additional stakeholder judgments.
    </div>

    <!-- ── Next action panel (always shown) ──────────────────── -->
    <div class="ps-action-panel" ng-class="nextActionClass()">
      <div class="ps-action-icon">
        <span ng-if="data.decision.state === \'decided\'">&#10003;</span>
        <span ng-if="data.decision.state === \'review\'">&#128202;</span>
        <span ng-if="data.decision.state === \'calculation\'">&#9881;</span>
        <span ng-if="data.decision.state === \'elicitation\'">&#9993;</span>
        <span ng-if="data.decision.state === \'draft\'">&#9998;</span>
      </div>
      <div class="ps-action-body">
        <div class="ps-action-state">{{stateLabel(data.decision.state)}}</div>
        <div class="ps-action-text">{{nextActionText()}}</div>
      </div>
      <a ng-if="data.decision.state === \'review\' || data.decision.state === \'draft\'"
         ng-href="{{backendUrl()}}"
         class="btn btn-default btn-sm ps-action-btn">
        Open in backend &#8594;
      </a>
    </div>

    <!-- ── No results yet ────────────────────────────────────── -->
    <div ng-if="data.results.length === 0" class="ps-no-results">
      <div class="ps-no-results-icon">&#128202;</div>
      <h3>Results not yet available</h3>
      <p>
        Priority weights are calculated automatically once all stakeholders have submitted their
        pairwise judgments and the decision is moved to <strong>Calculation</strong> state.
      </p>
      <div class="ps-no-results-steps">
        <div class="ps-nrs">
          <span class="ps-nrs-num">1</span>
          <span>Ensure all criteria and alternatives have been added (<em>Draft</em> state).</span>
        </div>
        <div class="ps-nrs">
          <span class="ps-nrs-num">2</span>
          <span>Open voting (<em>Elicitation</em> state) and send stakeholder invitation links.</span>
        </div>
        <div class="ps-nrs">
          <span class="ps-nrs-num">3</span>
          <span>Once all votes are in, transition to <em>Calculation</em> — weights appear here automatically.</span>
        </div>
        <div class="ps-nrs">
          <span class="ps-nrs-num">4</span>
          <span>Return here to review ranked results and approve the decision.</span>
        </div>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════ -->
    <!-- RESULTS (shown when weights exist)                        -->
    <!-- ══════════════════════════════════════════════════════════ -->
    <div ng-if="data.results.length > 0">

      <!-- ── Executive Recommendation ─────────────────────────── -->
      <div class="ps-recommendation" ng-if="data.recommendation">
        <div class="ps-rec-header">
          <span class="ps-rec-icon">&#9733;</span>
          <span class="ps-rec-label">Analysis Recommendation</span>
        </div>
        <div class="ps-rec-body">
          <div class="ps-rec-winner">
            {{data.recommendation.winnerName}}
            <span class="ps-rec-score">{{data.recommendation.winnerScore}}%</span>
          </div>
          <p class="ps-rec-text">
            Based on the aggregated stakeholder judgments,
            <strong>{{data.recommendation.winnerName}}</strong> achieves the highest overall
            priority score of <strong>{{data.recommendation.winnerScore}}%</strong>.
            <span ng-if="data.recommendation.runnerUpName">
              It is <span class="ps-rec-margin" ng-class="marginClass()">{{marginLabel()}}</span>.
            </span>
          </p>
          <p ng-if="data.recommendation.topCritName" class="ps-rec-driver">
            <strong>Key driver:</strong> <em>{{data.recommendation.topCritName}}</em> is the
            highest-weighted criterion ({{data.recommendation.topCritPct}}%), meaning performance
            on this criterion has the most influence on the final ranking.
          </p>
          <div class="ps-rec-disclaimer">
            <strong>&#9432; Note:</strong> This is a mathematical recommendation based on the
            judgments provided. It should inform — not replace — the decision-maker\'s judgement.
          </div>
        </div>
      </div>

      <!-- ── Criteria Priorities ───────────────────────────────── -->
      <div ng-if="data.criteriaWeights && data.criteriaWeights.length > 0" class="ps-section">
        <div class="ps-section-head">
          <h2 class="ps-section-title">Criteria Priorities</h2>
          <button class="btn btn-link btn-sm ps-toggle-desc"
                  ng-click="toggleCritDesc()"
                  aria-expanded="{{showCritDescriptions}}">
            {{showCritDescriptions ? \'Hide descriptions\' : \'Show descriptions\'}}
          </button>
        </div>
        <div class="ps-section-explain">
          These weights were derived from stakeholder pairwise comparisons.
          A higher weight means stakeholders collectively judged that criterion to be more
          important relative to the goal.
          <strong>They always sum to 100%.</strong>
        </div>
        <div class="ps-chart" aria-label="Criteria priority weights">
          <div ng-repeat="cw in data.criteriaWeights" class="ps-chart-row">
            <div class="ps-chart-label ps-crit-label">
              <span class="ps-chart-rank">#{{cw.rank}}</span>
              <span class="ps-chart-name" title="{{cw.description}}">{{cw.name}}</span>
            </div>
            <div class="ps-bar-wrap">
              <div class="ps-bar ps-bar--crit"
                   ng-style="{width: criteriaBarWidth(cw.global_weight)}"
                   title="{{weightPercent(cw.global_weight)}}">
              </div>
            </div>
            <div class="ps-chart-pct ps-pct--crit">{{weightPercent(cw.global_weight)}}</div>
          </div>
          <!-- Descriptions (togglable) -->
          <div ng-if="showCritDescriptions" class="ps-crit-descs">
            <div ng-repeat="cw in data.criteriaWeights" class="ps-crit-desc-row" ng-if="cw.description">
              <span class="ps-crit-desc-name">{{cw.name}}</span>
              <span class="ps-crit-desc-text">{{cw.description}}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- ── Ranked Alternatives ───────────────────────────────── -->
      <div class="ps-section">
        <div class="ps-section-head">
          <h2 class="ps-section-title">Ranked Alternatives</h2>
          <button class="btn btn-link btn-sm"
                  ng-click="toggleDataTable()"
                  aria-pressed="{{showDataTable}}">
            {{showDataTable ? \'View as chart\' : \'View as table\'}}
          </button>
        </div>
        <div class="ps-section-explain">
          The global priority score is each alternative\'s weighted sum of performance across
          all criteria. It reflects how well each option satisfies the goal when all criteria
          are taken into account simultaneously.
          <strong>Higher is better. Scores always sum to 100%.</strong>
        </div>

        <!-- Chart view -->
        <div ng-if="!showDataTable" class="ps-chart" aria-label="Ranked alternatives">
          <div ng-repeat="r in data.results"
               class="ps-chart-row ps-alt-row"
               ng-class="$index === 0 ? \'ps-alt-row--winner\' : \'\'">
            <div class="ps-chart-label">
              <span class="ps-alt-rank" ng-class="$index === 0 ? \'ps-rank--winner\' : \'\'">#{{r.rank}}</span>
              <div class="ps-alt-name-wrap">
                <span class="ps-alt-name">{{r.name}}</span>
                <span ng-if="$index === 0" class="ps-winner-tag">Recommended</span>
              </div>
            </div>
            <div class="ps-bar-wrap">
              <div class="ps-bar"
                   ng-class="$index === 0 ? \'ps-bar--winner\' : \'ps-bar--alt\'"
                   ng-style="{width: altBarWidth(r.global_weight)}"
                   title="{{weightPercent(r.global_weight)}}">
              </div>
            </div>
            <div class="ps-chart-pct">{{weightPercent(r.global_weight)}}</div>
          </div>
        </div>

        <!-- Table view -->
        <table ng-if="showDataTable"
               class="table table-striped table-hover ps-data-table"
               aria-label="Ranked alternatives with priority scores">
          <caption>Ranked alternatives — global priority scores from {{data.decision.method | uppercase}} analysis</caption>
          <thead>
            <tr>
              <th scope="col">Rank</th>
              <th scope="col">Alternative</th>
              <th scope="col">Priority Score</th>
              <th scope="col">Share of Total</th>
              <th scope="col">Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr ng-repeat="r in data.results" ng-class="r.rank === 1 ? \'ps-table-winner\' : \'\'">
              <td>{{r.rank}}<span ng-if="r.rank === 1"> &#9733;</span></td>
              <td><strong ng-if="r.rank === 1">{{r.name}}</strong><span ng-if="r.rank !== 1">{{r.name}}</span></td>
              <td>{{r.global_weight.toFixed(4)}}</td>
              <td>{{weightPercent(r.global_weight)}}</td>
              <td><span ng-if="r.rank === 1" class="label label-success">Recommended</span></td>
            </tr>
          </tbody>
        </table>

        <!-- Score explanation callout -->
        <div class="ps-score-explainer">
          <strong>How to read the scores:</strong>
          A score of 36.3% does not mean "36.3 out of 100 quality points" — it means that
          alternative captured 36.3% of the total priority weight when all criteria are combined.
          An option can only win relative to the alternatives presented.
        </div>
      </div>

      <!-- ── Consistency ───────────────────────────────────────── -->
      <div ng-if="data.hasCR" class="ps-section">
        <h2 class="ps-section-title">Consistency Check</h2>
        <div class="ps-section-explain">
          The Consistency Ratio (CR) measures whether the stakeholder judgments are logically
          coherent — e.g., if A > B and B > C, then A should also be judged greater than C.
          Random inconsistency is natural; the threshold is where it becomes too large to trust.
        </div>
        <div class="ps-cr-box" ng-class="crClass()">
          <div class="ps-cr-header">
            <span class="ps-cr-verdict-icon">
              <span ng-if="data.crStatus === \'ok\'">&#10003;</span>
              <span ng-if="data.crStatus === \'warning\'">&#9888;</span>
              <span ng-if="data.crStatus === \'danger\'">&#10005;</span>
            </span>
            <span class="ps-cr-verdict-text">{{crVerdict()}}</span>
          </div>
          <div class="ps-cr-scale">
            <div class="ps-cr-scale-track">
              <div class="ps-cr-scale-fill" ng-style="{width: Math.min(data.maxCR / 0.30, 1) * 100 + \'%\'}"></div>
              <div class="ps-cr-scale-marker ps-cr-scale-marker--10"></div>
              <div class="ps-cr-scale-marker ps-cr-scale-marker--20"></div>
            </div>
            <div class="ps-cr-scale-labels">
              <span>0</span>
              <span class="ps-cr-zone ps-cr-zone--good">Acceptable (&lt;0.10)</span>
              <span class="ps-cr-zone ps-cr-zone--warn">Borderline</span>
              <span class="ps-cr-zone ps-cr-zone--bad">Unacceptable (&gt;0.20)</span>
            </div>
          </div>
        </div>
      </div>

      <!-- ── Sensitivity ───────────────────────────────────────── -->
      <div ng-if="data.sensitivity" class="ps-section">
        <h2 class="ps-section-title">Sensitivity Analysis</h2>
        <div class="ps-section-explain">
          Sensitivity analysis tests how <em>robust</em> the top ranking is.
          The <strong>crossover point</strong> shows how much a criterion\'s weight would need
          to change before the top-ranked alternative loses its lead.
          A large crossover point means the result is stable; a small one means it\'s sensitive
          to that criterion\'s weight and deserves closer scrutiny.
          <span ng-if="data.rankReversalCount > 0">
            <strong>{{data.rankReversalCount}} rank reversal(s) were detected</strong>
            — the top-ranked option changes when at least one criterion weight shifts significantly.
          </span>
          <span ng-if="data.rankReversalCount === 0">
            <strong>No rank reversals detected</strong> — the recommendation is robust across all tested scenarios.
          </span>
        </div>
        <table class="table table-sm ps-sensitivity-table"
               aria-label="Sensitivity crossover points per criterion">
          <caption>How much each criterion\'s weight must change to alter the top ranking</caption>
          <thead>
            <tr>
              <th scope="col">Criterion</th>
              <th scope="col">Change needed to flip #1 rank</th>
              <th scope="col">Interpretation</th>
            </tr>
          </thead>
          <tbody>
            <tr ng-repeat="(key, val) in data.sensitivity.crossoverPoints">
              <td>{{key}}</td>
              <td><strong>{{(val * 100).toFixed(1)}}%</strong></td>
              <td>
                <span ng-if="val * 100 < 5"  class="label label-danger">Very sensitive</span>
                <span ng-if="val * 100 >= 5  && val * 100 < 15" class="label label-warning">Moderately sensitive</span>
                <span ng-if="val * 100 >= 15" class="label label-success">Robust</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

    </div><!-- /results exist -->
  </div><!-- /no error -->
</div>
`,

    customCss: `
/* ── Shell ───────────────────────────────────────────────────── */
.ps-summary {
  max-width: 920px;
  margin: 0 auto;
  padding: 24px 20px 56px;
  font-family: inherit;
}

/* ── Error ───────────────────────────────────────────────────── */
.ps-error {
  text-align: center;
  padding: 56px 24px;
  background: #fff5f5;
  border: 1px solid #fca5a5;
  border-radius: 10px;
  color: #7f1d1d;
  margin: 20px 0;
}
.ps-error-icon { font-size: 2.5em; margin-bottom: 12px; }
.ps-error h2 { color: #991b1b; margin-bottom: 10px; }

/* ── Breadcrumb ──────────────────────────────────────────────── */
.ps-breadcrumb { margin-bottom: 16px; }
.ps-back { font-size: 0.88em; color: #2563eb; text-decoration: none; }
.ps-back:hover { text-decoration: underline; }

/* ── Heading ─────────────────────────────────────────────────── */
.ps-heading {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 10px;
}
.ps-heading-left { flex: 1 1 0; min-width: 0; }
.ps-title { font-size: 1.7em; font-weight: 800; color: #111827; margin: 0 0 10px; }
.ps-goal {
  background: #f9fafb;
  border-left: 3px solid #6366f1;
  border-radius: 0 6px 6px 0;
  padding: 8px 12px;
  font-size: 0.88em;
  color: #374151;
  line-height: 1.55;
  margin: 0;
}
.ps-goal-label {
  font-size: 0.72em;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: #6366f1;
  display: block;
  margin-bottom: 3px;
}
.ps-state-badge { font-size: 0.82em; padding: 4px 12px; border-radius: 10px; align-self: center; flex-shrink: 0; }

/* ── Meta row ────────────────────────────────────────────────── */
.ps-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 0.86em;
  color: #6b7280;
  margin-bottom: 18px;
  padding-bottom: 18px;
  border-bottom: 1px solid #e5e7eb;
}
.ps-meta-sep { color: #d1d5db; }

/* ── Alert ───────────────────────────────────────────────────── */
.ps-alert { margin-bottom: 16px; font-size: 0.9em; }

/* ── Action panel ────────────────────────────────────────────── */
.ps-action-panel {
  display: flex;
  align-items: center;
  gap: 14px;
  border: 1.5px solid;
  border-radius: 8px;
  padding: 14px 18px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}
.ps-action-icon {
  font-size: 1.5em;
  flex-shrink: 0;
  width: 36px;
  text-align: center;
}
.ps-action-body { flex: 1; min-width: 0; }
.ps-action-state {
  font-size: 0.72em;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  margin-bottom: 3px;
}
.ps-action-text { font-size: 0.88em; line-height: 1.5; }
.ps-action-btn { flex-shrink: 0; }

.ps-action--default { background: #f9fafb; border-color: #e5e7eb; }
.ps-action--default .ps-action-state { color: #9ca3af; }
.ps-action--info    { background: #eff6ff; border-color: #bfdbfe; }
.ps-action--info    .ps-action-state { color: #1d4ed8; }
.ps-action--warning { background: #fffbeb; border-color: #fde68a; }
.ps-action--warning .ps-action-state { color: #d97706; }
.ps-action--primary { background: #f5f3ff; border-color: #c4b5fd; }
.ps-action--primary .ps-action-state { color: #6d28d9; }
.ps-action--success { background: #f0fdf4; border-color: #86efac; }
.ps-action--success .ps-action-state { color: #15803d; }

/* ── No results ──────────────────────────────────────────────── */
.ps-no-results {
  text-align: center;
  padding: 48px 28px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  margin-top: 16px;
}
.ps-no-results-icon { font-size: 3em; opacity: 0.2; margin-bottom: 14px; }
.ps-no-results h3 { color: #374151; margin-bottom: 10px; }
.ps-no-results p { font-size: 0.9em; color: #6b7280; max-width: 500px; margin: 0 auto 20px; line-height: 1.6; }
.ps-no-results-steps { max-width: 480px; margin: 0 auto; }
.ps-nrs { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 10px; text-align: left; }
.ps-nrs-num {
  width: 24px; height: 24px;
  background: #6366f1; color: #fff;
  border-radius: 50%; font-size: 0.75em; font-weight: 700;
  text-align: center; line-height: 24px; flex-shrink: 0;
}
.ps-nrs span:last-child { font-size: 0.87em; color: #4b5563; line-height: 1.55; padding-top: 3px; }

/* ── Recommendation box ──────────────────────────────────────── */
.ps-recommendation {
  background: linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%);
  border: 2px solid #34d399;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 10px;
}
.ps-rec-header {
  background: #065f46;
  color: #fff;
  padding: 10px 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.82em;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
}
.ps-rec-icon { font-size: 1.2em; }
.ps-rec-body { padding: 20px 22px 18px; }
.ps-rec-winner {
  font-size: 1.5em;
  font-weight: 800;
  color: #064e3b;
  margin-bottom: 10px;
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
}
.ps-rec-score {
  font-size: 0.6em;
  background: #065f46;
  color: #fff;
  padding: 3px 12px;
  border-radius: 12px;
  font-weight: 700;
}
.ps-rec-text { font-size: 0.9em; color: #374151; line-height: 1.6; margin: 0 0 10px; }
.ps-rec-driver { font-size: 0.88em; color: #374151; line-height: 1.6; margin: 0 0 14px; }
.ps-rec-margin { font-weight: 700; }
.ps-margin--clear    { color: #15803d; }
.ps-margin--moderate { color: #d97706; }
.ps-margin--narrow   { color: #dc2626; }
.ps-rec-disclaimer {
  background: rgba(255,255,255,0.7);
  border: 1px solid #d1fae5;
  border-radius: 6px;
  padding: 8px 12px;
  font-size: 0.8em;
  color: #4b5563;
  line-height: 1.55;
}

/* ── Section ─────────────────────────────────────────────────── */
.ps-section {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
}
.ps-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
  flex-wrap: wrap;
  gap: 8px;
}
.ps-section-title {
  font-size: 1.1em;
  font-weight: 700;
  color: #111827;
  margin: 0;
}
.ps-section-explain {
  font-size: 0.85em;
  color: #6b7280;
  margin-bottom: 18px;
  line-height: 1.6;
  background: #f9fafb;
  border-left: 3px solid #e5e7eb;
  padding: 8px 12px;
  border-radius: 0 6px 6px 0;
}
.ps-toggle-desc { font-size: 0.8em; padding: 0; }

/* ── Shared bar chart ────────────────────────────────────────── */
.ps-chart { margin-bottom: 8px; }
.ps-chart-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 4px;
  border-bottom: 1px solid #f3f4f6;
}
.ps-chart-label {
  width: 220px;
  flex-shrink: 0;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  overflow: hidden;
}
.ps-chart-rank {
  font-size: 0.72em;
  color: #9ca3af;
  flex-shrink: 0;
  padding-top: 2px;
  font-weight: 600;
}
.ps-chart-name {
  font-size: 0.86em;
  color: #374151;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ps-bar-wrap {
  flex: 1;
  background: #e5e7eb;
  border-radius: 4px;
  height: 18px;
  overflow: hidden;
  min-width: 60px;
}
.ps-bar {
  height: 100%;
  border-radius: 4px;
  transition: width 0.5s ease;
}
.ps-bar--crit   { background: #0891b2; }
.ps-bar--alt    { background: #2563eb; }
.ps-bar--winner { background: #059669; }
.ps-chart-pct {
  width: 50px;
  text-align: right;
  font-size: 0.85em;
  font-weight: 600;
  color: #374151;
  flex-shrink: 0;
}
.ps-pct--crit { color: #0e7490; }

/* Criteria descriptions */
.ps-crit-descs {
  margin-top: 14px;
  background: #f0f9ff;
  border: 1px solid #bae6fd;
  border-radius: 6px;
  padding: 12px 16px;
}
.ps-crit-desc-row {
  display: flex;
  gap: 10px;
  margin-bottom: 8px;
  font-size: 0.83em;
  line-height: 1.5;
}
.ps-crit-desc-name { font-weight: 700; color: #0c4a6e; min-width: 140px; flex-shrink: 0; }
.ps-crit-desc-text { color: #374151; }

/* ── Alternatives chart extras ───────────────────────────────── */
.ps-alt-row { border-radius: 6px; }
.ps-alt-row--winner { background: #f0fdf4; }
.ps-alt-rank {
  font-size: 0.85em;
  font-weight: 700;
  color: #6b7280;
  flex-shrink: 0;
  width: 28px;
}
.ps-rank--winner { color: #059669; }
.ps-alt-name-wrap { display: flex; flex-direction: column; gap: 2px; overflow: hidden; }
.ps-alt-name { font-size: 0.88em; color: #111827; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ps-winner-tag {
  font-size: 0.68em;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #065f46;
  background: #d1fae5;
  padding: 1px 6px;
  border-radius: 8px;
  display: inline-block;
  width: fit-content;
}

/* Score explainer */
.ps-score-explainer {
  margin-top: 14px;
  background: #fefce8;
  border: 1px solid #fde68a;
  border-radius: 6px;
  padding: 10px 14px;
  font-size: 0.82em;
  color: #713f12;
  line-height: 1.6;
}

/* Data table */
.ps-data-table { font-size: 0.88em; margin-top: 8px; }
.ps-table-winner td { background: #f0fdf4 !important; font-weight: 500; }

/* ── CR box ──────────────────────────────────────────────────── */
.ps-cr-box {
  border: 1.5px solid;
  border-left: 5px solid;
  border-radius: 8px;
  padding: 18px 20px;
}
.ps-cr--good    { border-color: #86efac; background: #f0fdf4; }
.ps-cr--warning { border-color: #fde68a; background: #fffbeb; }
.ps-cr--danger  { border-color: #fca5a5; background: #fff5f5; }
.ps-cr-header { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 14px; }
.ps-cr-verdict-icon { font-size: 1.3em; flex-shrink: 0; }
.ps-cr--good    .ps-cr-verdict-icon { color: #15803d; }
.ps-cr--warning .ps-cr-verdict-icon { color: #d97706; }
.ps-cr--danger  .ps-cr-verdict-icon { color: #dc2626; }
.ps-cr-verdict-text { font-size: 0.9em; line-height: 1.55; color: #374151; }

/* CR scale */
.ps-cr-scale { margin-top: 10px; }
.ps-cr-scale-track {
  height: 10px;
  background: linear-gradient(to right, #34d399, #fbbf24 33%, #f87171 66%);
  border-radius: 5px;
  position: relative;
  margin-bottom: 6px;
}
.ps-cr-scale-fill {
  position: absolute;
  top: -3px;
  height: 16px;
  width: 3px;
  background: #111;
  border-radius: 2px;
  transform: translateX(-50%);
}
.ps-cr-scale-marker {
  position: absolute;
  top: -3px;
  width: 2px;
  height: 16px;
  background: rgba(0,0,0,0.3);
}
.ps-cr-scale-marker--10 { left: 33%; }
.ps-cr-scale-marker--20 { left: 66%; }
.ps-cr-scale-labels { display: flex; font-size: 0.72em; color: #6b7280; }
.ps-cr-zone { flex: 1; text-align: center; }
.ps-cr-zone--good { color: #15803d; }
.ps-cr-zone--warn { color: #d97706; }
.ps-cr-zone--bad  { color: #dc2626; }

/* ── Sensitivity table ───────────────────────────────────────── */
.ps-sensitivity-table { font-size: 0.88em; }
`,
})
