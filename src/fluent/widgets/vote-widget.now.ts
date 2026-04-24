import { SPWidget } from '@servicenow/sdk/core'

/**
 * Pairwise Vote Widget
 * Presents stakeholders with a clear, explained pairwise comparison experience.
 * Includes: AHP explainer, Saaty scale legend, progress tracking, and guided
 * comparison cards with plain-English direction labels.
 */
export const voteWidget = SPWidget({
    $id: Now.ID['widget-vote'],
    name: 'Pairwise Vote Widget',
    id: 'pairwise-vote-widget',
    description: 'Stakeholder elicitation widget with AHP explainer, scale legend, progress bar, and guided comparison cards.',
    category: 'custom',
    public: true,

    serverScript: /* javascript */`
(function() {

    // ── Submit action ──────────────────────────────────────────────────────────
    if (input && input.action === 'submit') {
        var stId  = input.stakeholderSysId;
        var decId = input.decisionSysId;
        var judgments = input.judgments || {};

        var stGr = new GlideRecord('x_1046545_pairwise_stakeholder');
        if (!stGr.get(stId)) { data.submitError = 'Stakeholder not found.'; return; }

        if (stGr.getValue('invite_state') === 'voted') {
            data.alreadyVoted    = true;
            data.stakeholderName = stGr.getDisplayValue('user') || 'Stakeholder';
            var dvGr = new GlideRecord('x_1046545_pairwise_decision');
            if (dvGr.get(decId)) { data.decisionName = dvGr.getValue('name'); }
            return;
        }

        // Process each judgment.
        // Key format: 'idA_idB' (two 32-char hex sys_ids joined by '_').
        // Slider value: negative = prefer A, positive = prefer B, 0 = equal.
        // Saaty mapping: saatyAbs = max(1, abs(slider)); A preferred → store saatyAbs; B preferred → store 1/saatyAbs.
        for (var key in judgments) {
            var sep = key.indexOf('_');
            if (sep < 0) { continue; }
            var idA = key.substring(0, sep);
            var idB = key.substring(sep + 1);
            var sliderVal = parseFloat(judgments[key]) || 0;
            var saatyAbs  = Math.max(1, Math.abs(sliderVal));
            var saatyValue = (sliderVal === 0) ? 1.0 : (sliderVal < 0 ? saatyAbs : 1.0 / saatyAbs);

            // Try to find an existing per-stakeholder comparison for this pair
            var compGr = new GlideRecord('x_1046545_pairwise_comparison');
            compGr.addQuery('decision', decId);
            compGr.addQuery('item_a', idA);
            compGr.addQuery('item_b', idB);
            compGr.addQuery('context', 'criterion');
            compGr.addNullQuery('scenario');
            compGr.addNullQuery('parent_criterion');
            compGr.addQuery('stakeholder', stId);
            compGr.query();

            if (compGr.next()) {
                compGr.setValue('saaty_value', saatyValue);
                compGr.update();
            } else {
                // Check reversed pair
                var revGr = new GlideRecord('x_1046545_pairwise_comparison');
                revGr.addQuery('decision', decId);
                revGr.addQuery('item_a', idB);
                revGr.addQuery('item_b', idA);
                revGr.addQuery('context', 'criterion');
                revGr.addNullQuery('scenario');
                revGr.addNullQuery('parent_criterion');
                revGr.addQuery('stakeholder', stId);
                revGr.query();

                if (revGr.next()) {
                    revGr.setValue('saaty_value', 1.0 / saatyValue);
                    revGr.update();
                } else {
                    // Create new comparison record for this stakeholder
                    var newComp = new GlideRecord('x_1046545_pairwise_comparison');
                    newComp.initialize();
                    newComp.setValue('decision',    decId);
                    newComp.setValue('item_a',      idA);
                    newComp.setValue('item_b',      idB);
                    newComp.setValue('saaty_value', saatyValue);
                    newComp.setValue('context',     'criterion');
                    newComp.setValue('stakeholder', stId);
                    newComp.insert();
                }
            }
        }

        // Mark stakeholder as voted
        stGr.setValue('invite_state', 'voted');
        stGr.update();

        data.alreadyVoted    = true;
        data.stakeholderName = stGr.getDisplayValue('user') || 'Stakeholder';
        var decFin = new GlideRecord('x_1046545_pairwise_decision');
        if (decFin.get(decId)) { data.decisionName = decFin.getValue('name'); }
        return;
    }

    // ── Initial page load ──────────────────────────────────────────────────────
    var token    = $sp.getParameter('token');
    var decSysId = $sp.getParameter('decision');

    var stGr = new GlideRecord('x_1046545_pairwise_stakeholder');
    stGr.addQuery('invite_token', token);
    stGr.addQuery('decision', decSysId);
    stGr.query();

    if (!stGr.next()) {
        data.error = 'Invalid or expired invitation link. Please contact the decision facilitator for a new link.';
        return;
    }

    if (stGr.getValue('invite_state') === 'voted') {
        data.alreadyVoted    = true;
        data.stakeholderName = stGr.getDisplayValue('user') || 'Stakeholder';
        // Load decision name so the thank-you screen is contextual
        var dGr = new GlideRecord('x_1046545_pairwise_decision');
        if (dGr.get(decSysId)) {
            data.decisionName = dGr.getValue('name');
        }
        return;
    }

    var stakeholderSysId = stGr.getUniqueValue();
    data.stakeholderSysId = stakeholderSysId;
    data.stakeholderName  = stGr.getDisplayValue('user') || stGr.getValue('email_override') || 'Stakeholder';
    data.stakeholderRole  = stGr.getValue('role') || 'consulted';

    var decGr = new GlideRecord('x_1046545_pairwise_decision');
    if (!decGr.get(decSysId)) { data.error = 'Decision not found.'; return; }

    data.decision = {
        sys_id: decGr.getUniqueValue(),
        name:   decGr.getValue('name'),
        goal:   decGr.getValue('goal_statement'),
        method: decGr.getValue('method'),
        state:  decGr.getValue('state'),
    };

    if (data.decision.state !== 'elicitation') {
        data.error = 'Voting is not currently open for this decision (status: ' + data.decision.state + '). Please contact the facilitator.';
        return;
    }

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
            description: crGr.getValue('description') || '',
            type:        crGr.getValue('type'),
        });
    }
    data.criteria      = criteria;
    data.criteriaCount = criteria.length;
    data.useBWM        = (criteria.length >= 5);

    // Total pairs for AHP (upper triangle)
    var n = criteria.length;
    data.totalPairs = (n * (n - 1)) / 2;

    // Pre-populate from existing votes
    var existingVotes = {};
    var voteGr = new GlideRecord('x_1046545_pairwise_vote');
    voteGr.addQuery('stakeholder', stakeholderSysId);
    voteGr.query();
    while (voteGr.next()) {
        var compRef = voteGr.getValue('comparison');
        if (compRef) {
            existingVotes[compRef] = parseFloat(voteGr.getValue('saaty_value')) || 1;
        }
    }
    data.existingVotes = existingVotes;
    data.alreadyVoted  = false;
    data.error         = null;
})();
`,

    clientScript: /* javascript */`
function($scope) {
    // Saaty verbal anchors
    $scope.saatyLabels = {
        0: 'Equal', 1: 'Equal', 2: 'Weak',
        3: 'Moderate', 4: 'Moderate+', 5: 'Strong',
        6: 'Strong+', 7: 'Very Strong', 8: 'Very Strong+', 9: 'Extreme'
    };

    $scope.saatyDescriptions = {
        0: 'Neither criterion has a clear advantage over the other.',
        1: 'Neither criterion has a clear advantage over the other.',
        2: 'One criterion has a slight advantage — experience and judgment slightly favour it.',
        3: 'Experience and judgment strongly favour one criterion over the other.',
        4: 'Between moderate and strong importance.',
        5: 'One criterion is strongly favoured; its dominance is demonstrated in practice.',
        6: 'Between strong and very strong importance.',
        7: 'One criterion is very strongly favoured; it dominates in practice.',
        8: 'Between very strong and extreme importance.',
        9: 'The evidence favouring one criterion is of the highest possible order.'
    };

    $scope.judgments   = {};
    $scope.bwmBest     = null;
    $scope.bwmWorst    = null;
    $scope.bwmRatings  = {};
    $scope.showAbout   = false;

    $scope.toggleAbout = function() { $scope.showAbout = !$scope.showAbout; };

    $scope.pairKey = function(idA, idB) { return idA + '_' + idB; };

    $scope.getSaatyLabel = function(val) {
        var abs = Math.round(Math.abs(val));
        return $scope.saatyLabels[abs] || String(abs);
    };

    // Returns 'a', 'b', or 'equal' depending on slider direction.
    // Slider min=-8 (left/"← Prefer A") to max=+8 (right/"Prefer B →"),
    // so negative values mean A is preferred and positive values mean B.
    $scope.preferredSide = function(idA, idB) {
        var val = parseFloat($scope.judgments[$scope.pairKey(idA, idB)]) || 0;
        if (val < 0) return 'a';
        if (val > 0) return 'b';
        return 'equal';
    };

    // Returns a plain-English sentence describing the current judgment
    $scope.directionLabel = function(idA, idB) {
        var val = parseFloat($scope.judgments[$scope.pairKey(idA, idB)]) || 0;
        var abs = Math.abs(val);
        var criteria = $scope.data.criteria || [];
        var crA = criteria.filter(function(x){ return x.sys_id === idA; })[0];
        var crB = criteria.filter(function(x){ return x.sys_id === idB; })[0];
        var nameA = crA ? crA.name : 'A';
        var nameB = crB ? crB.name : 'B';
        var label = $scope.getSaatyLabel(abs);
        if (val === 0) return 'Equal \u2014 neither criterion has a clear advantage';
        if (val < 0)   return '\u201c' + nameA + '\u201d is <strong>' + label + '</strong> more important';
        return '\u201c' + nameB + '\u201d is <strong>' + label + '</strong> more important';
    };

    $scope.saatyTooltip = function(idA, idB) {
        var val = parseFloat($scope.judgments[$scope.pairKey(idA, idB)]) || 0;
        return $scope.saatyDescriptions[Math.round(Math.abs(val))] || '';
    };

    // Progress tracking
    $scope.completedPairs = function() {
        return Object.keys($scope.judgments).filter(function(k) {
            return $scope.judgments[k] !== undefined && $scope.judgments[k] !== null;
        }).length;
    };

    $scope.progressPct = function() {
        var total = $scope.data.totalPairs || 1;
        return Math.min(100, Math.round(($scope.completedPairs() / total) * 100));
    };

    $scope.onSliderChange = function(idA, idB, value, announcer) {
        $scope.judgments[$scope.pairKey(idA, idB)] = value;
        if (announcer) {
            announcer.textContent = $scope.directionLabel(idA, idB).replace(/<[^>]+>/g, '');
        }
    };

    $scope.submitVotes = function() {
        if ($scope.data.useBWM && (!$scope.bwmBest || !$scope.bwmWorst)) {
            $scope.validationError = 'Please select both a best and a worst criterion before submitting.';
            return;
        }
        if ($scope.data.useBWM && $scope.bwmBest === $scope.bwmWorst) {
            $scope.validationError = 'The best and worst criterion cannot be the same.';
            return;
        }
        $scope.submitting      = true;
        $scope.validationError = null;

        // Pass judgments and identifiers to the server script via data
        $scope.data.action           = 'submit';
        $scope.data.judgments        = $scope.judgments;
        $scope.data.stakeholderSysId = $scope.data.stakeholderSysId;
        $scope.data.decisionSysId    = $scope.data.decision.sys_id;

        $scope.server.update().then(function() {
            $scope.submitting = false;
            if ($scope.data.submitError) {
                $scope.validationError = $scope.data.submitError;
            }
            // data.alreadyVoted = true is set server-side on success;
            // the ng-if in the template will show the thank-you screen automatically.
        }, function() {
            $scope.submitting      = false;
            $scope.validationError = 'Submission failed \u2014 please try again or contact the facilitator.';
        });
    };
}
`,

    htmlTemplate: /* html */`
<div class="pv-vote" role="main" aria-label="Pairwise Decision Voting">

  <!-- ── Error ───────────────────────────────────────────────── -->
  <div ng-if="data.error" class="pv-error-card" role="alert">
    <div class="pv-error-icon">&#9888;</div>
    <h2>Unable to load voting session</h2>
    <p>{{data.error}}</p>
  </div>

  <!-- ── Already voted ──────────────────────────────────────── -->
  <div ng-if="!data.error && data.alreadyVoted" class="pv-thankyou" role="status">
    <div class="pv-thankyou-check">&#10003;</div>
    <h2>Thank you, {{data.stakeholderName}}!</h2>
    <p class="pv-thankyou-sub">Your judgments for <strong>{{data.decisionName || data.decision.name}}</strong> have been recorded.</p>
    <div class="pv-next-steps">
      <h4>What happens next</h4>
      <div class="pv-steps-list">
        <div class="pv-step-item">
          <span class="pv-step-num">1</span>
          <span>The facilitator collects judgments from all stakeholders.</span>
        </div>
        <div class="pv-step-item">
          <span class="pv-step-num">2</span>
          <span>The system aggregates responses and computes priority weights using AHP.</span>
        </div>
        <div class="pv-step-item">
          <span class="pv-step-num">3</span>
          <span>Results are reviewed by the decision owner and the top-ranked option is approved.</span>
        </div>
        <div class="pv-step-item">
          <span class="pv-step-num">4</span>
          <span>You will be notified when the final decision is reached.</span>
        </div>
      </div>
    </div>
    <p class="pv-thankyou-close text-muted">You may safely close this page.</p>
  </div>

  <!-- ── Active voting ──────────────────────────────────────── -->
  <div ng-if="!data.error && !data.alreadyVoted">

    <!-- Decision header -->
    <div class="pv-header">
      <div class="pv-header-meta">Pairwise Comparison</div>
      <h1 class="pv-decision-title">{{data.decision.name}}</h1>
      <p ng-if="data.decision.goal" class="pv-goal-box">
        <span class="pv-goal-label">Goal</span>
        {{data.decision.goal}}
      </p>
      <p class="pv-welcome">
        Hello, <strong>{{data.stakeholderName}}</strong>.
        Please compare the criteria below to indicate their relative importance for achieving this goal.
      </p>
    </div>

    <!-- What is pairwise comparison (expandable) -->
    <div class="pv-explainer">
      <button class="pv-explainer-toggle"
              ng-click="toggleAbout()"
              aria-expanded="{{showAbout}}">
        <span class="pv-explainer-icon">&#9432;</span>
        <span>What is pairwise comparison, and how do I answer?</span>
        <span class="pv-explainer-caret">{{showAbout ? "\u25b2" : "\u25bc"}}</span>
      </button>
      <div class="pv-explainer-body" ng-if="showAbout">
        <div class="pv-explainer-cols">
          <div class="pv-explainer-col">
            <h4>The idea</h4>
            <p>Instead of scoring everything on an abstract scale, you compare
               <em>just two criteria at a time</em>. This is easier and more accurate —
               humans are much better at "which is more important: A or B?" than
               "rate A from 1 to 10".</p>
            <p>Your responses, combined with all other stakeholders\' judgments, will be
               mathematically aggregated into priority weights. The process is called the
               <strong>Analytic Hierarchy Process (AHP)</strong>.</p>
          </div>
          <div class="pv-explainer-col">
            <h4>How to answer</h4>
            <ol class="pv-how-list">
              <li>Read the goal at the top of the page. Keep it in mind for every comparison.</li>
              <li>For each pair, ask: "Which of these two criteria is more important <em>for achieving the goal</em>?"</li>
              <li>Drag the slider toward the more important criterion.</li>
              <li>Drag further for a stronger preference; leave at centre for roughly equal importance.</li>
              <li>There are no wrong answers — your honest expert judgment is what matters.</li>
            </ol>
          </div>
        </div>
        <div class="pv-explainer-tip">
          <strong>&#128161; Tip:</strong> Most comparisons should land between 1 and 5.
          Only use 7–9 for criteria where one genuinely dominates the other by a large margin.
        </div>
      </div>
    </div>

    <!-- Saaty scale legend -->
    <div class="pv-scale" role="note" aria-label="Importance scale reference">
      <div class="pv-scale-header">
        <span class="pv-scale-title">Importance Scale</span>
        <span class="pv-scale-subtitle">Use this as a reference while comparing</span>
      </div>
      <div class="pv-scale-track">
        <div class="pv-scale-seg pv-scale-seg--1">
          <span class="pv-scale-num">1</span>
          <span class="pv-scale-word">Equal</span>
        </div>
        <div class="pv-scale-seg pv-scale-seg--3">
          <span class="pv-scale-num">3</span>
          <span class="pv-scale-word">Moderate</span>
        </div>
        <div class="pv-scale-seg pv-scale-seg--5">
          <span class="pv-scale-num">5</span>
          <span class="pv-scale-word">Strong</span>
        </div>
        <div class="pv-scale-seg pv-scale-seg--7">
          <span class="pv-scale-num">7</span>
          <span class="pv-scale-word">Very Strong</span>
        </div>
        <div class="pv-scale-seg pv-scale-seg--9">
          <span class="pv-scale-num">9</span>
          <span class="pv-scale-word">Extreme</span>
        </div>
      </div>
    </div>

    <!-- Progress bar -->
    <div class="pv-progress" ng-if="!data.useBWM" aria-label="Voting progress">
      <div class="pv-progress-text">
        <span>{{completedPairs()}} of {{data.totalPairs}} comparisons answered</span>
        <span class="pv-progress-pct">{{progressPct()}}%</span>
      </div>
      <div class="pv-progress-track"
           role="progressbar"
           aria-valuenow="{{progressPct()}}"
           aria-valuemin="0"
           aria-valuemax="100">
        <div class="pv-progress-fill" ng-style="{width: progressPct() + \'%\'}"></div>
      </div>
    </div>

    <!-- BWM elicitation -->
    <div ng-if="data.useBWM" class="pv-bwm">
      <div class="pv-bwm-step">
        <div class="pv-bwm-step-num">Step 1</div>
        <h3>Identify the most and least important criteria</h3>
        <p class="text-muted">Select the criterion that matters most for the goal, and the one that matters least.</p>
        <div class="pv-bwm-selectors">
          <div class="form-group">
            <label for="bwm-best"><strong>Most important</strong> criterion for this goal</label>
            <select id="bwm-best" class="form-control" ng-model="bwmBest" aria-required="true">
              <option value="">-- Select the most important --</option>
              <option ng-repeat="cr in data.criteria" value="{{cr.sys_id}}">{{cr.name}}</option>
            </select>
          </div>
          <div class="form-group">
            <label for="bwm-worst"><strong>Least important</strong> criterion for this goal</label>
            <select id="bwm-worst" class="form-control" ng-model="bwmWorst" aria-required="true">
              <option value="">-- Select the least important --</option>
              <option ng-repeat="cr in data.criteria" value="{{cr.sys_id}}">{{cr.name}}</option>
            </select>
          </div>
        </div>
      </div>
      <div class="pv-bwm-step" ng-if="bwmBest">
        <div class="pv-bwm-step-num">Step 2</div>
        <h3>Compare each criterion to your best</h3>
        <p class="text-muted">Using the scale above, rate how much more important your chosen best criterion is compared to each other.</p>
        <div ng-repeat="cr in data.criteria" ng-if="cr.sys_id !== bwmBest" class="pv-pair-card">
          <div class="pv-bwm-question">
            How much more important is the <em>best criterion</em> than <strong>{{cr.name}}</strong>?
          </div>
          <input type="range" min="1" max="9" step="1"
                 ng-model="bwmRatings[\'best_\' + cr.sys_id]"
                 aria-label="Best vs {{cr.name}}"
                 class="pv-slider" />
          <div class="pv-pair-verdict">
            {{getSaatyLabel(bwmRatings[\'best_\' + cr.sys_id] || 1)}} preference
          </div>
        </div>
      </div>
    </div>

    <!-- AHP pairwise sliders -->
    <div ng-if="!data.useBWM" class="pv-pairs">

      <div ng-repeat="a in data.criteria" ng-init="aIdx=$index">
        <div ng-repeat="b in data.criteria"
             ng-if="$index > aIdx"
             class="pv-pair-card"
             ng-class="{\'pv-pair-card--answered\': preferredSide(a.sys_id, b.sys_id) !== \'equal\'}">

          <!-- Pair header: criteria names with preference highlight -->
          <div class="pv-pair-heads">
            <div class="pv-pair-head pv-pair-head--a"
                 ng-class="{\'pv-head--preferred\': preferredSide(a.sys_id, b.sys_id) === \'a\'}">
              <span class="pv-head-side">A</span>
              <span class="pv-head-name">{{a.name}}</span>
              <span ng-if="a.description" class="pv-head-desc">{{a.description}}</span>
            </div>
            <div class="pv-pair-vs">
              <span>vs</span>
            </div>
            <div class="pv-pair-head pv-pair-head--b"
                 ng-class="{\'pv-head--preferred\': preferredSide(a.sys_id, b.sys_id) === \'b\'}">
              <span class="pv-head-side">B</span>
              <span class="pv-head-name">{{b.name}}</span>
              <span ng-if="b.description" class="pv-head-desc">{{b.description}}</span>
            </div>
          </div>

          <!-- Slider -->
          <div class="pv-slider-row">
            <span class="pv-slider-hint pv-slider-hint--a">&#8592; Prefer A</span>
            <div class="pv-slider-track">
              <input type="range" min="-8" max="8" step="1"
                     ng-model="judgments[pairKey(a.sys_id, b.sys_id)]"
                     ng-init="judgments[pairKey(a.sys_id, b.sys_id)] = judgments[pairKey(a.sys_id, b.sys_id)] || 0"
                     ng-change="onSliderChange(a.sys_id, b.sys_id, judgments[pairKey(a.sys_id, b.sys_id)], $event.target.nextElementSibling)"
                     aria-label="{{a.name}} compared to {{b.name}}"
                     class="pv-slider"
                     role="slider" />
              <span aria-live="polite" aria-atomic="true" class="sr-only"></span>
            </div>
            <span class="pv-slider-hint pv-slider-hint--b">Prefer B &#8594;</span>
          </div>

          <!-- Current selection verdict -->
          <div class="pv-pair-verdict"
               ng-class="{
                 \'pv-verdict--a\':     preferredSide(a.sys_id, b.sys_id) === \'a\',
                 \'pv-verdict--b\':     preferredSide(a.sys_id, b.sys_id) === \'b\',
                 \'pv-verdict--equal\': preferredSide(a.sys_id, b.sys_id) === \'equal\'
               }">
            <span ng-bind-html="directionLabel(a.sys_id, b.sys_id)"></span>
            <span class="pv-verdict-tip" ng-if="preferredSide(a.sys_id, b.sys_id) !== \'equal\'">
              &nbsp;&#8212;&nbsp;{{saatyTooltip(a.sys_id, b.sys_id)}}
            </span>
          </div>

        </div>
      </div>
    </div>

    <!-- Validation error -->
    <div ng-if="validationError" class="alert alert-danger pv-validation" role="alert" aria-live="assertive">
      <strong>Please fix the following:</strong> {{validationError}}
    </div>

    <!-- Submit area -->
    <div class="pv-submit">
      <div ng-if="!data.useBWM && data.totalPairs > 0" class="pv-submit-note">
        <span ng-if="progressPct() < 100">
          &#9432;&nbsp; Any comparisons left at the centre will be recorded as <em>Equal</em>. That\'s fine if they genuinely are.
        </span>
        <span ng-if="progressPct() === 100" class="pv-submit-ready">
          &#10003;&nbsp; All comparisons answered — ready to submit.
        </span>
      </div>
      <button class="btn btn-primary btn-lg pv-submit-btn"
              ng-click="submitVotes()"
              ng-disabled="submitting"
              aria-busy="{{submitting}}">
        <span ng-if="!submitting">Submit My Judgments</span>
        <span ng-if="submitting">Submitting&#8230;</span>
      </button>
      <p class="pv-submit-footer text-muted">
        Your response is anonymous to other stakeholders.
        Results are only shared by the decision facilitator once the analysis is complete.
      </p>
    </div>

  </div><!-- /active voting -->
</div>
`,

    customCss: `
/* ── Shell ───────────────────────────────────────────────────── */
.pv-vote {
  max-width: 720px;
  margin: 0 auto;
  padding: 28px 20px 56px;
  font-family: inherit;
}

/* ── Error ───────────────────────────────────────────────────── */
.pv-error-card {
  text-align: center;
  padding: 48px 24px;
  background: #fff5f5;
  border: 1px solid #fca5a5;
  border-radius: 10px;
  color: #7f1d1d;
}
.pv-error-icon { font-size: 2.5em; margin-bottom: 12px; }
.pv-error-card h2 { color: #991b1b; }

/* ── Thank you ───────────────────────────────────────────────── */
.pv-thankyou {
  text-align: center;
  padding: 48px 24px;
}
.pv-thankyou-check {
  width: 64px; height: 64px;
  background: #16a34a;
  color: #fff;
  border-radius: 50%;
  font-size: 2em;
  line-height: 64px;
  margin: 0 auto 20px;
}
.pv-thankyou h2 { font-size: 1.6em; margin-bottom: 8px; }
.pv-thankyou-sub { color: #555; margin-bottom: 28px; }
.pv-next-steps {
  text-align: left;
  max-width: 500px;
  margin: 0 auto 24px;
  background: #f0fdf4;
  border: 1px solid #86efac;
  border-radius: 8px;
  padding: 20px 24px;
}
.pv-next-steps h4 { margin: 0 0 14px; color: #15803d; font-size: 0.95em; text-transform: uppercase; letter-spacing: 0.05em; }
.pv-steps-list { display: flex; flex-direction: column; gap: 10px; }
.pv-step-item { display: flex; align-items: flex-start; gap: 12px; }
.pv-step-num {
  width: 24px; height: 24px;
  background: #16a34a; color: #fff;
  border-radius: 50%;
  font-size: 0.78em; font-weight: 700;
  text-align: center; line-height: 24px;
  flex-shrink: 0;
}
.pv-step-item span:last-child { font-size: 0.9em; color: #374151; line-height: 1.5; padding-top: 3px; }
.pv-thankyou-close { color: #9ca3af; font-size: 0.85em; }

/* ── Header ──────────────────────────────────────────────────── */
.pv-header {
  background: linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%);
  color: #fff;
  border-radius: 10px;
  padding: 28px 28px 24px;
  margin-bottom: 20px;
}
.pv-header-meta {
  font-size: 0.75em;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  opacity: 0.75;
  margin-bottom: 6px;
}
.pv-decision-title { font-size: 1.55em; font-weight: 700; margin: 0 0 14px; }
.pv-goal-box {
  background: rgba(255,255,255,0.12);
  border-left: 3px solid rgba(255,255,255,0.5);
  border-radius: 0 6px 6px 0;
  padding: 10px 14px;
  margin: 0 0 16px;
  font-size: 0.92em;
  line-height: 1.55;
}
.pv-goal-label {
  font-size: 0.72em;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  opacity: 0.7;
  display: block;
  margin-bottom: 4px;
}
.pv-welcome { font-size: 0.9em; opacity: 0.9; margin: 0; }

/* ── Explainer ───────────────────────────────────────────────── */
.pv-explainer {
  border: 1px solid #dde1e7;
  border-radius: 8px;
  margin-bottom: 16px;
  overflow: hidden;
}
.pv-explainer-toggle {
  width: 100%;
  background: #f8f9fb;
  border: none;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  font-size: 0.92em;
  font-weight: 600;
  color: #374151;
  text-align: left;
}
.pv-explainer-toggle:hover { background: #eef0f4; }
.pv-explainer-icon {
  width: 22px; height: 22px;
  background: #2563eb;
  color: #fff;
  border-radius: 50%;
  font-size: 0.82em;
  font-weight: 700;
  text-align: center;
  line-height: 22px;
  flex-shrink: 0;
}
.pv-explainer-caret { margin-left: auto; color: #6b7280; font-size: 0.8em; }
.pv-explainer-body {
  padding: 20px 22px;
  border-top: 1px solid #e5e7eb;
  background: #fff;
}
.pv-explainer-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 14px;
}
@media (max-width: 600px) { .pv-explainer-cols { grid-template-columns: 1fr; } }
.pv-explainer-col h4 { margin: 0 0 8px; font-size: 0.9em; color: #111827; }
.pv-explainer-col p { font-size: 0.87em; color: #4b5563; line-height: 1.6; margin: 0 0 8px; }
.pv-how-list { padding-left: 18px; font-size: 0.87em; color: #4b5563; line-height: 1.9; margin: 0; }
.pv-explainer-tip {
  background: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: 6px;
  padding: 10px 14px;
  font-size: 0.84em;
  color: #92400e;
}

/* ── Scale legend ────────────────────────────────────────────── */
.pv-scale {
  background: #f0f4ff;
  border: 1px solid #c7d2fe;
  border-radius: 8px;
  padding: 14px 18px;
  margin-bottom: 16px;
}
.pv-scale-header { display: flex; align-items: baseline; gap: 10px; margin-bottom: 10px; }
.pv-scale-title { font-size: 0.82em; font-weight: 700; color: #3730a3; text-transform: uppercase; letter-spacing: 0.05em; }
.pv-scale-subtitle { font-size: 0.78em; color: #6366f1; }
.pv-scale-track {
  display: flex;
  justify-content: space-between;
  align-items: stretch;
  background: linear-gradient(to right, #bfdbfe, #3b82f6, #1e40af);
  border-radius: 6px;
  overflow: hidden;
}
.pv-scale-seg {
  flex: 1;
  text-align: center;
  padding: 6px 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}
.pv-scale-num { font-size: 1em; font-weight: 700; color: #fff; }
.pv-scale-word { font-size: 0.68em; color: rgba(255,255,255,0.85); white-space: nowrap; }

/* ── Progress ────────────────────────────────────────────────── */
.pv-progress {
  margin-bottom: 20px;
}
.pv-progress-text {
  display: flex;
  justify-content: space-between;
  font-size: 0.84em;
  color: #6b7280;
  margin-bottom: 6px;
}
.pv-progress-pct { font-weight: 700; color: #2563eb; }
.pv-progress-track {
  height: 6px;
  background: #e5e7eb;
  border-radius: 3px;
  overflow: hidden;
}
.pv-progress-fill {
  height: 100%;
  background: linear-gradient(to right, #2563eb, #16a34a);
  border-radius: 3px;
  transition: width 0.3s ease;
}

/* ── Pair card ───────────────────────────────────────────────── */
.pv-pair-card {
  background: #fff;
  border: 1.5px solid #e5e7eb;
  border-radius: 10px;
  padding: 18px 20px;
  margin-bottom: 14px;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.pv-pair-card:hover { border-color: #93c5fd; box-shadow: 0 2px 10px rgba(37,99,235,0.08); }
.pv-pair-card--answered { border-color: #a5f3fc; background: #f0fdff; }

/* Pair heads */
.pv-pair-heads {
  display: flex;
  align-items: stretch;
  gap: 0;
  margin-bottom: 16px;
}
.pv-pair-head {
  flex: 1;
  padding: 12px 14px;
  background: #f9fafb;
  border: 1.5px solid #e5e7eb;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  transition: background 0.15s, border-color 0.15s;
}
.pv-pair-head--a { border-radius: 8px 2px 2px 8px; }
.pv-pair-head--b { border-radius: 2px 8px 8px 2px; text-align: right; }
.pv-head--preferred {
  background: #eff6ff;
  border-color: #3b82f6;
}
.pv-pair-vs {
  display: flex;
  align-items: center;
  padding: 0 12px;
  font-size: 0.78em;
  font-weight: 700;
  color: #9ca3af;
  flex-shrink: 0;
}
.pv-head-side {
  font-size: 0.68em;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #9ca3af;
}
.pv-head-name { font-size: 0.92em; font-weight: 600; color: #111827; line-height: 1.3; }
.pv-head-desc { font-size: 0.75em; color: #6b7280; line-height: 1.4; }
.pv-head--preferred .pv-head-name { color: #1d4ed8; }
.pv-head--preferred .pv-head-side { color: #3b82f6; }

/* Slider row */
.pv-slider-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.pv-slider-hint {
  font-size: 0.72em;
  color: #9ca3af;
  white-space: nowrap;
  flex-shrink: 0;
}
.pv-slider-track { flex: 1; }
.pv-slider {
  width: 100%;
  cursor: pointer;
  accent-color: #2563eb;
}

/* Verdict label */
.pv-pair-verdict {
  text-align: center;
  font-size: 0.88em;
  padding: 8px 12px;
  border-radius: 6px;
  line-height: 1.5;
}
.pv-verdict--equal { background: #f3f4f6; color: #6b7280; }
.pv-verdict--a     { background: #eff6ff; color: #1e40af; }
.pv-verdict--b     { background: #f0fdff; color: #164e63; }
.pv-pair-verdict strong { font-weight: 700; }
.pv-verdict-tip { font-size: 0.85em; opacity: 0.75; }

/* ── BWM ─────────────────────────────────────────────────────── */
.pv-bwm-step { margin-bottom: 28px; }
.pv-bwm-step-num {
  display: inline-block;
  background: #2563eb;
  color: #fff;
  font-size: 0.72em;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 2px 10px;
  border-radius: 12px;
  margin-bottom: 8px;
}
.pv-bwm-step h3 { font-size: 1.05em; margin: 0 0 6px; }
.pv-bwm-selectors { display: flex; gap: 20px; flex-wrap: wrap; }
.pv-bwm-selectors .form-group { flex: 1; min-width: 200px; }
.pv-bwm-question { font-size: 0.9em; color: #374151; margin-bottom: 10px; }

/* ── Submit ──────────────────────────────────────────────────── */
.pv-submit { margin-top: 28px; text-align: center; }
.pv-submit-note {
  font-size: 0.85em;
  color: #6b7280;
  margin-bottom: 14px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 10px 14px;
}
.pv-submit-ready { color: #15803d; }
.pv-submit-btn { min-width: 200px; padding: 12px 28px; font-size: 1em; }
.pv-submit-footer { margin-top: 12px; font-size: 0.8em; max-width: 400px; margin-left: auto; margin-right: auto; }

/* ── Validation ──────────────────────────────────────────────── */
.pv-validation { margin-top: 16px; font-size: 0.9em; }

/* ── Accessibility ───────────────────────────────────────────── */
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
`,
})
