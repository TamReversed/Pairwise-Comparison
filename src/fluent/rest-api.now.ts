import { RestApi } from '@servicenow/sdk/core'

/**
 * Pairwise REST API
 * Base path: /api/x_1046545_pairwise/pairwise/v1
 *
 * Routes:
 *   GET  /decisions              List decisions
 *   GET  /decisions/{sys_id}     Get decision + weight results
 *   POST /decisions/{sys_id}/solve  Trigger solver manually
 *   GET  /decisions/{sys_id}/results  Get ranked alternatives
 */
RestApi({
    $id: Now.ID['rest-api-pairwise'],
    name: 'Pairwise Decision API',
    serviceId: 'pairwise',
    active: true,
    routes: [
        // ── GET /decisions ──────────────────────────────────────────────────
        {
            $id: Now.ID['rest-op-list-decisions'],
            name: 'List Decisions',
            method: 'GET',
            path: '/v1/decisions',
            active: true,
            authorization: true,
            script: script`
(function process(request, response) {
    var result = [];
    var gr = new GlideRecord('x_1046545_pairwise_decision');
    gr.orderByDesc('sys_created_on');
    gr.query();
    while (gr.next()) {
        result.push({
            sys_id:  gr.getUniqueValue(),
            name:    gr.getValue('name'),
            state:   gr.getValue('state'),
            method:  gr.getValue('method'),
            owner:   gr.getDisplayValue('owner'),
            created: gr.getValue('sys_created_on'),
        });
    }
    response.setStatus(200);
    return result;
})(request, response);
`,
        },
        // ── GET /decisions/{sys_id} ──────────────────────────────────────────
        {
            $id: Now.ID['rest-op-get-decision'],
            name: 'Get Decision',
            method: 'GET',
            path: '/v1/decisions/{sys_id}',
            active: true,
            authorization: true,
            script: script`
(function process(request, response) {
    var sysId = request.pathParams.sys_id;
    var gr = new GlideRecord('x_1046545_pairwise_decision');
    if (!gr.get(sysId)) {
        response.setStatus(404);
        return { error: 'Decision not found' };
    }

    var criteria = [], alternatives = [], weightResults = [];

    var crGr = new GlideRecord('x_1046545_pairwise_criterion');
    crGr.addQuery('decision', sysId);
    crGr.orderBy('display_order');
    crGr.query();
    while (crGr.next()) {
        criteria.push({ sys_id: crGr.getUniqueValue(), name: crGr.getValue('name'),
                        parent: crGr.getValue('parent'), type: crGr.getValue('type') });
    }

    var altGr = new GlideRecord('x_1046545_pairwise_alternative');
    altGr.addQuery('decision', sysId);
    altGr.query();
    while (altGr.next()) {
        alternatives.push({ sys_id: altGr.getUniqueValue(), name: altGr.getValue('name'),
                            status: altGr.getValue('status') });
    }

    var wrGr = new GlideRecord('x_1046545_pairwise_weight_result');
    wrGr.addQuery('decision', sysId);
    wrGr.addQuery('item_type', 'alternative');
    wrGr.orderBy('rank');
    wrGr.query();
    while (wrGr.next()) {
        weightResults.push({
            item_sys_id:   wrGr.getValue('item_sys_id'),
            rank:          parseInt(wrGr.getValue('rank')),
            global_weight: parseFloat(wrGr.getValue('global_weight')),
            cr:            parseFloat(wrGr.getValue('consistency_ratio')),
        });
    }

    response.setStatus(200);
    return {
        sys_id:          gr.getUniqueValue(),
        name:            gr.getValue('name'),
        state:           gr.getValue('state'),
        method:          gr.getValue('method'),
        synthesis_mode:  gr.getValue('synthesis_mode'),
        goal_statement:  gr.getValue('goal_statement'),
        criteria:        criteria,
        alternatives:    alternatives,
        weight_results:  weightResults,
    };
})(request, response);
`,
        },
        // ── POST /decisions/{sys_id}/solve ────────────────────────────────────
        {
            $id: Now.ID['rest-op-solve'],
            name: 'Trigger Solver',
            method: 'POST',
            path: '/v1/decisions/{sys_id}/solve',
            active: true,
            authorization: true,
            script: script`
(function process(request, response) {
    var sysId = request.pathParams.sys_id;
    var body  = request.body ? request.body.data : {};
    var scenarioSysId = body && body.scenario_sys_id ? body.scenario_sys_id : null;

    var gr = new GlideRecord('x_1046545_pairwise_decision');
    if (!gr.get(sysId)) {
        response.setStatus(404);
        return { error: 'Decision not found' };
    }

    var solver = new SolverOrchestrator();
    var result = solver.solve(sysId, scenarioSysId);

    if (result.success) {
        response.setStatus(200);
        return { success: true, warnings: result.warnings };
    } else {
        response.setStatus(500);
        return { success: false, error: result.error, warnings: result.warnings };
    }
})(request, response);
`,
        },
        // ── GET /decisions/{sys_id}/results ───────────────────────────────────
        {
            $id: Now.ID['rest-op-results'],
            name: 'Get Ranked Results',
            method: 'GET',
            path: '/v1/decisions/{sys_id}/results',
            active: true,
            authorization: true,
            script: script`
(function process(request, response) {
    var sysId      = request.pathParams.sys_id;
    var scenarioId = request.queryParams.scenario;
    var results    = [];

    var wrGr = new GlideRecord('x_1046545_pairwise_weight_result');
    wrGr.addQuery('decision', sysId);
    wrGr.addQuery('item_type', 'alternative');
    if (scenarioId) { wrGr.addQuery('scenario', scenarioId); }
    else            { wrGr.addNullQuery('scenario'); }
    wrGr.orderBy('rank');
    wrGr.query();

    while (wrGr.next()) {
        var altName = wrGr.getValue('item_sys_id');
        var altGr = new GlideRecord('x_1046545_pairwise_alternative');
        if (altGr.get(wrGr.getValue('item_sys_id'))) { altName = altGr.getValue('name'); }

        results.push({
            rank:          parseInt(wrGr.getValue('rank')),
            name:          altName,
            sys_id:        wrGr.getValue('item_sys_id'),
            global_weight: parseFloat(wrGr.getValue('global_weight')),
            local_weight:  parseFloat(wrGr.getValue('local_weight')),
            cr:            parseFloat(wrGr.getValue('consistency_ratio')),
            method:        wrGr.getValue('method_used'),
            computed_at:   wrGr.getValue('computed_at'),
        });
    }

    response.setStatus(200);
    return { decision_sys_id: sysId, results: results };
})(request, response);
`,
        },
    ],
})
