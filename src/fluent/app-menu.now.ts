import { ApplicationMenu, Record } from '@servicenow/sdk/core'
import { pairwise_facilitator, pairwise_decider, pairwise_viewer } from './roles.now'

const pairwiseMenu = ApplicationMenu({
    $id: Now.ID['app-menu-pairwise'],
    name: 'x_1046545_pairwise',
    title: 'Pairwise Decision Intelligence',
    category: 'business_apps',
    active: true,
    description: 'AHP/BWM-based portfolio decision support inside ServiceNow',
    hint: 'Structured prioritisation using Analytic Hierarchy Process and Best-Worst Method',
    order: 100,
    roles: [pairwise_facilitator, pairwise_decider, pairwise_viewer],
})

Record({
    $id: Now.ID['module-decisions'],
    table: 'sys_app_module',
    data: {
        application: pairwiseMenu,
        title: 'Decisions',
        name: 'x_1046545_pairwise_decision' as any,
        link_type: 'LIST',
        order: 100,
        active: true,
        roles: [pairwise_facilitator, pairwise_decider, pairwise_viewer],
    },
})

Record({
    $id: Now.ID['module-new-decision'],
    table: 'sys_app_module',
    data: {
        application: pairwiseMenu,
        title: 'New Decision',
        name: 'x_1046545_pairwise_decision' as any,
        link_type: 'NEW',
        order: 200,
        active: true,
        roles: [pairwise_facilitator],
    },
})

Record({
    $id: Now.ID['module-my-votes'],
    table: 'sys_app_module',
    data: {
        application: pairwiseMenu,
        title: 'My Pending Votes',
        name: 'x_1046545_pairwise_stakeholder' as any,
        link_type: 'LIST',
        query: 'user=javascript:gs.getUserID()^invite_stateINpending,invited',
        order: 300,
        active: true,
        roles: [pairwise_facilitator, pairwise_decider],
    },
})

Record({
    $id: Now.ID['module-criteria'],
    table: 'sys_app_module',
    data: {
        application: pairwiseMenu,
        title: 'Criteria',
        name: 'x_1046545_pairwise_criterion' as any,
        link_type: 'LIST',
        order: 400,
        active: true,
        roles: [pairwise_facilitator],
    },
})

Record({
    $id: Now.ID['module-alternatives'],
    table: 'sys_app_module',
    data: {
        application: pairwiseMenu,
        title: 'Alternatives',
        name: 'x_1046545_pairwise_alternative' as any,
        link_type: 'LIST',
        order: 500,
        active: true,
        roles: [pairwise_facilitator],
    },
})

Record({
    $id: Now.ID['module-comparisons'],
    table: 'sys_app_module',
    data: {
        application: pairwiseMenu,
        title: 'Comparisons',
        name: 'x_1046545_pairwise_comparison' as any,
        link_type: 'LIST',
        order: 600,
        active: true,
        roles: [pairwise_facilitator],
    },
})

Record({
    $id: Now.ID['module-weight-results'],
    table: 'sys_app_module',
    data: {
        application: pairwiseMenu,
        title: 'Weight Results',
        name: 'x_1046545_pairwise_weight_result' as any,
        link_type: 'LIST',
        order: 700,
        active: true,
        roles: [pairwise_facilitator, pairwise_viewer],
    },
})

Record({
    $id: Now.ID['module-stakeholders'],
    table: 'sys_app_module',
    data: {
        application: pairwiseMenu,
        title: 'Stakeholders',
        name: 'x_1046545_pairwise_stakeholder' as any,
        link_type: 'LIST',
        order: 800,
        active: true,
        roles: [pairwise_facilitator],
    },
})

Record({
    $id: Now.ID['module-vote-portal'],
    table: 'sys_app_module',
    data: {
        application: pairwiseMenu,
        title: 'Vote Portal',
        link_type: 'DIRECT',
        query: 'javascript:void(window.open(gs.getProperty("glide.servlet.uri","")+"/pairwise","_blank"))',
        order: 900,
        active: true,
        roles: [pairwise_facilitator, pairwise_decider, pairwise_viewer],
    },
})
