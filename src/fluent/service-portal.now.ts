import { ServicePortal, SPPage } from '@servicenow/sdk/core'
import { pairwise_decider, pairwise_viewer, pairwise_facilitator } from './roles.now'
import { homeWidget } from './widgets/home-widget.now'
import { decisionSummaryWidget } from './widgets/decision-summary.now'
import { voteWidget } from './widgets/vote-widget.now'

/**
 * Home / landing page — defined first so it can be passed to the portal
 */
const homePage = SPPage({
    pageId: 'pairwise_home',
    title: 'Pairwise Decision Portal',
    shortDescription: 'Portal home — links to vote and summary views',
    public: true,
    containers: [
        {
            $id: Now.ID['container-home-main'],
            rows: [
                {
                    $id: Now.ID['row-home-main'],
                    columns: [
                        {
                            $id: Now.ID['col-home-main'],
                            size: 12,
                            instances: [
                                {
                                    $id: Now.ID['inst-decision-summary-home'],
                                    widget: homeWidget,
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
})

/**
 * Pairwise Service Portal
 * Available at /pairwise on the instance.
 * Pages: vote (token-authenticated) + decision-summary (role-gated)
 */
ServicePortal({
    $id: Now.ID['portal-pairwise'],
    title: 'Pairwise Decision Portal',
    urlSuffix: 'pairwise',
    homePage: homePage,
    theme: '281507c44317d210ca4c1f425db8f2fd', // Coral — the theme used by /sp on this instance
    cssVariables: JSON.stringify({
        '--color-primary':      '#2c7be5',
        '--color-primary-dark': '#1a5fa8',
        '--font-family-base':   '"Inter", "Segoe UI", sans-serif',
        '--border-radius-base': '6px',
    }),
})

/**
 * Vote page — publicly accessible via HMAC token (no login required)
 */
SPPage({
    pageId: 'vote',
    title: 'Submit Judgments',
    shortDescription: 'Stakeholder pairwise comparison voting page',
    public: true,
    containers: [
        {
            $id: Now.ID['container-vote-main'],
            rows: [
                {
                    $id: Now.ID['row-vote-main'],
                    columns: [
                        {
                            $id: Now.ID['col-vote-main'],
                            size: 12,
                            instances: [
                                {
                                    $id: Now.ID['inst-vote-widget'],
                                    widget: voteWidget,
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
})

/**
 * Decision Summary page — role-gated results view
 */
SPPage({
    pageId: 'decision-summary',
    title: 'Decision Results',
    shortDescription: 'Ranked alternatives with weights, CR status, and sensitivity',
    public: false,
    roles: [pairwise_facilitator, pairwise_decider, pairwise_viewer],
    containers: [
        {
            $id: Now.ID['container-summary-main'],
            rows: [
                {
                    $id: Now.ID['row-summary-main'],
                    columns: [
                        {
                            $id: Now.ID['col-summary-main'],
                            size: 12,
                            instances: [
                                {
                                    $id: Now.ID['inst-decision-summary'],
                                    widget: decisionSummaryWidget,
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
})
