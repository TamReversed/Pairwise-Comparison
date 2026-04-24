import { SPWidget } from '@servicenow/sdk/core'

/**
 * Pairwise Home Widget
 * Landing dashboard for the Pairwise portal.
 * Features: AHP explainer, how-it-works accordion, attention panel,
 * and rich decision cards with state-specific guidance.
 */
export const homeWidget = SPWidget({
    $id: Now.ID['widget-home'],
    name: 'Pairwise Home',
    id: 'pairwise-home-widget',
    description: 'Portal landing page — AHP explainer, workflow guide, attention panel, and rich decision cards.',
    category: 'custom',
    public: true,

    serverScript: /* javascript */`
(function() {
    var userId       = gs.getUserID();
    var isFacilitator = gs.hasRole('x_1046545_pairwise.facilitator') || gs.hasRole('admin');
    var instanceUrl  = gs.getProperty('glide.servlet.uri', '');

    // ── Load KB help articles ────────────────────────────────────────────────
    var helpArticles = [];
    var kbGr = new GlideRecord('kb_knowledge');
    kbGr.addQuery('kb_knowledge_base.title', 'Pairwise Decision Portal');
    kbGr.addQuery('workflow_state', 'published');
    kbGr.orderBy('sys_created_on');
    kbGr.query();
    while (kbGr.next()) {
        helpArticles.push({
            sys_id: kbGr.getUniqueValue(),
            title:  kbGr.getValue('short_description')
        });
    }

    // ── Load decisions ───────────────────────────────────────
    var decisions = [];
    var gr = new GlideRecord('x_1046545_pairwise_decision');

    if (isFacilitator) {
        gr.orderByDesc('sys_updated_on');
        gr.setLimit(50);
        gr.query();
    } else {
        var stGr = new GlideRecord('x_1046545_pairwise_stakeholder');
        stGr.addQuery('user', userId);
        stGr.query();
        var decisionIds = [];
        while (stGr.next()) {
            var did = stGr.getValue('decision');
            if (did && decisionIds.indexOf(did) === -1) decisionIds.push(did);
        }
        if (decisionIds.length === 0) {
            data.decisions     = [];
            data.isFacilitator = isFacilitator;
            data.instanceUrl   = instanceUrl;
            data.helpArticles  = helpArticles;
            return;
        }
        gr.addEncodedQuery('sys_idIN' + decisionIds.join(','));
        gr.orderByDesc('sys_updated_on');
        gr.query();
    }

    while (gr.next()) {
        var decId = gr.getUniqueValue();

        var critAgg = new GlideAggregate('x_1046545_pairwise_criterion');
        critAgg.addQuery('decision', decId);
        critAgg.addAggregate('COUNT');
        critAgg.query();
        var criteriaCount = 0;
        if (critAgg.next()) criteriaCount = parseInt(critAgg.getAggregate('COUNT')) || 0;

        var altAgg = new GlideAggregate('x_1046545_pairwise_alternative');
        altAgg.addQuery('decision', decId);
        altAgg.addAggregate('COUNT');
        altAgg.query();
        var altCount = 0;
        if (altAgg.next()) altCount = parseInt(altAgg.getAggregate('COUNT')) || 0;

        var votedAgg = new GlideAggregate('x_1046545_pairwise_stakeholder');
        votedAgg.addQuery('decision', decId);
        votedAgg.addQuery('invite_state', 'voted');
        votedAgg.addAggregate('COUNT');
        votedAgg.query();
        var votedCount = 0;
        if (votedAgg.next()) votedCount = parseInt(votedAgg.getAggregate('COUNT')) || 0;

        var totalAgg = new GlideAggregate('x_1046545_pairwise_stakeholder');
        totalAgg.addQuery('decision', decId);
        totalAgg.addAggregate('COUNT');
        totalAgg.query();
        var totalStakeholders = 0;
        if (totalAgg.next()) totalStakeholders = parseInt(totalAgg.getAggregate('COUNT')) || 0;

        var decidersAgg = new GlideAggregate('x_1046545_pairwise_stakeholder');
        decidersAgg.addQuery('decision', decId);
        decidersAgg.addEncodedQuery('roleINdecider,expert');
        decidersAgg.addAggregate('COUNT');
        decidersAgg.query();
        var totalDeciders = 0;
        if (decidersAgg.next()) totalDeciders = parseInt(decidersAgg.getAggregate('COUNT')) || 0;

        // Top-ranked alternative (for decided/review states)
        var topAltName = '';
        var topAltScore = 0;
        var wGr = new GlideRecord('x_1046545_pairwise_weight_result');
        wGr.addQuery('decision', decId);
        wGr.addQuery('item_type', 'alternative');
        wGr.addQuery('rank', 1);
        wGr.setLimit(1);
        wGr.query();
        if (wGr.next()) {
            topAltScore = parseFloat(wGr.getValue('global_weight')) || 0;
            var aGr = new GlideRecord('x_1046545_pairwise_alternative');
            if (aGr.get(wGr.getValue('item_sys_id'))) {
                topAltName = aGr.getValue('name');
            }
        }

        decisions.push({
            sys_id:           decId,
            name:             gr.getValue('name'),
            state:            gr.getValue('state'),
            method:           gr.getValue('method') || 'ahp',
            goal:             gr.getValue('goal_statement') || '',
            deadline:         gr.getValue('deadline') || '',
            updated:          gr.getDisplayValue('sys_updated_on'),
            criteriaCount:    criteriaCount,
            altCount:         altCount,
            votedCount:       votedCount,
            totalStakeholders:totalStakeholders,
            totalDeciders:    totalDeciders,
            topAltName:       topAltName,
            topAltScore:      topAltScore,
        });
    }

    data.decisions     = decisions;
    data.isFacilitator = isFacilitator;
    data.instanceUrl   = instanceUrl;
    data.helpArticles  = helpArticles;
})();
`,

    clientScript: /* javascript */`
function($scope) {
    $scope.showHowItWorks = false;
    $scope.toggleHowItWorks = function() { $scope.showHowItWorks = !$scope.showHowItWorks; };

    // Workflow stages with full descriptions
    $scope.workflowStages = [
        {
            key:        'draft',
            num:        '1',
            icon:       '\u270f\ufe0f',
            label:      'Draft',
            who:        'Facilitator',
            what:       'Set up the decision: write a goal statement, add the criteria that matter, and list the alternatives to compare.',
            action:     'Create the decision record in the backend and add criteria and alternatives.',
        },
        {
            key:        'elicitation',
            num:        '2',
            icon:       '\ud83d\uddf3\ufe0f',
            label:      'Voting Open',
            who:        'Stakeholders',
            what:       'Stakeholders receive personalised links and compare criteria in pairs. Each judgment takes 2–5 minutes.',
            action:     'Invite stakeholders. Each person gets a unique link to the voting page.',
        },
        {
            key:        'calculation',
            num:        '3',
            icon:       '\u2699\ufe0f',
            label:      'Calculating',
            who:        'System',
            what:       'The AHP engine aggregates all votes, computes priority weights, checks consistency, and runs sensitivity analysis.',
            action:     'Automatic — no action required. Results appear on the summary page once complete.',
        },
        {
            key:        'review',
            num:        '4',
            icon:       '\ud83d\udd0d',
            label:      'In Review',
            who:        'Facilitator / Decider',
            what:       'Priority scores and ranked alternatives are ready. The facilitator reviews the results, checks consistency, and approves the outcome.',
            action:     'Review the results page, validate the top-ranked option, and approve or request a re-vote.',
        },
        {
            key:        'decided',
            num:        '5',
            icon:       '\u2705',
            label:      'Decided',
            who:        'Record',
            what:       'The decision is finalised and documented. Results are permanently accessible for audit and reference.',
            action:     'Share the summary page with stakeholders and link it to related records (projects, CIs, change requests).',
        },
    ];

    $scope.stageOrder = ['draft','elicitation','calculation','review','decided'];

    $scope.stageOf = function(state) {
        var idx = $scope.stageOrder.indexOf(state);
        return idx >= 0 ? idx : 0;
    };

    $scope.isActiveStage = function(key, d) { return key === d.state; };
    $scope.isPastStage   = function(key, d) { return $scope.stageOf(key) < $scope.stageOf(d.state); };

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

    // What a facilitator should do next for each state
    $scope.nextStep = function(d) {
        var steps = {
            draft:       d.criteriaCount === 0
                           ? 'Add criteria and alternatives to this decision, then open voting.'
                           : 'Criteria and alternatives are set up. Open voting to invite stakeholders.',
            elicitation: d.votedCount < d.totalStakeholders
                           ? (d.totalStakeholders - d.votedCount) + " stakeholder(s) haven't voted yet. Send reminders or wait."
                           : 'All stakeholders have voted. Move this decision to Calculation.',
            calculation: 'The AHP engine is computing priority weights. This usually takes less than a minute.',
            review:      'Results are ready. Review the ranked alternatives below and approve the decision.',
            decided:     'This decision is finalised. View the summary for the full analysis.',
            archived:    'This decision has been archived.',
        };
        return steps[d.state] || '';
    };

    $scope.summaryUrl = function(d) {
        return $scope.data.instanceUrl + '/pairwise?id=decision-summary&decision=' + d.sys_id;
    };

    $scope.backendUrl = function(d) {
        return $scope.data.instanceUrl + '/x_1046545_pairwise_decision.do?sys_id=' + d.sys_id;
    };

    $scope.voteProgressPct = function(d) {
        if (!d.totalStakeholders) return 0;
        return Math.round((d.votedCount / d.totalStakeholders) * 100);
    };

    $scope.topScorePct = function(d) {
        return d.topAltScore > 0 ? (d.topAltScore * 100).toFixed(1) + '%' : '';
    };

    // Count decisions needing attention
    $scope.attentionDecisions = function() {
        if (!$scope.data.decisions) return [];
        return $scope.data.decisions.filter(function(d) {
            return d.state === 'elicitation' || d.state === 'review' || d.state === 'draft';
        });
    };

    $scope.helpUrl = function(article) {
        return $scope.data.instanceUrl + '/kb_view.do?sys_kb_id=' + article.sys_id;
    };
}
`,

    htmlTemplate: /* html */`
<div class="ph-home" role="main">

  <!-- ══ Portal header ═══════════════════════════════════════════ -->
  <div class="ph-header">
    <div class="ph-header-left">
      <div class="ph-header-eyebrow">Decision Intelligence</div>
      <h1 class="ph-header-title">Pairwise Decision Portal</h1>
      <p class="ph-header-sub">
        Structure complex decisions with the <strong>Analytic Hierarchy Process (AHP)</strong> —
        a proven method for turning stakeholder judgments into clear, auditable priority rankings.
      </p>
    </div>
    <div class="ph-header-actions">
      <a ng-if="data.isFacilitator"
         href="/x_1046545_pairwise_decision.do?sys_id=-1"
         class="btn btn-primary ph-new-btn">
        + New Decision
      </a>
      <a ng-if="data.helpArticles && data.helpArticles.length"
         ng-href="{{helpUrl(data.helpArticles[0])}}"
         target="_blank"
         rel="noopener"
         class="btn btn-default ph-help-btn">
        &#128218; Help
      </a>
    </div>
  </div>

  <!-- ══ What is AHP? callout ════════════════════════════════════ -->
  <div class="ph-ahp-card">
    <div class="ph-ahp-cols">
      <div class="ph-ahp-col">
        <div class="ph-ahp-icon">&#9651;</div>
        <h3>What is AHP?</h3>
        <p>
          The <strong>Analytic Hierarchy Process</strong> is a structured decision-making method
          developed at the University of Pittsburgh. Instead of scoring options on arbitrary scales,
          it asks stakeholders to compare just two things at a time — which is more important, and by how much.
        </p>
        <p>
          Those pairwise judgments are mathematically aggregated into priority weights
          that reflect the collective wisdom of your group.
        </p>
      </div>
      <div class="ph-ahp-col">
        <div class="ph-ahp-icon">&#128202;</div>
        <h3>What does this portal do?</h3>
        <ul class="ph-ahp-list">
          <li><strong>Facilitators</strong> create decisions, define criteria and alternatives, and manage the process.</li>
          <li><strong>Stakeholders</strong> receive a voting link and compare criteria in a 2–5 minute session.</li>
          <li><strong>The system</strong> calculates priority weights, ranks alternatives, and checks consistency.</li>
          <li><strong>Deciders</strong> review the analysis and approve the final outcome.</li>
        </ul>
      </div>
    </div>
  </div>

  <!-- ══ How it works (expandable) ══════════════════════════════ -->
  <div class="ph-hiw">
    <button class="ph-hiw-toggle"
            ng-click="toggleHowItWorks()"
            aria-expanded="{{showHowItWorks}}">
      <span class="ph-hiw-toggle-left">
        <span class="ph-hiw-icon">&#128161;</span>
        <span class="ph-hiw-toggle-label">How it works — the 5 stages of a Pairwise decision</span>
      </span>
      <span class="ph-hiw-caret">{{showHowItWorks ? "\u25b2" : "\u25bc"}}</span>
    </button>

    <div class="ph-hiw-body" ng-if="showHowItWorks">
      <div class="ph-stages-grid">
        <div ng-repeat="stage in workflowStages" class="ph-stage-card">
          <div class="ph-stage-header">
            <span class="ph-stage-num">{{stage.num}}</span>
            <span class="ph-stage-label">{{stage.label}}</span>
            <span class="ph-stage-who">{{stage.who}}</span>
          </div>
          <p class="ph-stage-what">{{stage.what}}</p>
          <div class="ph-stage-action">
            <span class="ph-stage-action-label">Action</span>
            <span>{{stage.action}}</span>
          </div>
        </div>
      </div>
      <div class="ph-hiw-footer">
        A typical decision with 3–5 criteria and 3–4 alternatives takes
        <strong>2–5 minutes per stakeholder</strong> to complete, and produces results within seconds of
        the final vote being submitted.
      </div>
    </div>
  </div>

  <!-- ══ Empty state ═════════════════════════════════════════════ -->
  <div ng-if="!data.decisions || data.decisions.length === 0" class="ph-empty">
    <div class="ph-empty-icon" aria-hidden="true">&#9651;</div>
    <h2 ng-if="!data.isFacilitator">No decisions assigned to you yet</h2>
    <p ng-if="!data.isFacilitator" class="text-muted">
      You haven\'t been invited to any decisions. Contact your decision facilitator to be added as a stakeholder.
    </p>
    <div ng-if="data.isFacilitator" class="ph-empty-guide">
      <h2>No decisions yet — create your first one</h2>
      <div class="ph-empty-steps">
        <div class="ph-empty-step">
          <span class="ph-empty-step-num">1</span>
          <div>
            <strong>Create a decision</strong>
            <p>Click <em>New Decision</em> and write a clear goal statement (e.g. "Select the project management tool that best supports our team\'s workflow").</p>
          </div>
        </div>
        <div class="ph-empty-step">
          <span class="ph-empty-step-num">2</span>
          <div>
            <strong>Add criteria &amp; alternatives</strong>
            <p>Criteria are the dimensions you care about (e.g. Cost, Usability, Integrations). Alternatives are the options you\'re choosing between.</p>
          </div>
        </div>
        <div class="ph-empty-step">
          <span class="ph-empty-step-num">3</span>
          <div>
            <strong>Open voting</strong>
            <p>Add stakeholders and set the state to <em>Elicitation</em>. Each stakeholder gets a personalised voting link.</p>
          </div>
        </div>
        <div class="ph-empty-step">
          <span class="ph-empty-step-num">4</span>
          <div>
            <strong>Review results</strong>
            <p>Once everyone has voted, move to <em>Calculation</em>. Results appear here — review the ranked alternatives and approve.</p>
          </div>
        </div>
      </div>
      <a href="/x_1046545_pairwise_decision.do?sys_id=-1" class="btn btn-primary btn-lg ph-empty-cta">
        Create your first decision
      </a>
    </div>
  </div>

  <!-- ══ Main content (decisions exist) ═════════════════════════ -->
  <div ng-if="data.decisions && data.decisions.length > 0">

    <!-- Attention panel -->
    <div class="ph-attention" ng-if="data.isFacilitator && attentionDecisions().length > 0">
      <div class="ph-attention-header">
        <span class="ph-attention-icon">&#9888;</span>
        <span class="ph-attention-title">Needs your attention ({{attentionDecisions().length}})</span>
      </div>
      <div class="ph-attention-items">
        <div ng-repeat="d in attentionDecisions()" class="ph-attention-item">
          <span class="ph-attention-badge" ng-class="stateClass(d.state)">{{stateLabel(d.state)}}</span>
          <span class="ph-attention-name">{{d.name}}</span>
          <span class="ph-attention-hint">{{nextStep(d)}}</span>
          <a ng-href="{{d.state === \'review\' || d.state === \'decided\' ? summaryUrl(d) : backendUrl(d)}}"
             class="ph-attention-link">Act &#8594;</a>
        </div>
      </div>
    </div>

    <!-- Section heading + stats -->
    <div class="ph-decisions-header">
      <h2 class="ph-decisions-title">All Decisions <span class="ph-decisions-count">{{data.decisions.length}}</span></h2>
    </div>

    <!-- Decision grid -->
    <div class="ph-grid">
      <div ng-repeat="d in data.decisions"
           class="ph-card"
           ng-class="\'ph-card--\' + d.state">

        <!-- Card header: state badge + progress pip -->
        <div class="ph-card-top">
          <span class="badge ph-state-badge" ng-class="stateClass(d.state)">
            {{stateLabel(d.state)}}
          </span>
          <!-- Vote progress pill (elicitation/review) -->
          <span ng-if="d.state === \'elicitation\' && d.totalStakeholders > 0"
                class="ph-vote-pill"
                ng-class="d.votedCount === d.totalStakeholders ? \'ph-vote-pill--complete\' : \'\'">
            {{d.votedCount}}/{{d.totalStakeholders}} voted
          </span>
          <!-- Winner pill (decided/review) -->
          <span ng-if="(d.state === \'decided\' || d.state === \'review\') && d.topAltName"
                class="ph-winner-pill">
            &#9733; {{d.topAltName}} ({{topScorePct(d)}})
          </span>
        </div>

        <!-- Title -->
        <h3 class="ph-card-title">{{d.name}}</h3>

        <!-- Goal statement -->
        <p ng-if="d.goal" class="ph-card-goal">{{d.goal}}</p>

        <!-- Stats row -->
        <div class="ph-stats">
          <span class="ph-stat" title="Criteria defined">
            <span class="ph-stat-num">{{d.criteriaCount}}</span>
            <span class="ph-stat-label">Criteria</span>
          </span>
          <span class="ph-stat-sep">&middot;</span>
          <span class="ph-stat" title="Alternatives to choose from">
            <span class="ph-stat-num">{{d.altCount}}</span>
            <span class="ph-stat-label">Alternatives</span>
          </span>
          <span class="ph-stat-sep">&middot;</span>
          <span class="ph-stat" title="Stakeholder participation">
            <span class="ph-stat-num">{{d.totalStakeholders}}</span>
            <span class="ph-stat-label">Stakeholders</span>
          </span>
        </div>

        <!-- Vote progress bar (elicitation) -->
        <div ng-if="d.state === \'elicitation\' && d.totalStakeholders > 0" class="ph-vote-bar-wrap">
          <div class="ph-vote-bar-track">
            <div class="ph-vote-bar-fill"
                 ng-style="{width: voteProgressPct(d) + \'%\'}"
                 ng-class="voteProgressPct(d) === 100 ? \'ph-vote-bar--complete\' : \'\'">
            </div>
          </div>
          <span class="ph-vote-bar-label">
            {{voteProgressPct(d)}}% participation
          </span>
        </div>

        <!-- Deadline -->
        <div ng-if="d.deadline" class="ph-deadline">
          <span class="ph-deadline-icon">&#128197;</span>
          {{d.deadline}}
        </div>

        <!-- Next step box (facilitator only) -->
        <div ng-if="data.isFacilitator" class="ph-next-step">
          <span class="ph-next-step-label">Next step</span>
          <span class="ph-next-step-text">{{nextStep(d)}}</span>
        </div>

        <!-- Actions -->
        <div class="ph-actions">

          <span ng-if="d.state === \'draft\'">
            <a ng-href="{{backendUrl(d)}}" class="btn btn-default btn-sm">
              &#9998; Set Up Decision
            </a>
          </span>

          <span ng-if="d.state === \'elicitation\'">
            <a ng-href="{{backendUrl(d)}}" class="btn btn-info btn-sm">
              &#9993; Manage Stakeholders
            </a>
          </span>

          <span ng-if="d.state === \'calculation\'">
            <span class="btn btn-default btn-sm disabled" aria-disabled="true">
              &#9881; Computing&#8230;
            </span>
          </span>

          <span ng-if="d.state === \'review\'">
            <a ng-href="{{summaryUrl(d)}}" class="btn btn-primary btn-sm">
              &#128202; Review Results
            </a>
          </span>

          <span ng-if="d.state === \'decided\'">
            <a ng-href="{{summaryUrl(d)}}" class="btn btn-success btn-sm">
              &#10003; View Results
            </a>
          </span>

          <a ng-href="{{backendUrl(d)}}" class="ph-manage-link" aria-label="Open {{d.name}} in backend">
            Manage
          </a>
        </div>

      </div><!-- /card -->
    </div><!-- /grid -->
  </div><!-- /has decisions -->

  <!-- ══ Help & Documentation ════════════════════════════════════ -->
  <div ng-if="data.helpArticles && data.helpArticles.length" class="ph-help-panel">
    <div class="ph-help-header">
      <span class="ph-help-icon">&#128218;</span>
      <span class="ph-help-title">Help &amp; Documentation</span>
    </div>
    <div class="ph-help-links">
      <a ng-repeat="a in data.helpArticles"
         ng-href="{{helpUrl(a)}}"
         target="_blank"
         rel="noopener"
         class="ph-help-link">
        {{a.title}} &#8599;
      </a>
    </div>
  </div>

</div>
`,

    customCss: `
/* ── Shell ───────────────────────────────────────────────────── */
.ph-home {
  max-width: 1120px;
  margin: 0 auto;
  padding: 28px 20px 56px;
  font-family: inherit;
}

/* ── Header ──────────────────────────────────────────────────── */
.ph-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}
.ph-header-eyebrow {
  font-size: 0.72em;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #6366f1;
  font-weight: 700;
  margin-bottom: 4px;
}
.ph-header-title { font-size: 1.8em; font-weight: 800; color: #111827; margin: 0 0 8px; }
.ph-header-sub { font-size: 0.92em; color: #4b5563; margin: 0; max-width: 600px; line-height: 1.55; }
.ph-header-actions { flex-shrink: 0; padding-top: 4px; }
.ph-new-btn { font-weight: 600; }

/* ── AHP callout ─────────────────────────────────────────────── */
.ph-ahp-card {
  background: linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%);
  border: 1px solid #bfdbfe;
  border-radius: 10px;
  padding: 24px 28px;
  margin-bottom: 20px;
}
.ph-ahp-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
@media (max-width: 700px) { .ph-ahp-cols { grid-template-columns: 1fr; } }
.ph-ahp-col h3 { font-size: 0.95em; font-weight: 700; color: #1e40af; margin: 0 0 8px; }
.ph-ahp-col p { font-size: 0.87em; color: #374151; line-height: 1.6; margin: 0 0 8px; }
.ph-ahp-icon { font-size: 1.6em; margin-bottom: 8px; }
.ph-ahp-list { font-size: 0.87em; color: #374151; line-height: 2; padding-left: 18px; margin: 0; }
.ph-ahp-list strong { color: #111827; }

/* ── How it works ────────────────────────────────────────────── */
.ph-hiw {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  margin-bottom: 24px;
  overflow: hidden;
}
.ph-hiw-toggle {
  width: 100%;
  background: #f9fafb;
  border: none;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  font-size: 0.92em;
  font-weight: 600;
  color: #111827;
}
.ph-hiw-toggle:hover { background: #f3f4f6; }
.ph-hiw-toggle-left { display: flex; align-items: center; gap: 10px; }
.ph-hiw-icon { font-size: 1.1em; }
.ph-hiw-caret { color: #6b7280; font-size: 0.8em; }
.ph-hiw-body {
  padding: 24px 24px 20px;
  border-top: 1px solid #e5e7eb;
}
.ph-stages-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}
.ph-stage-card {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 14px 16px;
}
.ph-stage-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.ph-stage-num {
  width: 24px; height: 24px;
  background: #2563eb;
  color: #fff;
  border-radius: 50%;
  font-size: 0.75em;
  font-weight: 700;
  text-align: center;
  line-height: 24px;
  flex-shrink: 0;
}
.ph-stage-label { font-size: 0.88em; font-weight: 700; color: #111827; flex: 1; }
.ph-stage-who {
  font-size: 0.7em;
  background: #e0e7ff;
  color: #3730a3;
  padding: 2px 7px;
  border-radius: 10px;
  white-space: nowrap;
  font-weight: 600;
}
.ph-stage-what { font-size: 0.82em; color: #4b5563; line-height: 1.55; margin: 0 0 10px; }
.ph-stage-action {
  font-size: 0.78em;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 5px;
  padding: 7px 9px;
  color: #374151;
  line-height: 1.5;
}
.ph-stage-action-label {
  display: block;
  font-weight: 700;
  color: #6366f1;
  font-size: 0.85em;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 3px;
}
.ph-hiw-footer {
  font-size: 0.83em;
  color: #6b7280;
  background: #f0f4ff;
  border: 1px solid #c7d2fe;
  border-radius: 6px;
  padding: 10px 14px;
  line-height: 1.55;
}

/* ── Attention panel ─────────────────────────────────────────── */
.ph-attention {
  background: #fffbeb;
  border: 1.5px solid #fcd34d;
  border-radius: 10px;
  padding: 16px 20px;
  margin-bottom: 20px;
}
.ph-attention-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.ph-attention-icon { font-size: 1.1em; }
.ph-attention-title { font-size: 0.9em; font-weight: 700; color: #92400e; }
.ph-attention-items { display: flex; flex-direction: column; gap: 8px; }
.ph-attention-item {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  background: #fff;
  border: 1px solid #fde68a;
  border-radius: 6px;
  padding: 10px 12px;
  font-size: 0.86em;
}
.ph-attention-badge { flex-shrink: 0; }
.ph-attention-name { font-weight: 600; color: #111827; }
.ph-attention-hint { color: #6b7280; flex: 1; min-width: 140px; }
.ph-attention-link { margin-left: auto; color: #d97706; font-weight: 600; text-decoration: none; white-space: nowrap; }
.ph-attention-link:hover { text-decoration: underline; }

/* ── Decisions section heading ───────────────────────────────── */
.ph-decisions-header {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}
.ph-decisions-title {
  font-size: 1.05em;
  font-weight: 700;
  color: #374151;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.ph-decisions-count {
  display: inline-block;
  background: #e5e7eb;
  color: #374151;
  font-size: 0.78em;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 10px;
  margin-left: 8px;
}

/* ── Decision grid ───────────────────────────────────────────── */
.ph-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 18px;
}

/* ── Card ────────────────────────────────────────────────────── */
.ph-card {
  background: #fff;
  border: 1.5px solid #e5e7eb;
  border-left: 4px solid #9ca3af;
  border-radius: 10px;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: box-shadow 0.15s, transform 0.1s;
}
.ph-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.08); transform: translateY(-1px); }

/* State border colours */
.ph-card--draft       { border-left-color: #60a5fa; }
.ph-card--elicitation { border-left-color: #22d3ee; }
.ph-card--calculation { border-left-color: #fbbf24; }
.ph-card--review      { border-left-color: #a78bfa; }
.ph-card--decided     { border-left-color: #34d399; }
.ph-card--archived    { border-left-color: #9ca3af; }

/* Card top row */
.ph-card-top {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}
.ph-state-badge { font-size: 0.78em; padding: 3px 10px; border-radius: 10px; }

/* Vote progress pill */
.ph-vote-pill {
  font-size: 0.72em;
  font-weight: 600;
  background: #fef3c7;
  color: #92400e;
  padding: 2px 8px;
  border-radius: 10px;
}
.ph-vote-pill--complete { background: #d1fae5; color: #065f46; }

/* Winner pill */
.ph-winner-pill {
  font-size: 0.72em;
  font-weight: 600;
  background: #ecfdf5;
  color: #065f46;
  padding: 2px 8px;
  border-radius: 10px;
}

/* Card title */
.ph-card-title { font-size: 1.05em; font-weight: 700; color: #111827; margin: 0; line-height: 1.3; }

/* Goal */
.ph-card-goal {
  font-size: 0.83em;
  color: #6b7280;
  line-height: 1.5;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Stats */
.ph-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.ph-stat { display: flex; align-items: baseline; gap: 4px; }
.ph-stat-num { font-size: 1em; font-weight: 700; color: #111827; }
.ph-stat-label { font-size: 0.75em; color: #9ca3af; }
.ph-stat-sep { color: #d1d5db; }

/* Vote progress bar */
.ph-vote-bar-wrap { display: flex; align-items: center; gap: 8px; }
.ph-vote-bar-track {
  flex: 1;
  height: 6px;
  background: #e5e7eb;
  border-radius: 3px;
  overflow: hidden;
}
.ph-vote-bar-fill {
  height: 100%;
  background: #22d3ee;
  border-radius: 3px;
  transition: width 0.3s;
}
.ph-vote-bar--complete { background: #34d399; }
.ph-vote-bar-label { font-size: 0.75em; color: #6b7280; white-space: nowrap; }

/* Deadline */
.ph-deadline { font-size: 0.78em; color: #9ca3af; }
.ph-deadline-icon { margin-right: 3px; }

/* Next step box */
.ph-next-step {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 8px 12px;
  font-size: 0.8em;
  line-height: 1.5;
}
.ph-next-step-label {
  display: inline-block;
  font-weight: 700;
  color: #6366f1;
  text-transform: uppercase;
  font-size: 0.85em;
  letter-spacing: 0.05em;
  margin-right: 6px;
}
.ph-next-step-text { color: #374151; }

/* Actions */
.ph-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 2px;
}
.ph-manage-link {
  margin-left: auto;
  font-size: 0.78em;
  color: #9ca3af;
  text-decoration: underline;
}
.ph-manage-link:hover { color: #4b5563; }

/* ── Empty state ─────────────────────────────────────────────── */
.ph-empty { padding: 32px 0; }
.ph-empty-icon { font-size: 3em; opacity: 0.15; text-align: center; margin-bottom: 8px; }
.ph-empty h2 { text-align: center; color: #374151; margin-bottom: 8px; }
.ph-empty .text-muted { text-align: center; }
.ph-empty-guide { max-width: 600px; margin: 0 auto; }
.ph-empty-guide h2 { font-size: 1.3em; margin-bottom: 20px; }
.ph-empty-steps { display: flex; flex-direction: column; gap: 16px; margin-bottom: 24px; }
.ph-empty-step { display: flex; align-items: flex-start; gap: 14px; }
.ph-empty-step-num {
  width: 30px; height: 30px;
  background: #2563eb;
  color: #fff;
  border-radius: 50%;
  font-weight: 700;
  text-align: center;
  line-height: 30px;
  flex-shrink: 0;
}
.ph-empty-step strong { display: block; font-size: 0.95em; color: #111827; margin-bottom: 4px; }
.ph-empty-step p { font-size: 0.87em; color: #6b7280; line-height: 1.55; margin: 0; }
.ph-empty-cta { margin-top: 4px; }

/* ── Help panel ──────────────────────────────────────────────── */
.ph-help-panel {
  background: #eff6ff;
  border: 1.5px solid #bfdbfe;
  border-radius: 10px;
  padding: 16px 20px;
  margin-top: 32px;
}
.ph-help-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.ph-help-icon { font-size: 1.1em; }
.ph-help-title {
  font-size: 0.82em;
  font-weight: 700;
  color: #1e40af;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.ph-help-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.ph-help-link {
  font-size: 0.85em;
  color: #1d4ed8;
  text-decoration: none;
  background: #fff;
  border: 1px solid #bfdbfe;
  border-radius: 6px;
  padding: 6px 12px;
  transition: background 0.15s, border-color 0.15s;
}
.ph-help-link:hover { background: #dbeafe; border-color: #93c5fd; text-decoration: none; }

/* ── Help button (header) ────────────────────────────────────── */
.ph-help-btn { font-size: 0.85em; }
`,
})
