import { ScheduledScript } from '@servicenow/sdk/core'

/**
 * Daily Digest — 07:00 instance time
 * Sends each decider a summary of pending votes and upcoming deadlines.
 */
ScheduledScript({
    $id: Now.ID['scheduled-daily-digest'],
    name: 'Pairwise: Daily Digest',
    active: true,
    frequency: 'daily',
    executionTime: { hours: 7, minutes: 0, seconds: 0 },
    timeZone: 'floating',
    script: Now.include('../server/DailyDigest.server.js'),
})

/**
 * Hourly deadline check (belt-and-suspenders alongside the Flow).
 * Transitions over-deadline elicitation decisions to calculation.
 */
ScheduledScript({
    $id: Now.ID['scheduled-deadline-check'],
    name: 'Pairwise: Deadline Check',
    active: true,
    frequency: 'periodically',
    executionInterval: { hours: 1, minutes: 0, seconds: 0 },
    script: `
(function() {
    var gr = new GlideRecord('x_1046545_pairwise_decision');
    gr.addQuery('state', 'elicitation');
    gr.addQuery('deadline', '<', new GlideDateTime().getValue());
    gr.addNotNullQuery('deadline');
    gr.query();

    while (gr.next()) {
        gs.info('Pairwise deadline-check: transitioning ' + gr.getUniqueValue() + ' to calculation');
        gr.setValue('state', 'calculation');
        gr.update();
    }
})();
`,
})
