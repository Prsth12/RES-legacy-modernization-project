/**
 * Reentry Application module
 *
 * Reentry use AngularUI Router to manage routing and views
 * Each view are defined as state.
 * Initial there are written state for all view in theme.
 *
 */
function config($stateProvider, $urlRouterProvider, $ocLazyLoadProvider, IdleProvider, KeepaliveProvider, $httpProvider) {

    // Configure Idle settings
    IdleProvider.idle(1800); // in seconds
    //IdleProvider.timeout(120); // in seconds
    KeepaliveProvider.interval(1200);

    //$urlRouterProvider.otherwise("/dashboards/dashboard_1");
    $urlRouterProvider.otherwise("/landing");

    $ocLazyLoadProvider.config({
        // Set to true if you want to see what and when is dynamically loaded
        debug: false
    });

    $stateProvider
        .state('upgradeplan', {
            url: "/upgradeplan",
            templateUrl: "views/upgradeplan.html",
            module: 'public',
            data: { pageTitle: 'Upgrade Plan', specialClass: 'gray-bg' }

        })
        .state('dashboards', {
            abstract: true,
            url: "/dashboards",
            templateUrl: "views/common/content.html",
            module  :'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        },
                        {
                            insertBefore: '#loadBefore',
                            serie: true,
                            files: ['js/plugins/moment/moment.min.js','css/plugins/fullcalendar/fullcalendar.css', 'js/plugins/fullcalendar/fullcalendar.min.js']
                        },
                        {
                            name: 'ui.calendar',
                            files: ['js/plugins/fullcalendar/calendar.js']
                        },
                        {
                            name: 'ui.sortable',
                            files: ['js/plugins/ui-sortable/sortable.js']
                        },
                        {
                            files: ['css/plugins/steps/jquery.steps.css']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        },
                        {
                            name: 'ui.select',
                            files: ['js/plugins/ui-select/select.min.js', 'css/plugins/ui-select/select.min.css']
                        }
                    ]);
                }
            }
        })
        .state('dashboards.dashboard_settings', {
            url: "/dashboard_settings",
            templateUrl: "views/settings/dashboard_settings.html",
            controller: 'settingsCtrl',
            data: { pageTitle: 'Dashboard Settings'},
            module: 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/settingsctrl.js']
                        }
                    ]);
                }
            }
        })
        .state('dashboards.dashboard_1', {
            url: "/dashboard",
            templateUrl: "views/dashboard.html",
            controller : 'DashboardHighChartCtrl',
            module  :'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/dashboardctrl.js','js/controllers/calendarctrl.js']
                        },
                        {
                            name: 'ui.checkbox',
                            files: ['js/bootstrap/angular-bootstrap-checkbox.js']
                        }
                    ]);
                }
            }
        })
        .state('dashboards.calendar',{
            url: "/calendar",
            controller: 'CalendarCtrl',
            templateUrl: "views/calendar.html",
            data: { pageTitle: 'Calendar' },
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/calendarctrl.js']
                        },
                        {
                            insertBefore: '#loadBefore',
                            serie: true,
                            files: ['js/plugins/moment/moment.min.js','css/plugins/fullcalendar/fullcalendar.css', 'js/plugins/fullcalendar/fullcalendar.min.js']
                        },
                        {
                            name: 'ui.calendar',
                            files: ['js/plugins/fullcalendar/calendar.js']
                        }

                    ]);
                }
            }
        })
        .state('users', {
            abstract: true,
            url: "/users",
            controller: 'UsersCtrl',
            templateUrl: "views/common/content.html",
            data: { pageTitle: 'Users' },
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/userctrl.js']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        }
                    ]);
                }
            }
        })
        .state('users.profile', {
            url: "/view_profile",
            templateUrl: "views/profile.html",
            module : 'private',
            data: { pageTitle: 'View Profile' }
        })
        .state('users.edit_profile', {
            url: "/edit_profile",
            templateUrl: "views/edit_profile.html",
            module : 'private',
            data: { pageTitle: 'Edit Profile' }
        })
        .state('users.two_factor', {
            url: "/two_factor",
            templateUrl: "views/two_factor.html",
            module: 'private',
            data: { pageTitle: 'Two Factor Auth' }
        })
        .state('administration', {
            abstract: true,
            url: "/administration",
            templateUrl: "views/common/content.html",
            controller: 'AdminCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/adminctrl.js']
                        },
                        {
                            name: 'datePicker',
                            files: ['css/plugins/datapicker/angular-datapicker.css','js/plugins/datapicker/angular-datepicker.js']
                        },
                        {
                            serie: true,
                            files: ['js/plugins/moment/moment.min.js', 'js/plugins/daterangepicker/daterangepicker.js', 'css/plugins/daterangepicker/daterangepicker-bs3.css']
                        },
                        {
                            name: 'daterangepicker',
                            files: ['js/plugins/daterangepicker/angular-daterangepicker.js']
                        },
                        {
                            name: 'ui.sortable',
                            files: ['js/plugins/ui-sortable/sortable.js']
                        },
                        {
                            files: ['css/plugins/steps/jquery.steps.css']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        },
                        {
                            name: 'ui.select',
                            files: ['js/plugins/ui-select/select.min.js', 'css/plugins/ui-select/select.min.css']
                        },
                        {
                            files: ['https://js.braintreegateway.com/web/dropin/1.6.1/js/dropin.min.js']
                        }
                    ]);
                }
            }
        })
        .state('administration.billing', {
            url: "/billing",
            templateUrl: "views/billing.html",
            data: {pageTitle: 'Billing'},
            module : 'private'
        })
        .state('administration.manage_subscription', {
            url: "/manage_subscription",
            templateUrl: "views/manage_subscription.html",
            data: {pageTitle: 'Subscription'},
            module : 'private'
        })
        .state('administration.paymentmethods', {
            url: "/paymentmethods",
            templateUrl: "views/paymentmethods.html",
            data: {pageTitle: 'Payment Methods'},
            module : 'private'
        })
        .state('administration.add_nonpaying_users', {
            url: "/add_nonpaying_users",
            templateUrl: "views/add_nonpaying_users.html",
            data: {pageTitle: 'Non Account User'},
            module : 'private'
        })
        .state('administration.view_user', {
            url: "/view_user",
            templateUrl: "views/view_user.html",
            data: {pageTitle: 'View User'},
            module : 'private'
        })
        .state('administration.add_user', {
            url: "/add_user",
            templateUrl: "views/add_user.html",
            data: {pageTitle: 'Add User'},
            module : 'private'
        })
        .state('administration.edit_user', {
            url: "/edit_user",
            templateUrl: "views/edit_user.html",
            data: {pageTitle: 'Edit User'},
            module : 'private'
        })
        .state('administration.view_roles', {
            url: "/view_roles",
            templateUrl: "views/view_roles.html",
            data: {pageTitle: 'View Roles'},
            module : 'private'
        })
        .state('administration.add_role', {
            url: "/add_role",
            templateUrl: "views/add_role.html",
            data: {pageTitle: 'Add Role'},
            module : 'private'
        })
        .state('administration.edit_role', {
            url: "/edit_role",
            templateUrl: "views/edit_role.html",
            data: {pageTitle: 'Edit Role'},
            module : 'private'
        })
        .state('administration.view_reports_userauditlog', {
            url: "/view_reports_userauditlog",
            templateUrl: "views/view_reports_userauditlog.html",
            data: { pageTitle: 'View User Audit Log Reports' },
            module: 'private'
        })
        .state('administration.view_reports_userworklog', {
            url: "/view_reports_userworklog",
            templateUrl: "views/view_reports_userworklog.html",
            data: { pageTitle: 'View User Work Log' },
            module: 'private'
        })
        .state('administration.settings', {
            url: "/settings",
            templateUrl: "views/settings/settings.html",
            controller: 'settingsCtrl',
            data: { pageTitle: 'Administration Settings'},
            module: 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/settingsctrl.js']
                        }
                    ]);
                }
            }
        })
        .state('administration.race', {
            url: '/race',
            templateUrl: 'views/lookups/races.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Races Settings' },
            module : 'private'
        })
        .state('administration.states', {
            url: '/state',
            templateUrl: 'views/lookups/states.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'State Settings' },
            module : 'private'
        })
        .state('administration.supervisor', {
            url: '/supervisor',
            templateUrl: 'views/lookups/supervisor.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Supervisor Settings' },
            module : 'private'
        })
        .state('administration.marital_status', {
            url: '/marital_status',
            templateUrl: 'views/lookups/marital_status.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Marital Status Settings' },
            module : 'private'
        })
        .state('administration.immediate_direct_service', {
            url: '/immediate_direct_service',
            templateUrl: 'views/lookups/immediate_direct_service.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Immediate Direct Service' },
            module : 'private'
        }).state('administration.gender', {
            url: '/gender',
            templateUrl: 'views/lookups/gender.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Gender Settings' },
            module : 'private'
        })
        .state('administration.residence_type', {
            url: '/residence_type',
            templateUrl: 'views/lookups/residence_type.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Type Of Residence Settings' },
            module : 'private'
        })
        .state('administration.crime_of_conviction', {
            url: '/crime_of_conviction',
            templateUrl: 'views/lookups/crime_of_conviction.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Crime Of Conviction Settings' },
            module : 'private'
        })
        .state('administration.native_language', {
            url: '/native_language',
            templateUrl: 'views/lookups/native_language.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Native Language Settings' },
            module : 'private'
        })
        .state('administration.assignment_status', {
            url: '/assignment_status',
            templateUrl: 'views/lookups/assignment_status.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Assignment Status Settings' },
            module : 'private'
        })
        .state('administration.assessment_frequency', {
            url: '/assessment_frequency',
            templateUrl: 'views/lookups/assessment_frequency.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Assessment Frequency Settings' },
            module : 'private'
        })
        .state('administration.employment_type', {
            url: '/employment_type',
            templateUrl: 'views/lookups/employment_type.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Employment Type Settings' },
            module : 'private'
        })
        .state('administration.jobcode', {
            url: '/jobcode',
            templateUrl: 'views/lookups/jobcode.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Job Code Settings' },
            module : 'private'
        })
        .state('administration.programname', {
            url: '/programname',
            templateUrl: 'views/lookups/programname.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Service Type Settings' },
            module : 'private'
        })
        .state('administration.internalprogramname', {
            url: '/internalprogramname',
            templateUrl: 'views/lookups/internalprogramname.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Pre-Admit Service Type Settings' },
            module : 'private'
        })
        .state('administration.initiativelookup', {
            url: '/initiativelookup',
            templateUrl: 'views/lookups/initiativelookup.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Initiative Lookup Settings' },
            module : 'private'
        })
        .state('administration.employer', {
            url: '/employer',
            templateUrl: 'views/lookups/employer.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Employer Name Settings' },
            module : 'private'
        })
        .state('administration.insurancecarrier', {
            url: '/insurancecarrier',
            templateUrl: 'views/lookups/insurancecarrier.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Insurance Carrier Settings' },
            module : 'private'
        })
        .state('administration.goals', {
            url: '/goals',
            templateUrl: 'views/lookups/goals.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Goals' },
            module : 'private'
        })
        .state('administration.grant_donation_sources', {
            url: '/grant_donation_sources',
            templateUrl: 'views/lookups/grant_donation_sources.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Grant and Donations Sources Settings' },
            module : 'private'
        })
        .state('administration.reason_for_placement', {
            url: '/reason_for_placement',
            templateUrl: 'views/lookups/reason_for_placement.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Reason for Placement Settings' },
            module : 'private'
        })
        .state('administration.region', {
            url: '/region',
            templateUrl: 'views/lookups/region.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Region Settings' },
            module : 'private'
        })
        .state('administration.religion', {
            url: '/religion',
            templateUrl: 'views/lookups/religion.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Religion Settings' },
            module : 'private'
        })
        .state('administration.referral_source', {
            url: '/referral_source',
            templateUrl: 'views/lookups/referral_source.html',
            controller: 'AdminCtrl',
            data: { pageTitle: 'Referral Source Settings' },
            module : 'private'
        })
        .state('administration.skills_set', {
            url: '/skills_set',
            templateUrl: 'views/lookups/skills_set.html',
            controller: 'AdminCtrl',
            data: {pageTitle: 'Skills Set Settings'},
            module: 'private'
        })
        .state('administration.adhoc_services', {
            url: '/adhoc_services',
            templateUrl: 'views/lookups/adhoc_services.html',
            controller: 'AdminCtrl',
            data: {pageTitle: 'Adhoc Services Settings'},
            module: 'private'
        })

        .state('participants', {
            abstract: true,
            url: "/participants",
            templateUrl: "views/common/content.html",
            controller : 'participantCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participantctrl.js']
                        },
                        {
                            name: 'datePicker',
                            files: ['css/plugins/datapicker/angular-datapicker.css','js/plugins/datapicker/angular-datepicker.js']
                        },
                        {
                            serie: true,
                            files: ['js/plugins/moment/moment.min.js', 'js/plugins/daterangepicker/daterangepicker.js', 'css/plugins/daterangepicker/daterangepicker-bs3.css']
                        },
                        {
                            name: 'daterangepicker',
                            files: ['js/plugins/daterangepicker/angular-daterangepicker.js']
                        },
                        {
                            name: 'ui.sortable',
                            files: ['js/plugins/ui-sortable/sortable.js']
                        },
                        {
                            files: ['css/plugins/steps/jquery.steps.css']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        },
                        {
                            name: 'ui.select',
                            files: ['js/plugins/ui-select/select.min.js', 'css/plugins/ui-select/select.min.css']
                        }
                    ]);
                }
            }
        })
        .state('participants.view_participants', {
            url: "/view_participants",
            templateUrl: "views/view_participants.html",
            data: { pageTitle: 'View Clients' },
            module : 'private'
        })
        .state('participants.add_new_participant', {
            url: "/add_new_participant",
            templateUrl: "views/add_new_participant.html",
            data: { pageTitle: 'Add New Client' },
            module : 'private'
        })
        .state('participants.import_participants', {
            url: '/import_participants',
            templateUrl: 'views/import_participants.html',
            data: { pageTitle: 'Upload Clients' },
            controller: 'participantImportCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_importctrl.js']
                        }
                    ]);
                }
            }
        })
        .state('participants.edit_participant', {
            url: "/edit_participant",
            templateUrl: "views/edit_participant.html",
            data: { pageTitle: 'Edit Client' },
            module : 'private'
        })
        .state('participants.view_participant', {
            url: "/view_participant",
            templateUrl: "views/view_participant.html",
            data: { pageTitle: 'View Client' },
            module : 'private'
        })
        .state('participants.participant_addresses', {
            url: "/participant_addresses/:participantID",
            templateUrl: "views/participant_addresses.html",
            data: { pageTitle: 'Client Residential Information' },
            controller: 'participantAddressCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_addrctrl.js']
                        }
                    ]);
                }
            }
        })
        .state('participants.participant_education', {
            url: "/participant_education/:participantID",
            templateUrl: "views/participant_education.html",
            data: { pageTitle: 'Client Education' },
            controller: 'participantEducationCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_eductrl.js']
                        }
                    ]);
                }
            }
        })
        .state('participants.participant_employment', {
            url: "/participant_employment/:participantID",
            templateUrl: "views/participant_employment.html",
            data: { pageTitle: 'Client Employment' },
            controller: 'participantEmploymentCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_employctrl.js']
                        }
                    ]);
                }
            }
        })
        .state('participants.participant_health', {
            url: "/participant_health/:participantID",
            templateUrl: "views/participant_health.html",
            data: { pageTitle: 'Client Medical And Mental Health' },
            controller: 'participantHealthCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_healthctrl.js']
                        }
                    ]);
                }
            }
        })
        .state('participants.participant_criminaljustice', {
            url: "/participant_criminaljustice/:participantID",
            templateUrl: "views/participant_criminaljustice.html",
            data: { pageTitle: 'Client Criminal Justice' },
            controller: 'participantCriminalJusticeCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_criminaljusctrl.js']
                        }
                    ]);
                }
            }
        })
        .state('participants.participant_prerelease', {
            url: "/participant_prerelease/:participantID",
            templateUrl: "views/participant_prerelease.html",
            data: { pageTitle: 'Client Pre-release Home Plan' },
            controller: 'participantPreReleaseCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_prereleasectrl.js']
                        }
                    ]);
                }
            }
        })
        .state('participants.new_participant_demographics', {
            url: "/new_participant_demographics/:participantID",
            templateUrl: "views/new_participant_demographics.html",
            data: { pageTitle: 'Client New Demographic Inforamtion' },
            controller: 'participantCustomCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_custom.js']
                        }
                    ]);
                }
            }
        })
        .state('participants.participant_emp_edu_public_assistance', {
            url: "/participant_emp_edu_public_assistance/:participantID",
            templateUrl: "views/participant_emp_edu_public_assistance.html",
            data: { pageTitle: 'Client Employment Education Public Assistance' },
            controller: 'participantCustomCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_custom.js']
                        }
                    ]);
                }
            }
        })
        .state('participants.participant_emp_edu_credentials', {
            url: "/participant_emp_edu_credentials/:participantID",
            templateUrl: "views/participant_emp_edu_credentials.html",
            data: { pageTitle: 'Client Employment Education Credentials' },
            controller: 'participantCustomCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_custom.js']
                        }
                    ]);
                }
            }
        })
        .state('participants.participant_wioa_criminaljustice', {
            url: "/participant_wioa_criminaljustice/:participantID",
            templateUrl: "views/participant_wioa_criminaljustice.html",
            data: { pageTitle: 'Client WIOA Criminal Justice Information' },
            controller: 'participantCustomCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_custom.js']
                        }
                    ]);
                }
            }
        })
        .state('participants.participant_core_services', {
            url: "/participant_core_services/:participantID",
            templateUrl: "views/participant_core_services.html",
            data: { pageTitle: 'Client Core Services' },
            controller: 'participantCustomCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_custom.js']
                        }
                    ]);
                }
            }
        })
        .state('participants.participant_training_services', {
            url: "/participant_training_services/:participantID",
            templateUrl: "views/participant_training_services.html",
            data: { pageTitle: 'Client Training Services' },
            controller: 'participantCustomCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_custom.js']
                        }
                    ]);
                }
            }
        })
        .state('participants.participant_outcomexit', {
            url: "/participant_outcomexit/:participantID",
            templateUrl: "views/participant_outcomexit.html",
            data: { pageTitle: 'Client Outcome Exit' },
            controller: 'participantCustomCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_custom.js']
                        }
                    ]);
                }
            }
        })
        .state('participants.partcipant_followup', {
            url: "/partcipant_followup/:participantID",
            templateUrl: "views/partcipant_followup.html",
            data: { pageTitle: 'Client Followup Details' },
            controller: 'participantCustomCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_custom.js']
                        }
                    ]);
                }
            }
        })
        .state('participants.participant_customassessment', {
            url: "/participant_customassessment/:participantID",
            templateUrl: "views/participant_customassessment.html",
            data: { pageTitle: 'Client Custom Assessments' },
            controller: 'participantCustomCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_custom.js']
                        }
                    ]);
                }
            }
        })
        .state('participants.participant_cbiprogram', {
            url: "/participant_cbiprogram/:participantID",
            templateUrl: "views/participant_cbiprogram.html",
            data: { pageTitle: 'Client CBI Program' },
            controller: 'participantCustomCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_custom.js']
                        }
                    ]);
                }
            }
        })
        .state('participants.participant_liteyouth', {
            url: "/participant_liteyouth/:participantID",
            templateUrl: "views/participant_liteyouth.html",
            data: { pageTitle: 'Client LITE Youth' },
            controller: 'participantCustomCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_custom.js']
                        }
                    ]);
                }
            }
        })
        .state('participants.participant_notes', {
            url: "/participant_notes/:participantID",
            templateUrl: "views/participant_notes.html",
            data: { pageTitle: 'Client Notes' },
            controller: 'participantCustomCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participant_custom.js']
                        }
                    ]);
                }
            }
        })
        .state('cjparticipants', {
            abstract: true,
            url: "/participants",
            templateUrl: "views/common/content.html",
            controller : 'participantCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/participantctrl.js']
                        },
                        {
                            name: 'datePicker',
                            files: ['css/plugins/datapicker/angular-datapicker.css','js/plugins/datapicker/angular-datepicker.js']
                        },
                        {
                            serie: true,
                            files: ['js/plugins/moment/moment.min.js', 'js/plugins/daterangepicker/daterangepicker.js', 'css/plugins/daterangepicker/daterangepicker-bs3.css']
                        },
                        {
                            name: 'daterangepicker',
                            files: ['js/plugins/daterangepicker/angular-daterangepicker.js']
                        },
                        {
                            name: 'ui.sortable',
                            files: ['js/plugins/ui-sortable/sortable.js']
                        },
                        {
                            files: ['css/plugins/steps/jquery.steps.css']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        },
                        {
                            name: 'ui.select',
                            files: ['js/plugins/ui-select/select.min.js', 'css/plugins/ui-select/select.min.css']
                        }
                    ]);
                }
            }
        })
        .state('cjparticipants.microsoft_form', {
            url: "/participant_microsoft_form",
            templateUrl: "views/participant_microsoft_form.html",
            data: { pageTitle: 'Client Form' },
            module : 'private',
        })
        .state('programming', {
            abstract: true,
            url: "/programming",
            templateUrl: "views/common/content.html",
            controller: 'programmingCtrl',
            module: 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/programmingctrl.js']
                        },
                        {
                            name: 'datePicker',
                            files: ['css/plugins/datapicker/angular-datapicker.css','js/plugins/datapicker/angular-datepicker.js']
                        },
                        {
                            serie: true,
                            files: ['js/plugins/moment/moment.min.js', 'js/plugins/daterangepicker/daterangepicker.js', 'css/plugins/daterangepicker/daterangepicker-bs3.css']
                        },
                        {
                            name: 'daterangepicker',
                            files: ['js/plugins/daterangepicker/angular-daterangepicker.js']
                        },
                        {
                            name: 'ui.sortable',
                            files: ['js/plugins/ui-sortable/sortable.js']
                        },
                        {
                            files: ['css/plugins/steps/jquery.steps.css']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        },
                        {
                            name: 'ui.select',
                            files: ['js/plugins/ui-select/select.min.js', 'css/plugins/ui-select/select.min.css']
                        }
                    ]);
                }
            }
        })
        .state('programming.add_new_tasks', {
        url: "/add_new_tasks",
        templateUrl: "views/add_new_tasks.html",
        data: { pageTitle: 'Add Tasks' },
        module: 'private'
        })
        .state('programming.view_inmate_program', {
            url: "/view_inmate_program",
            templateUrl: "views/view_inmate_program.html",
            data: { pageTitle: 'View Pre-Admit Programming' },
            module: 'private'
        })
        .state('programming.add_inmate_program', {
            url: "/add_inmate_program",
            templateUrl: "views/add_inmate_program.html",
            data: { pageTitle: 'Add Pre-Admit Programming' },
            module: 'private'
        })
        .state('programming.add_inmate_program_attachment', {
            url: "/add_inmate_program_attachment",
            templateUrl: "views/add_inmate_program_attachment.html",
            data: { pageTitle: 'Add Pre-Admit Programming Documents' },
            module: 'private'
        })
        .state('programming.edit_inmate_program', {
            url: "/edit_inmate_program",
            templateUrl: "views/edit_inmate_program.html",
            data: { pageTitle: 'Edit Pre-Admit Programming' },
            module: 'private'
        })
        .state('programming.view_inmateprogram_info', {
            url: "/view_inmateprogram_info",
            templateUrl: "views/view_inmateprogram_info.html",
            data: { pageTitle: 'View Pre-Admit Programming Details' },
            module: 'private'
        })
        .state('programming.view_initiatives', {
            url: "/view_initiatives",
            templateUrl: "views/view_initiatives.html",
            data: { pageTitle: 'View Initiatives' },
            module: 'private'
        })
        .state('programming.add_new_initiative', {
            url: "/add_new_initiative",
            templateUrl: "views/add_new_initiative.html",
            data: { pageTitle: 'Add New Initiative' },
            module: 'private'
        })
        .state('programming.add_initiative_attachment', {
            url: "/add_initiative_attachment",
            templateUrl: "views/add_initiative_attachment.html",
            data: { pageTitle: 'Add Initiative Documents' },
            module: 'private'
        })
        .state('programming.edit_initiative', {
            url: "/edit_initiative",
            templateUrl: "views/edit_initiative.html",
            data: { pageTitle: 'Edit Initiative' },
            module: 'private'
        })
        .state('programming.view_initiative', {
            url: "/view_initiative",
            templateUrl: "views/view_initiative.html",
            data: { pageTitle: 'View Initiative' },
            module: 'private'
        })
        .state('programming.view_assignments', {
            url: "/view_assignments",
            templateUrl: "views/view_assignments.html",
            data: { pageTitle: 'View Assignments' },
            module: 'private'
        })
        .state('programming.enroll_participants', {
            url: "/enroll_participants",
            templateUrl: "views/enroll_participants.html",
            data: { pageTitle: 'Enroll Participants' },
            module: 'private'
        })
        .state('programming.edit_assignment', {
            url: "/edit_assignment",
            templateUrl: "views/edit_assignment.html",
            data: { pageTitle: 'Edit Assignment' },
            module: 'private'
        })
        .state('programming.view_assignment', {
            url: "/view_assignment",
            templateUrl: "views/view_assignment.html",
            data: { pageTitle: 'View Assignment' },
            module: 'private'
        })
        .state('programming.view_one_time_event', {
            url: "/view_one_time_events",
            templateUrl: "views/view_one_time_event.html",
            data: { pageTitle: 'View One Time Event' },
            module: 'private'
        })
        .state('programming.view_one_time_events',{
            url: "/view_one_time_event",
            templateUrl: "views/view_one_time_events.html",
            data: { pageTitle: 'View One Time Events'},
            module : 'private'
        })
        .state('programming.add_one_time_event', {
            url: "/add_one_time_event",
            templateUrl: "views/add_one_time_event.html",
            data: { pageTitle: 'Add One Time Event Programming' },
            module: 'private'
        })
        .state('programming.edit_one_time_event',{
            url: "/edit_one_time_event",
            templateUrl: "views/edit_one_time_event.html",
            data: { pageTitle: 'Edit One Time Event'},
            module : 'private'
        })
        .state('programming.participant_adhoc_services', {
            url: "/participant_adhoc_services",
            templateUrl: "views/participant_adhoc_services.html",
            data: { pageTitle: 'Add Services' },
            module: 'private'
        })
        .state('programming.edit_adhoc_services',{
            url: "/edit_adhoc_services",
            templateUrl: "views/edit_adhoc_services.html",
            data: { pageTitle: 'Edit Adhoc Services'},
            module : 'private'
        })
        .state('programming.view_adhoc_services', {
            url: "/view_adhoc_services",
            templateUrl: "views/view_adhoc_services.html",
            data: { pageTitle: 'View Services' },
            module: 'private'
        })
        .state('programming.view_adhoc_service', {
            url: "/view_adhoc_service",
            templateUrl: "views/view_adhoc_service.html",
            data: { pageTitle: 'View Adhoc Service' },
            module: 'private'
        })
        .state('programming.attendance', {
            url: "/attendance",
            templateUrl: "views/attendance.html",
            data: { pageTitle: 'Attendance' },
            module: 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/plugins/footable/footable.all.min.js', 'css/plugins/footable/footable.core.css']
                        },
                        {
                            name: 'ui.footable',
                            files: ['js/plugins/footable/angular-footable.js']
                        }
                    ]);
                }
            }
        })
        .state('programming.view_attendances', {
            url: "/view_attendances",
            templateUrl: "views/view_attendances.html",
            data: { pageTitle: 'View Attendances' },
            module: 'private'
        })
        .state('programming.edit_attendance', {
            url: "/edit_attendance",
            templateUrl: "views/edit_attendance.html",
            data: { pageTitle: 'Edit Attendance' },
            module: 'private'
        })
        .state('assessments', {
            abstract: true,
            url: "/assessments",
            templateUrl: "views/common/content.html",
            controller : 'assessmentCtrl',
            module: 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/assessmentctrl.js']
                        },
                        {
                            name: 'datePicker',
                            files: ['css/plugins/datapicker/angular-datapicker.css','js/plugins/datapicker/angular-datepicker.js']
                        },
                        {
                            serie: true,
                            files: ['js/plugins/moment/moment.min.js', 'js/plugins/daterangepicker/daterangepicker.js', 'css/plugins/daterangepicker/daterangepicker-bs3.css']
                        },
                        {
                            name: 'daterangepicker',
                            files: ['js/plugins/daterangepicker/angular-daterangepicker.js']
                        },
                        {
                            name: 'ui.sortable',
                            files: ['js/plugins/ui-sortable/sortable.js']
                        },
                        {
                            files: ['css/plugins/steps/jquery.steps.css']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        },
                        {
                            name: 'ui.select',
                            files: ['js/plugins/ui-select/select.min.js', 'css/plugins/ui-select/select.min.css']
                        },
                        {
                            serie: true,
                            name : 'angularjs-gauge',
                            files: ['js/plugins/angulargauge/angularjs-gauge.min.js']
                        },
                        {
                            serie: true,
                            //name: 'highcharts',
                            files: ['js/plugins/highcharts/highcharts.js']
                        },
                        {
                            serie: true,
                            files: ['js/plugins/highcharts/highcharts-more.js']
                        },
                        {
                            serie: true,
                            files: ['js/plugins/highcharts/modules/solid-gauge.js']
                        },
                        {
                            name: 'highcharts-ng',
                            serie: true,
                            files: ['js/plugins/highcharts/highcharts-ng.js']
                        },
                        {
                            serie: true,
                            //name: 'highcharts',
                            files: ['js/plugins/highcharts/highcharts-drilldown.js']
                        },
                        //For PDF generation
                        {
                            serie: true,
                            files: ['js/plugins/highcharts/rgbcolor.js']
                        },
                        {
                            serie: true,
                            files: ['js/plugins/pdfmake/StackBlur.js']
                        },
                        {
                            serie: true,
                            files: ['js/plugins/highcharts/canvg.min.js']
                        },
                        {
                            serie: true,
                            files: ['js/plugins/pdfmake/pdfmake.min.js']
                        },
                        {
                            serie: true,
                            files: ['js/plugins/pdfmake/vfs_fonts.js']
                        }
                    ]);
                }
            }
        })
        .state('assessments.view_reviews', {
            url: "/view_reviews",
            templateUrl: "views/view_reviews.html",
            data: { pageTitle: 'View Reviews' },
            module: 'private'
        })
        .state('assessments.participant_reviews', {
            url: "/participant_reviews",
            templateUrl: "views/participant_reviews.html",
            data: { pageTitle: 'Client Reviews' },
            module: 'private'
        })
        .state('assessments.edit_reviews', {
            url: "/edit_reviews",
            templateUrl: "views/edit_reviews.html",
            data: { pageTitle: 'Edit Reviews' },
            module: 'private'
        })
        .state('assessments.view_assessments', {
            url: "/view_assessments",
            templateUrl: "views/view_assessments.html",
            data: { pageTitle: 'View Assessments' },
            module: 'private'
        })
        .state('assessments.participant_assessment', {
            url: "/participant_assessment",
            templateUrl: "views/participant_assessment.html",
            data: { pageTitle: 'Client Assessment' },
            module: 'private'
        })
        .state('assessments.participant_editassessment', {
            url: "/participant_editassessment",
            templateUrl: "views/participant_editassessment.html",
            data: { pageTitle: 'Client Edit Assessment' },
            module: 'private'
        })
        .state('assessments.participant_viewassessment', {
            url: "/participant_viewassessment",
            templateUrl: "views/participant_viewassessment.html",
            data: { pageTitle: 'Client View Assessment' },
            module: 'private'
        })
        .state('assessments.participant_uricascore', {
            url: "/participant_uricascore",
            templateUrl: "views/participant_uricascore.html",
            data: { pageTitle: 'Client URICA Score' },
            module: 'private'
        })
        .state('assessments.participant_cppascore', {
            url: "/participant_cppascore",
            templateUrl: "views/participant_cppascore.html",
            data: { pageTitle: 'Client CPPA Score' },
            module: 'private'
        })
        .state('assessments.participant_cppagraph', {
            url: "/participant_cppascore",
            templateUrl: "views/participant_viewcppascore.html",
            data: { pageTitle: 'Client CPPA Score' },
            module: 'private'
        })
        .state('assessments.participant_caseplan', {
            url: "/participant_caseplan",
            data: { pageTitle: 'Client Case Plan' },
            module : 'private',
            /*
             * Use a small wrapper template that will ng-include the real template chosen
             * by the controller (assessmentCtrl) via $scope.caseplanTemplateUrl. This
             * avoids attempting to inject $http/$rootScope into templateUrl/provider
             * which caused DI/runtime issues in some ui-router versions.
             */
            templateUrl: 'views/caseplan-wrapper.html'
        })
        .state('assessments.participant_acescore', {
            url: "/participant_acescore",
            templateUrl: "views/participant_acescore.html",
            data: { pageTitle: 'Client ACE Score' },
            module: 'private'
        })
        .state('assessments.rnr_toolkit', {
            url: "/rnr_toolkit",
            templateUrl: "views/rnr_toolkit.html",
            data: { pageTitle: 'RNR Toolkit' },
            module: 'private'
        })
        .state('assessments.participant_riskanalyses', {
            url: "/participant_analyses",
            templateUrl: "views/participant_riskanalyses.html",
            data: { pageTitle: 'Risk Analyses' },
            module: 'private'
        })
        .state('assessments.view_participant_riskanalysis', {
            url: "/view_participant_riskanalysis",
            templateUrl: "views/view_participant_riskanalysis.html",
            data: { pageTitle: 'View Risk Analysis' },
            module: 'private'
        })
        .state('assessments.participant_riskanalysis', {
            url: "/participant_riskanalysis",
            templateUrl: "views/participant_riskanalysis.html",
            data: { pageTitle: 'Risk Analysis' },
            module: 'private'
        })
        .state('assessments.participant_needanalysis', {
            url: "/participant_needanalysis",
            templateUrl: "views/participant_needanalysis.html",
            data: { pageTitle: 'View Need Analysis' },
            module: 'private',
        })
        .state('assessments.participant_needanalysis_report', {
            url: "/participant_needanalysis_report",
            templateUrl: "views/participant_needanalysis_report.html",
            data: { pageTitle: 'Need Analysis Report' },
            module : 'private'
        })
        .state('assessments.participant_rnranalysis', {
            url: "/participant_rnranalysis",
            templateUrl: "views/participant_rnranalysis.html",
            data: { pageTitle: 'View RNR Analysis' },
            module : 'private'
        })
        .state('assessments.participant_rnranalysis_report', {
            url: "/participant_rnranalysis_report",
            templateUrl: "views/participant_rnranalysis_report.html",
            data: { pageTitle: 'RNR Analysis Report' },
            module : 'private'
        })
        .state('assessments.view_caseplan', {
            url: "/view_caseplan",
            templateUrl: "views/view_caseplan.html",
            data: { pageTitle: 'View Case Plan' },
            module : 'private'
        })
        
        .state('assessments.view_referrals',{
            url: "/view_referrals",
            templateUrl: "views/view_referrals.html",
            data: { pageTitle: 'View Referrals'},
            module : 'private'
        })
        .state('assessments.view_referral',{
            url: "/view_referral",
            templateUrl: "views/view_referral.html",
            data: { pageTitle: 'View Referral'},
            module : 'private'
        })
        .state('assessments.new_referral',{
            url: "/new_referral",
            templateUrl: "views/new_referral.html",
            data: { pageTitle: 'New Referral'},
            module : 'private'
        })
        .state('assessments.edit_referral',{
            url: "/editreferral",
            templateUrl: "views/edit_referral.html",
            data: { pageTitle: 'Edit Referral'},
            module : 'private'
        })
        .state('assessments.forms_templates',{
            url: "/forms_templates",
            templateUrl: "views/forms_templates.html",
            data: { pageTitle: 'Forms and Templates'},
            module : 'private'
        })
        .state('assessments.self_asmt_attachment', {
            url: "/add_self_asmt_attachment",
            templateUrl: "views/self_assessment_attachment.html",
            data: { pageTitle: 'Add Self Assessment Documents' },
            module: 'private'
        })
        .state('assessments.participant_summary', {
            url: "/participant_summary",
            templateUrl: "views/participant_summary.html",
            data: { pageTitle: 'Client Profile' },
            module : 'private'
        })
        .state('assessments.view_prcntsmry_casenotes', {
            url: "/view_prcntsmry_casenotes",
            templateUrl: "views/view_prcntsmry_casenotes.html",
            data: { pageTitle: 'View Case Notes Details' },
            module: 'private'
        })
        //Individualized Service Plan
        .state('assessments.view_ind_service_plan', {
            url: "/view_ind_service_plan",
            templateUrl: "views/ind_service_plan/view_ind_service_plan.html",
            data: { pageTitle: 'View Individualized Service Plan' },
            module : 'private'
        })
        .state('assessments.ind_service_plan', {
            url: "/ind_service_plan",
            templateUrl: "views/ind_service_plan/ind_service_plan.html",
            data: { pageTitle: 'Individualized Service Plan' },
            module : 'private'
        })
        .state('reports', {
            abstract: true,
            url: "/reports",
            templateUrl: "views/common/content.html",
            controller : 'reportsCtrl',
            module: 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/reportctrl.js']
                        },
                        {
                            serie: true,
                            files: ['js/plugins/highcharts/highcharts.js']
                        },
                        {
                            serie: true,
                            files: ['js/plugins/moment/moment.min.js', 'js/plugins/daterangepicker/daterangepicker.js', 'css/plugins/daterangepicker/daterangepicker-bs3.css']
                        },
                        {
                            name: 'highcharts-ng',
                            serie: true,
                            files: ['js/plugins/highcharts/highcharts-ng.js']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        },
                        {
                            name: 'ui.select',
                            files: ['js/plugins/ui-select/select.min.js', 'css/plugins/ui-select/select.min.css']
                        }
                    ]);
                }
            }
        })
        .state('reports.view_reports', {
            url: "/view_reports",
            templateUrl: "views/view_reports.html",
            data: { pageTitle: 'View Reports' },
            module: 'private'
        })
        .state('reports.view_reports_general', {
            url: "/view_reports_general",
            templateUrl: "views/view_reports_general.html",
            data: { pageTitle: 'View Client Contact Listing' },
            module: 'private'
        })
        .state('reports.view_reports_basicrecidivism', {
            url: "/view_reports_basicrecidivism",
            templateUrl: "views/view_reports_basicrecidivism.html",
            data: { pageTitle: 'View Recidivism Detail Log' },
            module: 'private'
        })
        .state('reports.view_reports_recidivismbyoffense', {
            url: "/view_reports_recidivismbyoffense",
            templateUrl: "views/view_reports_recidivismbyoffense.html",
            data: { pageTitle: 'View Recidivism by offense Reports' },
            module: 'private'
        })
        .state('reports.view_reports_criminaljusticehistory', {
            url: "/view_reports_criminaljusticehistory",
            templateUrl: "views/view_reports_criminaljusticehistory.html",
            data: { pageTitle: 'View Client Criminal Justice History Listing' },
            module: 'private'
        })
        .state('reports.view_reports_supplier', {
            url: "/view_reports_supplier",
            templateUrl: "views/view_reports_supplier.html",
            data: { pageTitle: 'View Partner Report' },
            module: 'private'
        })
        .state('reports.view_reports_caseload', {
            url: "/view_reports_caseload",
            templateUrl: "views/view_reports_caseload.html",
            data: { pageTitle: 'View Case Load Report' },
            module: 'private'
        })
        .state('reports.view_reports_casenotes', {
            url: "/view_reports_casenotes",
            templateUrl: "views/view_reports_casenotes.html",
            data: { pageTitle: 'View Case Notes Report' },
            module: 'private'
        })
        .state('reports.view_reports_caseplan_goal', {
            url: "/view_reports_caseplan_goal",
            templateUrl: "views/view_reports_caseplan_goal.html",
            data: { pageTitle: 'View Goals Report' },
            module: 'private'
        })
        .state('reports.view_reports_incidentmanagement', {
            url: "/view_reports_incidentmanagement",
            templateUrl: "views/view_reports_incidentmanagement.html",
            data: { pageTitle: 'View Incident Management Report' },
            module: 'private'
        })
        .state('reports.view_reportcasenote_detail', {
            url: "/view_reports_casenotes_detail",
            templateUrl: "views/view_reportcasenote_detail.html",
            data: { pageTitle: 'View Case Notes Details' },
            module: 'private'
        })
        .state('reports.view_reports_demographics', {
            url: "/view_reports_demographics",
            templateUrl: "views/view_reports_demographics.html",
            data: { pageTitle: 'View Client Demographic Report' },
            module: 'private'
        })
        .state('reports.view_reports_demographic_upload', {
            url: "/view_reports_demographic_upload",
            templateUrl: "views/view_reports_demographic_upload.html",
            data: { pageTitle: 'View Client Demographic Upload Count' },
            module: 'private'
        })
        .state('reports.view_reports_homeplan', {
            url: "/view_reports_homeplan",
            templateUrl: "views/view_reports_homeplan.html",
            data: { pageTitle: 'View Pre-Release Home Plan Report' },
            module: 'private'
        })
        .state('reports.client_job_report', {
            url: "/client_job_report",
            templateUrl: "views/client_job_report.html",
            data: { pageTitle: 'Job Report' },
            module: 'private'
        })
        .state('reports.view_reports_programbudget', {
            url: "/view_reports_programbudget",
            templateUrl: "views/view_reports_programbudget.html",
            data: { pageTitle: 'View Program Budget Report' },
            module: 'private'
        })
        .state('reports.view_reports_participation', {
            url: "/view_reports_participation",
            templateUrl: "views/view_reports_participation.html",
            data: { pageTitle: 'View Program Participation Report' },
            module: 'private'
        })
        .state('reports.view_reports_need', {
            url: "/view_reports_need",
            templateUrl: "views/view_reports_need.html",
            data: { pageTitle: 'View Need Reports' },
            module: 'private'
        })
        .state('reports.view_reports_utilization', {
            url: "/view_reports_utilization",
            templateUrl: "views/view_reports_utilization.html",
            data: { pageTitle: 'View Utilization Reports' },
            module: 'private'
        })
        .state('reports.view_reports_adhoc_services', {
            url: "/view_reports_adhoc_services",
            templateUrl: "views/view_reports_adhoc_services.html",
            data: { pageTitle: 'View Adhoc Services Reports' },
            module: 'private'
        })
        .state('reports.view_reports_completion', {
            url: "/view_reports_completion",
            templateUrl: "views/view_reports_completion.html",
            data: { pageTitle: 'View Completion Reports' },
            module: 'private'
        })
        .state('reports.view_reports_assessments_export', {
            url: "/view_reports_assessments_export",
            templateUrl: "views/view_reports_assessments_export.html",
            data: { pageTitle: 'Assessments Export Report' },
            module: 'private'
        }
        ).state('reports.view_reports_assessments', {
            url: "/view_reports_assessments",
            templateUrl: "views/view_reports_assessments.html",
            data: { pageTitle: 'Assessments Report' },
            module: 'private'
        })
        .state('reports.view_reports_attendance', {
            url: "/view_reports_attendance",
            templateUrl: "views/view_reports_attendance.html",
            data: { pageTitle: 'Attendance Report' },
            module: 'private'
        }).state('reports.view_reports_attendance_initiative', {
            url: "/view_reports_attendance_initiative",
            templateUrl: "views/view_reports_attendance_initiative.html",
            data: { pageTitle: 'view Attendance Details' },
            module: 'private'
        })
        .state('reports.view_reports_attendance_byregion', {
        url: "/view_reports_attendance_byregion",
        templateUrl: "views/view_reports_attendance_byregion.html",
        data: { pageTitle: 'view Attendance Details By Region' },
        module: 'private'
        })
        .state('reports.view_reports_attendance_details', {
            url: "/view_reports_attendance_details",
            templateUrl: "views/view_reports_attendance_details.html",
            data: { pageTitle: 'Attendance Initiative Report' },
            module: 'private'
        })
        .state('reports.view_reports_productivity', {
            url: "/view_reports_productivity",
            templateUrl: "views/view_reports_productivity.html",
            data: { pageTitle: 'Productivity Report' },
            module: 'private'
        })
        .state('reports.custom', {
            url: "/custom_report",
            templateUrl: "views/view_reports_custom.html",
            data: { pageTitle: 'View Custom Reports' },
            module: 'private'
        })
        .state('reports.custom.demographic', {
            url: "/view",
            templateUrl: "views/custom_report/custom_demographic.html",
            data: { pageTitle: 'Demographic Report' },
            module: 'private'
        })
        .state('reports.custom.residential', {
            url: "/residential",
            templateUrl: "views/custom_report/custom_residential.html",
            data: { pageTitle: 'Residential Report' },
            module: 'private'
        })
        .state('reports.custom.education', {
            url: "/education",
            templateUrl: "views/custom_report/custom_education.html",
            data: { pageTitle: 'Education Report' },
            module: 'private'
        })
        .state('reports.custom.employment', {
            url: "/employment",
            templateUrl: "views/custom_report/custom_employment.html",
            data: { pageTitle: 'Employment Report' },
            module: 'private'
        })
        .state('reports.custom.criminaljustice', {
            url: "/criminaljustice",
            templateUrl: "views/custom_report/custom_criminaljustice.html",
            data: { pageTitle: 'Criminal Justice History Report' },
            module: 'private'
        })
        .state('reports.custom.prerelease', {
            url: "/prerelease",
            templateUrl: "views/custom_report/custom_prerelease.html",
            data: { pageTitle: 'Pre-Release Home Plan Report' },
            module: 'private'
        })
        .state('reports.custom.inmateprogram', {
            url: "/inmateprogram",
            templateUrl: "views/custom_report/custom_inmateprogram.html",
            data: { pageTitle: 'Inmate Program Report' },
            module: 'private'
        })
        .state('reports.custom.initiative', {
            url: "/initiatives",
            templateUrl: "views/custom_report/custom_initiative.html",
            data: { pageTitle: 'Reentry Initiatives Report' },
            module: 'private'
        })
        .state('reports.custom.assignments', {
            url: "/assignments",
            templateUrl: "views/custom_report/custom_assignments.html",
            data: { pageTitle: 'Reentry Assignments Report' },
            module: 'private'
        })
        .state('reports.custom.supplier', {
            url: "/suppliers",
            templateUrl: "views/custom_report/custom_supplier.html",
            data: { pageTitle: 'Partner Custom Report' },
            module: 'private'
        })
        .state('reports.custom.chronicIllness', {
            url: "/chronicIllness",
            templateUrl: "views/custom_report/custom_chronicIllness.html",
            data: { pageTitle: 'Chronic Illness Custom Report' },
            module: 'private'
        })
        .state('reports.custom.physicalDisability', {
            url: "/physicalDisability",
            templateUrl: "views/custom_report/custom_physicalDisability.html",
            data: { pageTitle: 'Physical Disability Custom Report' },
            module: 'private'
        })
        .state('reports.custom.mentalHealth', {
            url: "/mentalHealth",
            templateUrl: "views/custom_report/custom_mentalHealth.html",
            data: { pageTitle: 'Mental Health Custom Report' },
            module: 'private'
        })
        .state('reports.custom.substanceAbuse', {
            url: "/substanceAbuse",
            templateUrl: "views/custom_report/custom_substanceAbuse.html",
            data: { pageTitle: 'Substance Abuse Custom Report' },
            module: 'private'
        })
        .state('reports.custom.userManagement', {
            url: "/userManagement",
            templateUrl: "views/custom_report/custom_userManagement.html",
            data: { pageTitle: 'User Management Custom Report' },
            module: 'private'
        })
        .state('reports.participant_activity_report', {
            url: "/participant_activity_report",
            templateUrl: "views/participant_activity_report.html",
            data: { pageTitle: 'Participant Activity Report' },
            module: 'private'
        })
        .state('reports.client_status_tracking', {
            url: "/client_status_tracking",
            templateUrl: "views/client_status_tracking.html",
            data: { pageTitle: 'Client Status Tracking' },
            module: 'private'
        })
        .state('suppliers', {
            abstract: true,
            url: "/suppliers",
            templateUrl: "views/common/content.html",
            controller: 'supplierCtrl',
            module : 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/supplierctrl.js']
                        },
                        {
                            name: 'datePicker',
                            files: ['css/plugins/datapicker/angular-datapicker.css','js/plugins/datapicker/angular-datepicker.js']
                        },
                        {
                            serie: true,
                            files: ['js/plugins/moment/moment.min.js', 'js/plugins/daterangepicker/daterangepicker.js', 'css/plugins/daterangepicker/daterangepicker-bs3.css']
                        },
                        {
                            name: 'daterangepicker',
                            files: ['js/plugins/daterangepicker/angular-daterangepicker.js']
                        },
                        {
                            name: 'ui.sortable',
                            files: ['js/plugins/ui-sortable/sortable.js']
                        },
                        {
                            files: ['css/plugins/steps/jquery.steps.css']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        },
                        {
                            name: 'ui.select',
                            files: ['js/plugins/ui-select/select.min.js', 'css/plugins/ui-select/select.min.css']
                        }
                    ]);
                }
            }
        })
        .state('suppliers.view_suppliers',{
            url: "/view_suppliers",
            templateUrl: "views/view_suppliers.html",
            data: { pageTitle: 'Partners'},
            module : 'private'
        })
        .state('suppliers.add_new_supplier',{
            url: "/add_new_supplier",
            templateUrl: "views/add_new_supplier.html",
            data: { pageTitle: 'Add Partner'},
            module : 'private'
        })
        .state('suppliers.edit_supplier',{
            url: "/edit_supplier",
            templateUrl: "views/edit_supplier.html",
            data: { pageTitle: 'Edit Partner'},
            module : 'private'
        })
        .state('suppliers.view_supplier',{
            url: "/view_supplier",
            templateUrl: "views/view_supplier.html",
            data: { pageTitle: 'View Partner'},
            module : 'private'
        })
        .state('releasenotes', {
            abstract: true,
            url: "/releasenotes",
            templateUrl: "views/common/content.html",
            controller: 'releasenotesCtrl',
            module: 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/releasenotesctrl.js']
                        },
                        {
                            name: 'datePicker',
                            files: ['css/plugins/datapicker/angular-datapicker.css','js/plugins/datapicker/angular-datepicker.js']
                        },
                        {
                            name: 'ui.sortable',
                            files: ['js/plugins/ui-sortable/sortable.js']
                        },
                        {
                            files: ['css/plugins/steps/jquery.steps.css']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        },
                        {
                            name: 'ui.select',
                            files: ['js/plugins/ui-select/select.min.js', 'css/plugins/ui-select/select.min.css']
                        }
                    ]);
                }
            }
        })
        .state('releasenotes.view_releasenotes',{
            url: "/view_releasenotes",
            templateUrl: "views/view_releasenotes.html",
            data: { pageTitle: 'Release Notes'},
            module : 'private'
        })
        .state('releasenotes.view_releasenote',{
            url: "/view_releasenote",
            templateUrl: "views/view_releasenote.html",
            data: { pageTitle: 'View Releasenote'},
            module : 'private'
        })
        .state('login', {
            url: "/login",
            templateUrl: "views/login_two_columns.html",
            controller : loginCtrl,
            module: 'public',
            data: { pageTitle: 'Login', specialClass: 'gray-bg' }
        })
        .state('register', {
            url: "/register",
            controller : loginCtrl,
            module: 'public',
            templateUrl: "views/register.html",
            data: { pageTitle: 'Register', specialClass: 'gray-bg' }
        })
        .state('forgot_password', {
            url: "/forgot_password",
            controller : loginCtrl,
            module: 'public',
            templateUrl: "views/forgot_password.html",
            data: { pageTitle: 'Forgot password', specialClass: 'gray-bg' },
            onEnter: ['$modalStack', '$state', function($modalStack, $state) {
                var top = $modalStack.getTop();
                if (top) {
                    $modalStack.dismiss(top.key);
                }
            }]
        })
        .state('validate_fp_token', {
            url: "/validate_fp_token/:token",
            module: 'public',
            controller: function($scope, $http, $state, $stateParams, toaster){
                var token = $stateParams.token;
                if(token){
                    if(token === 'ERR'){
                        $state.go('landing');
                        toaster.pop({
                            type: 'error',
                            body: 'Your Email Address is not verified. Please Contact your administrator',
                            showCloseButton: true,
                            timeout: 8000
                        });
                    }else if(token === 'invalid'){
                        $state.go('landing');
                        toaster.pop({
                            type: 'error',
                            body: 'Invalid or expired password reset link',
                            showCloseButton: true,
                            timeout: 8000
                        });
                    }else{
                        $http.get('/users/validateResetToken/'+token).then(function (result) {
                            $state.go('reset_password',{ token : token});
                        },function (err) {
                            $state.go('reset_password_invalid');
                        });
                    }
                }else{
                    $state.go('reset_password_invalid');
                }
            }
        })
        .state('emil_verify_response', {
            url: "/emil_verify_response/:message",
            module: 'public',
            controller: function($scope, $http, $state, $stateParams, toaster){
                var message = $stateParams.message;
                $state.go('landing');
                if(message){
                    if(message === 'EMIL_VERIFIED'){
                        toaster.pop({
                            type: 'success',
                            body: 'Your email address is verified successfully',
                            showCloseButton: true,
                            timeout: 4000
                        });
                    }else {
                        toaster.pop({
                            type: 'error',
                            body: 'Your Email Address is not verified. Please contact us',
                            showCloseButton: true,
                            timeout: 8000
                        });
                    }
                }else{
                    toaster.pop({
                        type: 'error',
                        body: 'Your Email Address is not verified. Please contact us',
                        showCloseButton: true,
                        timeout: 8000
                    });
                }
            }
        })
        .state('reset_password', {
            url: "/reset_password/:token",
            controller : loginCtrl,
            templateUrl: "views/reset_password.html",
            data: { pageTitle: 'Reset Password', specialClass: 'gray-bg' },
            module: 'public'
        })
        .state('self_assessment', {
            url: "/self_assessment/:token",
            controller: 'AssessmentLinkCtrl',
            templateUrl: "views/view_self_assessment.html",
            data: {pageTitle: 'Self Assessment', specialClass: 'gray-bg'},
            module: 'public',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/assessmentlinkctrl.js']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        }])
                }
            }
        })

        .state('mentalhealth_assessment', {
            url: "/mentalhealth_assessment/:token",
            controller: 'AssessmentLinkCtrl',
            templateUrl: "views/view_mental_health_assmnt.html",
            data: {pageTitle: 'Mental Health Assessment', specialClass: 'gray-bg'},
            module: 'public',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/assessmentlinkctrl.js']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        }])
                }
            }
        })

        .state('socialandfamilialInfluence_assessment', {
            url: "/socialandfamilialInfluence_assessment/:token",
            controller: 'AssessmentLinkCtrl',
            templateUrl: "views/view_social_family_illnes.html",
            data: {pageTitle: 'Self Assessment', specialClass: 'gray-bg'},
            module: 'public',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/assessmentlinkctrl.js']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        }])
                }
            }
        })

        .state('substanceuse_assessment', {
            url: "/substanceuse_assessment/:token",
            controller: 'AssessmentLinkCtrl',
            templateUrl: "views/view_substance_use.html",
            data: {pageTitle: 'Substance Use Assessment', specialClass: 'gray-bg'},
            module: 'public',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/assessmentlinkctrl.js']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        }])
                }
            }
        })

        .state('directtrauma_assessment', {
            url: "/directtrauma_assessment/:token",
            controller: 'AssessmentLinkCtrl',
            templateUrl: "views/view_direct_trauma_assessment.html",
            data: {pageTitle: 'Direct Trauma Assessment', specialClass: 'gray-bg'},
            module: 'public',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/assessmentlinkctrl.js']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        }])
                }
            }
        })

        .state('lifestabilizers_assessment', {
            url: "/lifestabilizers_assessment/:token",
            controller: 'AssessmentLinkCtrl',
            templateUrl: "views/view_life_stabilizers.html",
            data: {pageTitle: 'Life Stabilizers Assessment', specialClass: 'gray-bg'},
            module: 'public',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/assessmentlinkctrl.js']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        }])
                }
            }
        })

        .state('cogandbehvlthinking_assessment', {
            url: "/cogandbehvlthinking_assessment/:token",
            controller: 'AssessmentLinkCtrl',
            templateUrl: "views/view_cognitive_behavioral_thinking.html",
            data: {pageTitle: 'Cognitive Behavioral Thinking Assessment', specialClass: 'gray-bg'},
            module: 'public',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/assessmentlinkctrl.js']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        }])
                }
            }
        })

        .state('urica_assessment', {
            url: "/urica_assessment/:token",
            controller: 'AssessmentLinkCtrl',
            templateUrl: "views/view_urica_scale.html",
            data: {pageTitle: 'URICA Scale Assessment', specialClass: 'gray-bg'},
            module: 'public',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/assessmentlinkctrl.js']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        }])
                }
            }
        })

        .state('cppa_assessment', {
            url: "/cppa_assessment/:token",
            controller: 'AssessmentLinkCtrl',
            templateUrl: "views/view_cppa_assessment.html",
            data: {pageTitle: 'Client Periodical Progress Assessment', specialClass: 'gray-bg'},
            module: 'public',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/assessmentlinkctrl.js']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        }])
                }
            }
        })

        .state('ace_assessment', {
            url: "/ace_assessment/:token",
            controller: 'AssessmentLinkCtrl',
            templateUrl: "views/view_ace_assessment.html",
            data: {pageTitle: 'Adverse Childhood Experience Assessment', specialClass: 'gray-bg'},
            module: 'public',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/assessmentlinkctrl.js']
                        },
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        }])
                }
            }
        })
        .state('reset_password_invalid', {
            url: "/reset_password_invalid",
            controller : loginCtrl,
            module: 'public',
            templateUrl: "views/reset_password_invalid.html",
            data: { pageTitle: 'Reset password', specialClass: 'gray-bg' }
        })
        .state('verification_code', {
            url: "/verification_code/:token",
            controller : loginCtrl,
            params: {
                token: null,
                username: null,
                phone: null
            },
            templateUrl: "views/settings/verification.html",
            data: { pageTitle: 'Verification Code', specialClass: 'gray-bg' },
            module: 'public'
        })
        .state('emergency_account', {
            url: "/emergency_account/:token",
            controller : loginCtrl,
            params: {
                token: null,
                username: null,
                phone: null,
                recoverToken: null
            },
            templateUrl: "views/settings/emergency_account.html",
            data: { pageTitle: 'Emergency Account', specialClass: 'gray-bg' },
            module: 'public'
        })
        .state('client', {
            url: "/client",
            controller : loginCtrl,
            module: 'private',
            templateUrl: "views/client.html",
            data: { pageTitle: 'Client', specialClass: 'gray-bg' }
        })
        .state('landing', {
            url: "/:landing?sec",
            templateUrl: "views/landing.html",
            data: { pageTitle: 'Home', specialClass: 'landing-page' },
            module : 'public',
            controller: function($stateParams, $location){
                var sec = $stateParams.sec;
                if(sec){
                    $location.hash('pricing');
                }
            },
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        },
                        {
                            files: ['https://js.braintreegateway.com/web/dropin/1.6.1/js/dropin.min.js']
                        },
                        {
                            files: ['css/flaticon.css']
                        },
                        {
                            files: ['css/owl.carousel.min.css']
                        },
                        {
                            files: ['css/owl.theme.default.css']
                        },
                        {
                            files: ['js/jquery/owl.carousel.min.js']
                        },
                        {
                            files: ['js/jquery/wow.js']
                        },
                        {
                            name: 'ui.select',
                            files: ['js/plugins/ui-select/select.min.js', 'css/plugins/ui-select/select.min.css']
                        }
                    ])
                }
            }
        })
        .state('paymentSuccess', {
            url: "/paymentSuccess",
            templateUrl: "views/paymentSuccess.html",
            data: { pageTitle: 'Payment Success', specialClass: 'landing-page' },
            module : 'public'
        })
        .state('paymentCancelled', {
            url: "/paymentCancelled",
            templateUrl: "views/paymentCancelled.html",
            data: { pageTitle: 'Payment Cancelled', specialClass: 'landing-page' },
            module : 'public'
        })
        .state('paymentFailed', {
            url: "/paymentFailed",
            templateUrl: "views/paymentFailed.html",
            data: { pageTitle: 'Payment Failed', specialClass: 'landing-page' },
            module : 'public'
        })
        .state('clients', {
            abstract: true,
            url: "/clients",
            templateUrl: "views/common/content.html",
            controller : 'clientsCtrl',
            module  :'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/clientctrl.js']
                        }])
                }
            }
        })
        .state('clients.info', {
            url: "/info",
            templateUrl: "views/admin/clients_info.html",
            module  :'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        },
                    ]);
                }
            }
        })
        .state('clients.edit', {
            url: "/edit",
            module: 'private',
            templateUrl: "views/admin/edit_client.html",
            data: { pageTitle: 'Edit client information'}
        })
        .state('clients.iuactivity', {
            url: "/IUActivity",
            module: 'private',
            templateUrl: "views/admin/iuseractivities.html",
            data: { pageTitle: 'Internal User Activity'}
        })
        .state('clients.support_ticket', {
            url: "/support_ticket",
            module: 'private',
            templateUrl: "views/admin/support_ticket.html",
            data: { pageTitle: 'Support Tickets'}
        })
        .state('clients.view_support_ticket', {
            url: "/view_support_ticket",
            module: 'private',
            templateUrl: "views/admin/view_support_ticket.html",
            data: { pageTitle: 'View Support Ticket'}
        })
        .state('clients.add_feature',{
            url: "/add_feature",
            templateUrl: "views/admin/releasefeatures.html",
            module: 'private',
            data: {pageTitle: 'Add New Release Features'}
        })
        .state('clients.fireman', {
            url: "/fireman",
            templateUrl: "views/admin/fireman.html",
            module  :'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['css/plugins/iCheck/custom.css', 'js/plugins/iCheck/icheck.min.js']
                        },
                    ]);
                }
            }
        })
        //Used for support_ticket
        .state('supportstickets', {
            abstract: true,
            url: "/supportstickets",
            templateUrl: "views/common/content.html",
            controller: 'supportCtrl',
            module: 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/supportctrl.js']
                        }])
                }
            }
        })
        .state('supportstickets.support_ticket', {
            url: "/support_ticket",
            module: 'private',
            templateUrl: "views/Supports_Tickets/supports_ticket.html",
            data: {pageTitle: 'Support Tickets'}
        })
        .state('supportstickets.view_support_ticket', {
            url: "/view_support_ticket",
            module: 'private',
            templateUrl: "views/Supports_Tickets/view_supports_ticket.html",
            data: {pageTitle: 'View Support Ticket'}
        })
        //Used for application admin
        .state('appadmin', {
            abstract: true,
            url: "/appadmin",
            controller: 'appAdminCtrl',
            templateUrl: "views/common/content.html",
            data: {pageTitle: 'Application Admin'},
            module: 'private',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/appadminctrl.js']
                        },
                        {
                            serie: true,
                            files: ['js/plugins/highcharts/highcharts.js']
                        },
                        {
                            name: 'highcharts-ng',
                            serie: true,
                            files: ['js/plugins/highcharts/highcharts-ng.js']
                        }
                    ]);
                }
            }
        })
        .state('appadmin.clientssummary', {
            url: "/clientssummary",
            templateUrl: "views/clientssummary.html",
            module: 'private',
            data: {pageTitle: 'View Clients Summary'}
        })
        .state('reports.view_reports_uploaddochistory', {
            url: "/view_reports_uploaddochistory",
            templateUrl: "views/view_reports_uploaddochistory.html",
            data: { pageTitle: 'View Document History' },
            module: 'private'
        })
        .state('reports.view_reports_deletedDochistory', {
            url: "/view_reports_deleteddochistory",
            templateUrl: "views/view_reports_deletedDochistory.html",
            data: { pageTitle: 'View Document History' },
            module: 'private'
        });
}

