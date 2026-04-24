import { Flow, wfa, trigger, action } from '@servicenow/sdk/automation'

// ─────────────────────────────────────────────────────────────────────────────
// FLOW 1: Decision Lifecycle Notifications
// Logs state transitions. Email notifications are sent by BR1 and DailyDigest.
// ─────────────────────────────────────────────────────────────────────────────
Flow(
    {
        $id: Now.ID['flow-decision-lifecycle'],
        name: 'Pairwise: Decision Lifecycle Notifications',
        description: 'Logs when a decision moves to review or decided state.',
        runAs: 'system',
        flowPriority: 'MEDIUM',
    },
    wfa.trigger(
        trigger.record.updated,
        { $id: Now.ID['trigger-decision-lifecycle'] },
        {
            table: 'x_1046545_pairwise_decision' as any,
            condition: 'stateINreview,decided',
        }
    ),
    (_params) => {
        wfa.action(action.core.log, { $id: Now.ID['action-log-lifecycle'] }, {
            log_level:   'info',
            log_message: 'Pairwise: decision state changed to review or decided',
        })
    }
)

// ─────────────────────────────────────────────────────────────────────────────
// FLOW 2: Stakeholder Invitation
// Fires when a decision moves to 'elicitation'. Logs the transition.
// Actual token generation / emails handled by the "Invite All" UI Action.
// ─────────────────────────────────────────────────────────────────────────────
Flow(
    {
        $id: Now.ID['flow-stakeholder-invitation'],
        name: 'Pairwise: Stakeholder Invitation',
        description: 'Logs when a decision enters elicitation state.',
        runAs: 'system',
        flowPriority: 'HIGH',
    },
    wfa.trigger(
        trigger.record.updated,
        { $id: Now.ID['trigger-stakeholder-invitation'] },
        {
            table: 'x_1046545_pairwise_decision' as any,
            condition: 'state=elicitation^stateCHANGES',
        }
    ),
    (_params) => {
        wfa.action(action.core.log, { $id: Now.ID['action-log-elicitation'] }, {
            log_level:   'info',
            log_message: 'Pairwise: decision entered elicitation — use UI Action to invite stakeholders',
        })
    }
)

// ─────────────────────────────────────────────────────────────────────────────
// FLOW 3: Deadline-Based Aggregation
// Fires hourly and bulk-transitions overdue elicitation decisions to calculation.
// ─────────────────────────────────────────────────────────────────────────────
Flow(
    {
        $id: Now.ID['flow-deadline-aggregation'],
        name: 'Pairwise: Deadline-Based Aggregation',
        description: 'Periodically transitions decisions past their voting deadline to calculation.',
        runAs: 'system',
        flowPriority: 'LOW',
    },
    wfa.trigger(
        trigger.scheduled.repeat,
        { $id: Now.ID['trigger-deadline-aggregation'] },
        { repeat: Duration({ hours: 1, minutes: 0, seconds: 0 }) }
    ),
    (_params) => {
        wfa.action(
            action.core.updateMultipleRecords,
            { $id: Now.ID['action-bulk-transition-overdue'] },
            {
                table_name:   'x_1046545_pairwise_decision' as any,
                conditions:   'state=elicitation^deadline<javascript:gs.nowDateTime()^deadlineISNOTEMPTY',
                field_values: TemplateValue({ state: 'calculation' }),
            }
        )
    }
)

// ─────────────────────────────────────────────────────────────────────────────
// FLOW 4: Approval Routing
// Fires when a decision moves to 'decided' — requests managerial approval.
// ─────────────────────────────────────────────────────────────────────────────
Flow(
    {
        $id: Now.ID['flow-approval-routing'],
        name: 'Pairwise: Approval Routing',
        description: 'When a decision is decided, requests managerial approval.',
        runAs: 'system',
        flowPriority: 'MEDIUM',
    },
    wfa.trigger(
        trigger.record.updated,
        { $id: Now.ID['trigger-approval-routing'] },
        {
            table: 'x_1046545_pairwise_decision' as any,
            condition: 'state=decided^stateCHANGES',
        }
    ),
    (params) => {
        wfa.action(
            action.core.askForApproval,
            { $id: Now.ID['action-manager-approval'] },
            {
                record:              wfa.dataPill(params.trigger.current, 'reference'),
                approval_conditions: 'approved',
            }
        )
    }
)
