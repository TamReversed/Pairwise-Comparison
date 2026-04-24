import { UiAction } from '@servicenow/sdk/core'

/**
 * UI Action: Trigger Calculation
 * Available on the Decision form when state is 'elicitation' or 'draft'.
 * Transitions the decision to 'calculation', which triggers the async BR.
 */
UiAction({
    $id: Now.ID['ui-action-trigger-calculation'],
    name: 'Trigger Calculation',
    table: 'x_1046545_pairwise_decision' as any,
    active: true,
    actionName: 'pairwise_trigger_calculation',
    form: { showButton: true },
    hint: 'Run the AHP solver on all collected judgments and compute weights',
    order: 100,
    condition: 'current.state == "elicitation" || current.state == "draft"',
    script: script`
(function() {
    if (current.state.toString() !== 'elicitation' && current.state.toString() !== 'draft') {
        gs.addErrorMessage('Decision must be in Elicitation or Draft state to trigger calculation.');
        action.setRedirectURL(current);
        return;
    }
    current.setValue('state', 'calculation');
    current.update();
    action.setRedirectURL(current);
    gs.addInfoMessage('Calculation started. The page will update when results are ready.');
})();
`,
})

/**
 * UI Action: Invite All Stakeholders
 * Available on the Decision form when state is 'elicitation'.
 * Generates tokens for all pending stakeholders and sends email invitations.
 */
UiAction({
    $id: Now.ID['ui-action-invite-stakeholders'],
    name: 'Invite All Stakeholders',
    table: 'x_1046545_pairwise_decision' as any,
    active: true,
    actionName: 'pairwise_invite_stakeholders',
    form: { showButton: true },
    hint: 'Generate invite tokens and send email invitations to all pending stakeholders',
    order: 200,
    condition: 'current.state == "elicitation"',
    script: script`
(function() {
    var gen = new HMACTokenGenerator();
    var decSysId = current.getUniqueValue();
    var instanceUrl = gs.getProperty('glide.servlet.uri', 'https://dev383437.service-now.com');
    var invited = 0;

    var stGr = new GlideRecord('x_1046545_pairwise_stakeholder');
    stGr.addQuery('decision', decSysId);
    stGr.addEncodedQuery('roleINdecider,expert');
    stGr.addEncodedQuery('invite_stateINpending,invited');
    stGr.query();

    while (stGr.next()) {
        var stSysId = stGr.getUniqueValue();
        var token   = gen.generate(decSysId, stSysId);
        stGr.setValue('invite_token',  token);
        stGr.setValue('invite_state',  'invited');
        stGr.update();

        var email = stGr.getValue('email_override') || '';
        if (!email) {
            var uGr = new GlideRecord('sys_user');
            if (uGr.get(stGr.getValue('user'))) { email = uGr.getValue('email'); }
        }

        if (email) {
            var portalUrl = instanceUrl + '/pairwise?id=vote&token=' + token + '&decision=' + decSysId;
            var notification = new GlideEmailOutbound();
            notification.setTo(email);
            notification.setSubject('[Pairwise] Your vote is needed: ' + current.getValue('name'));
            notification.setBody(
                'Hello,\n\n' +
                'You have been invited to participate in a prioritisation decision.\n\n' +
                'Decision: ' + current.getValue('name') + '\n' +
                'Goal: ' + (current.getValue('goal_statement') || '(see portal)') + '\n\n' +
                'Submit your judgments here:\n' + portalUrl + '\n\n' +
                'This link is personal — please do not share it.\n\nThank you.'
            );
            notification.send();
            invited++;
        }
    }

    gs.addInfoMessage('Invitations sent to ' + invited + ' stakeholder(s).');
    action.setRedirectURL(current);
})();
`,
})

/**
 * UI Action: Open Vote Portal (link button)
 * Opens the decision summary portal for the current decision.
 */
UiAction({
    $id: Now.ID['ui-action-open-vote-portal'],
    name: 'View Vote Portal',
    table: 'x_1046545_pairwise_decision' as any,
    active: true,
    actionName: 'pairwise_view_portal',
    form: { showLink: true },
    hint: 'Open the stakeholder voting portal for this decision',
    order: 300,
    condition: 'current.state == "elicitation" || current.state == "review" || current.state == "decided"',
    script: script`
(function() {
    var instanceUrl = gs.getProperty('glide.servlet.uri', 'https://dev383437.service-now.com').replace(/\/+$/, '');
    var decSysId = current.getUniqueValue();
    var summaryUrl = instanceUrl + '/pairwise?id=decision-summary&decision=' + decSysId;
    action.setRedirectURL(summaryUrl);
})();
`,
})
