import { BusinessRule } from '@servicenow/sdk/core'

/**
 * BR1 — Trigger solver when decision state transitions to 'calculation'.
 * Runs async so it doesn't block the form save.
 */
BusinessRule({
    $id: Now.ID['br-solver-trigger'],
    name: 'Pairwise: Trigger Solver on Calculation',
    table: 'x_1046545_pairwise_decision',
    active: true,
    when: 'async',
    action: ['update'],
    filter_condition: 'stateSTARTSWITHcalculation^EQ',
    order: 100,
    script: script`
(function executeRule(current, previous) {
    if (current.getValue('state') !== 'calculation') { return; }
    if (previous && previous.getValue('state') === 'calculation') { return; }

    var solver = new SolverOrchestrator();
    var scenarioSysId = current.getValue('active_scenario') || null;
    var result = solver.solve(current.getUniqueValue(), scenarioSysId);

    if (result.success) {
        current.setValue('state', 'review');
        current.update();
        gs.info('Pairwise: solver completed for ' + current.getUniqueValue());
    } else {
        gs.error('Pairwise: solver failed for ' + current.getUniqueValue() + ': ' + result.error);
        gs.addErrorMessage('Calculation failed: ' + result.error +
            '. Decision returned to elicitation state.');
        current.setValue('state', 'elicitation');
        current.update();
    }
})(current, previous);
`,
})

/**
 * BR2 — Auto-fill reciprocal pairwise comparison when a comparison is inserted.
 * a[j][i] = 1 / a[i][j] — prevents duplicate manual entry.
 */
BusinessRule({
    $id: Now.ID['br-reciprocal-fill'],
    name: 'Pairwise: Auto-fill Reciprocal Comparison',
    table: 'x_1046545_pairwise_comparison',
    active: true,
    when: 'after',
    action: ['insert'],
    order: 100,
    script: script`
(function executeRule(current, previous) {
    var itemA   = current.getValue('item_a');
    var itemB   = current.getValue('item_b');
    var val     = parseFloat(current.getValue('saaty_value'));
    var dec     = current.getValue('decision');
    var context = current.getValue('context');
    var scenario = current.getValue('scenario');
    var stakeholder = current.getValue('stakeholder');
    var parentCriterion = current.getValue('parent_criterion');

    if (!itemA || !itemB || isNaN(val) || val <= 0) { return; }

    // Check if the reciprocal already exists
    var exist = new GlideRecord('x_1046545_pairwise_comparison');
    exist.addQuery('decision', dec);
    exist.addQuery('item_a', itemB);
    exist.addQuery('item_b', itemA);
    exist.addQuery('context', context);
    if (scenario) { exist.addQuery('scenario', scenario); }
    else { exist.addNullQuery('scenario'); }
    if (stakeholder) { exist.addQuery('stakeholder', stakeholder); }
    else { exist.addNullQuery('stakeholder'); }
    exist.query();
    if (exist.next()) { return; } // already exists

    var recip = new GlideRecord('x_1046545_pairwise_comparison');
    recip.newRecord();
    recip.setValue('decision',   dec);
    recip.setValue('context',    context);
    recip.setValue('item_a',     itemB);
    recip.setValue('item_b',     itemA);
    recip.setValue('saaty_value', 1.0 / val);
    if (scenario)       { recip.setValue('scenario',          scenario); }
    if (stakeholder)    { recip.setValue('stakeholder',       stakeholder); }
    if (parentCriterion){ recip.setValue('parent_criterion',  parentCriterion); }
    recip.insert();
})(current, previous);
`,
})

/**
 * BR3 — Check consensus: when a vote is inserted or updated, if all deciders
 * have voted, automatically transition the decision to 'calculation'.
 */
BusinessRule({
    $id: Now.ID['br-consensus-check'],
    name: 'Pairwise: Consensus Check — Transition to Calculation',
    table: 'x_1046545_pairwise_vote',
    active: true,
    when: 'after',
    action: ['insert', 'update'],
    order: 200,
    script: script`
(function executeRule(current, previous) {
    // Get the decision via the stakeholder link
    var stGr = new GlideRecord('x_1046545_pairwise_stakeholder');
    if (!stGr.get(current.getValue('stakeholder'))) { return; }

    stGr.setValue('invite_state', 'voted');
    stGr.update();

    var decisionSysId = stGr.getValue('decision');

    var decGr = new GlideRecord('x_1046545_pairwise_decision');
    if (!decGr.get(decisionSysId)) { return; }
    if (decGr.getValue('state') !== 'elicitation') { return; }

    // Count total deciders + experts
    var totalGr = new GlideRecord('x_1046545_pairwise_stakeholder');
    totalGr.addQuery('decision', decisionSysId);
    totalGr.addEncodedQuery('roleINdecider,expert');
    totalGr.query();
    var total = totalGr.getRowCount();

    // Count voted
    var votedGr = new GlideRecord('x_1046545_pairwise_stakeholder');
    votedGr.addQuery('decision', decisionSysId);
    votedGr.addEncodedQuery('roleINdecider,expert');
    votedGr.addQuery('invite_state', 'voted');
    votedGr.query();
    var voted = votedGr.getRowCount();

    if (total > 0 && voted >= total) {
        decGr.setValue('state', 'calculation');
        decGr.update();
        gs.info('Pairwise: all ' + total + ' deciders voted — decision ' +
                decisionSysId + ' moved to calculation.');
    }
})(current, previous);
`,
})

/**
 * BR4 — Lock scenarios and stamp decided_at when decision moves to 'decided'.
 */
BusinessRule({
    $id: Now.ID['br-lock-on-decide'],
    name: 'Pairwise: Lock Scenarios on Decided',
    table: 'x_1046545_pairwise_decision',
    active: true,
    when: 'after',
    action: ['update'],
    order: 100,
    script: script`
(function executeRule(current, previous) {
    if (current.getValue('state') !== 'decided') { return; }
    if (previous && previous.getValue('state') === 'decided') { return; }

    var scenGr = new GlideRecord('x_1046545_pairwise_scenario');
    scenGr.addQuery('decision', current.getUniqueValue());
    scenGr.addQuery('state', 'draft');
    scenGr.setValue('state', 'locked');
    scenGr.updateMultiple();

    gs.info('Pairwise: scenarios locked for decided decision ' + current.getUniqueValue());
})(current, previous);
`,
})