angular
    .module('reentry')
    .service('sessionTimeOut', function ($q, $injector) {
        return {
            response: function (response) {
                var requestToken = response.config && response.config.headers &&
                        response.config.headers['x-access-token'],
                    authStateService,
                    currentCookieToken,
                    currentMemoryToken,
                    outcome;

                if (!requestToken) {
                    return response;
                }

                authStateService = $injector.get('AuthStateService');
                currentCookieToken = $injector.get('CookieService').getFreshValue('USER_TOKEN');
                currentMemoryToken = $injector.get('$rootScope').currentUser &&
                    $injector.get('$rootScope').currentUser.token;

                // Do not deliver a successful response to controllers that
                // now belong to a different login generation.
                if (requestToken !== currentCookieToken || requestToken !== currentMemoryToken) {
                    // A deliberate transition to an anonymous/special page has
                    // no active identity to invalidate. Suppress the old data
                    // without closing a new login modal or redirecting again.
                    if (currentCookieToken || currentMemoryToken) {
                        outcome = authStateService.handleUnauthorized(requestToken);
                        if (outcome !== 'ignore') {
                            $injector.get('$rootScope').$broadcast('authenticationFailure', outcome);
                        }
                    }
                    response.data = {};
                    response.staleAuthenticationResponse = true;
                    return $q.reject(response);
                }

                return response;
            },
            responseError: function (response) {
                if (response.status === 401) {
                    var authStateService = $injector.get('AuthStateService'),
                        requestToken = response.config && response.config.headers &&
                            response.config.headers['x-access-token'],
                        outcome = authStateService.handleUnauthorized(requestToken);

                    if (outcome !== 'ignore') {
                        $injector.get('$rootScope').$broadcast('authenticationFailure', outcome);
                    }
                    return $q.reject(response);
                } else {
                    return $q.reject(response);
                }
                //return $q.reject(response);
            }
        };
    })
    .config(function ($httpProvider) {
        $httpProvider.interceptors.push('sessionTimeOut');

        // If browser is not chrome set no-cache for all requests
        var UA = window.navigator.userAgent;
        var isChrome = UA.match(/Chrome/g);
        if(isChrome == null){
            $httpProvider.defaults.headers.common['Cache-Control'] = 'no-cache';
            $httpProvider.defaults.cache = false;
            if (!$httpProvider.defaults.headers.get) {
                $httpProvider.defaults.headers.get = {};
            }
            $httpProvider.defaults.headers.get['If-Modified-Since'] = '0';
        }
    })
    .config(config)
    .run(function ($rootScope, $state, $http, $location, $modal, $modalStack, accessService, CookieService, AuthStateService, Idle, Keepalive, toaster) {
        var splPages = ['paymentSuccess', 'paymentCancelled', 'paymentFailed', 'upgradeplan'],
            pendingPrivateTransition;

        function clearPendingTransition(token) {
            if (!token || (pendingPrivateTransition && pendingPrivateTransition.token === token)) {
                pendingPrivateTransition = undefined;
            }
        }

        function showAuthenticationFailure(outcome) {
            clearPendingTransition();
            $modalStack.dismissAll('authentication-required');
            if ($state.current.name !== 'landing') {
                $state.go('landing');
            }
            toaster.pop({
                type: 'warning',
                body: outcome === 'sessionChanged' ?
                    'This browser session changed in another tab. Please log in again to continue.' :
                    'Your session has expired. Please log in again.',
                showCloseButton: true,
                timeout: 0
            });
        }

        function failHydration(token) {
            clearPendingTransition(token);
            if (!AuthStateService.isCurrentToken(token)) {
                return;
            }
            AuthStateService.invalidate();
            $rootScope.$broadcast('authenticationFailure', 'invalid');
        }

        function sendSignout(token) {
            var requestConfig = {headers: {}};
            if (token) {
                requestConfig.headers['x-access-token'] = token;
            }
            $http.post('/users/signout', {}, requestConfig).then(angular.noop, angular.noop);
        }

        $rootScope.$on('authenticationFailure', function (event, outcome) {
            showAuthenticationFailure(outcome);
        });

        // USER_TOKEN is a shared browser cookie. If another tab replaces or
        // removes it, immediately hide this tab's private identity instead of
        // waiting for its next API request to fail.
        $rootScope.$watch(function () {
            return CookieService.getFreshValue('USER_TOKEN');
        }, function (currentCookieToken) {
            var memoryToken = $rootScope.currentUser && $rootScope.currentUser.token;

            if (!memoryToken || currentCookieToken === memoryToken || AuthStateService.isSessionChanged()) {
                return;
            }

            if (currentCookieToken) {
                AuthStateService.blockSessionChange();
                $rootScope.$broadcast('authenticationFailure', 'sessionChanged');
            } else {
                AuthStateService.invalidate();
                $rootScope.$broadcast('authenticationFailure', 'invalid');
            }
        });

        // DataTables uses jQuery AJAX directly, so Angular's HTTP interceptor
        // cannot see its 401 responses. Record the identity used at send time
        // and route those failures through the same per-tab protection.
        if (window.jQuery) {
            var authDocument = window.jQuery(document);

            if (!window.jQuery.reentryAuthPrefilterInstalled) {
                window.jQuery.ajaxPrefilter(function (options, originalOptions, jqXHR) {
                    var requestToken,
                        originalDataFilter = options.dataFilter,
                        originalSetRequestHeader = jqXHR.setRequestHeader,
                        guardDataType = 'reentryauthenticationguard',
                        converters = options.converters || {},
                        rejectStaleAuthentication = function () {
                            var currentCookieToken = CookieService.getFreshValue('USER_TOKEN'),
                                currentMemoryToken = $rootScope.currentUser && $rootScope.currentUser.token;

                            if (!requestToken ||
                                (requestToken === currentCookieToken && requestToken === currentMemoryToken)) {
                                return false;
                            }

                            if (!jqXHR.reentryStaleAuthenticationResponse) {
                                jqXHR.reentryStaleAuthenticationResponse = true;
                                jqXHR.responseJSON = {message: 'Stale authentication response ignored.'};
                                jqXHR.responseText = angular.toJson(jqXHR.responseJSON);

                                $rootScope.$evalAsync(function () {
                                    var outcome;
                                    if (!currentCookieToken && !currentMemoryToken) {
                                        return;
                                    }
                                    outcome = AuthStateService.handleUnauthorized(requestToken);
                                    if (outcome !== 'ignore') {
                                        $rootScope.$broadcast('authenticationFailure', outcome);
                                    }
                                });
                            }

                            return true;
                        };

                    // Capture the token actually assigned to this jqXHR. Some
                    // long-lived DataTable configurations retain an older
                    // header even after the root-scope identity has changed.
                    jqXHR.setRequestHeader = function (name, value) {
                        if (String(name).toLowerCase() === 'x-access-token') {
                            requestToken = value;
                            jqXHR.reentryAuthToken = value;
                            // Ensure the terminal guard's exception is handled
                            // by jQuery as a rejected parser conversion.
                            options.throws = false;
                        }
                        return originalSetRequestHeader.apply(jqXHR, arguments);
                    };

                    options.dataFilter = function (data, dataType) {
                        if (rejectStaleAuthentication()) {
                            // Do not let a request-specific dataFilter inspect
                            // data returned for an older login generation.
                            return angular.toJson(jqXHR.responseJSON);
                        }

                        return originalDataFilter ?
                            originalDataFilter.call(this, data, dataType) : data;
                    };

                    // A converter exception is caught by jQuery and turns the
                    // request into parsererror, so DataTables/local success
                    // callbacks cannot render an older identity's response.
                    converters['* ' + guardDataType] = function (value) {
                        if (rejectStaleAuthentication()) {
                            throw new Error('Stale authentication response ignored.');
                        }
                        return value;
                    };
                    options.converters = converters;
                    options.dataTypes.push(guardDataType);
                });
                window.jQuery.reentryAuthPrefilterInstalled = true;
            }

            authDocument.off('ajaxError.reentryAuth');
            authDocument.on('ajaxError.reentryAuth', function (event, jqXHR) {
                if (jqXHR.status === 401) {
                    $rootScope.$evalAsync(function () {
                        var outcome = AuthStateService.handleUnauthorized(jqXHR.reentryAuthToken);
                        if (outcome !== 'ignore') {
                            $rootScope.$broadcast('authenticationFailure', outcome);
                        }
                    });
                }
            });
        }

        Idle.watch();
        $rootScope.$on('IdleStart', function () {
            if ($state.current.module == 'private') {
                var idleToken = $rootScope.currentUser && $rootScope.currentUser.token;
                sendSignout(idleToken);
                AuthStateService.endLocalSession(idleToken);
                clearPendingTransition();
                $modalStack.dismissAll('idle-timeout');
                $state.go('landing');
                toaster.pop({
                    type: 'warning',
                    body: 'Your session has expired. Please log in again.',
                    showCloseButton: true,
                    timeout: 0
                });
            }
        });

        // Used to keep the server-side session alive. The browser token is not
        // rotated here so in-flight requests in other tabs retain their guard.
        $rootScope.$on('Keepalive', function () {
            if ($state.current.module == 'private' && $rootScope.currentUser && $rootScope.currentUser.token) {
                $http.get('/users/keepalive');
            }
        });

        $rootScope.$state = $state;
        $rootScope.$on('$stateChangeSuccess', function() {
            if ($rootScope.currentUser && $rootScope.currentUser.authenticationReady) {
                clearPendingTransition();
            }
            document.body.scrollTop = document.documentElement.scrollTop = 0;
        });
        $rootScope.$on('$stateChangeStart', function (e, toState, toParams, fromState, fromParams) {
            if (splPages.indexOf(toState.name) > -1) {
                AuthStateService.resetForLogin();
                clearPendingTransition();
                return;
            }

            if (AuthStateService.isSessionChanged()) {
                AuthStateService.clearMemory();
                if (toState.module === 'private') {
                    e.preventDefault();
                    $state.go('landing');
                }
                return;
            }

            var storedToken = CookieService.getFreshValue('USER_TOKEN');

            if (!storedToken) {
                AuthStateService.clearMemory();
                clearPendingTransition();
                if (toState.module === 'private') {
                    e.preventDefault();
                    $state.go('landing');
                }
                return;
            }

            if ($rootScope.currentUser &&
                $rootScope.currentUser.token === storedToken &&
                $rootScope.currentUser.user &&
                $rootScope.currentUser.authenticationReady) {
                return;
            }

            // Do not instantiate private controllers until both the server
            // identity and its role set have been verified.
            if (toState.module === 'private') {
                e.preventDefault();
                pendingPrivateTransition = {
                    name: toState.name,
                    params: angular.copy(toParams),
                    token: storedToken
                };
            } else {
                clearPendingTransition();
            }

            if (AuthStateService.isHydrating(storedToken)) {
                return;
            }

            if (!AuthStateService.begin(storedToken)) {
                if (toState.module === 'private') {
                    $state.go('landing');
                }
                return;
            }

            var hydrateFromPublicState = toState.module === 'public';

            // Resolve the identity from the authenticated server session. The
            // browser token is never treated as sufficient proof of identity.
            $http.get('/users/me').then(function (res) {
                if (!AuthStateService.isCurrentToken(storedToken)) {
                    return;
                }

                if (!res.data || !res.data.user || !res.data.user._id ||
                    !res.data.user.client || !res.data.user.client.roles) {
                    failHydration(storedToken);
                    return;
                }

                if (!AuthStateService.matchesExpectedIdentity(res.data.user._id)) {
                    clearPendingTransition(storedToken);
                    AuthStateService.blockSessionChange();
                    $rootScope.$broadcast('authenticationFailure', 'sessionChanged');
                    return;
                }

                var hydratedUser = res.data,
                    authenticatedUserID = hydratedUser.user._id,
                    clientRoles = hydratedUser.user.client.roles;

                hydratedUser.token = storedToken;

                // Role resolution is part of authentication hydration; private
                // state controllers remain paused until it succeeds.
                $http.get("/users/role/" + JSON.stringify(clientRoles)).then(function (roleResponse) {
                    if (!AuthStateService.isCurrentToken(storedToken)) {
                        return;
                    }

                    hydratedUser.user.roles = roleResponse.data;
                    hydratedUser.role = clientRoles;
                    if (!AuthStateService.set(hydratedUser, false, true)) {
                        clearPendingTransition(storedToken);
                        $rootScope.$broadcast('authenticationFailure', 'sessionChanged');
                        return;
                    }

                    var admin = hydratedUser.user.isAdmin,
                        signupDate = new Date(hydratedUser.user.created).toJSON().slice(0,10),
                        oldSignupDate = new Date('2019-04-01').toJSON().slice(0,10),
                        newTerm = hydratedUser.user.newTermAccepted,
                        pushNotify = hydratedUser.user.pushNotify,
                        resumeTransition = pendingPrivateTransition &&
                            pendingPrivateTransition.token === storedToken ? pendingPrivateTransition : undefined;

                    clearPendingTransition(storedToken);

                    if (admin && !pushNotify && AuthStateService.isCurrentToken(storedToken)) {
                        $modal.open({
                            templateUrl: 'views/modal_pushnotify.html',
                            backdrop: false,
                            controller: 'UsersCtrl',
                            windowClass: "right fade modal-signup",
                            resolve: {
                                loadPlugin: function ($ocLazyLoad) {
                                    return $ocLazyLoad.load([
                                        {
                                            files: ['js/controllers/userctrl.js']
                                        }
                                    ]);
                                }
                            }
                        });
                    }

                    if (admin === true && signupDate < oldSignupDate && newTerm !== true &&
                        AuthStateService.isCurrentToken(storedToken)) {
                        $modal.open({
                            templateUrl : 'views/modal_useragreement.html',
                            backdrop: false,
                            controller : 'userAgreementCtrl',
                            windowClass: "right fade modal-signup",
                            resolve: {
                                loadPlugin: function ($ocLazyLoad) {
                                    return $ocLazyLoad.load([
                                        {
                                            files: ['js/controllers/user_agreementctrl.js']
                                        }
                                    ]);
                                }
                            }
                        });
                    }

                    // Get user regions for setup.
                    $http.get("/users/region/setup").then(function (regionResponse) {
                        if (!AuthStateService.isCurrentToken(storedToken)) {
                            return;
                        }
                        $rootScope.currentUser.user.availableRegions = regionResponse.data.availableRegions || [];
                        $rootScope.currentUser.user.choosedRegion = regionResponse.data.choosedRegion || [];
                    }, function () {
                        if (!AuthStateService.isCurrentToken(storedToken)) {
                            return;
                        }
                        $rootScope.currentUser.user.availableRegions = [];
                        $rootScope.currentUser.user.choosedRegion = [];
                    });

                    // Get user photo.
                    $http.get('/users/photo/' + authenticatedUserID).then(function (photoResponse) {
                        if (AuthStateService.isCurrentToken(storedToken)) {
                            $rootScope.currentUser.pic = photoResponse.data.photo;
                        }
                    });

                    // Get client logo.
                    $http.get('/users/clientlogo/' + authenticatedUserID).then(function (logoResponse) {
                        if (AuthStateService.isCurrentToken(storedToken)) {
                            $rootScope.clientlogo = logoResponse.data.clientlogo;
                        }
                    });

                    if (resumeTransition) {
                        $state.go(resumeTransition.name, resumeTransition.params);
                    } else if (hydrateFromPublicState) {
                        $state.go("dashboards.dashboard_1");
                    }
                }, function () {
                    failHydration(storedToken);
                });
            }, function () {
                clearPendingTransition(storedToken);
                failHydration(storedToken);
            });
        });
        // Diagnostic: capture state change errors/success for easier debugging of routing/template issues
        // $rootScope.$on('$stateChangeError', function (event, toState, toParams, fromState, fromParams, error) {
        //     if (console && console.error) console.error('$stateChangeError: toState=', toState && toState.name, 'error=', error);
        // });
        // $rootScope.$on('$stateChangeSuccess', function (event, toState) {
        //     if (console && console.log) console.log('$stateChangeSuccess: now at', toState && toState.name);
        // });
    });
