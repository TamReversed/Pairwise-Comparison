import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    'action-bulk-transition-overdue': {
                        table: 'sys_hub_action_instance_v2'
                        id: 'a6beb29db13b4f399ebd3ec2b77332b4'
                    }
                    'action-log-elicitation': {
                        table: 'sys_hub_action_instance_v2'
                        id: '31e08ed5793d4551aef249eeaac2f6f5'
                    }
                    'action-log-lifecycle': {
                        table: 'sys_hub_action_instance_v2'
                        id: 'da2eda52ab7c45139bcb9d553c969492'
                    }
                    'action-manager-approval': {
                        table: 'sys_hub_action_instance_v2'
                        id: '2be6593f769d4856bbe9fba019a85b59'
                    }
                    'app-menu-pairwise': {
                        table: 'sys_app_application'
                        id: '6f2c052ceff64e27b1a6483234eee720'
                    }
                    bom_json: {
                        table: 'sys_module'
                        id: 'fee2205e6bce4f9c9687e2192d70ad59'
                    }
                    'br-consensus-check': {
                        table: 'sys_script'
                        id: '162cf8449c7746ec854842f3eb9d6efe'
                    }
                    'br-lock-on-decide': {
                        table: 'sys_script'
                        id: '845e94d412a840e0965acc806d724787'
                    }
                    'br-reciprocal-fill': {
                        table: 'sys_script'
                        id: '4dd81023807c409a8c46f9978ed304e3'
                    }
                    'br-solver-trigger': {
                        table: 'sys_script'
                        id: 'ab26ecfedd1e41d6b64570cca284e81c'
                    }
                    'col-home-main': {
                        table: 'sp_column'
                        id: '3c677e3b0c9545cbb181432ed1311ce9'
                    }
                    'col-summary-main': {
                        table: 'sp_column'
                        id: 'ff0f454816564ae2af4c82c22353cdcd'
                    }
                    'col-vote-main': {
                        table: 'sp_column'
                        id: '4fde34804e97448e9787543265cb70d7'
                    }
                    'container-home-main': {
                        table: 'sp_container'
                        id: '42c1bd0e445246c79e9d167a345844e2'
                    }
                    'container-summary-main': {
                        table: 'sp_container'
                        id: 'e5a05191a0dd40448c871bcc38f3babb'
                    }
                    'container-vote-main': {
                        table: 'sp_container'
                        id: 'b97ee7645104437c9521fc9dd7b5c3fc'
                    }
                    'flow-approval-routing': {
                        table: 'sys_hub_flow'
                        id: '6ff6120535dc49848aaaf62010c1ba4f'
                    }
                    'flow-deadline-aggregation': {
                        table: 'sys_hub_flow'
                        id: '7500ccc092c044d4abe672e9ba7685e1'
                    }
                    'flow-decision-lifecycle': {
                        table: 'sys_hub_flow'
                        id: 'c79a940a62c449d28de7668a3389f638'
                    }
                    'flow-stakeholder-invitation': {
                        table: 'sys_hub_flow'
                        id: 'd67cb8671c324fe792be80b099e92db0'
                    }
                    'inst-decision-summary': {
                        table: 'sp_instance'
                        id: 'e22cfe0dcee44f3c85ec383897142e64'
                    }
                    'inst-decision-summary-home': {
                        table: 'sp_instance'
                        id: 'd68fa722f3724127ac31c3550199d9b8'
                    }
                    'inst-vote-widget': {
                        table: 'sp_instance'
                        id: 'd3549fbbb0a14259bd1f67300c9e13da'
                    }
                    'module-alternatives': {
                        table: 'sys_app_module'
                        id: 'e0af9758eb804b37a124f809b505c00e'
                    }
                    'module-comparisons': {
                        table: 'sys_app_module'
                        id: '4676c921fe8d497ebd7848f42df6106f'
                    }
                    'module-criteria': {
                        table: 'sys_app_module'
                        id: '093e3efcb0ad46fc8e22d316ed21ffa9'
                    }
                    'module-decisions': {
                        table: 'sys_app_module'
                        id: 'fbb4a972909a4ff5b94045cc6b29cda3'
                    }
                    'module-my-votes': {
                        table: 'sys_app_module'
                        id: '2a82c76d8e794d439415d3fba0178087'
                    }
                    'module-new-decision': {
                        table: 'sys_app_module'
                        id: 'e258cc3374244ce7bd7be78ff9fd2644'
                    }
                    'module-stakeholders': {
                        table: 'sys_app_module'
                        id: 'c2aefd49ca5e40dd886ba58c14f17fa7'
                    }
                    'module-vote-portal': {
                        table: 'sys_app_module'
                        id: '5b3e7acf81f24194b40b530e44cd46f2'
                    }
                    'module-weight-results': {
                        table: 'sys_app_module'
                        id: 'a59a7ef5a0e8431e99b8fcdbdfec7b21'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: 'fc2ed6930bed47a3afe3051c5ebe2804'
                    }
                    'portal-pairwise': {
                        table: 'sp_portal'
                        id: '5beac7aef4a047a8bb943d9b84d00f69'
                    }
                    'rest-api-pairwise': {
                        table: 'sys_ws_definition'
                        id: 'a84523ac7322434fbd96249ca308c7cb'
                    }
                    'rest-op-get-decision': {
                        table: 'sys_ws_operation'
                        id: '8828c4988d5242068a27bd1ab338fd86'
                    }
                    'rest-op-list-decisions': {
                        table: 'sys_ws_operation'
                        id: 'dc946c4bc660466cb53e0e2eea89ae27'
                    }
                    'rest-op-results': {
                        table: 'sys_ws_operation'
                        id: '78f9b32e995347cb9c3a18f19bfdcd49'
                    }
                    'rest-op-solve': {
                        table: 'sys_ws_operation'
                        id: '9aaa708ab7f145589845ed55d4d0f8f9'
                    }
                    'row-home-main': {
                        table: 'sp_row'
                        id: 'd148049b5752469aae8b08f8fae7716b'
                    }
                    'row-summary-main': {
                        table: 'sp_row'
                        id: 'c73dc322777f49f0abeb98a228cfaf7a'
                    }
                    'row-vote-main': {
                        table: 'sp_row'
                        id: 'd4f81cdc4c7a487d8693090fccae6cbe'
                    }
                    'scheduled-daily-digest': {
                        table: 'sysauto_script'
                        id: '7f529209df9744d08f5bd23506208cc6'
                    }
                    'scheduled-deadline-check': {
                        table: 'sysauto_script'
                        id: '1cea57d0388f4e48bdacb11c53d7d4b2'
                    }
                    'scheduled-seed-data': {
                        table: 'sysauto_script'
                        id: 'c4e8f2a1b3d5e7f9a0b2c4d6e8f0a2b4'
                    }
                    'si-ahp-matrix-calculator': {
                        table: 'sys_script_include'
                        id: 'b7c7cf332e904349a02c8f69f22146c2'
                    }
                    'si-consistency-checker': {
                        table: 'sys_script_include'
                        id: '03d06467bc6f4a97bd17464c413f123f'
                    }
                    'si-group-aggregator': {
                        table: 'sys_script_include'
                        id: 'ec5c372318ef4d21b9f4c156a1a2e1f4'
                    }
                    'si-harker-completer': {
                        table: 'sys_script_include'
                        id: '65df2ef0ab7c4a9f99721ff67df821bd'
                    }
                    'si-hmac-token-generator': {
                        table: 'sys_script_include'
                        id: '39da16d4a7134c5bac8e1139db03c248'
                    }
                    'si-scenario-comparer': {
                        table: 'sys_script_include'
                        id: 'ce0e5c63c4cf429ca5823eec1b0e0f4e'
                    }
                    'si-solver-orchestrator': {
                        table: 'sys_script_include'
                        id: '185b4c563154431c88d28cd03298b753'
                    }
                    src_server_AHPMatrixCalculator_server_js: {
                        table: 'sys_module'
                        id: 'de8d15f3edac4a9789b34d3a3088ba84'
                    }
                    src_server_ConsistencyChecker_server_js: {
                        table: 'sys_module'
                        id: '47e54eef443d449b8bf9f2108944cd6a'
                    }
                    src_server_DailyDigest_server_js: {
                        table: 'sys_module'
                        id: '67cccde451d94dffa36c2fbe9bf16883'
                    }
                    src_server_GroupAggregator_server_js: {
                        table: 'sys_module'
                        id: 'e1be1d4c70ba44a989b56549a4e8f67e'
                    }
                    src_server_HarkerCompleter_server_js: {
                        table: 'sys_module'
                        id: '5bcb80845d8a44f2852457dd86e7b80b'
                    }
                    src_server_HMACTokenGenerator_server_js: {
                        table: 'sys_module'
                        id: '4e7c07df7b0d4bcb9f6dbac256321832'
                    }
                    src_server_ScenarioComparer_server_js: {
                        table: 'sys_module'
                        id: '8336c13e2cfd42418c3459812b9cbf11'
                    }
                    src_server_SolverOrchestrator_server_js: {
                        table: 'sys_module'
                        id: 'e9552aad4eee43779dd8f0114d920cb8'
                    }
                    'trigger-approval-routing': {
                        table: 'sys_hub_trigger_instance_v2'
                        id: 'a4dafedb1c244c6080d6e3d396ddb7aa'
                    }
                    'trigger-deadline-aggregation': {
                        table: 'sys_hub_trigger_instance_v2'
                        id: '7c4d2e9e04f54d3cb5939cdf78031049'
                    }
                    'trigger-decision-lifecycle': {
                        table: 'sys_hub_trigger_instance_v2'
                        id: '045414c4c0a9424b90ab25028dff5a42'
                    }
                    'trigger-stakeholder-invitation': {
                        table: 'sys_hub_trigger_instance_v2'
                        id: 'aabda284380645ef955385e2c84f1e80'
                    }
                    'ui-action-invite-stakeholders': {
                        table: 'sys_ui_action'
                        id: '486760c6ac844707857de57cf7d25bf7'
                    }
                    'ui-action-open-vote-portal': {
                        table: 'sys_ui_action'
                        id: 'df9209c175bc48bb9c3f058b347cd791'
                    }
                    'ui-action-trigger-calculation': {
                        table: 'sys_ui_action'
                        id: 'bcd27e900e244f409df27469df872099'
                    }
                    'widget-decision-summary': {
                        table: 'sp_widget'
                        id: 'cf775fdb777e421ca280b2a5092e3e25'
                    }
                    'widget-home': {
                        table: 'sp_widget'
                        id: 'b3e7f1a2c4d5e6f7a8b9c0d1e2f3a4b5'
                    }
                    'widget-vote': {
                        table: 'sp_widget'
                        id: '0000d775d6504ccaa63d7cfb2688933b'
                    }
                }
                composite: [
                    {
                        table: 'sys_dictionary'
                        id: '03b95a415c244eac84c68712b039cfcb'
                        key: {
                            name: 'x_1046545_pairwise_scenario'
                            element: 'overrides_json'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: '05346c5021e0467d94ae258b69f39391'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '056555473d3d452689d69963831a6894'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'measurement_scale'
                            value: 'direct'
                        }
                    },
                    {
                        table: 'sys_user_role'
                        id: '072ffc67e0b849aa904b3eda16645805'
                        key: {
                            name: 'x_1046545_pairwise.decider'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '08a57d7ea6e44fc7886cbc086433c23f'
                        key: {
                            name: 'x_1046545_pairwise_scenario'
                            element: 'decision'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '0a15ed08d1f749b6b6c13a2accd680dc'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'synthesis_mode'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '0a7eea1a9dd2463abbfabc19447078c2'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '0b24221e61694acd878989a010da273a'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'tbm_layer'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '0c9bb573cf4c46e88a77ac94834e9a8f'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'method_used'
                            value: 'evm'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '0daafeee1dd547f688db8cd17d64b610'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'name'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '0ef5e4ce48474370be25a808d2c523d4'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'method'
                            value: 'swing'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '0f868844873c4ad291e0b7ffda97731e'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                            element: 'criterion'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '0fd4dbd6b8ab4788a022103372803eeb'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                            element: 'stakeholder'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '0fe637f8fd8f486198d04b26e6c6a21c'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'invite_token'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '0ff66c7440ec41efb189ea239fe5fb0f'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'saaty_value'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '11e0f79e36094830a275e06d9dbed58d'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: '12377ea68d9e4749bf391c80cbffef71'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '12421e1c1e2d4e23b7b0cef054790371'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'synthesis_mode'
                            value: 'distributive'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '127f9d92723445158d04bb57eaad6345'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'item_type'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '1340f3af2df048c18d15d3eca648b26c'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'role'
                            value: 'consulted'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: '146b07881c7f47ee8b88a25ad254a70c'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '1684e3de47ab45b98ed6ac0b1d956955'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'type'
                            value: 'cost'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '182aec1f154146a18591a7d0a867b946'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'iterations'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '191a754498404f42b3437461c5f68417'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'email_override'
                        }
                    },
                    {
                        table: 'sys_user_role'
                        id: '19208c9a1a494139864aa37d4dc10459'
                        key: {
                            name: 'x_1046545_pairwise.facilitator'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '19757a41c0994227a6a5808ec363b28e'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'context'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '19b0da760e5b4cc49c9e42e97c2ed22a'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'goal_statement'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '1a631aadfa7c4997af967465b11d1b45'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'decision'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '1bb71d51ee7d433297571a880e6790e7'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'type'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '1c6fd4afe8d143c98f394797c62eb4db'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'scenario'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '1e9f7d201c8c45c499c0f7a2f1041bb5'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'item_sys_id'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '1fd076990cdd4cd19237b2231eafa2c4'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'type'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '206c8ec5f60a4a3baf0a0745cc933431'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'item_a'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '21646098cb5b411da3f9372e2fe85365'
                        key: {
                            name: 'x_1046545_pairwise_scenario'
                            element: 'base_scenario'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '21e5e61248d54d1c89324a87466b1786'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'user'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '246170de0c5a4298a8420d907b9c18d5'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'method_used'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '248cf8698be04090b7c1766ce19644fd'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'scenario'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '25a59632610e405f98a9acf91cc81ab6'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'stakeholder'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '27967a55c3d746429a3e11030fcbccea'
                        key: {
                            name: 'x_1046545_pairwise_scenario'
                            element: 'state'
                            value: 'locked'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '2a83b36361eb434b83b0e732e1ab217f'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'context'
                            value: 'criterion'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '2c4628da85894792809e314f0559eb86'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                            element: 'direct_rating'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '2c8e0bde9c8e4f6bbbef5bd51360ab29'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'synthesis_mode'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '2d3c4ae7f35f475a963a2119c409be1e'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'user'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '2f95de0a678545f8b9b1c4a7356802ee'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'item_type'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '32f796832c1545f9a428323c79a7c68e'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'method_used'
                            value: 'rgmm'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '33d7efdc561849fc98943cb73475fd04'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'tbm_layer'
                            value: 'tower'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: '3444dad467dd426bb3a2e8de3e837007'
                        key: {
                            name: 'x_1046545_pairwise_scenario'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '346c4f30ef3d49f1a05602b2ca5fb80f'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'parent_criterion'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '35837589f6af4b24b58b76f054252039'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'method_used'
                            value: 'bwm_linear'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '35d8c6dd81b2489d85574859e6c1b0ef'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'description'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '366f963ea8b94273b9434561570120cf'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '38bdaf734e2648edac691cbb1dbd1fef'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'goal_statement'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '3b9ba1a0929a40648dc6b600ea646503'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'cost_estimate'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '3d5fb4b2a076401399124edee9e9f0da'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'result_summary_json'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '3e4eeffc31b848dda32d530cf97c8fd3'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'consistency_ratio'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '3e5819523be94c319e694c7902341070'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'context'
                            value: 'alternative'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '3e8a636493a748e7a4f0a23bbb9f34ca'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'item_type'
                            value: 'criterion'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '3f6e223daf2f400e87e13dcde76cc3aa'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'method'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '3fea285435eb4bc2bccafb413ee66f2a'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '4272702026544c8b91f48acdaad626e8'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'decision'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '4388065a92324649b57e6a7f8e4ee504'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'max_value'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '44dfb27a2b8c426cbb2fbd31426ff1fd'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'iterations'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '451d419bb69747478c2be047270da41e'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'item_type'
                            value: 'alternative'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '45c88a0ef1474b9dbe0d63364278c15a'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'role'
                            value: 'informed'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '46ac05bf7a584d8eaca281f1aa0e8a0d'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '4723fcfe6f9d4f368ee46ec76f71bd6a'
                        key: {
                            name: 'x_1046545_pairwise_scenario'
                            element: 'state'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '47627d591fb6494cbf1346132ade463c'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'global_weight'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '488ea83467ca487eb948d64a013aa8ea'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: '49969382cfc94aaea445011b447659bf'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '4a0f3d61a7a2473d8a35777be5992259'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '4a5e114b39ea426b8fbb400bf32e756a'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'state'
                            value: 'calculation'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '4a8db1eb9a2a437ca96e11a41ba77eaa'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'item_type'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '4ad8588dc6074dd8b7022e27a8a589b5'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'tbm_solution'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '4c859045b3084da9b56f3047851e7a77'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'invite_state'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '4cd0cb81059d4de6b2bfb8bbc6842f9b'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'local_weight'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '4d9e932c69dc42d286febd5337f6ec6c'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'invite_state'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '4f9d1b23247c444fbb13f50cc06dfc28'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'cost_estimate'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '4fbd7a00e22444c89d85ec3d67183e27'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'synthesis_mode'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '4feffeef87db49ab8c4c9ca30a4f7b3f'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'decision'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: '52ccbeee5ffc4301bf6a615012848955'
                        key: {
                            name: 'x_1046545_pairwise_scenario'
                        }
                    },
                    {
                        table: 'sys_user_role'
                        id: '55637b44b698470fa77cffbab4e4d49b'
                        key: {
                            name: 'x_1046545_pairwise.viewer'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '55e758cf67d549f6b6277bf580d0d691'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'status'
                            value: 'proposed'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '567c4fe48df4496f8450bd319e8ff867'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'max_value'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '582701e31fe34365aef25c435e23e47c'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'description'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '58a51ede07ad47c1bb6e39936f69301c'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'invite_state'
                            value: 'invited'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '58f389740d1744c89a236d1b33b06f7c'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                            element: 'stakeholder'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '5916f27bad934ce9bd2473b5ec98ee80'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'parent'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '5cf3fcddc62e4af3901a8a7f9ae57c4a'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                            element: 'saaty_value'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '5d17ec056c474c5fba6ef44342284339'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'weight'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '5d82d24e67884e2d9cb0d665ccba3b55'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'input_distribution_json'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '5fcbbb8a3ae9445597f3035691d6c0bc'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'scenario'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '60b6f5eef2d74aed99f35123582c2427'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'display_order'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '61a9c5c9605a4903bc47822f01714ffb'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'parent_criterion'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '61d88229615f4b46baa1e1f3e9d7c17e'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'active_scenario'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '62cf2f2b03f64186b4e194f52c719312'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'invite_state'
                            value: 'voted'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '62d23617685549a9acb9aa874410f772'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'input_distribution_json'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '63c096e47f494935b0b88a5a51eb93c2'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: '64cccd4352574b71bdf27951af35baca'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '64f2ac40148c40a18e30de97d155fc9d'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'role'
                            value: 'expert'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '659c759b3ea74a88be6d4586cde97972'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'state'
                            value: 'archived'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '678d55aab9604b46b8be0bf026a285ad'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'decision'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '67e8e33e03044dd08a0e867078a56160'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'description'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '6834c6848a01481e80456162e2c5d15e'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'measurement_scale'
                            value: 'pairwise'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '68a29c67a6744609af22ff9204bf2a1c'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'active_scenario'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '68b5befe85ca420caeb2db588b4211f6'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'portfolio'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: '68c8e661c35a475595afe367dc95725a'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                        }
                    },
                    {
                        table: 'sys_number'
                        id: '6a4652abde8247d5801264103fd265a6'
                        key: {
                            category: 'x_1046545_pairwise_decision'
                            prefix: 'DEC'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '6e5bf3775734487daaa58db8c36fe410'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                            element: 'comment'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '6e90ac3e72934a659416952bb438fc6b'
                        key: {
                            name: 'x_1046545_pairwise_scenario'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '6fb3e602f9a94e18832a2a49449fe706'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'scenario'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '6fc77c8ad48b467696650eb3d9a010e5'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                            element: 'comparison'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '7000ee0f36484a87add8e09712285519'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'measurement_scale'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '709a9761838141bab5ebf9b1f873c111'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                            element: 'saaty_value'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '72c229bd183541a098baa0a70fa7d448'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'name'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '73eb91334c444c13badc8ff7c13aca48'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                            element: 'submitted_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '7414a244d3c044ab9b49c5b265d2daf4'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '76de975decb64f0397a872cd76b04d3a'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'method'
                            value: 'bwm'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '779889648dfd48e5bcde6bb7204b3065'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'description'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '77fa7e4a14234e32871c3ffa1b287314'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'method'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '78b77e65cbb74afda17d1350d38bd68f'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'method'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '79300f9b528c4352a13f2c6b8a1ee6c2'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'method_used'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '79ac97fa105a4bf2851f8b2d1e86d07c'
                        key: {
                            name: 'x_1046545_pairwise_scenario'
                            element: 'state'
                            value: 'draft'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '7b23eeb0d0c0404b85f744cf8e53679c'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '7e434157597142eb9c2cf677614f200f'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'tbm_solution'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '7eaed839f0a14b0b870672a3bf737a55'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'tbm_layer'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '7ff14c8c669d4e3887879e4d0da51802'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'state'
                            value: 'draft'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: '8089beed4ff44e60a814dd2f3bff3d99'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '815a576cdc4c425ca37ace32cad0bb6f'
                        key: {
                            name: 'x_1046545_pairwise_scenario'
                            element: 'state'
                            value: 'archived'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '815e7b27affe4f949861c071e42f6767'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'status'
                            value: 'in_scope'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '8178d949060147fe93df20c7f4b7c5ef'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'tbm_layer'
                            value: 'business'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '8289ed32d3314b708bbc39fdf5167d21'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'owner'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '83128dad6aa8406095c1e7c1afe224c5'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'global_weight'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '84c23d1e4d6f4fe49b83a822de72a563'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'state'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '84d1f9a322d445c5b41841ebe610ddd0'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'rank_reversal_count'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '851e738d59fe470fa37711b67abc3af5'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'status'
                            value: 'eliminated'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '86f7d3f9cbb74509ab8105c47a28e3b4'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'invite_state'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '895c8c5517314ddfaaa880853b3e1ad3'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'tbm_layer'
                            value: 'cost_pool'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '8abbcc9af7ff4fa59d474c4f4b36734c'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'tbm_layer'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '8c0c0a97a43a4633a1937ab0268999d8'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'rank'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '8c59d3836c5f4ad29914afc31291310b'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                            element: 'alternative'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '8d1cfc9f6fb64c3a953c84dcc13c4f27'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'min_value'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: '8d2bd52a93e1443b8eb5ce5a2610ac1d'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '8dfbf300dc10418c9f760e1c617c23de'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'portfolio'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '8e45d85ad2194a55b494459416435fce'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'decision'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '8eb4892c21764b96b5d9c725c036f2e7'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'measurement_scale'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: '8fa158ba0d0a4951bfd28a915425330b'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '8fe10ce4da38402ab625d332e106433d'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'rank_reversal_count'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '9000421bb3934f6897be7f23d51b5245'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '9176394390b1482a97884f01452cd67f'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'status'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '91a0863676cf49c8bb41954c195c7ea3'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'decision'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '92587533f95647b89db46b1a15d1d1b2'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'consistency_ratio'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '92d2e5c97b884882ab6879a615109828'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'type'
                            value: 'risk'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '93ac6ffb17f040eaa4706f3fe71f0380'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'role'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '95354de983974894b155227bd886794b'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                            element: 'direct_rating'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '9a46dc36465b49ab9a70be575280c918'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'invite_state'
                            value: 'pending'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '9aa6741282a14ffa85126e09887082dd'
                        key: {
                            name: 'x_1046545_pairwise_scenario'
                            element: 'name'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '9cdfbbdc41f34449a4e895d43ab29fb1'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'decision'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '9cefec4d00434f229feb5f36cd49938b'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'name'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '9cf91295267047fcb041fcf3d4d12d72'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                            element: 'comparison'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '9d90c7b7b6054045bd2025ffb4b6bdc9'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'tbm_layer'
                            value: 'solution'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '9dc0e9a04fc04e94aaccd0f1b416c614'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'ref_table'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '9edcaca3a76a41d194f7a0248c481183'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'state'
                            value: 'review'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '9f4004c226ec4bd8afe81f95bc2a24e2'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'synthesis_mode'
                            value: 'ideal'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'a2318eb8a5ca41118ed1c9f66a72e3ef'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'decision'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'a2aeaefbca0745ae97f4a2c531d50b3a'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'item_a'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'a37929c91d5d4601bb42563c1b94b6ad'
                        key: {
                            name: 'x_1046545_pairwise_scenario'
                            element: 'state'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: 'a3dacaaaafcd4eea8776cc27beb3c85c'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'role'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: 'a5034c01e4884b93a905df703cc8c4da'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'a56c30361f10484aae17b150839bae8e'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'method_used'
                            value: 'rgmm_fallback'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'a6f1a1b285bf4e2bbfabfdb03f7f7d71'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: 'a7968bad6dac4676961c94607d4d43fd'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'a7db09607a4143209be5fc4ae971e53f'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'item_b'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'a82a427aae874df8bde6c0f439399c89'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'ref_record'
                            language: 'en'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: 'aa9a0f057f7648b98c91d8460cbf3436'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'abb0d2a4c50940eb9352eac3f6b9f3a6'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'ac2950c00d044e8a8d1393801c88c5c0'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'rank'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'ac2faf7745e34514920ba10751f40a28'
                        key: {
                            name: 'x_1046545_pairwise_scenario'
                            element: 'state'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'ad84df39548a4330a61a5289f57b3c1b'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'type'
                            value: 'one_at_a_time'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'addaa9432dd04cdca8c06dace9494a7d'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'description'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'af95ad36e2c845fab462bbafea946368'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'invite_token'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'b1ca787b2d3b4d5bbfe044c95618c56e'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'owner'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'b1d48696454d462d87b64b27b1e3f87d'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'b3d06e8974264fe5b2af30f13b9e235c'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'result_summary_json'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'b6d2303822b74a7aa617ed338019a071'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'b708226defca4e1098f5b8818130eead'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'type'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'b868949ab0a54cbdaba871b1ba43ef98'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'measurement_scale'
                            value: 'utility_function'
                        }
                    },
                    {
                        table: 'sp_page'
                        id: 'b9fa182af8c74e2ca1f723a79c82e946'
                        key: {
                            id: 'vote'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'ba998b2f291942db82d128c98045863e'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'decision'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'bb5090a080334bd1bcd363ed940e0fbd'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'status'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'bbe0923461ff4a89a8e6c48e120c05e0'
                        key: {
                            name: 'x_1046545_pairwise_scenario'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'bc7afd27b10d4e58b36b16b2472795de'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'saaty_value'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'be93d72f58db40509c7722ffde0c7f46'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'display_order'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'bf8266d523344e51ba5144703961298f'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'min_value'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'c01144568b0e4f6c8c2d3b66410fd659'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'email_override'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'c04f3f6b13254052a70d7167cc05975a'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'computed_at'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'c1db6cb597044ed4bdf4372189557eda'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'decision'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'c3befdab3a744ae098a9de497fe6fb9d'
                        key: {
                            name: 'x_1046545_pairwise_scenario'
                            element: 'base_scenario'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'c457aac5004b4e59819b31277738e1fa'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'status'
                            value: 'selected'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'c50517592a6445ad9e0c7f3e2d512e3f'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'name'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'c569bf533cc347de91ab1521fb76668e'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'invite_state'
                            value: 'accepted'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'c603ed7d67da4c6cab3f82d5a6be5fa9'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'decision'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'c79b8b5d64c84ae4a5765527cf07b2b2'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                            element: 'submitted_at'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'c8099d16e633466db5592fc419819196'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'stakeholder'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'c9774e11ad864f4b8eb360d077e9538b'
                        key: {
                            name: 'x_1046545_pairwise_scenario'
                            element: 'decision'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'ca1922b88f69414280b4d9948bc346a9'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'deadline'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'cac2f50b7d6947dcad7a7fe8d0448df9'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'description'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'cb541604e374475780cfa63acab94270'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'computed_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'cba7f2084cd1446e88a5b3d145491b09'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'cc3ca524e9a949d580a5a4b9344bd66a'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'type'
                            value: 'benefit'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'cce7fdce4d6540fbb28f9cc2f4bbd8fe'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'measurement_scale'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'cd472b6f44394684a523b1f957ebb80a'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'computed_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'ce4f79b795df4a06bf430021482b2e66'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'role'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'cf077b5c87e1437ba071dfbc101a28d3'
                        key: {
                            name: 'x_1046545_pairwise_scenario'
                            element: 'overrides_json'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'cff2b93e7bab431e8610c2f85c29c4cd'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'context'
                            language: 'en'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: 'd089187061dc4a63991993a70b393fb6'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'd3794cb1c19c40a195ac42aca4c1819f'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'type'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'd4506011edbe4d25ab006572e17dea88'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'state'
                            value: 'elicitation'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: 'd46d6e61d1a046e7b004136d0cac8785'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: 'd480304339204ef098543cb88cfe1373'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'method_used'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'd6e8533cacd0462d8f069d80b7f83ff5'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                            element: 'alternative'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'd702b187f6ab474ab11381c2a48116d4'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'method'
                            value: 'direct_rating'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'd7aa89cf674e468da107b013477c2435'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'context'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'd8ccf93b98b64af1a0ca98ca1bc9e9d5'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'state'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'd948b06f37244a77bc32fc8d19c50b37'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'method'
                            value: 'ahp'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'd955bba63b49463b882b00e10e3a8e4c'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'ref_table'
                        }
                    },
                    {
                        table: 'sp_page'
                        id: 'daf8ead3dc3648638636e889d72ec766'
                        key: {
                            id: 'pairwise_home'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'ddf45ef1ae494e1e8525a06484029815'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'invite_state'
                            value: 'declined'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'ded9237848444202b7234bfe28f26dd0'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                            element: 'criterion'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'e1068e0063ff4389b573393d4a04e36b'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'parent'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: 'e2942dbfb51b48c8bc3f6f1e2e215ce0'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'type'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'e3382e42b37a4c2783919c7ac009d5b6'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'role'
                            value: 'decider'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'e36095b4d3184af8bc703eef15d13baf'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'name'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'e616ef6d3c2043a68ba8ff2fd13be7c5'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'scenario'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'e6a46d64386642a9b6379075be48c202'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'status'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'e8cbc353897f4948a55ec105f0b7890f'
                        key: {
                            name: 'x_1046545_pairwise_vote'
                            element: 'comment'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'e92b0f514bb447f6b2db5004373c7d96'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'decision'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'ea42163632be473e9d25b41ef1b79c5c'
                        key: {
                            name: 'x_1046545_pairwise_stakeholder'
                            element: 'weight'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'eab67b2197e24689aa6770977eab8bbe'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'state'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'eb008aaad79f4b768bd2e1fd760629b1'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'type'
                            value: 'enabler'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'ed4b9c9076a343f4b45358e8ff569c75'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'deadline'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'edae2a3f4bf64f31a208d5848be9ea65'
                        key: {
                            name: 'x_1046545_pairwise_alternative'
                            element: 'ref_record'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: 'ef19a75d901a4926b134f29758610619'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'f24f02f205464e6095e6cb9a895f1539'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'item_sys_id'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'f38f9ce3781845a1836863413556e205'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'scenario'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'f48cc5501d814b498645056f8f46e1b9'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'method'
                            value: 'hybrid'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'f565543f005442ebaca69dab08a40ee8'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'local_weight'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'f6275b852a434174b1cf242fa7612cbf'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                            element: 'method_used'
                            value: 'direct'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: 'f66d2644d500453f83b5111371d72cf3'
                        key: {
                            name: 'x_1046545_pairwise_criterion'
                            element: 'type'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'f8b77b26820f44cbbab077d393139938'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'type'
                            value: 'monte_carlo'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'f91eb1a529fc4f4cb725f0588c70d0d1'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'name'
                        }
                    },
                    {
                        table: 'sp_page'
                        id: 'fa24de3f07ca40f8bb0ce085957ce4c4'
                        key: {
                            id: 'decision-summary'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'fba2a0f9a8d1499f880887f40fa71496'
                        key: {
                            name: 'x_1046545_pairwise_comparison'
                            element: 'item_b'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'fc990284a2564f5fba5ad574490e4209'
                        key: {
                            name: 'x_1046545_pairwise_sensitivity'
                            element: 'computed_at'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: 'fca4533c1cbd48e3874c181abd88dba3'
                        key: {
                            name: 'x_1046545_pairwise_weight_result'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'fe13569c4a414af6a7229b975e9a3cb6'
                        key: {
                            name: 'x_1046545_pairwise_decision'
                            element: 'state'
                            value: 'decided'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'fe6d31dd1a2b45acb62e1e7724a31059'
                        key: {
                            name: 'x_1046545_pairwise_scenario'
                            element: 'name'
                        }
                    },
                ]
            }
        }
    }
}
