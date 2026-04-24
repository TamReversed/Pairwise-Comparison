/**
 * DailyDigest — Pairwise Daily Digest Script
 * Run by the Pairwise: Daily Digest scheduled job at 07:00.
 *
 * For each user with pending stakeholder votes, sends one summary email
 * listing decisions awaiting their input, with direct portal links.
 */
(function() {
    var instanceUrl = gs.getProperty('glide.servlet.uri', 'https://dev383437.service-now.com');

    // Find all invited/pending stakeholder records where decision is in elicitation
    var stGr = new GlideRecord('x_1046545_pairwise_stakeholder');
    stGr.addEncodedQuery('invite_stateINpending,invited');
    stGr.addEncodedQuery('roleINdecider,expert');
    stGr.query();

    // Group by user
    var userPending = {}; // userId → [{decisionName, token, decisionSysId, deadline}]
    while (stGr.next()) {
        var userId = stGr.getValue('user');
        if (!userId) { continue; }

        var decSysId = stGr.getValue('decision');
        var decGr = new GlideRecord('x_1046545_pairwise_decision');
        if (!decGr.get(decSysId)) { continue; }
        if (decGr.getValue('state') !== 'elicitation') { continue; }

        var token   = stGr.getValue('invite_token');
        var deadline = decGr.getValue('deadline') || 'No deadline';

        if (!userPending[userId]) { userPending[userId] = []; }
        userPending[userId].push({
            decisionName: decGr.getValue('name'),
            decisionSysId: decSysId,
            token:   token || '',
            deadline: deadline,
            stSysId: stGr.getUniqueValue(),
        });
    }

    // Send one digest email per user
    for (var userId in userPending) {
        var userGr = new GlideRecord('sys_user');
        if (!userGr.get(userId)) { continue; }
        var email = userGr.getValue('email');
        if (!email) { continue; }

        var items = userPending[userId];
        var body = 'Hello ' + userGr.getDisplayValue() + ',\n\n' +
                   'You have ' + items.length + ' pending decision vote(s):\n\n';

        for (var i = 0; i < items.length; i++) {
            var item = items[i];
            var voteUrl = item.token
                ? instanceUrl + '/pairwise?id=vote&token=' + item.token + '&decision=' + item.decisionSysId
                : instanceUrl + '/pairwise?id=vote&decision=' + item.decisionSysId;

            body += (i + 1) + '. ' + item.decisionName + '\n' +
                    '   Deadline: ' + item.deadline + '\n' +
                    '   Vote here: ' + voteUrl + '\n\n';
        }

        body += 'Thank you for your participation.\n\nPairwise Decision Intelligence';

        var notification = new GlideEmailOutbound();
        notification.setTo(email);
        notification.setSubject('[Pairwise] Daily digest: ' + items.length + ' decision(s) awaiting your vote');
        notification.setBody(body);
        notification.send();

        gs.info('Pairwise DailyDigest: sent digest to ' + email + ' (' + items.length + ' items)');
    }
})();
