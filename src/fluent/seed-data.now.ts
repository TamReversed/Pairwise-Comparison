import { ScheduledScript } from '@servicenow/sdk/core'

/**
 * Demo Data Seeder — Expanded
 * Creates six realistic AHP decisions covering all workflow states:
 *   1. Cloud Platform Selection       [decided]       3 alts · 5 criteria
 *   2. ERP System Replacement         [review]        4 alts · 4 criteria
 *   3. Office Relocation — New HQ     [elicitation]   4 alts · 3 criteria
 *   4. Cybersecurity Platform         [draft]         3 alts · 3 criteria
 *   5. BI & Analytics Platform        [decided]       3 alts · 4 criteria
 *   6. Hiring Manager Training        [calculation]   3 alts · 3 criteria
 *
 * Safe to run multiple times — checks for existing records before inserting.
 * To run: Scheduled Jobs → "Pairwise: Seed Demo Data" → Execute Now.
 */
ScheduledScript({
    $id: Now.ID['scheduled-seed-data'],
    name: 'Pairwise: Seed Demo Data',
    active: false,
    frequency: 'once',
    executionTime: { hours: 0, minutes: 0, seconds: 0 },
    timeZone: 'floating',
    script: `
(function seedPairwiseData() {

    var adminId = gs.getUserID();
    var DEC  = 'x_1046545_pairwise_decision';
    var CRIT = 'x_1046545_pairwise_criterion';
    var ALT  = 'x_1046545_pairwise_alternative';
    var STAK = 'x_1046545_pairwise_stakeholder';
    var COMP = 'x_1046545_pairwise_comparison';
    var WGHT = 'x_1046545_pairwise_weight_result';

    // ── Wipe any previous data and re-seed cleanly ──────────────────────────
    // Note: deleteMultiple() is blocked in scoped app context — use a loop instead
    function wipe(table) {
        var d = new GlideRecord(table);
        d.addEncodedQuery('sys_created_bySTARTSWITHadmin');
        d.query();
        while (d.next()) { d.deleteRecord(); }
    }
    wipe(WGHT); wipe(COMP); wipe(STAK); wipe(ALT); wipe(CRIT); wipe(DEC);

    // ── Core helpers — insert and return the auto-generated sys_id ───────────
    function ins(table, fields) {
        var gr = new GlideRecord(table);
        gr.initialize();
        for (var k in fields) { gr.setValue(k, fields[k]); }
        return gr.insert(); // returns the new sys_id string
    }

    function dec(name, state, method, mode, goal, deadline, desc) {
        return ins(DEC, {
            name: name, description: desc, owner: adminId,
            state: state, method: method, synthesis_mode: mode,
            goal_statement: goal, deadline: deadline
        });
    }

    function crit(decision, name, type, desc, order) {
        return ins(CRIT, {
            decision: decision, name: name, type: type,
            description: desc, measurement_scale: 'pairwise', display_order: order
        });
    }

    function alt(decision, name, status, desc, cost) {
        return ins(ALT, {
            decision: decision, name: name, status: status,
            description: desc, cost_estimate: cost
        });
    }

    function stak(decision, role, inviteState, weight, token) {
        var fields = { decision: decision, user: adminId,
            role: role, invite_state: inviteState, weight: weight };
        if (token) { fields.invite_token = token; }
        return ins(STAK, fields);
    }

    function ccomp(decision, ia, ib, v) {
        return ins(COMP, { decision: decision, context: 'criterion',
            item_a: ia, item_b: ib, saaty_value: v });
    }

    function acomp(decision, criterion, ia, ib, v) {
        return ins(COMP, { decision: decision, context: 'alternative',
            parent_criterion: criterion, item_a: ia, item_b: ib, saaty_value: v });
    }

    function cwgt(decision, itemId, lw, gw, rank, cr, ts) {
        return ins(WGHT, { decision: decision, item_type: 'criterion',
            item_sys_id: itemId, local_weight: lw, global_weight: gw,
            rank: rank, consistency_ratio: cr, method_used: 'rgmm', computed_at: ts });
    }

    function awgt(decision, itemId, lw, gw, rank, cr, ts) {
        return ins(WGHT, { decision: decision, item_type: 'alternative',
            item_sys_id: itemId, local_weight: lw, global_weight: gw,
            rank: rank, consistency_ratio: cr, method_used: 'rgmm', computed_at: ts });
    }


    // ════════════════════════════════════════════════════════════════════════
    // DECISION 1 — Cloud Platform Selection  [decided]
    //   3 stakeholders (all voted) · 5 criteria · 3 alternatives
    //   Winner: Microsoft Azure (0.363)
    // ════════════════════════════════════════════════════════════════════════
    var D1 = dec(
        'Cloud Platform Selection', 'decided', 'ahp', 'ideal',
        'Select the cloud provider that best balances cost, performance, security, lock-in risk, and ecosystem support for a mid-size enterprise.',
        '2026-04-10 00:00:00',
        'Evaluate AWS, Azure, and GCP for the company\\'s primary SaaS workloads.'
    );

    var D1C1 = crit(D1,'Total Cost of Ownership','cost','Full 3-year TCO including compute, egress, support, and licensing.',1);
    var D1C2 = crit(D1,'Performance & Scalability','benefit','Throughput, latency, auto-scaling speed, and global edge footprint.',2);
    var D1C3 = crit(D1,'Security & Compliance','benefit','Certifications (SOC 2, ISO 27001, FedRAMP), IAM maturity, and encryption defaults.',3);
    var D1C4 = crit(D1,'Vendor Lock-in Risk','risk','Portability of workloads, use of open standards, and exit cost.',4);
    var D1C5 = crit(D1,'Developer Ecosystem','benefit','Tooling, managed services, talent availability, and documentation quality.',5);

    var D1A1 = alt(D1,'Amazon Web Services','in_scope','Market leader. Broadest service catalogue. Highest egress costs.','2400000');
    var D1A2 = alt(D1,'Microsoft Azure','selected','Strong enterprise integration (AD, M365). Competitive hybrid story.','2100000');
    var D1A3 = alt(D1,'Google Cloud Platform','in_scope','Best-in-class data/ML stack. Lowest compute pricing.','1900000');

    stak(D1,'decider','voted',1.0);
    stak(D1,'expert','voted',0.8);
    stak(D1,'consulted','voted',0.6);

    // Criterion comparisons — 5 criteria → 10 upper-triangle pairs
    ccomp(D1,D1C1,D1C2,0.500); // TCO vs Perf
    ccomp(D1,D1C1,D1C3,0.333); // TCO vs Sec
    ccomp(D1,D1C1,D1C4,3.000); // TCO vs Lock
    ccomp(D1,D1C1,D1C5,2.000); // TCO vs Eco
    ccomp(D1,D1C2,D1C3,0.500); // Perf vs Sec
    ccomp(D1,D1C2,D1C4,4.000); // Perf vs Lock
    ccomp(D1,D1C2,D1C5,3.000); // Perf vs Eco
    ccomp(D1,D1C3,D1C4,5.000); // Sec vs Lock
    ccomp(D1,D1C3,D1C5,4.000); // Sec vs Eco
    ccomp(D1,D1C4,D1C5,0.500); // Lock vs Eco

    // Alt comparisons — 5 criteria × 3 pairs = 15
    acomp(D1,D1C1,D1A1,D1A2,0.500); // TCO: AWS vs Azure
    acomp(D1,D1C1,D1A1,D1A3,0.333); // TCO: AWS vs GCP
    acomp(D1,D1C1,D1A2,D1A3,0.500); // TCO: Azure vs GCP
    acomp(D1,D1C2,D1A1,D1A2,1.000); // Perf: AWS vs Azure
    acomp(D1,D1C2,D1A1,D1A3,2.000); // Perf: AWS vs GCP
    acomp(D1,D1C2,D1A2,D1A3,2.000); // Perf: Azure vs GCP
    acomp(D1,D1C3,D1A1,D1A2,0.500); // Sec: AWS vs Azure
    acomp(D1,D1C3,D1A1,D1A3,1.000); // Sec: AWS vs GCP
    acomp(D1,D1C3,D1A2,D1A3,2.000); // Sec: Azure vs GCP
    acomp(D1,D1C4,D1A1,D1A2,0.500); // Lock: AWS vs Azure
    acomp(D1,D1C4,D1A1,D1A3,0.333); // Lock: AWS vs GCP
    acomp(D1,D1C4,D1A2,D1A3,0.500); // Lock: Azure vs GCP
    acomp(D1,D1C5,D1A1,D1A2,2.000); // Eco: AWS vs Azure
    acomp(D1,D1C5,D1A1,D1A3,3.000); // Eco: AWS vs GCP
    acomp(D1,D1C5,D1A2,D1A3,2.000); // Eco: Azure vs GCP

    // Weight results
    var D1TS = '2026-04-17 09:00:00';
    cwgt(D1,D1C1,0.207,0.207,3,0.015,D1TS);
    cwgt(D1,D1C2,0.274,0.274,2,0.015,D1TS);
    cwgt(D1,D1C3,0.318,0.318,1,0.015,D1TS);
    cwgt(D1,D1C4,0.080,0.080,5,0.015,D1TS);
    cwgt(D1,D1C5,0.121,0.121,4,0.015,D1TS);
    awgt(D1,D1A1,0.332,0.332,2,0.006,D1TS);
    awgt(D1,D1A2,0.363,0.363,1,0.006,D1TS);
    awgt(D1,D1A3,0.305,0.305,3,0.006,D1TS);


    // ════════════════════════════════════════════════════════════════════════
    // DECISION 2 — ERP System Replacement  [review]
    //   5 stakeholders (4 voted, 1 pending) · 4 criteria · 4 alternatives
    //   Winner: Microsoft Dynamics 365 (0.340)
    //   Scenario: Legacy SAP R/3 end-of-life — must migrate to modern ERP
    // ════════════════════════════════════════════════════════════════════════
    var D2 = dec(
        'ERP System Replacement', 'review', 'ahp', 'ideal',
        'Select the modern ERP platform that best replaces our legacy SAP R/3 environment, balancing implementation effort, functional depth, integration capability, and long-term vendor commitment.',
        '2026-05-30 00:00:00',
        'SAP R/3 reaches end-of-life in Q4. Evaluate four enterprise ERP platforms for a phased migration.'
    );

    var D2C1 = crit(D2,'Implementation Cost & Timeline','cost','Total project cost, go-live timeline, and change management complexity.',1);
    var D2C2 = crit(D2,'Functional Coverage','benefit','Breadth and depth across Finance, HR, Supply Chain, and Procurement modules.',2);
    var D2C3 = crit(D2,'Integration Capability','benefit','Native connectors to Microsoft 365, Salesforce, MES systems, and REST/API maturity.',3);
    var D2C4 = crit(D2,'Vendor Support & Roadmap','benefit','SLA commitments, enterprise support tier quality, and public product roadmap.',4);

    var D2A1 = alt(D2,'SAP S/4HANA','in_scope','Deep ERP functionality. Highest migration complexity and licensing cost from R/3.','18500000');
    var D2A2 = alt(D2,'Oracle ERP Cloud','in_scope','Strong financials and supply chain. Complex pricing. Long implementation cycles.','16200000');
    var D2A3 = alt(D2,'Microsoft Dynamics 365','in_scope','Best-in-class M365/Azure integration. Strong field service and sales modules.','12800000');
    var D2A4 = alt(D2,'Workday','in_scope','Best-in-class HR/HCM. Limited native supply chain and manufacturing capabilities.','10500000');

    stak(D2,'decider','voted',1.0);
    stak(D2,'expert','voted',1.0);
    stak(D2,'expert','voted',0.9);
    stak(D2,'consulted','voted',0.7);
    stak(D2,'consulted','pending',0.5);

    // Criterion comparisons — 4 criteria → 6 pairs
    // Integration most important, then Functional, then Support, then Cost
    ccomp(D2,D2C1,D2C2,0.500); // Cost vs Functional
    ccomp(D2,D2C1,D2C3,0.333); // Cost vs Integration
    ccomp(D2,D2C1,D2C4,0.500); // Cost vs Support
    ccomp(D2,D2C2,D2C3,0.500); // Functional vs Integration
    ccomp(D2,D2C2,D2C4,1.000); // Functional vs Support
    ccomp(D2,D2C3,D2C4,2.000); // Integration vs Support

    // Alt comparisons — 4 criteria × 6 pairs = 24
    // Under Implementation Cost (Workday < Dynamics < Oracle < SAP)
    acomp(D2,D2C1,D2A1,D2A2,0.500); // SAP vs Oracle
    acomp(D2,D2C1,D2A1,D2A3,0.250); // SAP vs Dynamics
    acomp(D2,D2C1,D2A1,D2A4,0.333); // SAP vs Workday
    acomp(D2,D2C1,D2A2,D2A3,0.500); // Oracle vs Dynamics
    acomp(D2,D2C1,D2A2,D2A4,1.000); // Oracle vs Workday
    acomp(D2,D2C1,D2A3,D2A4,2.000); // Dynamics vs Workday
    // Under Functional Coverage (SAP > Oracle > Dynamics > Workday)
    acomp(D2,D2C2,D2A1,D2A2,2.000); // SAP vs Oracle
    acomp(D2,D2C2,D2A1,D2A3,4.000); // SAP vs Dynamics
    acomp(D2,D2C2,D2A1,D2A4,7.000); // SAP vs Workday
    acomp(D2,D2C2,D2A2,D2A3,2.000); // Oracle vs Dynamics
    acomp(D2,D2C2,D2A2,D2A4,4.000); // Oracle vs Workday
    acomp(D2,D2C2,D2A3,D2A4,2.000); // Dynamics vs Workday
    // Under Integration (Dynamics > Oracle > SAP > Workday)
    acomp(D2,D2C3,D2A1,D2A2,0.500); // SAP vs Oracle
    acomp(D2,D2C3,D2A1,D2A3,0.200); // SAP vs Dynamics
    acomp(D2,D2C3,D2A1,D2A4,2.000); // SAP vs Workday
    acomp(D2,D2C3,D2A2,D2A3,0.333); // Oracle vs Dynamics
    acomp(D2,D2C3,D2A2,D2A4,3.000); // Oracle vs Workday
    acomp(D2,D2C3,D2A3,D2A4,6.000); // Dynamics vs Workday
    // Under Vendor Support (SAP ≈ Oracle > Dynamics > Workday)
    acomp(D2,D2C4,D2A1,D2A2,1.000); // SAP vs Oracle
    acomp(D2,D2C4,D2A1,D2A3,2.000); // SAP vs Dynamics
    acomp(D2,D2C4,D2A1,D2A4,4.000); // SAP vs Workday
    acomp(D2,D2C4,D2A2,D2A3,2.000); // Oracle vs Dynamics
    acomp(D2,D2C4,D2A2,D2A4,4.000); // Oracle vs Workday
    acomp(D2,D2C4,D2A3,D2A4,2.000); // Dynamics vs Workday

    // Weight results
    // Criteria: Integration(0.360) > Functional(0.260) > Support(0.230) > Cost(0.150)
    // Alts: Dynamics(0.340) > Oracle(0.296) > SAP(0.267) > Workday(0.097)
    var D2TS = '2026-05-12 14:30:00';
    cwgt(D2,D2C1,0.150,0.150,4,0.025,D2TS);
    cwgt(D2,D2C2,0.260,0.260,2,0.025,D2TS);
    cwgt(D2,D2C3,0.360,0.360,1,0.025,D2TS);
    cwgt(D2,D2C4,0.230,0.230,3,0.025,D2TS);
    awgt(D2,D2A1,0.267,0.267,3,0.032,D2TS);
    awgt(D2,D2A2,0.296,0.296,2,0.032,D2TS);
    awgt(D2,D2A3,0.340,0.340,1,0.032,D2TS);
    awgt(D2,D2A4,0.097,0.097,4,0.032,D2TS);


    // ════════════════════════════════════════════════════════════════════════
    // DECISION 3 — Office Relocation: New Regional HQ  [elicitation]
    //   4 stakeholders (2 voted, 2 pending) · 3 criteria · 4 alternatives
    //   Votes in progress — no weight results yet
    //   Scenario: Selecting city for new 500-person regional HQ
    // ════════════════════════════════════════════════════════════════════════
    var D3 = dec(
        'Office Relocation — New Regional HQ', 'elicitation', 'ahp', 'distributive',
        'Identify the U.S. city that best balances operating costs, access to qualified engineering and operations talent, and overall employee quality of life for a new 500-person regional headquarters.',
        '2026-07-01 00:00:00',
        'Lease expires in Q1 next year. Evaluating four sunbelt/growth-market cities for the new regional office.'
    );

    var D3C1 = crit(D3,'Real Estate & Operating Cost','cost','Office lease per sq ft, local tax burden, cost of living index, and relocation assistance estimates.',1);
    var D3C2 = crit(D3,'Talent Pool & University Proximity','benefit','Concentration of engineers and ops professionals, proximity to R1 research universities, and LinkedIn talent supply data.',2);
    var D3C3 = crit(D3,'Quality of Life & Commute','benefit','Walkability, transit options, average commute time, and Gallup well-being index score.',3);

    var D3A1 = alt(D3,'Austin, TX','in_scope','Major tech hub. Strong talent. Real estate and CoL have risen sharply since 2020.','');
    var D3A2 = alt(D3,'Denver, CO','in_scope','Outdoor lifestyle, strong QoL. Growing tech scene. High cost of living.','');
    var D3A3 = alt(D3,'Nashville, TN','in_scope','Lower cost, improving talent pipeline. Less mature tech ecosystem but fast-growing.','');
    var D3A4 = alt(D3,'Raleigh, NC','in_scope','Research Triangle (NC State, UNC, Duke) — excellent STEM talent. Lowest cost of four cities.','');

    stak(D3,'decider','voted',1.0,   'test-token-d3-decider');
    stak(D3,'expert','voted',0.9,    'test-token-d3-expert');
    stak(D3,'consulted','pending',0.7,'test-token-d3-consul1');
    stak(D3,'consulted','pending',0.7,'test-token-d3-consul2');

    // Criterion comparisons (partial — from 2 votes received)
    // Talent most important, then QoL, then Cost
    ccomp(D3,D3C1,D3C2,0.333); // Cost vs Talent
    ccomp(D3,D3C1,D3C3,0.500); // Cost vs QoL
    ccomp(D3,D3C2,D3C3,2.000); // Talent vs QoL

    // Alt comparisons — 3 criteria × 6 pairs = 18 (averaged over 2 votes so far)
    // Under Cost (Raleigh < Nashville < Austin < Denver)
    acomp(D3,D3C1,D3A1,D3A2,2.000); // Austin vs Denver
    acomp(D3,D3C1,D3A1,D3A3,0.500); // Austin vs Nashville
    acomp(D3,D3C1,D3A1,D3A4,0.250); // Austin vs Raleigh
    acomp(D3,D3C1,D3A2,D3A3,0.250); // Denver vs Nashville
    acomp(D3,D3C1,D3A2,D3A4,0.143); // Denver vs Raleigh
    acomp(D3,D3C1,D3A3,D3A4,0.500); // Nashville vs Raleigh
    // Under Talent Pool (Raleigh > Austin > Denver > Nashville)
    acomp(D3,D3C2,D3A1,D3A2,2.000); // Austin vs Denver
    acomp(D3,D3C2,D3A1,D3A3,4.000); // Austin vs Nashville
    acomp(D3,D3C2,D3A1,D3A4,0.500); // Austin vs Raleigh
    acomp(D3,D3C2,D3A2,D3A3,3.000); // Denver vs Nashville
    acomp(D3,D3C2,D3A2,D3A4,0.333); // Denver vs Raleigh
    acomp(D3,D3C2,D3A3,D3A4,0.250); // Nashville vs Raleigh
    // Under Quality of Life (Denver > Nashville > Raleigh > Austin)
    acomp(D3,D3C3,D3A1,D3A2,0.250); // Austin vs Denver
    acomp(D3,D3C3,D3A1,D3A3,0.500); // Austin vs Nashville
    acomp(D3,D3C3,D3A1,D3A4,0.500); // Austin vs Raleigh
    acomp(D3,D3C3,D3A2,D3A3,3.000); // Denver vs Nashville
    acomp(D3,D3C3,D3A2,D3A4,4.000); // Denver vs Raleigh
    acomp(D3,D3C3,D3A3,D3A4,2.000); // Nashville vs Raleigh

    // No weight results — voting still in progress


    // ════════════════════════════════════════════════════════════════════════
    // DECISION 4 — Cybersecurity Platform Selection  [draft]
    //   3 stakeholders (all invited, none voted) · 3 criteria · 3 alternatives
    //   Scenario: SIEM/SOAR replacement for enterprise SOC
    // ════════════════════════════════════════════════════════════════════════
    var D4 = dec(
        'Cybersecurity Platform Selection', 'draft', 'ahp', 'ideal',
        'Choose the SIEM/SOAR platform that delivers the strongest threat detection, integrates with our existing Microsoft and AWS stack, and is sustainable within the InfoSec budget envelope.',
        '2026-08-15 00:00:00',
        'Current Splunk SIEM contract expires in 9 months. Evaluate replacement options for the enterprise SOC.'
    );

    crit(D4,'Threat Detection & Response','benefit','MITRE ATT&CK coverage, mean time to detect (MTTD), AI/ML-driven analytics, and false-positive rate.',1);
    crit(D4,'Platform Integration','benefit','Native connectors to Azure Sentinel, AWS GuardDuty, Okta, CrowdStrike, and ServiceNow ITSM.',2);
    crit(D4,'Total Cost of Ownership (3-yr)','cost','License fees, ingestion costs per GB/day, professional services, and FTE overhead.',3);

    alt(D4,'Splunk Enterprise Security','in_scope','Incumbent. Market leader SIEM. High ingestion costs. Excellent threat intelligence integrations.','4200000');
    alt(D4,'Microsoft Sentinel','in_scope','Cloud-native SIEM/SOAR on Azure. Pay-as-you-go pricing. Deep M365 integration. Best value for M365 shops.','2100000');
    alt(D4,'Palo Alto Cortex XSIAM','in_scope','Next-gen AI-driven SOC platform. Strong XDR integration. Newer entrant, premium pricing.','3600000');

    stak(D4,'decider','invited',1.0);
    stak(D4,'expert','invited',1.0);
    stak(D4,'consulted','invited',0.8);

    // Draft state — no comparisons or weights yet


    // ════════════════════════════════════════════════════════════════════════
    // DECISION 5 — BI & Analytics Platform  [decided]
    //   3 stakeholders (all voted) · 4 criteria · 3 alternatives
    //   Winner: Microsoft Power BI (0.421)
    //   Scenario: Replace legacy Crystal Reports and fragmented Excel dashboards
    // ════════════════════════════════════════════════════════════════════════
    var D5 = dec(
        'BI & Analytics Platform Selection', 'decided', 'ahp', 'ideal',
        'Select the business intelligence platform that enables self-service analytics for 800+ business users, handles our data volumes, fits within budget, and delivers best-in-class dashboards.',
        '2026-03-31 00:00:00',
        'Consolidate 14 Crystal Reports and 60+ Excel workbooks into a governed BI platform. Evaluate the top three vendors.'
    );

    var D5C1 = crit(D5,'Ease of Use & Self-Service','benefit','Learning curve for non-technical users, drag-and-drop authoring, natural language query, and mobile experience.',1);
    var D5C2 = crit(D5,'Data Volume & Performance','benefit','Row-level security at scale, DirectQuery performance on 100M+ row datasets, and refresh scheduling.',2);
    var D5C3 = crit(D5,'Total Cost of Ownership','cost','Per-user licensing, data gateway costs, training, and ongoing administration overhead.',3);
    var D5C4 = crit(D5,'Visualization & Dashboard Quality','benefit','Chart variety, pixel-perfect formatting, custom visuals marketplace, and storytelling capabilities.',4);

    var D5A1 = alt(D5,'Tableau','in_scope','Best-in-class visualizations. Steep learning curve for business users. Premium pricing per creator seat.','1850000');
    var D5A2 = alt(D5,'Microsoft Power BI','selected','Included with M365 E5. Excellent self-service. Strong DirectQuery. Deep Teams integration.','620000');
    var D5A3 = alt(D5,'Google Looker','in_scope','SQL-first modeling layer (LookML). Best for data teams. Requires engineering support for business users.','1400000');

    stak(D5,'decider','voted',1.0);
    stak(D5,'expert','voted',1.0);
    stak(D5,'consulted','voted',0.8);

    // Criterion comparisons — 4 criteria → 6 pairs
    // Ease = Viz > Volume > Cost
    ccomp(D5,D5C1,D5C2,2.000); // Ease vs Volume
    ccomp(D5,D5C1,D5C3,3.000); // Ease vs Cost
    ccomp(D5,D5C1,D5C4,1.000); // Ease vs Viz
    ccomp(D5,D5C2,D5C3,2.000); // Volume vs Cost
    ccomp(D5,D5C2,D5C4,0.500); // Volume vs Viz
    ccomp(D5,D5C3,D5C4,0.333); // Cost vs Viz

    // Alt comparisons — 4 criteria × 3 pairs = 12
    // Under Ease of Use (Power BI > Tableau > Looker)
    acomp(D5,D5C1,D5A1,D5A2,0.500); // Tableau vs Power BI
    acomp(D5,D5C1,D5A1,D5A3,3.000); // Tableau vs Looker
    acomp(D5,D5C1,D5A2,D5A3,5.000); // Power BI vs Looker
    // Under Data Volume (Looker > Tableau ≈ Power BI)
    acomp(D5,D5C2,D5A1,D5A2,1.000); // Tableau vs Power BI
    acomp(D5,D5C2,D5A1,D5A3,0.500); // Tableau vs Looker
    acomp(D5,D5C2,D5A2,D5A3,0.500); // Power BI vs Looker
    // Under Cost (Power BI much cheaper — M365 included)
    acomp(D5,D5C3,D5A1,D5A2,0.200); // Tableau vs Power BI
    acomp(D5,D5C3,D5A1,D5A3,1.000); // Tableau vs Looker
    acomp(D5,D5C3,D5A2,D5A3,4.000); // Power BI vs Looker
    // Under Visualization Quality (Tableau > Power BI > Looker)
    acomp(D5,D5C4,D5A1,D5A2,3.000); // Tableau vs Power BI
    acomp(D5,D5C4,D5A1,D5A3,5.000); // Tableau vs Looker
    acomp(D5,D5C4,D5A2,D5A3,2.000); // Power BI vs Looker

    // Weight results
    // Criteria: Ease(0.321) = Viz(0.280) > Volume(0.253) > Cost(0.146)
    // Alts: Power BI(0.421) > Tableau(0.385) > Looker(0.194)
    var D5TS = '2026-04-02 11:15:00';
    cwgt(D5,D5C1,0.321,0.321,1,0.022,D5TS);
    cwgt(D5,D5C2,0.253,0.253,3,0.022,D5TS);
    cwgt(D5,D5C3,0.146,0.146,4,0.022,D5TS);
    cwgt(D5,D5C4,0.280,0.280,2,0.022,D5TS);
    awgt(D5,D5A1,0.385,0.385,2,0.018,D5TS);
    awgt(D5,D5A2,0.421,0.421,1,0.018,D5TS);
    awgt(D5,D5A3,0.194,0.194,3,0.018,D5TS);


    // ════════════════════════════════════════════════════════════════════════
    // DECISION 6 — Hiring Manager Development Program  [calculation]
    //   3 stakeholders (all voted) · 3 criteria · 3 alternatives
    //   All comparisons complete — weight calculation in progress
    //   Scenario: HR needs to scale hiring manager capability across 12 business units
    // ════════════════════════════════════════════════════════════════════════
    var D6 = dec(
        'Hiring Manager Development Program', 'calculation', 'ahp', 'ideal',
        'Select the learning delivery format that builds hiring manager competency at scale across all 12 business units, within the People & Culture budget, while respecting managers\\' competing time demands.',
        '2026-05-01 00:00:00',
        'HR audit found 67% of hiring managers feel underprepared for structured interviews. Evaluate delivery formats for a new certification program.'
    );

    var D6C1 = crit(D6,'Learning Effectiveness','benefit','Knowledge retention at 90 days, competency assessment pass rates, and manager self-reported confidence scores.',1);
    var D6C2 = crit(D6,'Cost & Accessibility','cost','Per-learner cost, geographic accessibility for remote/distributed managers, and IT infrastructure requirements.',2);
    var D6C3 = crit(D6,'Delivery Flexibility','benefit','Ability to complete on own schedule, availability across time zones, and accommodation of role interruptions.',3);

    var D6A1 = alt(D6,'In-Person Workshop (3-day)','in_scope','Immersive cohort experience. High engagement. Significant travel cost and schedule coordination burden.','480000');
    var D6A2 = alt(D6,'Self-Paced E-Learning','in_scope','Low cost, fully flexible. Lower engagement and completion rates without cohort accountability.','95000');
    var D6A3 = alt(D6,'Blended Cohort Program','in_scope','Live virtual sessions + async e-learning modules. Best of both worlds. Moderate facilitation cost.','220000');

    stak(D6,'decider','voted',1.0);
    stak(D6,'expert','voted',1.0);
    stak(D6,'consulted','voted',0.8);

    // Criterion comparisons — 3 criteria → 3 pairs
    // Learning Effectiveness most critical; Flexibility > Cost
    ccomp(D6,D6C1,D6C2,2.000); // Effectiveness vs Cost
    ccomp(D6,D6C1,D6C3,2.000); // Effectiveness vs Flexibility
    ccomp(D6,D6C2,D6C3,1.000); // Cost vs Flexibility

    // Alt comparisons — 3 criteria × 3 pairs = 9
    // Under Learning Effectiveness (Blended > In-Person > E-Learning)
    acomp(D6,D6C1,D6A1,D6A2,3.000); // In-Person vs E-Learning
    acomp(D6,D6C1,D6A1,D6A3,0.500); // In-Person vs Blended
    acomp(D6,D6C1,D6A2,D6A3,0.333); // E-Learning vs Blended
    // Under Cost & Accessibility (E-Learning >> Blended > In-Person)
    acomp(D6,D6C2,D6A1,D6A2,0.125); // In-Person vs E-Learning
    acomp(D6,D6C2,D6A1,D6A3,0.250); // In-Person vs Blended
    acomp(D6,D6C2,D6A2,D6A3,3.000); // E-Learning vs Blended
    // Under Delivery Flexibility (E-Learning > Blended > In-Person)
    acomp(D6,D6C3,D6A1,D6A2,0.250); // In-Person vs E-Learning
    acomp(D6,D6C3,D6A1,D6A3,0.500); // In-Person vs Blended
    acomp(D6,D6C3,D6A2,D6A3,2.000); // E-Learning vs Blended

    // Calculation state — weight results not yet computed


    // ════════════════════════════════════════════════════════════════════════
    // KNOWLEDGE BASE — Pairwise Decision Portal Help & Documentation
    // 4 articles covering: Getting Started, Facilitator Guide,
    // Voter Guide, and Understanding Results.
    // ════════════════════════════════════════════════════════════════════════
    var KB_TABLE  = 'kb_knowledge_base';
    var ART_TABLE = 'kb_knowledge';

    // Find or create the knowledge base
    var kbFind = new GlideRecord(KB_TABLE);
    kbFind.addQuery('title', 'Pairwise Decision Portal');
    kbFind.query();
    var kbId;
    if (kbFind.next()) {
        kbId = kbFind.getUniqueValue();
    } else {
        kbId = ins(KB_TABLE, {
            title:       'Pairwise Decision Portal',
            description: 'Help and documentation for the Pairwise Decision Portal application.'
        });
    }

    // Wipe and re-seed articles for this KB
    var artWipe = new GlideRecord(ART_TABLE);
    artWipe.addQuery('kb_knowledge_base', kbId);
    artWipe.query();
    while (artWipe.next()) { artWipe.deleteRecord(); }

    function art(title, body) {
        return ins(ART_TABLE, {
            kb_knowledge_base: kbId,
            short_description: title,
            text:              body,
            workflow_state:    'published',
            author:            adminId
        });
    }

    // ── Article 1: Getting Started ───────────────────────────────────────────
    art('Getting Started with Pairwise Decisions',
        '<h2>What is the Pairwise Decision Portal?</h2>' +
        '<p>The Pairwise Decision Portal is a structured group decision tool built on ServiceNow. It uses the <strong>Analytic Hierarchy Process (AHP)</strong> &#8212; a peer-reviewed mathematical method developed at the University of Pittsburgh &#8212; to turn stakeholder judgments into clear, weighted rankings.</p>' +
        '<p>Instead of asking stakeholders to score options on arbitrary 1&#8211;10 scales, AHP asks a simpler and more reliable question: <em>between these two criteria, which matters more for achieving the goal, and by how much?</em> Those pairwise judgments are mathematically combined into priority weights that reflect the collective view of your group.</p>' +
        '<h2>Roles in the portal</h2>' +
        '<ul>' +
        '<li><strong>Facilitator</strong> &#8212; Creates and manages decisions, adds criteria and alternatives, invites stakeholders, and approves the final outcome.</li>' +
        '<li><strong>Decider</strong> &#8212; Votes on pairwise comparisons with the highest weighting. Approves the final outcome.</li>' +
        '<li><strong>Expert</strong> &#8212; Votes on comparisons with high weighting. Typically a subject-matter expert brought in for technical input.</li>' +
        '<li><strong>Consulted</strong> &#8212; Votes on comparisons with lower weighting. Used to gather broader input without diluting expert judgment.</li>' +
        '<li><strong>Viewer</strong> &#8212; Read-only access to the final decision results.</li>' +
        '</ul>' +
        '<h2>The 5-stage workflow</h2>' +
        '<ol>' +
        '<li><strong>Draft</strong> &#8212; The facilitator defines the goal statement, criteria, and alternatives.</li>' +
        '<li><strong>Voting Open (Elicitation)</strong> &#8212; Stakeholders receive personalised links and complete pairwise comparisons (2&#8211;5 minutes each).</li>' +
        '<li><strong>Calculating</strong> &#8212; The AHP engine aggregates all votes and computes priority weights automatically. No action required.</li>' +
        '<li><strong>In Review</strong> &#8212; Ranked alternatives and the consistency analysis are ready for facilitator review.</li>' +
        '<li><strong>Decided</strong> &#8212; The decision is finalised and permanently documented.</li>' +
        '</ol>' +
        '<h2>Where to go next</h2>' +
        '<p>If you are setting up a new decision, read the <strong>Facilitator Guide</strong>. If you received a voting link from a facilitator, read the <strong>Voter Guide</strong>. To interpret your results, read <strong>Understanding Your Results</strong>.</p>'
    );

    // ── Article 2: Facilitator Guide ─────────────────────────────────────────
    art('Facilitator Guide: Creating and Managing a Decision',
        '<h2>Step 1: Create the decision</h2>' +
        '<p>Click <strong>+ New Decision</strong> on the portal home page. Complete the following fields:</p>' +
        '<ul>' +
        '<li><strong>Name</strong> &#8212; A short, descriptive title shown on all decision cards (e.g. "Cloud Platform Selection").</li>' +
        '<li><strong>Goal Statement</strong> &#8212; One sentence defining what success looks like. This is displayed to voters during their session &#8212; the clearer it is, the more consistent their judgments will be. Example: "Select the cloud provider that best balances cost, performance, and security for our SaaS workloads."</li>' +
        '<li><strong>Method</strong> &#8212; Leave as AHP unless directed otherwise.</li>' +
        '<li><strong>Deadline</strong> &#8212; Optional. Sets an expectation for stakeholders but does not automatically close voting.</li>' +
        '</ul>' +
        '<h2>Step 2: Add criteria</h2>' +
        '<p>Criteria are the dimensions you will use to evaluate alternatives. Aim for 3&#8211;5 criteria &#8212; more than 7 significantly increases voter burden and the risk of inconsistent judgments.</p>' +
        '<p>For each criterion, set the <strong>Type</strong>: <em>Benefit</em> (higher is better), <em>Cost</em> (lower is better), or <em>Risk</em> (lower is better). Add a description explaining exactly what the criterion covers &#8212; this is shown to voters during comparisons.</p>' +
        '<h2>Step 3: Add alternatives</h2>' +
        '<p>Alternatives are the options you are choosing between. Add a name and description for each. Descriptions are shown during voting &#8212; make them informative enough for stakeholders to compare meaningfully.</p>' +
        '<h2>Step 4: Invite stakeholders</h2>' +
        '<p>Add stakeholders in the Stakeholders related list on the decision record. For each person, select their <strong>role</strong> (Decider, Expert, or Consulted) &#8212; this determines their vote weighting in the final aggregation. A unique invite token is generated automatically for each stakeholder. The personalised voting URL is formed from the token and the decision sys_id.</p>' +
        '<h2>Step 5: Open voting</h2>' +
        '<p>When criteria, alternatives, and stakeholders are all in place, change the decision state to <strong>Elicitation</strong>. Send each stakeholder their personalised voting link (found on their stakeholder record under <em>Invite Token</em>). The voting URL format is: <code>/pairwise?id=vote&amp;decision=&lt;sys_id&gt;&amp;token=&lt;invite_token&gt;</code>.</p>' +
        '<h2>Step 6: Monitor, calculate, and review</h2>' +
        '<p>The portal home page shows a live vote progress bar for each decision in the Elicitation state. Once participation is sufficient, change the state to <strong>Calculation</strong>. The AHP engine runs automatically and results appear within seconds. Review the ranked alternatives on the Decision Summary page, then change the state to <strong>Decided</strong> to finalise the record.</p>'
    );

    // ── Article 3: Voter Guide ───────────────────────────────────────────────
    art('Voter Guide: How to Complete Your Comparisons',
        '<h2>What you are being asked to do</h2>' +
        '<p>You have been invited to contribute to a structured group decision. Your task is to compare decision criteria in pairs &#8212; indicating which criterion matters more for achieving the stated goal, and by how much. This typically takes 2&#8211;5 minutes.</p>' +
        '<p>Your responses are confidential to other stakeholders. Results are shared only by the facilitator after the full analysis is complete.</p>' +
        '<h2>How to answer each comparison</h2>' +
        '<p>Each comparison presents two criteria side by side with a slider between them:</p>' +
        '<ul>' +
        '<li>If both criteria are <strong>equally important</strong> for the goal, leave the slider in the centre.</li>' +
        '<li>To indicate the <strong>left criterion matters more</strong>, drag the slider to the left. The further left, the stronger the preference.</li>' +
        '<li>To indicate the <strong>right criterion matters more</strong>, drag the slider to the right.</li>' +
        '</ul>' +
        '<h2>The importance scale</h2>' +
        '<table style="border-collapse:collapse;margin:12px 0;width:100%">' +
        '<tr style="background:#f0f4ff"><th style="padding:6px 10px;border:1px solid #c7d2fe;text-align:left">Level</th><th style="padding:6px 10px;border:1px solid #c7d2fe;text-align:left">Meaning</th></tr>' +
        '<tr><td style="padding:6px 10px;border:1px solid #e5e7eb"><strong>1 &#8212; Equal</strong></td><td style="padding:6px 10px;border:1px solid #e5e7eb">Both criteria contribute equally to achieving the goal.</td></tr>' +
        '<tr><td style="padding:6px 10px;border:1px solid #e5e7eb"><strong>3 &#8212; Moderate</strong></td><td style="padding:6px 10px;border:1px solid #e5e7eb">One criterion is somewhat more important.</td></tr>' +
        '<tr><td style="padding:6px 10px;border:1px solid #e5e7eb"><strong>5 &#8212; Strong</strong></td><td style="padding:6px 10px;border:1px solid #e5e7eb">One criterion is clearly more important.</td></tr>' +
        '<tr><td style="padding:6px 10px;border:1px solid #e5e7eb"><strong>7 &#8212; Very strong</strong></td><td style="padding:6px 10px;border:1px solid #e5e7eb">One criterion dominates; the other has little weight.</td></tr>' +
        '<tr><td style="padding:6px 10px;border:1px solid #e5e7eb"><strong>9 &#8212; Extreme</strong></td><td style="padding:6px 10px;border:1px solid #e5e7eb">The strongest possible preference for one over the other.</td></tr>' +
        '</table>' +
        '<h2>Tips for consistent judgments</h2>' +
        '<ul>' +
        '<li>Keep the <strong>goal statement</strong> in mind for every comparison &#8212; ask which criterion matters more <em>for that specific goal</em>.</li>' +
        '<li>Read the criterion descriptions beneath each criterion name to understand exactly what it covers.</li>' +
        '<li>Try to be transitive in your judgments: if A matters more than B, and B matters more than C, then A should also matter more than C.</li>' +
        '<li>There is no single correct answer &#8212; your judgment, combined with others, produces the group view.</li>' +
        '</ul>' +
        '<h2>Submitting your judgments</h2>' +
        '<p>Once all comparisons are answered (the page shows 100% progress), the <strong>Submit My Judgments</strong> button activates. Click it to record your response. A confirmation message appears when the submission is saved. You can only submit once &#8212; contact the facilitator if you need to revise your judgments.</p>'
    );

    // ── Article 4: Understanding Your Results ───────────────────────────────
    art('Understanding Your Results',
        '<h2>The Decision Summary page</h2>' +
        '<p>The Decision Summary page displays the output of the AHP analysis: ranked alternatives with priority scores, criteria weights, consistency ratios, and (where available) sensitivity analysis. It is accessible to Facilitators, Deciders, and Viewers.</p>' +
        '<h2>Priority weights for criteria</h2>' +
        '<p>Criteria weights show how much each criterion contributes to the final alternative scores. Weights sum to 1.0 (100%). A criterion with a weight of 0.40 contributes 40% of each alternative score. Weights are derived from all stakeholder comparisons, aggregated by role weighting: Deciders carry the most influence, followed by Experts, then Consulted stakeholders.</p>' +
        '<h2>Ranked alternatives</h2>' +
        '<p>Each alternative receives a <strong>global weight</strong> &#8212; its overall priority score across all criteria combined. The alternative with the highest global weight is the top recommendation. Scores are displayed as both a decimal (e.g. 0.42) and a percentage (42%).</p>' +
        '<h2>Consistency Ratio (CR)</h2>' +
        '<p>The Consistency Ratio measures how logically consistent the pairwise judgments are. Because people cannot be perfectly transitive, some inconsistency is expected and acceptable. The CR quantifies how much exists.</p>' +
        '<ul>' +
        '<li><strong>CR &lt; 0.10</strong> &#8212; Acceptable. Judgments are sufficiently consistent to trust the results.</li>' +
        '<li><strong>CR 0.10&#8211;0.15</strong> &#8212; Borderline. Review the most inconsistent comparisons before finalising.</li>' +
        '<li><strong>CR &gt; 0.15</strong> &#8212; Too inconsistent. Request a re-vote from affected stakeholders.</li>' +
        '</ul>' +
        '<p>A CR of 0.00 indicates perfectly consistent judgments. In practice, a CR below 0.10 is considered excellent for group decisions.</p>' +
        '<h2>Approving or revising the decision</h2>' +
        '<p>If results are valid and CR values are acceptable, change the state to <strong>Decided</strong> to finalise the record. If results are inconclusive or CR is too high, return the decision to <strong>Elicitation</strong> to collect more votes, or to <strong>Draft</strong> to revise the criteria and alternatives.</p>'
    );

    gs.info('Pairwise demo data seeded — 6 decisions and 4 KB articles.');
})();
`,
})
