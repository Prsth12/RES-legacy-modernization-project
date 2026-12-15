function assessmentCtrl($scope, $state, $http, $filter, DTOptionsBuilder, DTColumnDefBuilder, DTColumnBuilder, toaster, LookupService, ConfirmOnDelete, ParticipantService, Upload, $rootScope, $window,
                        $controller, AssessmentService, $compile, ExportService, updateArchiveAssessmentService, $translate) {

    // (debug logs removed)

    // Enable follow-up debug display in template (false by default)
    $scope.showFollowUpDebug = false;

    // Helper used by the template to enable/disable the Add Note button
    $scope.hasFollowUpNoteText = function () {
        try {
            // Prefer the form's viewValue when available (handles cases where ng-model
            // hasn't been updated yet due to directive timing). The ng-form is named
            // `followUpForm` in the template so it should be available on scope.
            if ($scope.followUpForm && $scope.followUpForm.newFollowUpNote && $scope.followUpForm.newFollowUpNote.$viewValue !== undefined) {
                var v = $scope.followUpForm.newFollowUpNote.$viewValue || '';
                if (v.toString().trim().length > 0) return true;
            }
            // Fallback to bound model
            if (($scope.newFollowUpNote || '').toString().trim().length > 0) return true;
            // Final fallback: read DOM element value (covers more stubborn directive cases)
            var el = document.querySelector('[name="newFollowUpNote"]');
            if (el && el.value && el.value.toString().trim().length > 0) return true;
            return false;
        } catch (e) {
            return false;
        }
    };

    $controller('documentCtrl', {$scope: $scope});
    $scope.referral = {};
    $scope.referral.participantsObj = [];
    $scope.referral.servicesObj = [];
    $scope.referral.suppliersObj = [];
    $scope.referral.initiativesObj = [];
    $scope.referral.suppliers = [];
    $scope.referral.participants = [];
    $scope.participants = []; //Only Active Participants
    $scope.serviceparticipants = []; //Only Active Service Participants
    $scope.allParticipants = [];
    $scope.referrals = [];
    $scope.assessmentquestions = [];
    $scope.selfAssessmentQuestions = [];
    $scope.mentalHealthAssmtQuests = [];
    $scope.socAndFamInfAssmtQuests = [];
    $scope.clientPerProAssmtQuests = [];
    $scope.subsUseAssmtQuests = [];
    $scope.cogAndBehThkingAssmtQuests = [];
    /*$scope.caseAssessmentQuestions = [];*/
    $scope.traumaAssessmentQuestions = [];
    $scope.lifeStabzAssmtQuests = [];
    $scope.assessmentquestionsedit = [];
    $scope.assessments = [];
    $scope.participant = {};
    $scope.selfandcaseQuestEdit = {};
    $scope.assessmentquestionsview = [];
    $scope.selfandcaseQuestView = {};
    $scope.showRnrMsg = true;
    $scope.showRnrMsgEdit = true;
    $scope.finalMeasures = {};
    $scope.finalMeasuresEdit = {};
    $scope.formTabInd = false;
    $scope.assessment={};
    $scope.assessmentlang=false;
    //Assessments main grid

    var vm = this;
    vm.archive = archiveAssessmentByID;
    vm.viewAssessment = $scope.viewAssessmentByID;
    vm.edit = $scope.getAssessmentByID;
    vm.delete = deleteAssessment;
    vm.urica = $scope.getUricaScore;
    vm.cppa = $scope.getCPPAScore;
    vm.ace = $scope.getAceScore;
    vm.finalMeasure = $scope.getFinalMeasurePdf;
    vm.dtInstanceASS = {};
    vm.dtColumnsASS = [
        DTColumnBuilder.newColumn('firstname').withTitle('First Name').withOption('name', 'firstname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('lastname').withTitle('Last Name').withOption('name', 'lastname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('type').withTitle('Type').withOption('name', 'type').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('status').withTitle('Status').withOption('name', 'status').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('created').withTitle('Created Date').withOption('name', 'created').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('updated').withTitle('Updated Date').withOption('name', 'updated').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Actions').notSortable().renderWith(function (data) {
            var isDisabled = (data.status == 'Completed') ? true : false;
            var isUrica = ((data.type == 'URICA Scale') && (data.status == 'Completed')) ? true : false;
            var isFinal = ((data.type == 'Final Measures') && (data.status == 'Completed')) ? true : false;
            var showUrica = ((data.type == 'URICA Scale') && (data.isActive)) ? true : false;
            var isACE = ((data.type == 'Adverse Childhood Experience') && (data.status == 'Completed')) ? true : false;
            var showACE = ((data.type == 'Adverse Childhood Experience') && (data.isActive)) ? true : false;
            var isCPPA = ((data.type == 'Client Periodical Progress Assessment') && (data.status == 'Completed')) ? true : false;
            var showCPPA = ((data.type == 'Client Periodical Progress Assessment') && (data.isActive)) ? true : false;
            var ngShow = (data.isActive) ? true : false;
            return '<button type="button" class="btn btn-default btn-circle" tooltip-placement="top" tooltip="View Assessment" ng-click="showCase.viewAssessment(\'' + data._id + ',' + data.type + '\');"><i class="glyphicon glyphicon-eye-open"></i> </button>' +
                '<button type="button" ng-show="' + ngShow + '" access="assessments.write" class="btn btn-warning btn-circle" tooltip-placement="top" tooltip="Edit Assessment" ng-click="showCase.edit(\'' + data._id + ',' + data.type + '\');" ng-disabled="' + isDisabled + '"><i class="glyphicon glyphicon-edit"> </i></button>' +
                '<button type="button" access="assessments.write" class="btn btn-danger btn-circle" tooltip-placement="top" tooltip="Delete Assessment" ng-click="showCase.delete(\'' + data._id + ',' + data.type + '\');"><i class="glyphicon glyphicon-remove"></i> </button>' +
                '<button type="button" ng-if="' + showUrica + '" access="assessments.write" class="btn btn-info btn-circle" tooltip-placement="top" tooltip="View URICA Results" ng-click="showCase.urica(\'' + data._id + '\');" ng-hide="' + !isUrica + '"><i class="glyphicon glyphicon-play"> </i></button>' +
                '<button type="button" ng-if="' + isFinal + '" access="assessments.write" class="btn btn-info btn-circle" tooltip-placement="top" tooltip="Download FinalMeasure Results" ng-click="showCase.finalMeasure(\'' + data._id + '\');" ng-hide="' + !isFinal + '"><i class="glyphicon glyphicon-download-alt"> </i></button>' +
                '<button type="button" ng-if="' + showACE + '" access="assessments.write" class="btn btn-info btn-circle" tooltip-placement="top" tooltip="View ACE Results" ng-click="showCase.ace(\'' + data._id + '\');" ng-hide="' + !isACE + '"><i class="glyphicon glyphicon-play"> </i></button>' +
                '<button type="button" ng-if="' + showCPPA + '" access="assessments.write" class="btn btn-success btn-circle" tooltip-placement="top" tooltip="View CPPA Results" ng-click="showCase.cppa(\'' + data._id + '\');" ng-hide="' + !isCPPA + '"><i class="glyphicon glyphicon-play"> </i></button> '+
                '<button type="button" ng-show="' + isDisabled + '" access="assessments.write" class="btn btn-default btn-circle" tooltip-placement="top" tooltip="Archive Assessment" ng-click="showCase.archive(\'' + data._id + ',' + data.type + '\');" ><i class="glyphicon glyphicon-th-list"> </i></button> ';
        })
    ];

    function createdRow(row, data, dataIndex) {
        $compile(angular.element(row).contents())($scope);
    }

    vm.dataTableURLParams = {};
    vm.dataTableURLParams.isExcel = false;
    vm.dtOptionsASS = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/participants/assessment/getAllParticipantAssessments/',
            type: 'GET',
            contentType: 'application/json',
            dataType: 'json',
            accepts: "application/json",
            headers: {
                Accept: "application/json",
                'x-access-token': $rootScope.currentUser.token
            },
            data: function (d, settings) {
                var api = new $.fn.dataTable.Api(settings);
                // Update URL
                if (!d.search.value) {
                    d.search.value = 'NULL';
                }

                if (d.order[0].column == 0 && d.order[0].dir == 'desc') {
                    d.sort = {"firstname": -1}
                }
                if (d.order[0].column == 0 && d.order[0].dir == 'asc') {
                    d.sort = {"firstname": 1}
                }
                if (d.order[0].column == 1 && d.order[0].dir == 'desc') {
                    d.sort = {"lastname": -1}
                }
                if (d.order[0].column == 1 && d.order[0].dir == 'asc') {
                    d.sort = {"lastname": 1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'desc') {
                    d.sort = {"type": -1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'asc') {
                    d.sort = {"type": 1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'desc') {
                    d.sort = {"status": -1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'asc') {
                    d.sort = {"status": 1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'desc') {
                    d.sort = {"created": -1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'asc') {
                    d.sort = {"created": 1}
                }
                if (d.order[0].column == 5 && d.order[0].dir == 'desc') {
                    d.sort = {"updated": -1}
                }
                if (d.order[0].column == 5 && d.order[0].dir == 'asc') {
                    d.sort = {"updated": 1}
                }

                if (_.isEmpty(d.sort)) {
                    d.sort = {"firstname": 1}
                }

                vm.dataTableURLParams = encodeURIComponent(JSON.stringify(d));
                api.ajax.url(
                    '/participants/assessment/getAllParticipantAssessments/' + false + '/' + vm.dataTableURLParams);
                vm.dtDraw = d.draw;
                return encodeURIComponent(JSON.stringify(d));
            },
            error : function(res){
                toaster.pop({
                    type: 'error',
                    body: res.responseJSON.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            }
        })
        .withLightColumnFilter({
            '0': {
                type: 'text'
            },
            '1': {
                type: 'text'
            },
            '2': {
                type: 'text'
            },
            '3': {
                type: 'text'
            },
            '4': {
                type: 'text'
            },
            '5': {
                type: 'text'
            }
        })
        .withOption('retrieve', true)
        .withButtons([
            {
                text: 'CSV', title: 'Reentry Assessments',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/participants/assessment/getAllParticipantAssessments/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Assessments', '', '', 'CSV', data);
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: 'Unable to export',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
                }
            },
            {
                text: "Excel", title: 'Reentry Assessments',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/participants/assessment/getAllParticipantAssessments/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Assessments', '', '', 'Excel', data);
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: 'Unable to export',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
                }
            }
        ])
        .withDataProp(function (json) {
            json.draw = vm.dtDraw;
            json.recordsTotal = json.list.length;
            json.recordsFiltered = json.list.length;
            return json.list;
        })
        .withDataProp('data')
        .withOption('processing', true)
        .withOption('serverSide', true)
        .withPaginationType('full_numbers')
        .withOption('createdRow', createdRow);

    /**
     * Language selection
     */
    $translate.use('en');
    $scope.languageChosen = function (language) {
        $translate.use(language);
    };
    //dtoptions for Reentry Self Assessment Attachment
    $scope.dtOptionsSaa = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Attachment',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Attachment',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //get active participants for picklists
    $scope.getParticipantsList = function () {
        ParticipantService.getActiveParticipants().then(function (res) {
            $scope.participants = res.data;
        }, function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while loading client list!',
                showCloseButton: true,
                timeout: 5000
            });
        });
    };
    $scope.getParticipantsList();

    //get active service participants for picklists
    $scope.getServiceParticipantsList = function () {
        ParticipantService.getActiveServiceParticipants().then(function (res) {
            $scope.serviceparticipants = res.data;
        }, function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while loading client list!',
                showCloseButton: true,
                timeout: 5000
            });
        });
    };
    $scope.getServiceParticipantsList();

    //get all participants for picklists
    ParticipantService.getParticipants().then(function (res) {
        $scope.allParticipants = res.data;
    }, function (err) {
        toaster.pop({
            type: err.data.status || 'error',
            body: err.data.message || 'Something went wrong while loading client list!',
            showCloseButton: true,
            timeout: 5000
        });
    });


    $scope.getSelfAssmtQuest = function () {
        $scope.fmHasSubmitted = false;
        $scope.showRnrMsg = true;
        $http.get('/assessmentquestions/getassessmentquestions/' + 'selfassessment').then(function (res) {
            $scope.assessmentquestions = res.data;
            if ($scope.assessmentquestions["selfassessment"]) {
                $scope.selfAssessmentQuestions = $scope.assessmentquestions["selfassessment"];
            }
        }, function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };

    $scope.getMentalHealthAssmtQuest = function () {
        $scope.showRnrMsg = true;
        $http.get('/assessmentquestions/getassessmentquestions/' + 'mentalhealth').then(function (res) {
            $scope.assessmentquestions = res.data;
            if ($scope.assessmentquestions["mentalhealth"]) {
                $scope.mentalHealthAssmtQuests = $scope.assessmentquestions["mentalhealth"];
            }
        }, function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.getSocAndFamInfAssmtQuest = function () {
        $scope.showRnrMsg = true;
        $http.get('/assessmentquestions/getassessmentquestions/' + 'socialandfamilialInf').then(function (res) {
            $scope.assessmentquestions = res.data;
            if ($scope.assessmentquestions["socialandfamilialInf"]) {
                $scope.socAndFamInfAssmtQuests = $scope.assessmentquestions["socialandfamilialInf"];
            }
        }, function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.getClientPerProAssmtQuest = function () {
        $scope.showRnrMsg = false;
        $http.get('/assessmentquestions/getassessmentquestions/' + 'clientperiodicalprogress').then(function (res) {
            $scope.assessmentquestions = res.data;
            if ($scope.assessmentquestions["clientperiodicalprogress"]) {
                $scope.clientPerProAssmtQuests = $scope.assessmentquestions["clientperiodicalprogress"];
            }
        }, function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.getSubsUseAssmtQuest = function () {
        $scope.showRnrMsg = true;
        $http.get('/assessmentquestions/getassessmentquestions/' + 'substanceuse').then(function (res) {
            $scope.assessmentquestions = res.data;
            if ($scope.assessmentquestions["substanceuse"]) {
                $scope.subsUseAssmtQuests = $scope.assessmentquestions["substanceuse"];
            }
        }, function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.getDirTraumaAssmtQuest = function () {
        $scope.showRnrMsg = true;
        $http.get('/assessmentquestions/getassessmentquestions/' + 'directtraumaassessment').then(function (res) {
            $scope.assessmentquestions = res.data;
            if ($scope.assessmentquestions["directtraumaassessment"]) {
                $scope.traumaAssessmentQuestions = $scope.assessmentquestions["directtraumaassessment"];
            }
        }, function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.getLifeStabzAssmtQuest = function () {
        $scope.showRnrMsg = true;
        $http.get('/assessmentquestions/getassessmentquestions/' + 'lifestabilizers').then(function (res) {
            $scope.assessmentquestions = res.data;
            if ($scope.assessmentquestions["lifestabilizers"]) {
                $scope.lifeStabzAssmtQuests = $scope.assessmentquestions["lifestabilizers"];
            }
        }, function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.getCogAndBehThkingAssmtQuest = function () {
        $scope.showRnrMsg = true;
        $http.get('/assessmentquestions/getassessmentquestions/' + 'cogandbehvlthinking').then(function (res) {
            $scope.assessmentquestions = res.data;
            if ($scope.assessmentquestions["cogandbehvlthinking"]) {
                $scope.cogAndBehThkingAssmtQuests = $scope.assessmentquestions["cogandbehvlthinking"];
            }
        }, function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };

    $scope.ACEAssmtQuests = [];
    $scope.getACEAssmtQuest = function () {
        $scope.showRnrMsg = true;
        $http.get('/assessmentquestions/getassessmentquestions/' + 'ace').then(function (res) {
            $scope.assessmentquestions = res.data;
            if ($scope.assessmentquestions["ace"]) {
                $scope.ACEAssmtQuests = $scope.assessmentquestions["ace"];
            }
        }, function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };

    $scope.fhPreAssmtQuests = [];
    $scope.getFHPreAssmtQuest = function () {
        $scope.showRnrMsg = true;
        $http.get('/assessmentquestions/getassessmentquestions/' + 'fatherhoodPreAssessment').then(function (res) {
            $scope.assessmentquestions = res.data;
            if ($scope.assessmentquestions["fatherhoodPreAssessment"]) {
                $scope.fhPreAssmtQuests = $scope.assessmentquestions["fatherhoodPreAssessment"];
            }
        }, function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.fhPostAssmtQuests = [];
    $scope.getFHPostAssmtQuest = function () {
        $scope.showRnrMsg = true;
        $http.get('/assessmentquestions/getassessmentquestions/' + 'fatherhoodPostAssessment').then(function (res) {
            $scope.assessmentquestions = res.data;
            if ($scope.assessmentquestions["fatherhoodPostAssessment"]) {
                $scope.fhPostAssmtQuests = $scope.assessmentquestions["fatherhoodPostAssessment"];
            }
        }, function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.mhPreAssmtQuests = [];
    $scope.getMHPreAssmtQuest = function () {
        $scope.showRnrMsg = true;
        $http.get('/assessmentquestions/getassessmentquestions/' + 'motherhoodPreAssessment').then(function (res) {
            $scope.assessmentquestions = res.data;
            if ($scope.assessmentquestions["motherhoodPreAssessment"]) {
                $scope.mhPreAssmtQuests = $scope.assessmentquestions["motherhoodPreAssessment"];
            }
        }, function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.mhPostAssmtQuests = [];
    $scope.getMHPostAssmtQuest = function () {
        $scope.showRnrMsg = true;
        $http.get('/assessmentquestions/getassessmentquestions/' + 'motherhoodPostAssessment').then(function (res) {
            $scope.assessmentquestions = res.data;
            if ($scope.assessmentquestions["motherhoodPostAssessment"]) {
                $scope.mhPostAssmtQuests = $scope.assessmentquestions["motherhoodPostAssessment"];
            }
        }, function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.uricaAssmtQuests = [];
    $scope.getUricaAssmtQuest = function () {
        $scope.showRnrMsg = false;
        $http.get('/assessmentquestions/getassessmentquestions/' + 'uricaAssessment').then(function (res) {
            $scope.assessmentquestions = res.data;
            if ($scope.assessmentquestions["uricaAssessment"]) {
                $scope.uricaAssmtQuests = $scope.assessmentquestions["uricaAssessment"];
            }
        }, function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };

    $scope.finalAssmtQuests = [];
    $scope.getFinalMeasureAssmtQuest = function () {
        $scope.finalMeasures = {};
    };
    $scope.finalMeasuresCurrentPage = 0;
    $scope.currentPage = 0;
    $scope.subsUseCurrentPage = 0;
    $scope.fhPreCurrentPage = 0;
    $scope.fhPostCurrentPage = 0;
    $scope.mhPreCurrentPage = 0;
    $scope.mhPostCurrentPage = 0;

    $scope.pageSize = 1;

    $scope.numberOfPages = function (questions) {
        return Math.ceil(questions.length / $scope.pageSize);
    };

    $scope.updateAssessmentsAnswerValue = function (assessment, answer, parent, child) {
        assessment[parent].questions[child].answer.forEach(function (d) {
            d.answered = answer === d;
        })
    };

    $scope.updateEditAnswerValue = function (answer, id) {

        $scope.assessmentquestionsedit.category.forEach(function (b) {
            b.questions.forEach(function (c) {
                if (c._id === id) {
                    c.answer.forEach(function (d) {
                        d.answered = answer === d;
                    })
                }
            })
        });
    };

    $scope.isValidAssessment = function (assessment, callback) {
        $scope.entry = 'enter';
        angular.forEach(assessment, function (assess) {
            angular.forEach(assess.questions, function (answer) {
                $scope.isAnswered = false;
                angular.forEach(answer.answer, function (isReq) {
                    if (isReq.answered) {
                        $scope.isAnswered = true;
                    }
                });
                if (!$scope.isAnswered) {
                    $scope.entry = 'exit';
                    return false;
                }
            });
            if ($scope.entry == 'exit') {
                return false;
            }
        });
        callback($scope.entry);
    };

    $scope.setAssessmentForm = function(form, restrictToGrid){
        $scope.participant = {};
        form.$setPristine();
        form.$$parentForm.$setPristine();
        if(!restrictToGrid){
            $state.go("assessments.view_assessments");
        }
    }

    $scope.addSelfAssmt = function (status, form) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.selfAssessmentQuestions, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Self Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.setAssessmentForm(form, false);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.selfAssessmentQuestions, function (isValid) {
                    if (isValid === 'enter') {
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.selfAssessmentQuestions, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Self Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.setAssessmentForm(form, false);
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Client Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.mentalHealthCond = {};
    //$scope.mentalHealthType.isReq = true;
    $scope.addMentalHealthAssmt = function (status, form) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.mentalHealthAssmtQuests, status, $scope.mentalHealthCond.hasPrevCurrentMH).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Mental Health Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.mentalHealthCond = {};
                    $scope.setAssessmentForm(form, false);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                if ($scope.mentalHealthCond.hasPrevCurrentMH === true) {
                    $scope.isValidAssessment($scope.mentalHealthAssmtQuests, function (isValid) {
                        if (isValid === 'enter') {
                            AssessmentService.addAssessment($scope.participant.participantID, $scope.mentalHealthAssmtQuests, status, $scope.mentalHealthCond.hasPrevCurrentMH).then(function (res) {
                                toaster.pop({
                                    type: 'success',
                                    body: 'Mental Health Assessment added successfully.',
                                    showCloseButton: true,
                                    timeout: 2000
                                });
                                $scope.mentalHealthCond = {};
                                $scope.setAssessmentForm(form, false);
                            }, function (err) {
                                toaster.pop({
                                    type: 'error',
                                    body: err.data.message || 'Something went wrong.',
                                    showCloseButton: true,
                                    timeout: 2000
                                });
                            });
                        } else {
                            toaster.pop({
                                type: 'error',
                                body: 'Please select an answer to all questions.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        }
                    });
                } else if ($scope.mentalHealthCond.hasPrevCurrentMH === false) {
                    AssessmentService.addAssessment($scope.participant.participantID, $scope.mentalHealthAssmtQuests, status, $scope.mentalHealthCond.hasPrevCurrentMH).then(function (res) {
                        toaster.pop({
                            type: 'success',
                            body: 'Mental Health Assessment added successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $scope.mentalHealthCond = {};
                        $scope.setAssessmentForm(form, false);
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: err.data.message || 'Something went wrong.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
                } else {
                    toaster.pop({
                        type: 'error',
                        body: 'Please select an answer to all questions.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Client Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addSocAndFamInfAssmt = function (status, form) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.socAndFamInfAssmtQuests, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Social And Familial Influences Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.setAssessmentForm(form, false);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.socAndFamInfAssmtQuests, function (isValid) {
                    if (isValid === 'enter') {
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.socAndFamInfAssmtQuests, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Social And Familial Influences Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.setAssessmentForm(form, false);
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Client Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addClientPerProAssmt = function (status, form) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.clientPerProAssmtQuests, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client Periodical Progress Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.setAssessmentForm(form, false);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.clientPerProAssmtQuests, function (isValid) {
                    if (isValid === 'enter') {
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.clientPerProAssmtQuests, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Client Periodical Progress Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.setAssessmentForm(form, true);
                            $scope.cppa = {};
                            $scope.cppa.questions = [];
                            $scope.cppa.cppaScore = [];
                            if (status === 'Completed') {
                                $scope.cppa = res.data;
                                $scope.cppaConfig.series[0].data = $scope.cppa.cppaQuestion.questions;
                                $scope.cppaCalc($scope.cppa.cppaScore, function (cppaAvg) {
                                    if (cppaAvg) {
                                        $state.go("assessments.participant_cppascore");
                                    }
                                });
                            } else {
                                $state.go("assessments.view_assessments");
                            }
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Client Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.cppaConfig = {
        loading: false,
        options: {
            chart: {
                type: 'pie'
            }
        },
        title: {
            text: 'Periodical Progress Results'
        },
        plotOptions: {
            pie: {
                allowPointSelect: true,
                cursor: 'pointer',
                dataLabels: {
                    enabled: true,
                    format: '<i>{point.name}</i>',
                    style: {
                        color: (Highcharts.theme && Highcharts.theme.contrastTextColor) || 'black'
                    }
                }
            }
        },
        series: [{
            innerSize: '50%',
            data: [],
            dataLabels: {
                enabled: true,
                padding: 3
            },
            name: "Periodical Progress",
            enableMouseTracking: false
        }],
        noData: 'No data to display'
    };
    // Stability and Well Being

    $scope.cppaLineChartConfigSW = {
        loading: false,
        options: {
            chart: {
                type: 'line'
            },
            legend: {
                labelFormatter: function () {
                    return 'Q: ' + this.name;
                }
            },
            tooltip: {
                headerFormat: '<span style="font-size:11px">Q:{series.name} </span><br>',
                pointFormat: '<span style="color:{point.color}">{point.name} <b>={point.y}<b> </span><br>'
            },
        },
        title: {
            text: 'Stability & Well-being'
        },
        xAxis: {
            categories: []
        },
        yAxis: {
            labels: {
                style: {
                    color: "black"
                }
            },
            categories: [],
        },
        tooltip: {
            /* headerFormat: '<span style="font-size:11px">{series.name} {series.data}</span><br>',*/
            pointFormat: '<span style="color:{point.color}"><span> Q1</span>{point.name}</span> of total<br/>'
        },
        plotOptions: {
            line: {
                allowPointSelect: true,
                cursor: 'pointer',
                dataLabels: {
                    enabled: true,
                    format: '<i> {point.series}</i>',
                    style: {
                        color: (Highcharts.theme && Highcharts.theme.contrastTextColor) || 'black'
                    }
                }
            }
        },
        series: [],
        noData: 'No data to display'
    };

// Life Stabilizers
    $scope.cppaLineChartConfigLS = {
        loading: false,
        options: {
            chart: {
                type: 'line'
            },
            legend: {
                labelFormatter: function () {
                    return 'Q: ' + this.name;
                }
            },
            tooltip: {
                headerFormat: '<span style="font-size:11px">Q:{series.name} </span><br>',
                pointFormat: '<span style="color:{point.color}">{point.name} <b>={point.y}<b> </span><br>'
            },
        },
        title: {
            text: 'Life Stabilizers'
        },
        xAxis: {
            categories: []
        },
        yAxis: {
            labels: {
                style: {
                    color: "black"
                }
            },
            categories: [],
        },

        plotOptions: {
            line: {
                allowPointSelect: true,
                cursor: 'pointer',
                dataLabels: {
                    enabled: true,
                    format: '<i>{point.series}</i>',
                    style: {
                        color: (Highcharts.theme && Highcharts.theme.contrastTextColor) || 'black'
                    }
                }
            }
        },
        series: [],
        noData: 'No data to display'
    };

    //Social Familial Influences

    $scope.cppaLineChartConfigSF = {
        loading: false,
        options: {
            chart: {
                type: 'line'
            },
            legend: {
                labelFormatter: function () {
                    return 'Q: ' + this.name;
                }
            },
            tooltip: {
                headerFormat: '<span style="font-size:11px">Q:{series.name} </span><br>',
                pointFormat: '<span style="color:{point.color}">{point.name} <b>={point.y}<b> </span><br>'
            },
        },
        title: {
            text: 'Social/Familial Influences'
        },
        xAxis: {
            categories: []
        },
        yAxis: {
            labels: {
                style: {
                    color: "black"
                }
            },
            categories: [],
        },

        plotOptions: {
            line: {
                allowPointSelect: true,
                cursor: 'pointer',
                dataLabels: {
                    enabled: true,
                    format: '<i>{point.series}</i>',
                    style: {
                        color: (Highcharts.theme && Highcharts.theme.contrastTextColor) || 'black'
                    }
                }
            }
        },
        series: [],
        noData: 'No data to display'
    };

// Cognitive Behavioral Thinking
    $scope.cppaLineChartConfigCBT = {
        loading: false,
        options: {
            chart: {
                type: 'line'
            },
            legend: {
                labelFormatter: function () {
                    return 'Q: ' + this.name;
                }
            },
            tooltip: {
                headerFormat: '<span style="font-size:11px">Q:{series.name} </span><br>',
                pointFormat: '<span style="color:{point.color}">{point.name} <b>={point.y}<b> </span><br>'
            },
        },
        title: {
            text: 'Cognitive/Behavioral Thinking'
        },
        xAxis: {
            categories: []
        },
        yAxis: {
            labels: {
                style: {
                    color: "black"
                }
            },
            categories: [],
        },

        plotOptions: {
            line: {
                allowPointSelect: true,
                cursor: 'pointer',
                dataLabels: {
                    enabled: true,
                    format: '<i>{point.series}</i>',
                    style: {
                        color: (Highcharts.theme && Highcharts.theme.contrastTextColor) || 'black'
                    }
                }
            }
        },
        series: [],
        noData: 'No data to display'
    };
    $scope.substanceUseCond = {};
    //$scope.substanceUseType.isReq = true;
    $scope.addSubsUseAssmt = function (status, form) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.subsUseAssmtQuests, status, $scope.substanceUseCond.hasPrevCurrentSU).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Substance Use Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.substanceUseCond = {};
                    $scope.setAssessmentForm(form, false);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                if ($scope.substanceUseCond.hasPrevCurrentSU === true) {
                    $scope.isValidAssessment($scope.subsUseAssmtQuests, function (isValid) {
                        if (isValid === 'enter') {
                            AssessmentService.addAssessment($scope.participant.participantID, $scope.subsUseAssmtQuests, status, $scope.substanceUseCond.hasPrevCurrentSU).then(function (res) {
                                toaster.pop({
                                    type: 'success',
                                    body: 'Substance Use Assessment added successfully.',
                                    showCloseButton: true,
                                    timeout: 2000
                                });
                                $scope.substanceUseCond = {};
                                $scope.setAssessmentForm(form, false);
                            }, function (err) {
                                toaster.pop({
                                    type: 'error',
                                    body: err.data.message || 'Something went wrong.',
                                    showCloseButton: true,
                                    timeout: 2000
                                });
                            });
                        } else {
                            toaster.pop({
                                type: 'error',
                                body: 'Please select an answer to all questions.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        }
                    });
                } else if ($scope.substanceUseCond.hasPrevCurrentSU === false) {
                    AssessmentService.addAssessment($scope.participant.participantID, $scope.subsUseAssmtQuests, status, $scope.substanceUseCond.hasPrevCurrentSU).then(function (res) {
                        toaster.pop({
                            type: 'success',
                            body: 'Substance Use Assessment added successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $scope.substanceUseCond = {};
                        $scope.setAssessmentForm(form, false);
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: err.data.message || 'Something went wrong.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
                } else {
                    toaster.pop({
                        type: 'error',
                        body: 'Please select an answer to all questions.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Client Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addTraumaAssessment = function (status, form) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.traumaAssessmentQuestions, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Direct Trauma Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.setAssessmentForm(form, false);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.traumaAssessmentQuestions, function (isValid) {
                    if (isValid === 'enter') {
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.traumaAssessmentQuestions, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Direct Trauma Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.setAssessmentForm(form, false);
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Client Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addLifeStabzAssmt = function (status, form) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.lifeStabzAssmtQuests, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Life Stabilizers Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.setAssessmentForm(form, false);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.lifeStabzAssmtQuests, function (isValid) {
                    if (isValid === 'enter') {
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.lifeStabzAssmtQuests, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Life Stabilizers Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.setAssessmentForm(form, false);
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Client Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addCogAndBehThkingAssmt = function (status, form) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.cogAndBehThkingAssmtQuests, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Cognitive and Behavioral Thinking Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.setAssessmentForm(form, false);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.cogAndBehThkingAssmtQuests, function (isValid) {
                    if (isValid === 'enter') {
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.cogAndBehThkingAssmtQuests, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Cognitive and Behavioral Thinking Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.setAssessmentForm(form, false);
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Client Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addFHPreAssmt = function (status ,form) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.fhPreAssmtQuests, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Fatherhood Pre-Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.setAssessmentForm(form, false);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.fhPreAssmtQuests, function (isValid) {
                    if (isValid === 'enter') {
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.fhPreAssmtQuests, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Fatherhood Pre-Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.setAssessmentForm(form, false);
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Client Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addFHPostAssmt = function (status, form) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.fhPostAssmtQuests, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Fatherhood Post-Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.setAssessmentForm(form, false);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.fhPostAssmtQuests, function (isValid) {
                    if (isValid === 'enter') {
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.fhPostAssmtQuests, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Fatherhood Post-Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.setAssessmentForm(form, false);
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Client Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addMHPreAssmt = function (status, form) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.mhPreAssmtQuests, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Motherhood Pre-Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.setAssessmentForm(form, false);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.mhPreAssmtQuests, function (isValid) {
                    if (isValid === 'enter') {
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.mhPreAssmtQuests, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Motherhood Pre-Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.setAssessmentForm(form, false);
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Client Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addMHPostAssmt = function (status, form) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.mhPostAssmtQuests, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Motherhood Post-Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.setAssessmentForm(form, false);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.mhPostAssmtQuests, function (isValid) {
                    if (isValid === 'enter') {
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.mhPostAssmtQuests, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Motherhood Post-Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.setAssessmentForm(form, false);
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Client Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.cppaCalc = function (cppaData, callback) {
        $scope.cppaScore = {
            cppaScoreAvg: 0,
            totalQuestions: 0,
            stageInfo: "None"
        };
        $scope.cppaCategory = ['In Crisis', 'Vulnerable', 'Safe', 'Building Capacity', 'Empowered'];
        $scope.inCrisisObj = {
            category: "In Crisis",
            questions: ["None"]
        };
        $scope.vulnerableObj = {
            category: "Vulnerable",
            questions: ["None"]
        };
        $scope.safeObj = {
            category: "Safe",
            questions: ["None"]
        };
        $scope.buildingCapacityObj = {
            category: "Building Capacity",
            questions: ["None"]
        };
        $scope.empoweredObj = {
            category: "Empowered",
            questions: ["None"]
        };

        if (!_.isEmpty(cppaData)) {
            angular.forEach(cppaData, function (cppa) {
                $scope.cppaScore.cppaScoreAvg += cppa.totalPoints;
                $scope.cppaScore.totalQuestions += cppa.questions ? cppa.questions.length : 0;
                switch (cppa._id) {
                    case 1:
                        $scope.inCrisisObj.questions = cppa.questions;
                        break;
                    case 2:
                        $scope.vulnerableObj.questions = cppa.questions;
                        break;
                    case 3:
                        $scope.safeObj.questions = cppa.questions;
                        break;
                    case 4:
                        $scope.buildingCapacityObj.questions = cppa.questions;
                        break;
                    case 5:
                        $scope.empoweredObj.questions = cppa.questions;
                        break;
                }
            });
            $scope.cppaScore.cppaScoreAvg = Math.round(($scope.cppaScore.cppaScoreAvg / $scope.cppaScore.totalQuestions) * 100) / 100;
            $scope.cppaScore.stageInfo = $scope.cppaCategory[Math.floor($scope.cppaScore.cppaScoreAvg) - 1];
        }
        callback('success');
    };

    $scope.uricaAvgCalc = function (uricaData, callback) {
        $scope.uricaReadForChg = {
            cCont: 0,
            cAct: 0,
            cMaint: 0,
            cPreCont: 0,
            cWithoutPC: 0,
            uricaAvg: 0
        };
        $scope.precontemplationObj = {};
        $scope.precontemplationObj.analysis = [];

        $scope.contemplationObj = {};
        $scope.contemplationObj.analysis = [];

        $scope.actionObj = {};
        $scope.actionObj.analysis = [];

        $scope.maintenanceObj = {};
        $scope.maintenanceObj.analysis = [];
        if (!_.isEmpty(uricaData)) {
            angular.forEach(uricaData, function (urica) {
                if (urica.category == 'Pre-Contemplation') {
                    $scope.uricaReadForChg.cPreCont = Math.round(urica.categoryPer * 100) / 100;
                    $scope.precontemplationObj = urica;
                } else {
                    $scope.uricaReadForChg.cWithoutPC += Math.round(urica.categoryPer * 100) / 100;
                    switch (urica.category) {
                        case 'Contemplation':
                            $scope.uricaReadForChg.cCont = Math.round(urica.categoryPer * 100) / 100;
                            $scope.contemplationObj = urica;
                            break;
                        case 'Action':
                            $scope.uricaReadForChg.cAct = Math.round(urica.categoryPer * 100) / 100;
                            $scope.actionObj = urica;
                            break;
                        case 'Maintenance':
                            $scope.uricaReadForChg.cMaint = Math.round(urica.categoryPer * 100) / 100;
                            $scope.maintenanceObj = urica;
                            break;
                    }
                }
            });
            $scope.uricaReadForChg.uricaAvg = Math.round(($scope.uricaReadForChg.cWithoutPC - $scope.uricaReadForChg.cPreCont) * 100) / 100;
        }
        callback('success');
    };

    $scope.addUricaAssmt = function (status, form) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.uricaAssmtQuests, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'URICA Scale added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.setAssessmentForm(form, false);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.uricaAssmtQuests, function (isValid) {
                    if (isValid === 'enter') {
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.uricaAssmtQuests, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'URICA Scale added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.setAssessmentForm(form, true);
                            $scope.urica = {};
                            $scope.urica.uricaQuestAns = [];
                            if (status === 'Completed') {
                                $scope.urica = res.data;
                                $scope.urica.uricaQuestAns = $scope.uricaAssmtQuests;
                                $scope.uricaAvgCalc($scope.urica.uricaAnalysis, function (uricaAvg) {
                                    if (uricaAvg) {
                                        $state.go("assessments.participant_uricascore");
                                    }
                                });
                            } else {
                                $state.go("assessments.view_assessments");
                            }
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Client Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addACEAssmt = function (status, form) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.ACEAssmtQuests, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Adverse Childhood Experience Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.setAssessmentForm(form, false);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.ACEAssmtQuests, function (isValid) {
                    if (isValid === 'enter') {
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.ACEAssmtQuests, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Adverse Childhood Experience Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.setAssessmentForm(form, false);
                            $scope.ace = {};
                            $scope.aceTotanswered= {};
                            if (status === 'Completed') {
                                $scope.ace = res.data;
                                $scope.ace.aceQuestAns = $scope.ACEAssmtQuests;
                                $scope.aceTotanswered= $scope.ace.aceAnalysis[0].totAnswerPoints;
                                if($scope.aceTotanswered!="") {
                                    $state.go("assessments.participant_acescore");
                                }

                            } else {
                                $state.go("assessments.view_assessments");
                            }
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Client Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.goCppaGraph = function () {
        $state.go("assessments.participant_cppagraph");
    };
    $scope.cancelAssessment = function () {
        $scope.currentPage = 0;
        $scope.finalMeasures = {};
        $scope.finalMeasuresEdit = {};
        $scope.finalMeasuresView = {};
        $scope.assessmentquestions = [];
        $scope.assessmentquestionsedit = [];
        $scope.selfandcaseQuest = {};
        $scope.selfandcaseQuestEdit = {};
        $scope.assessmentquestionsview = [];
        $scope.selfandcaseQuestView = {};
        $state.go("assessments.view_assessments");
    };
    $scope.cancelAssessmentGraph = function () {
        $scope.cppa = {};
        $scope.cppaLineChartConfigSW.series = [];
        $scope.cppaLineChartConfigLS.series = [];
        $scope.cppaLineChartConfigSF.series = [];
        $scope.cppaLineChartConfigCBT.series = [];
        $state.go("assessments.view_assessments");
    };
    $scope.getAllParticipantAssessments = function () {
        $http.get('/participants/assessment/getAllParticipantAssessments').then(function (res) {
            $scope.assessments = res.data;
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: 'Someting went wrong',
                showCloseButton: true,
                timeout: 3000
            });
        });
    };

    $scope.getAssessmentByID = function (id) {
        var assessmentID = id.split(',')[0];
        var assessmentType = id.split(',')[1];
        if(assessmentType == "Client Self Assessment") {
            $scope.hasEditSelfAssessment = true;
        } else {
            $scope.hasEditSelfAssessment = false;
        }
        if (assessmentType == "Final Measures") {
            $scope.getFinalAssessment('edit', assessmentID);
        } else {
            $http.get('/participants/assessment/' + assessmentID).then(function (res) {
                $scope.assessmentquestionsedit = res.data;
                $scope.selfandcaseQuestEdit.status = res.data.status;
                $scope.selfandcaseQuestEdit.type = res.data.type;
                if ($scope.selfandcaseQuestEdit.type === 'mentalhealth' || $scope.selfandcaseQuestEdit.type === 'substanceuse') {
                    $scope.selfandcaseQuestEdit.hasPrevCurrent = res.data.hasPrevCurrent;
                } else {
                    //Set true for all others since other category doesn't have this question. Note: Update function is common for all.
                    $scope.selfandcaseQuestEdit.hasPrevCurrent = true;
                }
                if (($scope.selfandcaseQuestEdit.type === 'uricaAssessment') || ($scope.selfandcaseQuestEdit.type === 'clientperiodicalprogress') || ($scope.selfandcaseQuestEdit.type === 'ace')) {
                    $scope.showRnrMsgEdit = false;
                } else {
                    $scope.showRnrMsgEdit = true;
                }
                $scope.selfandcaseQuestEdit.participantname = res.data.firstname + ' ' + res.data.lastname;
                $state.go("assessments.participant_editassessment");
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Someting went wrong',
                    showCloseButton: true,
                    timeout: 3000
                });
            })
        }
    };

    $scope.assessmentID;
    $scope.viewAssessmentByID = function (id) {
        var assessmentID = id.split(',')[0];
        var assessmentType = id.split(',')[1];
        if(assessmentType == "Client Self Assessment") {
            $scope.hasEditSelfAssessment = true;
        } else {
            $scope.hasEditSelfAssessment = false;
        }
        if (assessmentType == "Final Measures") {
            $scope.getFinalAssessment('view', assessmentID);
        } else {
            $http.get('/participants/assessment/' + assessmentID).then(function (res) {
                $scope.assessmentID = assessmentID;
                $scope.assessmentquestionsview = res.data;
                $scope.selfandcaseQuestView.status = res.data.status;
                $scope.selfandcaseQuestView.type = res.data.type;
                if ($scope.selfandcaseQuestView.type === 'mentalhealth' || $scope.selfandcaseQuestView.type === 'substanceuse') {
                    $scope.selfandcaseQuestView.hasPrevCurrent = res.data.hasPrevCurrent;
                } else {
                    //Set true for all others since other category doesn't have this question.
                    $scope.selfandcaseQuestView.hasPrevCurrent = true;
                }
                $scope.selfandcaseQuestView.participantname = res.data.firstname + ' ' + res.data.lastname;
                $state.go("assessments.participant_viewassessment");
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Something went wrong',
                    showCloseButton: true,
                    timeout: 3000
                });
            })
        }
    };

    $scope.getFinalAssessment = function (type, assessmentID) {
        $http.get('/participants/finalassessment/' + assessmentID).then(function (res) {
            $scope.assessmentID = assessmentID;
            if (type == 'view') {
                $scope.assessmentquestionsview = res.data;
                $scope.finalMeasuresView = res.data.finalMeasures;
                $scope.selfandcaseQuestView.participantname = res.data.firstname + ' ' + res.data.lastname;
                $scope.selfandcaseQuestView.type = res.data.type;
                $scope.selfandcaseQuestView.status = res.data.status;
                $state.go("assessments.participant_viewassessment");
            } else if (type == 'edit') {
                $scope.finalMeasuresEdit = res.data.finalMeasures;
                $scope.finalMeasuresID = res.data.finalMeasuresID;
                $scope.selfandcaseQuestEdit.participantname = res.data.firstname + ' ' + res.data.lastname;
                $scope.selfandcaseQuestEdit.type = res.data.type;
                $state.go("assessments.participant_editassessment");
            }
            $scope.finalMeasuresCurrentPage = 0;
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: 'Something went wrong',
                showCloseButton: true,
                timeout: 3000
            });
        })
    };

    $scope.updateAssessment = function (status) {
        if ($scope.assessmentquestionsedit.category !== []) {
            if (status === 'Pending') {
                $http.put('/participants/assessment/' + $scope.assessmentquestionsedit._id, {
                    questions: $scope.assessmentquestionsedit,
                    status: status, hasPrevCurrent: $scope.selfandcaseQuestEdit.hasPrevCurrent
                }).then(function (data) {
                    toaster.pop({
                        type: 'success',
                        body: 'Assessment updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.assessmentquestionsedit = [];
                    $scope.selfandcaseQuestEdit = {};
                    $state.go("assessments.view_assessments");
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            } else {
                if ($scope.selfandcaseQuestEdit.hasPrevCurrent === true) {
                    $scope.isValidAssessment($scope.assessmentquestionsedit.category, function (isValid) {
                        if (isValid === 'enter') {
                            $http.put('/participants/assessment/' + $scope.assessmentquestionsedit._id, {
                                questions: $scope.assessmentquestionsedit,
                                status: status, hasPrevCurrent: $scope.selfandcaseQuestEdit.hasPrevCurrent
                            }).then(function (res) {
                                toaster.pop({
                                    type: 'success',
                                    body: 'Assessment updated successfully.',
                                    showCloseButton: true,
                                    timeout: 2000
                                });
                                if (($scope.selfandcaseQuestEdit.type == 'uricaAssessment') && (status == 'Completed')) {
                                    $scope.urica = {};
                                    $scope.urica.uricaQuestAns = [];
                                    $scope.urica = res.data;
                                    $scope.urica.uricaQuestAns = $scope.assessmentquestionsedit ? $scope.assessmentquestionsedit.category : [];
                                    $scope.uricaAvgCalc($scope.urica.uricaAnalysis, function (uricaAvg) {
                                        if (uricaAvg) {
                                            $state.go("assessments.participant_uricascore");
                                        }
                                    });
                                } else if (($scope.selfandcaseQuestEdit.type == 'clientperiodicalprogress') && (status == 'Completed')) {
                                    $scope.cppa = {};
                                    $scope.cppa.questions = [];
                                    $scope.cppa.cppaScore = [];
                                    $scope.cppa = res.data;
                                    $scope.cppaConfig.series[0].data = $scope.cppa.cppaQuestion.questions;
                                    $scope.cppaCalc($scope.cppa.cppaScore, function (cppaAvg) {
                                        if (cppaAvg) {
                                            $state.go("assessments.participant_cppascore");
                                        }
                                    });
                                }
                                if (($scope.selfandcaseQuestEdit.type == 'ace') && (status == 'Completed')) {
                                    $scope.ace = {};
                                    $scope.ace.aceQuestAns = [];
                                    $scope.ace = res.data;
                                    $scope.ace.aceQuestAns = $scope.assessmentquestionsedit ? $scope.assessmentquestionsedit.category : [];
                                    $state.go("assessments.view_assessments");
                                }else {
                                    $state.go("assessments.view_assessments");
                                }
                            }, function (err) {
                                toaster.pop({
                                    type: 'error',
                                    body: err.data.message || 'Something went wrong.',
                                    showCloseButton: true,
                                    timeout: 3000
                                });
                            });
                        } else {
                            toaster.pop({
                                type: 'error',
                                body: 'Please select an answer to all questions.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        }
                    });
                } else if ($scope.selfandcaseQuestEdit.hasPrevCurrent === false) {
                    $http.put('/participants/assessment/' + $scope.assessmentquestionsedit._id, {
                        questions: $scope.assessmentquestionsedit,
                        status: status, hasPrevCurrent: $scope.selfandcaseQuestEdit.hasPrevCurrent
                    }).then(function (data) {
                        toaster.pop({
                            type: 'success',
                            body: 'Assessment updated successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $scope.assessmentquestionsedit = [];
                        $scope.selfandcaseQuestEdit = {};
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: err.data.message || 'Something went wrong.',
                            showCloseButton: true,
                            timeout: 3000
                        });
                    });
                } else {
                    toaster.pop({
                        type: 'error',
                        body: 'Please select an answer to all questions.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
            }
        }
    };

    $scope.updateFinalAssessment = function (id, status, form) {
        $scope.fmHasSubmitted = true;
        if (id) {
            var assessment = {
                finalMeasures: $scope.finalMeasuresEdit,
                status: status
            }
            if (status === 'Pending') {
                $scope.updateFMlAssessment(id, assessment);
            } else {
                $scope.$broadcast('show-errors-check-validity');
                if (form.$valid) {
                    $scope.updateFMlAssessment(id, assessment);
                } else {
                    toaster.pop({
                        type: 'error',
                        body: 'Please select an answer to all questions.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Client Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.updateFMlAssessment = function (id, assessment) {
        $http.put('/participants/finalassessment/' + id, assessment).then(function (res) {
            toaster.pop({
                type: 'success',
                body: 'Final Measures Assessment updated successfully.',
                showCloseButton: true,
                timeout: 2000
            });
            $scope.participant = {};
            $scope.finalMeasuresEdit = {};
            $state.go("assessments.view_assessments");
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: err.data.message || 'Something went wrong.',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    //Function for RCCC calculation
    $scope.getUricaScore = function (id) {
        if (id) {
            $http.get('/participants/assessment/urica/' + id).then(function (res) {
                $scope.urica = {};
                $scope.urica = res.data;
                $scope.uricaAvgCalc($scope.urica.uricaAnalysis, function (uricaAvg) {
                    if (uricaAvg) {
                        $state.go("assessments.participant_uricascore");
                    }
                });
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong',
                    showCloseButton: true,
                    timeout: 3000
                });
            })
        }
    };

    $scope.getCPPAScore = function (id) {
        if (id) {
            $http.get('/participants/assessment/cppa/' + id).then(function (res) {
                $scope.cppa = {};
                $scope.cppa = res.data;
                $scope.cppaConfig.series[0].data = $scope.cppa.cppaQuestion.questions;
                $scope.cppaCalc($scope.cppa.cppaScore, function (cppaAvg) {
                    if (cppaAvg) {
                        $state.go("assessments.participant_cppascore");
                    }
                });
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong',
                    showCloseButton: true,
                    timeout: 3000
                });
            })
        }
    };

    $scope.getCppaProgression = function (id) {
        if (id) {
            $http.get('/participants/assessments/cppaprogression/' + id).then(function (res) {
                if (!_.isEmpty(res.data)) {
                    angular.forEach(res.data, function (cppa) {
                        switch (cppa.category) {
                            case "Stability & Well-being":
                                $scope.cppaLineChartConfigSW.xAxis.categories = cppa.createdDate;
                                $scope.cppaLineChartConfigSW.yAxis.categories = ["None (0)", "In Crisis (1)", "Vulnerable (2)", "Safe (3)", "Building Capacity (4)", "Empowered (5)"];
                                $scope.cppaLineChartConfigSW.yAxis.labels.style.color = "black";
                                $scope.cppaLineChartConfigSW.series = cppa.info;
                                break;

                            case "Life Stabilizers":
                                $scope.cppaLineChartConfigLS.xAxis.categories = cppa.createdDate;
                                $scope.cppaLineChartConfigLS.yAxis.categories = ["None (0)", "In Crisis (1)", "Vulnerable (2)", "Safe (3)", "Building Capacity (4)", "Empowered (5)"];
                                $scope.cppaLineChartConfigLS.yAxis.labels.style.color = "black";
                                $scope.cppaLineChartConfigLS.series = cppa.info;
                                break;

                            case "Social/Familial Influences":
                                $scope.cppaLineChartConfigSF.xAxis.categories = cppa.createdDate;
                                $scope.cppaLineChartConfigSF.yAxis.categories = ["None (0)", "In Crisis (1)", "Vulnerable (2)", "Safe (3)", "Building Capacity (4)", "Empowered (5)"];
                                $scope.cppaLineChartConfigSF.yAxis.labels.style.color = "black";
                                $scope.cppaLineChartConfigSF.series = cppa.info;
                                break;

                            case "Cognitive/Behavioral Thinking":
                                $scope.cppaLineChartConfigCBT.xAxis.categories = cppa.createdDate;
                                $scope.cppaLineChartConfigCBT.yAxis.categories = ["None (0)", "In Crisis (1)", "Vulnerable (2)", "Safe (3)", "Building Capacity (4)", "Empowered (5)"];
                                $scope.cppaLineChartConfigCBT.yAxis.labels.style.color = "black";
                                $scope.cppaLineChartConfigCBT.series = cppa.info;
                                break;
                        }
                    });
                    $state.go("assessments.participant_cppagraph");
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong',
                    showCloseButton: true,
                    timeout: 3000
                });
            })
        }
    };

    //GET ACE Count
    $scope.getAceScore = function (id){
        if (id) {
            $http.get('/participants/assessment/ace/aceScore/'+id).then(function (res) {
                $scope.ace = {};
                $scope.ace = res.data;
               $scope.aceTotanswered = {};
               $scope.aceTotanswered =  $scope.ace.aceAnalysis[0].totAnswerPoints;
                if($scope.ace.aceAnalysis);
                    $state.go("assessments.participant_acescore");
                },
                function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong',
                    showCloseButton: true,
                    timeout: 3000
                });
            })
        }
    };

    $scope.getUricaScorePdf = function (id) {
        if (id) {
            $http.get('/participants/assessment/uricapdf/' + id).success(function (res) {
                if (res.message == 'created') {
                    var popup_window = $window.open('/reports/downloadpdf/urica-analysis');
                    if (popup_window == null || typeof (popup_window) == 'undefined') {
                        toaster.pop({
                            type: 'error',
                            body: 'Pop-up Blocker is enabled! Please add this site to your exception list.',
                            showCloseButton: true,
                            timeout: 5000
                        });
                    }
                }
            }).error(function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.message || 'Unable to print PDF',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.getAceScorePdf = function (id) {
        if (id) {
            $http.get('/participants/assessment/ace/acePdf/' + id).success(function (res) {
                if (res.message == 'created') {
                    var popup_window = $window.open('/reports/downloadpdf/ace-analysis');
                    if (popup_window == null || typeof (popup_window) == 'undefined') {
                        toaster.pop({
                            type: 'error',
                            body: 'Pop-up Blocker is enabled! Please add this site to your exception list.',
                            showCloseButton: true,
                            timeout: 5000
                        });
                    }
                }
            }).error(function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.message || 'Unable to print PDF',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.getFinalMeasurePdf = function (id) {
        if (id) {
            $http.get('/participants/assessment/finalpdf/' + id).success(function (res) {
                if (res.message == 'created') {
                    var popup_window = $window.open('/reports/downloadpdf/finalmeasure');
                    if (popup_window == null || typeof (popup_window) == 'undefined') {
                        toaster.pop({
                            type: 'error',
                            body: 'Pop-up Blocker is enabled! Please add this site to your exception list.',
                            showCloseButton: true,
                            timeout: 5000
                        });
                    }
                }
            }).error(function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.message || 'Unable to print PDF',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.getAssessmentPdf = function (id, assessment) {
        if (id) {
            var printableContents = "<div style='font-size: 12px'><h1 style='text-align: center'>Reentry Assessment</h1><hr/>";
            printableContents += "<div class='panel-heading' style='font-size: 10px; border: 1px solid;padding: 10px;'><h2 class='panel-title'>Client : " + assessment.firstname + " " + assessment.lastname + "<br>Status : " + assessment.status + " &nbsp; <br>Type  &nbsp;&nbsp;: " + $filter('getAssessmentType')(assessment.type) + "</h2></div>"
            _.forEach(assessment.category, function (category, next) {
                if (category.category && next != 0) {
                    printableContents += "<h2 style='page-break-before: always;'>" + category.category + "</h2><hr/>";
                } else {
                    printableContents += "<h2>" + category.category + "</h2><hr/>";
                }
                if ((assessment.type == 'mentalhealth' || assessment.type == 'substanceuse') && next == 0) {
                    if (assessment.type == 'mentalhealth') {
                        printableContents += "<label>Has the client previously had or currently has any type of mental health condition?</label><br>"
                    } else {
                        printableContents += "<label>Has the client previously used or currently use alcohol, recreational drugs, or other substances?</label><br>"
                    }

                    if (assessment.hasPrevCurrent) {
                        printableContents += "<input type='radio' disabled='true' checked>&nbsp; Yes<br><input type='radio' disabled='true'>&nbsp; No<br>"
                    } else {
                        printableContents += "<input type='radio' disabled='true'>&nbsp; Yes<br><input type='radio' disabled='true' checked>&nbsp; No<br>"
                    }
                }
                _.forEach(category.questions, function (quest, index) {
                    var content = "<p style='page-break-inside: avoid;'>";
                    if (quest.heading) {
                        content += "<h4>" + quest.heading + "</h4>"
                    }
                    content += "<label>" + (index + 1) + ". &nbsp; " + quest.question + "</label><br>"
                    _.forEach(quest.answer, function (answer) {
                        if (quest.questionType == 'checkbox') {
                            if (answer.answered) {
                                content += "<input type='checkbox' disabled='true' checked>&nbsp;" + answer.name + "<br>"
                            } else {
                                content += "<input type='checkbox' disabled='true'>&nbsp;" + answer.name + "<br>"
                            }

                            if (answer.specify) {
                                content += "<textarea disabled='true' cols='100' rows='3'>" + answer.specifyAns + "</textarea>"
                            }
                        } else if (quest.questionType == 'radiobutton') {
                            if (answer.answered) {
                                content += "<input type='radio' disabled='true' checked>&nbsp;" + answer.name + "<br>"
                            } else {
                                content += "<input type='radio' disabled='true'>&nbsp;" + answer.name + "<br>"
                            }

                            if (answer.specify) {
                                content += "<textarea disabled='true' cols='100' rows='3'>" + answer.specifyAns + "</textarea>"
                            }
                        } else {
                            content += "<textarea disabled='true' cols='145' rows='3'>" + answer.specifyAns + "</textarea>"
                        }
                    })
                    printableContents += content + "</p>";
                })
            })
            printableContents += '</div></div>';
            var printWindow = window.open('', 'assessment', '');
            printWindow.document.write(printableContents);
            printWindow.document.title = 'Reentry | Assessment';
            printWindow.focus();
            printWindow.location.reload();
            printWindow.print();
            printWindow.close();
        }
    };

    $scope.getAssessmentCsv = function (id, assessment) {
        if (id) {
            var fmCSVHeader = ["Client Identifier", "CJM1", "CJM2", "CJM3", "CJM4", "CJM5", "CJM6", "CSAT1", "CSAT2_A1", "CSAT2_A1_NUM", "CSAT2_A2", "CSAT2_A2_NUM", "CSAT2_A3", "CSAT2_A3_NUM", "CSAT2_B1", "CSAT2_B1_NUM", "CSAT2_B2",
                "CSAT2_B2_NUM", "CSAT2_B3", "CSAT2_B3_NUM", "CSAT2_C1", "CSAT2_C1_NUM", "CSAT2_C2", "CSAT2_C2_NUM", "CSAT2_C3", "CSAT2_C3_NUM", "CSAT3", "CSAT4", "CSAT5_A", "CSAT5_A_NUM", "CSAT5_B", "CSAT5_B_NUM",
                "CSAT5_C", "CSAT5_C_NUM", "CSAT5_D", "CSAT5_D_NUM", "CSAT5_E", "CSAT5_E_NUM", "CSAT5_F", "CSAT5_F_NUM", "CSAT5_G", "CSAT5_G_NUM", "CSAT5_H", "CSAT5_H_NUM", "CAST6", "IMP1", "IMP2", "IMP3", "IMP4", "IMP5",
                "IMP6", "IMP7", "IMP8", "IMP9", "IMP10", "IMP11", "IMP12", "IMP13", "IMP14", "IMP15", "ASPD1", "ASPD2", "ASPD3", "ASPD4", "ASPD5", "ASPD6", "ASPD7", "ASPD8", "ASPD9", "ASPD10", "ASPD11", "DAD1", "DAD2", "STAGE_OF_CHANGE",
                "WHO1", "WHO2", "WHO3", "WHO4", "WHO5", "WHO6", "WHO7", "WHO8", "WHO9", "WHO10", "WHO11", "WHO12", "WHO13", "WHO14", "WHO15", "WHO16", "WHO17", "WHO18", "WHO19", "WHO20", "WHO21", "WHO22", "WHO23", "CSAT7", "CSAT8", "CSAT9",
                "CSAT10", "CSAT11_A", "CSAT11_B", "CSAT11_C", "CSAT11_D", "CSAT11_E", "CSAT11_F", "CSAT11_G", "CSAT12", "CSAT13_A", "CSAT13_A_NUM", "CSAT13_B", "CSAT13_B_NUM", "CSAT14", "CSAT15", "FRRFF1", "FRRFF2",
                "FRRFF3", "FRRFF4", "FRRFF5", "FRRFF6", "FRRFF7", "FRRFF8", "FFP1", "FFP2", "FFP3", "FFP4", "FFP5", "FFP6", "FFP7", "FFP8", "FFP9"];

            var result = assessment.finalMeasures;
            var content = '';
            angular.forEach(fmCSVHeader, function (fmHeader) {
                if (fmHeader == "Client Identifier") {
                    content = content + "\"" + assessment.firstname + " " + assessment.lastname + "\",";
                } else if (fmHeader.indexOf('CSAT11_') > -1) {
                    if (result[fmHeader].answer !== 'DK' && result[fmHeader].answer !== 'RF') {
                        fmHeader = fmHeader + "_DOLLER";
                        content = content + (result[fmHeader].answer ? "\"" + result[fmHeader].answer + "\"," : " ,");
                    } else {
                        content = content + (result[fmHeader].answer ? "\"" + result[fmHeader].answer + "\"," : " ,");
                    }
                } else {
                    content = content + (result[fmHeader].answer ? "\"" + result[fmHeader].answer + "\"," : " ,");
                }
            });

            var blob = new Blob([(fmCSVHeader + '\n' + content)], {
                type: "application/csv;charset=utf-8"
            });
            return saveAs(blob, ['finalMeasures.csv']);
        }
    };

    $scope.getAssessmentExcel = function (id, assessment) {
        if (id) {
            var fmCSVHeader = ["Client Identifier", "CJM1", "CJM2", "CJM3", "CJM4", "CJM5", "CJM6", "CSAT1", "CSAT2_A1", "CSAT2_A1_NUM", "CSAT2_A2", "CSAT2_A2_NUM", "CSAT2_A3", "CSAT2_A3_NUM", "CSAT2_B1", "CSAT2_B1_NUM", "CSAT2_B2",
                "CSAT2_B2_NUM", "CSAT2_B3", "CSAT2_B3_NUM", "CSAT2_C1", "CSAT2_C1_NUM", "CSAT2_C2", "CSAT2_C2_NUM", "CSAT2_C3", "CSAT2_C3_NUM", "CSAT3", "CSAT4", "CSAT5_A", "CSAT5_A_NUM", "CSAT5_B", "CSAT5_B_NUM",
                "CSAT5_C", "CSAT5_C_NUM", "CSAT5_D", "CSAT5_D_NUM", "CSAT5_E", "CSAT5_E_NUM", "CSAT5_F", "CSAT5_F_NUM", "CSAT5_G", "CSAT5_G_NUM", "CSAT5_H", "CSAT5_H_NUM", "CAST6", "IMP1", "IMP2", "IMP3", "IMP4", "IMP5",
                "IMP6", "IMP7", "IMP8", "IMP9", "IMP10", "IMP11", "IMP12", "IMP13", "IMP14", "IMP15", "ASPD1", "ASPD2", "ASPD3", "ASPD4", "ASPD5", "ASPD6", "ASPD7", "ASPD8", "ASPD9", "ASPD10", "ASPD11", "DAD1", "DAD2", "STAGE_OF_CHANGE",
                "WHO1", "WHO2", "WHO3", "WHO4", "WHO5", "WHO6", "WHO7", "WHO8", "WHO9", "WHO10", "WHO11", "WHO12", "WHO13", "WHO14", "WHO15", "WHO16", "WHO17", "WHO18", "WHO19", "WHO20", "WHO21", "WHO22", "WHO23", "CSAT7", "CSAT8", "CSAT9",
                "CSAT10", "CSAT11_A", "CSAT11_B", "CSAT11_C", "CSAT11_D", "CSAT11_E", "CSAT11_F", "CSAT11_G", "CSAT12", "CSAT13_A", "CSAT13_A_NUM", "CSAT13_B", "CSAT13_B_NUM", "CSAT14", "CSAT15", "FRRFF1", "FRRFF2",
                "FRRFF3", "FRRFF4", "FRRFF5", "FRRFF6", "FRRFF7", "FRRFF8", "FFP1", "FFP2", "FFP3", "FFP4", "FFP5", "FFP6", "FFP7", "FFP8", "FFP9"];

            var result = assessment.finalMeasures;
            var content = '';
            var title = "finalMeasures";
            var exportDataTemp = [];
            var exportData = [];
            angular.forEach(fmCSVHeader, function (field) {
                exportDataTemp.push(field);
            });
            exportData.push(exportDataTemp);
            exportDataTemp = [];
            angular.forEach(fmCSVHeader, function (field) {
                if (field == "Client Identifier") {
                    exportDataTemp.push(assessment.firstname + " " + assessment.lastname);
                } else if (field.indexOf('CSAT11_') > -1) {
                    if (result[field].answer !== 'DK' && result[field].answer !== 'RF') {
                        field = field + "_DOLLER";
                        exportDataTemp.push(result[field].answer ? result[field].answer : "");
                    } else {
                        exportDataTemp.push(result[field].answer ? result[field].answer : "");
                    }
                } else {
                    exportDataTemp.push(result[field].answer ? result[field].answer : "");
                }
            });
            exportData.push(exportDataTemp);

            function datenum(v, date1904) {
                if (date1904) v += 1462;
                var epoch = Date.parse(v);
                return (epoch - new Date(Date.UTC(1899, 11, 30))) / (24 * 60 * 60 * 1000);
            };

            function getSheet(data, opts) {
                var ws = {};
                var range = {s: {c: 10000000, r: 10000000}, e: {c: 0, r: 0}};
                for (var R = 0; R != data.length; ++R) {
                    for (var C = 0; C != data[R].length; ++C) {
                        if (range.s.r > R) range.s.r = R;
                        if (range.s.c > C) range.s.c = C;
                        if (range.e.r < R) range.e.r = R;
                        if (range.e.c < C) range.e.c = C;
                        var cell = {v: data[R][C]};
                        if (cell.v == null) continue;
                        var cell_ref = XLSX.utils.encode_cell({c: C, r: R});

                        if (typeof cell.v === 'number') cell.t = 'n';
                        else if (typeof cell.v === 'boolean') cell.t = 'b';
                        //For date fields change the date datatype in excel export
                        /*else if (cell.v instanceof Date || cell.v.match(/^[0-9]{2}-[0-9]{2}-[0-9]{4}$/)) {
                            cell.t = 'n';
                            cell.z = XLSX.SSF._table[14];
                            cell.v = datenum(cell.v);
                        }*/
                        //Above code commentted due to print date as string in excel
                        else cell.t = 's';
                        ws[cell_ref] = cell;
                    }
                }
                if (range.s.c < 10000000) ws['!ref'] = XLSX.utils.encode_range(range);
                return ws;
            };

            function Workbook() {
                if (!(this instanceof Workbook)) return new Workbook();
                this.SheetNames = [];
                this.Sheets = {};
            }

            var wb = new Workbook(), ws = getSheet(exportData);
            wb.SheetNames.push(title);
            wb.Sheets[title] = ws;
            var wbout = XLSX.write(wb, {bookType: 'xlsx', bookSST: true, type: 'binary'});

            function s2ab(s) {
                var buf = new ArrayBuffer(s.length);
                var view = new Uint8Array(buf);
                for (var i = 0; i != s.length; ++i) view[i] = s.charCodeAt(i) & 0xFF;
                return buf;
            }

            return saveAs(new Blob([s2ab(wbout)], {type: "application/octet-stream"}), title + '.xlsx');
        }
    };

    $scope.updateFinalMeasureAssessAnswerValue = function (answer, id) {

        $scope.finalAssmtQuests.forEach(function (b) {
            b.questions.forEach(function (c) {
                if (c._id === id) {
                    c.answer.forEach(function (d) {
                        d.answered = answer === d;
                    })
                }
            })
        });
    };
    $scope.addFinalMeasureAssessment = function (status, form) {
        $scope.fmHasSubmitted = true;
        if ($scope.participant.participantID) {
            var assessment = {
                participantID: $scope.participant.participantID,
                finalMeasures: $scope.finalMeasures,
                status: status
            }
            if (status === 'Pending') {
                $scope.addFMAssessment(assessment);
            } else {
                $scope.$broadcast('show-errors-check-validity');
                if (form.$valid) {
                    $scope.addFMAssessment(assessment);
                } else {
                    toaster.pop({
                        type: 'error',
                        body: 'Please select an answer to all questions.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Client Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addFMAssessment = function (assessment) {
        $http.post('/participants/finalassessment', assessment).then(function (res) {
            toaster.pop({
                type: 'success',
                body: 'Final Measures Assessment added successfully.',
                showCloseButton: true,
                timeout: 2000
            });
            $scope.participant = {};
            $state.go("assessments.view_assessments");
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: err.data.message || 'Something went wrong.',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    //upload participant's self assessment documents
    $scope.resetSelfAsmtDocForm = function () {
        $scope.selfAsmtDoc = {};
        $scope.selfAsmtDocs = [];
        $scope.participant = {};
        $scope.assessment.types="";
    };

    $scope.selfAsmtDoc = {};
    $scope.uploadSelfAsmtDoc = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $scope.selfAsmtDoc.participantID + '/participants/document/selfassessment',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.selfAsmtDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getSelfAsmtDocs();
                $scope.selfAsmtDoc.fileName = null;
                $scope.selfAsmtDoc.document = null;
                form.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //used to get participant's self assessment documents
    $scope.selfAsmtDocs = [];
    $scope.writeOption = true;
    $scope.getSelfAsmtDocs = function () {

        if ($scope.selfAsmtDoc.participantID) {

            //used to restrict write option for inactive participant in self assessment documents
            _.find($scope.allParticipants, function (part) {
                if ($scope.selfAsmtDoc.participantID == part._id) {
                    $scope.writeOption = part.isActive;
                }
            })

            $http.get($scope.selfAsmtDoc.participantID + '/participants/document/selfassessment').success(function (res) {
                $scope.selfAsmtDocs = res;
            });
        } else {
            $scope.selfAsmtDocs = [];
        }
    };

    //download participant's self assessment document by id
    $scope.downloadSelfAsmtDoc = function (id) {
        window.open('/participants/document/' + id);
    };

    //delete participant's self assessment document by id
    $scope.deleteSelfAsmtDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getSelfAsmtDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    $scope.changeSelfAssmntLang= function (type) {
       if(type=="selfassessment"){
           $scope.assessmentlang=true;
       }else{
           $scope.assessmentlang=false;
           $scope.assessment.language="";
       }
        $scope.$broadcast('show-errors-reset');
    };
    $scope.downloadUricaTmplte = function (form) {
        $scope.$broadcast('show-errors-check-validity');
       var path="";
        if (form.$valid) {
            switch ($scope.assessment.types) {
                case 'selfassessment':
                   path="reentry_self_asmt_";
                    break;
                case 'mentalhealth':
                    path="reentry_mental_health_assmt";
                    break;
                case 'socialandfamilialInfluence':
                    path="reentry_social_familial _influences";
                    break;
                case 'substanceuse':
                    path="reentry_substance _use_assmt";
                    break;
                case 'directtraumaassessment':
                    path="reentry_direct_trauma_ assmt";
                    break;
                case 'lifestabilizers':
                    path="reentry_life_stabilizers_assmt";
                    break;
                case 'cogandbehvlthinking':
                    path="reentry_cognitive_behavr_thk_asmt";
                    break;
                case 'uricaAssessment':
                    path="reentry_urica_scale_assmt";
                    break;
                case 'clientperiodicalprogress':
                    path="reentry_cppa_assmt";
                    break;
                case 'ace':
                    path="reentry_ace_assmt";
                    break;

                default:
                    break;
            }
            var popup_window = null;
            if($scope.assessment.types=='selfassessment') {
                if (($scope.assessment.language === 'en') || ($scope.assessment.language === 'es')) {
                    popup_window = $window.open('views/assessment/'+path + $scope.assessment.language + '.pdf');
                }
            }
            else {
                 popup_window = $window.open('views/assessment/'+path+'.pdf');
                if (popup_window == null || typeof (popup_window) == 'undefined') {
                    toaster.pop({
                        type: 'error',
                        body: 'Pop-up Blocker is enabled! Please add this site to your exception list.',
                        showCloseButton: true,
                        timeout: 5000
                    });
                }
            }
            $scope.$broadcast('show-errors-reset');
        }
    };
    $scope.participant.assessmenttype="";
    $scope.onParticipantSelect = function (participant) {
        $scope.participant.firstname = participant.firstname;
        var part = _.find(participant.addresses, {isCurrent: true});
        if (part) {
            $scope.participant.email = part.email;
            $scope.participant.firstname = participant.firstname;
            $scope.participant.lastname = participant.lastname;
        } else {
            $scope.participant.email = "";
            if(_.isEmpty($scope.participant.assessmenttype)){
                $scope.participant.assessmenttype="selfassessment"
            }
        }
    };

    $scope.sendAssessmentLink = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $http.post('/participants/assessment/sendmaillink/',$scope.participant).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: resp.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.participant = {};
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: err.data.status || 'error',
                    body: err.data.message || 'Something went wrong while sending assessment link!',
                    showCloseButton: true,
                    timeout: 5000
                });
            });
        }
    };
    /*Assessment End*/

    //Referrals main grid
    $scope.dtOptionsRF = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/referral',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error: function (res) {
            }
        })
        .withOption('createdRow', function (row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Referrals',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Referrals',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        })
        .withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }]
        });

    $scope.dtColumnsRF = [
        DTColumnBuilder.newColumn(null).withTitle('Client Name').renderWith(function (data) {
            return $filter('partnameList')(data.participants);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Partner').renderWith(function (data) {
            return $filter('supplierNameList')(data.suppliers);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Services').renderWith(function (data) {
            var services = [];
            _.forEach(data.services, function (obj) {
                var temp = obj.programNameDesc;
                services.push(temp);
            });
            return services;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Initiatives').renderWith(function (data) {
            var initiatives = [];
            _.forEach(data.initiatives, function (obj) {
                var temp = obj.initiative;
                initiatives.push(temp);
            });
            return initiatives;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Referral Date').renderWith(function (data) {
            return $filter('dateFormat')(data.date);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function (data) {
            return '<button type="button" class="btn btn-default btn-circle" tooltip-placement="top" tooltip="View Referral" onclick="angular.element(this).scope().viewReferral(this.value)" value="' + data._id + '"><i class="glyphicon glyphicon-eye-open"></i></button>' +
                '<button type="button" access="referral.write" class="btn btn-warning btn-circle" tooltip-placement="top" tooltip="Edit Referral" onclick="angular.element(this).scope().editReferral(this.value)" value="' + data._id + '"><i class="glyphicon glyphicon-edit"></i></button>' +
                '<button type="button" access="referral.write" class="btn btn-danger btn-circle" tooltip-placement="top" tooltip="Delete Referral" onclick="angular.element(this).scope().deleteReferral(this.value)" value="' + data._id + '"><i class="glyphicon glyphicon-remove"></i> </button>';
        })
    ];

    $scope.dtInstanceRF = {};
    $scope.dtInstanceRFCall = function (instance) {
        $scope.dtInstanceRF = instance;
    };

    $scope.suppliers = [];
    $http.get('/supplier').then(function (resp) {
        $scope.suppliers = resp.data;
    }, function (err) {
        toaster.pop({
            type: err.data.status || 'error',
            body: err.data.message || 'Something went wrong while loading partner list!',
            showCloseButton: true,
            timeout: 5000
        });
    });

    $scope.getServices = function () {
        var supplierIDs = [];
        if ($scope.referral.suppliersObj) {
            $scope.referral.suppliersObj.map(function (supObj) {
                supplierIDs.push(supObj._id);
            });
            $http.post('/supplier/services/filter', {sid: supplierIDs}).then(function (resp) {
                $scope.services = resp.data;
            }, function (err) {
                toaster.pop({
                    type: err.data.status || 'error',
                    body: err.data.message || 'Something went wrong while loading services list!',
                    showCloseButton: true,
                    timeout: 5000
                });
            });
        } else {
            $scope.services = [];
        }

    }

    $scope.getInitiatives = function () {
        var serviceIDs = [];
        var supplierIDs = [];
        if ($scope.referral.servicesObj && $scope.referral.suppliersObj) {
            $scope.referral.servicesObj.map(function (servObj) {
                serviceIDs.push(servObj._id);
            });
            $scope.referral.suppliersObj.map(function (supObj) {
                supplierIDs.push(supObj._id);
            });
            if (serviceIDs.length > 0 && supplierIDs.length > 0) {
                $http.post('/supplier/services/initiatives', {sid: serviceIDs, sup: supplierIDs}).then(function (resp) {
                    $scope.initiatives = resp.data;
                }, function (err) {
                    toaster.pop({
                        type: err.data.status || 'error',
                        body: err.data.message || 'Something went wrong while loading initiatives list!',
                        showCloseButton: true,
                        timeout: 5000
                    });
                });
            } else {
                $scope.initiatives = [];
            }
        } else {
            $scope.initiatives = [];
        }
    }

    //To check Referral date upto current date
    $scope.checkReferralDate = function (form, referralDate) {
        $scope.rflDate = $rootScope.stringToDateConversion(referralDate);
        $scope.rflTodayDate = new Date();
        $scope.rflTodayDate.setHours(0, 0, 0, 0);
        if ($scope.rflDate.getTime() === $scope.rflTodayDate.getTime() || $scope.rflDate < $scope.rflTodayDate) {
            form.date.$setValidity("invalidRflDate", true);
        } else {
            form.date.$setValidity("invalidRflDate", false);
        }
    }

    $scope.sendReferral = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.referral.participantsObj.forEach(function (obj) {
                $scope.referral.participants.push(obj._id);
            });
            $scope.referral.suppliersObj.forEach(function (obj) {
                $scope.referral.suppliers.push(obj._id);
            });

            Upload.upload({
                url: 'referral/',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.referral
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: resp.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.referral = {};
                $scope.referral.participantsObj = [];
                $scope.referral.servicesObj = [];
                $scope.referral.suppliersObj = [];
                $scope.referral.initiativesObj = [];
                $scope.services = [];
                $scope.initiatives = [];
                $scope.referral.participants = [];
                $scope.referral.suppliers = [];
                $state.go("assessments.view_referrals");
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong, please try again!',
                    showCloseButton: true,
                    timeout: 5000
                });
            });

            /*$http.post('/referral/',$scope.referral).then(function(resp){
                toaster.pop({
                    type: 'success',
                    body:  resp.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.referral={};
                $scope.referral.participantsObj=[];
                $scope.referral.servicesObj=[];
                $scope.referral.suppliersObj=[];
                $scope.referral.initiativesObj=[];
                $scope.services=[];
                $scope.initiatives=[];
                $scope.referral.participants = [];
                $scope.referral.suppliers=[];
                $state.go("assessments.view_referrals");
                $scope.$broadcast('show-errors-reset');
            },function(err){
                toaster.pop({
                    type:'error',
                    body: err.data.message || 'Something went wrong while sending referral mail!',
                    showCloseButton: true,
                    timeout: 5000
                });
            });*/
        }
    }

    $scope.resetDemographicForm = function () {
        $scope.referral.suppliersObj = [];
        $scope.referral.servicesObj = [];
        $scope.referral.participantsObj = [];
        $scope.referral.initiativesObj = [];
        $scope.referral.notes = '';
        $scope.referral.date = '';
    };

    $scope.listReferrals = function () {
        $http.get('/referral').then(function (res) {
            $scope.referrals = res.data;
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: 'Error occurred during view referrals',
                showCloseButton: true,
                timeout: 5000
            });
        })
    }

    $scope.referralInfo = {};
    $scope.viewReferral = function (id) {
        $http.get('/referral/info/' + id).then(function (res) {
            $scope.referralInfo = res.data;
            $scope.referralInfo.date = $filter('dateFormat')($scope.referralInfo.date);
            $scope.referralInfo.created = $filter('dateFormat')($scope.referralInfo.created);
            $scope.referralInfo.updated = $filter('dateFormat')($scope.referralInfo.updated);
            $state.go('assessments.view_referral');
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: 'Something went wrong. Not able to get referral details!',
                showCloseButton: true,
                timeout: 5000
            });
        })
    }

    $scope.referraledit = {};
    $scope.services = [];
    $scope.initiatives = [];

    $scope.editReferral = function (id) {
        if (id) {
            $scope.getServicesEdit();
            $scope.getInitiativesEdit();
            $http.get('/referral/' + id).then(function (res) {
                $scope.referraledit = res.data;
                $scope.referraledit.date = $filter('dateFormat')($scope.referraledit.date);
                $scope.referraledit.participantsObj = $scope.referraledit.participants;
                $scope.referraledit.servicesObj = $scope.referraledit.services;
                $scope.referraledit.suppliersObj = $scope.referraledit.suppliers;
                $scope.referraledit.initiativesObj = $scope.referraledit.initiatives;
                $scope.referraledit.participants = [];
                $scope.referraledit.suppliers = [];
                $scope.referraledit.initiatives = [];
                $scope.referraledit.services = [];
                $state.go('assessments.edit_referral');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Something went wrong. Not able to get referral details!',
                    showCloseButton: true,
                    timeout: 5000
                });
            })
        }
    };
    $scope.getServicesEdit = function () {
        var supplierIDs = [];
        if ($scope.referraledit.suppliersObj) {
            $scope.referraledit.suppliersObj.map(function (supObj) {
                supplierIDs.push(supObj._id);
            });
            $http.post('/supplier/services/filter', {sid: supplierIDs}).then(function (resp) {
                $scope.services = resp.data;
            }, function (err) {
                toaster.pop({
                    type: err.data.status || 'error',
                    body: err.data.message || 'Something went wrong while loading services list!',
                    showCloseButton: true,
                    timeout: 5000
                });
            });
        } else {
            $scope.services = [];
        }

    }

    $scope.getInitiativesEdit = function () {
        var serviceIDs = [];
        var supplierIDs = [];
        if ($scope.referraledit.servicesObj && $scope.referraledit.suppliersObj) {
            $scope.referraledit.servicesObj.map(function (servObj) {
                serviceIDs.push(servObj._id);
            });
            $scope.referraledit.suppliersObj.map(function (supObj) {
                supplierIDs.push(supObj._id);
            });
            if (serviceIDs.length > 0 && supplierIDs.length > 0) {
                $http.post('/supplier/services/initiatives', {sid: serviceIDs, sup: supplierIDs}).then(function (resp) {
                    $scope.initiatives = resp.data;
                }, function (err) {
                    toaster.pop({
                        type: err.data.status || 'error',
                        body: err.data.message || 'Something went wrong while loading initiatives list!',
                        showCloseButton: true,
                        timeout: 5000
                    });
                });
            }
        } else {
            $scope.initiatives = [];
        }

    }

    $scope.referraledit.participants = [];
    $scope.referraledit.suppliers = [];

    $scope.updateReferral = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.referraledit.participantsObj.forEach(function (obj) {
                $scope.referraledit.participants.push(obj._id);
            });
            $scope.referraledit.suppliersObj.forEach(function (obj) {
                $scope.referraledit.suppliers.push(obj._id);
            });

            Upload.upload({
                url: 'referral/',
                method: 'PUT',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.referraledit
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: resp.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.referraledit = {};
                $scope.referraledit.participantsObj = [];
                $scope.referraledit.servicesObj = [];
                $scope.referraledit.suppliersObj = [];
                $scope.referraledit.initiativesObj = [];
                $scope.services = [];
                $scope.initiatives = [];
                $scope.referraledit.participants = [];
                $scope.referraledit.suppliers = [];
                $state.go("assessments.view_referrals");
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong, please try again!',
                    showCloseButton: true,
                    timeout: 5000
                });
            });
        }
    }

    $scope.deleteReferral = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete referral?", function (confirm) {
            if (confirm) {
                $http.delete('/referral/' + id).then(function (resp) {
                    $scope.dtInstanceRF.reloadData();
                    //$scope.listReferrals();
                    toaster.pop({
                        type: 'success',
                        body: resp.data.message,
                        showCloseButton: true,
                        timeout: 5000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong while deleting referral!',
                        showCloseButton: true,
                        timeout: 5000
                    });
                });
            }
        });
    }

    //To download referral document
    $scope.downloadReferralDoc = function (id) {
        window.location.assign('/referral/document/' + id)
    };

    $scope.assignedprograms = [];

    $scope.dtOptions = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'ReentrySoftwareData',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'ReentrySoftwareData',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });

    $scope.dtColumnDefs = [
        // DTColumnDefBuilder.newColumnDef(-1).withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];

    $scope.dtColumnDefsCP = [
        // DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap')
    ];

    //Contacts & Reviews main grid
    vm.getReviews = $scope.getAllReviewsByView;
    vm.dtOptionsCR = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reviews/getallreviews/',
            type: 'GET',
            contentType: 'application/json',
            dataType: 'json',
            accepts: "application/json",
            headers: {
                Accept: "application/json",
                'x-access-token': $rootScope.currentUser.token
            },
            data: function (d, settings) {
                var api = new $.fn.dataTable.Api(settings);
                // Update URL
                if (!d.search.value) {
                    d.search.value = 'NULL';
                }

                if (d.order[0].column == 0 && d.order[0].dir == 'desc') {
                    d.sort = {"clientname": -1}
                }
                if (d.order[0].column == 0 && d.order[0].dir == 'asc') {
                    d.sort = {"clientname": 1}
                }
                if (d.order[0].column == 1 && d.order[0].dir == 'desc') {
                    d.sort = {"state_federal": -1}
                }
                if (d.order[0].column == 1 && d.order[0].dir == 'asc') {
                    d.sort = {"state_federal": 1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'desc') {
                    d.sort = {"category": -1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'asc') {
                    d.sort = {"category": 1}
                }

                if (_.isEmpty(d.sort)) {
                    d.sort = {"clientname": 1}
                }

                vm.dataTableURLParams = encodeURIComponent(JSON.stringify(d));
                api.ajax.url(
                    '/reviews/getallreviews/' + false + '/' + vm.dataTableURLParams);
                vm.dtDraw = d.draw;
                return encodeURIComponent(JSON.stringify(d));
            },
            error : function(res){
                toaster.pop({
                    type: 'error',
                    body: res.responseJSON.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            }
        })
        .withLightColumnFilter({
            '0': {
                type: 'text'
            },
            '1': {
                type: 'text'
            },
            '2': {
                type: 'text'
            }
        })
        .withOption('retrieve', true)
        .withButtons([
            {
                text: 'CSV', title: 'Reentry Contacts_Reviews',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reviews/getallreviews/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Contacts_Reviews', '', '', 'CSV', data);
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: 'Unable to export',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
                }
            },
            {
                text: "Excel", title: 'Reentry Contacts_Reviews',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reviews/getallreviews/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Contacts_Reviews', '', '', 'Excel', data);
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: 'Unable to export',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
                }
            }
        ])
        .withDataProp(function (json) {
            json.draw = vm.dtDraw;
            json.recordsTotal = json.list.length;
            json.recordsFiltered = json.list.length;
            return json.list;
        })
        .withDataProp('data')
        .withOption('processing', true)
        .withOption('serverSide', true)
        .withPaginationType('full_numbers')
        .withOption('createdRow', createdRow);

    vm.dtColumnsCR = [
        DTColumnBuilder.newColumn('clientname').withTitle('Client Name').withOption('name', 'clientname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State Federal ID').withOption('name', 'state_federal').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('category').withTitle('Category').withOption('name', 'category').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').notSortable().renderWith(function (data) {
            return '<button type="button" class="btn btn-sm btn-warning" tooltip-placement="top" tooltip="Go to Reviews" ng-click="showCase.getReviews(\'' + data._id + ',' + data.category +','+ data.isActive + '\');">Go</button> ';
        })
    ];

    //Custody Review
    $scope.dtOptionsCustyReviw = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Custody Reviews',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Custody Reviews',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });


    $scope.dtColumnDefsCustyReviw = [
        // DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];

    //Program Review
    $scope.dtOptionsPgmReviw = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Program Updates',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Program Updates',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });

    $scope.dtColumnDefsPgmReviw = [
        // DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];

    //Case Management Review
    $scope.dtOptionsCaseMgmtReviw = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Client Contacts',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Client Contacts',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    /*]).withOption('responsive', true);*/

    $scope.dtColumnDefsCaseMgmtReviw = [
        // DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];


    /*
     LookupService.getAllAssessmentFrequency().then(function(res){
     $scope.assessmentfrequency =res.data;
     });

     $scope.getAssignedPrograms = function (participantID) {
     $http.get('/assessments/programs/'+ participantID).success(function (res) {
     $scope.assignedprograms = res;
     });
     }

     $scope.getAssignedParticipants = function () {
     $http.get('/assignedparticipants').success(function (res) {
     $scope.assignments = res;
     });
     }

     $scope.getAllAssessments = function () {
     $http.get('/assessments').success(function (res) {
     $scope.assessments = res;
     });
     }*/

    /* Time Spent With Client */

    $scope.times = ["15 Minutes", "30 Minutes", "45 Minutes", "1 Hour", "1.25 Hours", "1.5 Hours", "1.75 Hours", "2 Hours", "2.25 Hours", "2.5 Hours", "2.75 Hours", "3 Hours"];

    /* ---------------- Participatn Custody Review - Start  ----------------------*/
    $scope.common = {};
    $scope.reviewParticipants = [];
    //Get participants who have review records
    $scope.getAllParticipantsReviews = function () {
        $http.get('/reviews/getallreviews').success(function (res) {
            $scope.reviewList = res;
        });
    }

    $rootScope.activeTab = [];

    $rootScope.activeTab[0] = true;

    $scope.activateTab = function (index) {
        $rootScope.activeTab = [];
        $rootScope.activeTab[index] = true;
        switch (index) {
            case 0:
                $scope.custoReviews = false;
                $scope.programupReviews = false;
                $scope.clientReviews = false;
                $scope.getAllCaseMgntReview(false);
                break;
                /*$scope.custoReviews = false;
                $scope.programupReviews = false;
                $scope.clientReviews = false;
                $scope.getAllParticipantCustodyReview(false);
                break;*/
            case 1:
                $scope.custoReviews = false;
                $scope.programupReviews = false;
                $scope.clientReviews = false;
                $scope.getAllParticipantCustodyReview(false);
                break;
                /*$scope.custoReviews = false;
                $scope.programupReviews = false;
                $scope.clientReviews = false;
                $scope.getAllParticipantProgramReview(false);
                break;*/
            case 2:
                $scope.custoReviews = false;
                $scope.programupReviews = false;
                $scope.clientReviews = false;
                $scope.incidentMgntType = false;
                $scope.getAllParticipantIncidentMgnt(false);
                break;
                /*$scope.custoReviews = false;
                $scope.programupReviews = false;
                $scope.clientReviews = false;
                $scope.getAllCaseMgntReview(false);
                break;*/
            case 3:
                $scope.custoReviews = false;
                $scope.programupReviews = false;
                $scope.clientReviews = false;
                $scope.getAllParticipantProgramReview(false);
                break;
                /* $scope.custoReviews = false;
                $scope.programupReviews = false;
                $scope.clientReviews = false;
                $scope.incidentMgntType = false;
                $scope.getAllParticipantIncidentMgnt(false);
                break;*/
        }
    }

    $scope.enableReadOnlyFlag = function () {
        $rootScope.activeTab = [];
        $scope.cReviewDocs = [];
        $rootScope.activeTab[0] = true;
        $scope.custoReviews = false;
        $scope.programupReviews = false;
        $scope.clientReviews = false;
        $scope.incidentMgntType = false;
        $scope.getAllParticipantCustodyReview(false);
        $scope.goFlag = false;
        $scope.readOnlyFlag = false;
        $scope.common.participantID = 'review';
        $scope.resetAllGrids();
        $scope.cancelReviewUpdate();
        $state.go("assessments.participant_reviews");
        $scope.partiStatus = true;
        $scope.getParticipantsList();
    }

    $scope.resetFlags = function () {
        if ($scope.goFlag) {
            $scope.readOnlyFlag = true;
        } else {
            $scope.readOnlyFlag = false;
        }
    }
    $scope.resetAllGrids = function () {
        $scope.custodyreviews = [];
        $scope.programreviews = [];
        $scope.casemgntreviews = [];
        $scope.incidentMgnt = [];
    }

    //$scope.getAllParticipantsReviews();
    $scope.goFlag = false;
    $scope.hideCReviewForm = false;
    $scope.cancelFormAction = function () {
        if ($scope.goFlag == true) {
            $scope.hideCReviewForm = true;
            $scope.hidePUpdateForm = true;
            $scope.hideCContactForm = true;
            $scope.hideInMgntForm = true;
        }
    };
    $scope.$watch('goFlag', function () {
        $scope.hideCReviewForm = $scope.goFlag;
        $scope.hidePUpdateForm = $scope.goFlag;
        $scope.hideCContactForm = $scope.goFlag;
        $scope.hideInMgntForm = $scope.goFlag;
    });
    $scope.showAddForm = function (review) {
        switch (review) {
            case 'custody':
                $scope.custoReviews = true;
                $scope.programupReviews = false;
                $scope.clientReviews = false;
                $scope.incidentMgntType = false;
                $scope.hideCReviewForm = false;
                $scope.getAllParticipantCustodyReview(true);
                break;
            case 'program':
                $scope.custoReviews = false;
                $scope.programupReviews = true;
                $scope.clientReviews = false;
                $scope.incidentMgntType = false;
                $scope.hidePUpdateForm = false;
                $scope.getAllParticipantProgramReview(true);
                break;
            case 'client':
                $scope.custoReviews = false;
                $scope.programupReviews = false;
                $scope.clientReviews = true;
                $scope.incidentMgntType = false;
                $scope.hideCContactForm = false;
                $scope.getAllCaseMgntReview(true);
                break;
             case 'incident':
                $scope.custoReviews = false;
                $scope.programupReviews = false;
                $scope.clientReviews = false;
                $scope.incidentMgntType = true;
                $scope.hideInMgntForm = false;
                $scope.getAllParticipantIncidentMgnt(true);
                break;
        }
    };

    $scope.getAllReviewsByView = function (id) {
        $scope.common.participantID = id.split(',')[0];
        var category = id.split(',')[1];
        var isActive = id.split(',')[2];
        $scope.partiStatus = (isActive === "true");
        var tabPos = (category == 'Custody Review' ? 1 : category == 'Program Update' ? 3 : category == 'Client Contact' ? 0 : category == 'Incident Management' ? 2 : 0);
        switch (tabPos) {
            case 0:
                $scope.custoReviews = false;
                $scope.programupReviews = false;
                $scope.clientReviews = false;
                $scope.getAllParticipantCustodyReview(false);
                break;
            case 1:
                $scope.custoReviews = false;
                $scope.programupReviews = false;
                $scope.clientReviews = false;
                $scope.getAllParticipantProgramReview(false);
                break;
            case 2:
                $scope.custoReviews = false;
                $scope.programupReviews = false;
                $scope.clientReviews = false;
                $scope.getAllCaseMgntReview(false);
                break;
            case 3:
                $scope.custoReviews = false;
                $scope.programupReviews = false;
                $scope.clientReviews = false;
                $scope.incidentMgntType = false;
                $scope.getAllParticipantIncidentMgnt(false);
                break;
        }
        $scope.activateTab(tabPos);
        $scope.readOnlyFlag = true;
        $scope.cancelReviewUpdate();
        $scope.getRivwDocByTab();
        $scope.getAssignedInitByPart($scope.common.participantID, $scope.programReview.region,function (msg) {
            if (msg == 'success') {
                $scope.goFlag = true;
                $scope.hideCReviewForm = true;
                $scope.$broadcast('show-errors-reset');
                $state.go("assessments.participant_reviews");
            } else {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during getting initiative',
                    showCloseButton: true,
                    timeout: 2000
                });
            }
        })
    }
    $scope.cancelReviewUpdate = function () {
        $scope.cancelFormAction();
        $scope.custodyReviewedit = false;
        $scope.custodyReview = {};
        $scope.programReviewedit = false;
        $scope.programReview = {};
        $scope.viewCustodyReviewDetails = false;
        $scope.viewProgramReviewDetails = false;
        $scope.viewCaseMgntReviewDetails = false;
        $scope.viewincidentMgntDetails = false;
        $scope.caseMgntReviewEdit = false;
        $scope.caseMgntReview = {};
        $scope.incidentMgntedit = false;
        $scope.incidentMgnt = {};
        $scope.assignedSupplierByInitPart = [];
        $scope.trackDetails = [];
        $scope.client={
            partiName: ''
        }
        $scope.resetFlags();
        $scope.$broadcast('show-errors-reset');
    };

  /*  $scope.showContactType = false;
    // if($rootScope.client == '5aeb19ed028a3c4e1fdbf5ce' || $rootScope.client == '65f2974a18478803ac36453f'){
    if($rootScope.client == '62470394ada9a77eccf0835e' || $rootScope.client == '62470444ada9a77eccf0836e' || $rootScope.client == '6247032dada9a77eccf08356'){
        $scope.showContactType = true;
    }
*/
    $scope.getContactType = function () {
        $http.get('/contacttype ').then(function (res) {
            $scope.showContactType = res.data;
        })
    }

    $scope.getContactType();

    $scope.getContactDateMandatory = function () {
        $http.get('/contactdatemandatory ').then(function (res) {
            $scope.showContactDate = res.data;
        })
    }

    $scope.getContactDateMandatory();


    $scope.getAllReviews = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            if ($rootScope.activeTab[1]) {
                $scope.custoReviews = false;
                $scope.programupReviews = false;
                $scope.clientReviews = false;
                $scope.getAllParticipantCustodyReview(true);
            }
            if ($rootScope.activeTab[3]) {
                $scope.custoReviews = false;
                $scope.programupReviews = false;
                $scope.clientReviews = false;
                $scope.getAllParticipantProgramReview(true);
            }
            if ($rootScope.activeTab[0]) {
                $scope.custoReviews = false;
                $scope.programupReviews = false;
                $scope.clientReviews = false;
                $scope.getAllCaseMgntReview(true);
            }
            if ($rootScope.activeTab[2]) {
                $scope.custoReviews = false;
                $scope.programupReviews = false;
                $scope.clientReviews = false;
                $scope.incidentMgntType = false;
                $scope.getAllParticipantIncidentMgnt(true);
            }
            $scope.cancelReviewUpdate();
            $scope.goFlag = false;
            $scope.getRivwDocByTab();
            $scope.$broadcast('show-errors-reset');
        } else {
            $scope.custodyreviews = [];
            $scope.programreviews = [];
            $scope.casemgntreviews = [];
            $scope.incidentMgnt = [];
            $scope.cReviewDocs = [];
            $scope.pReviewDocs = [];
            $scope.cmReviewDocs = [];
            $scope.cReviewDoc = {};
            $scope.pReviewDoc = {};
            $scope.cmReviewDoc = {};
        }
    };

    $scope.getRivwDocByTab = function () {
        if ($rootScope.activeTab.length > 0) {
            switch ($rootScope.activeTab.indexOf(true)) {
                case 0:
                    $scope.getCMRDocs();
                    break;
                case 1:
                    $scope.getCRDocs();
                    break;
                case 3:
                     $scope.getPRDocs();
                    break;
                default:
            }
        }
    };

    $scope.custodyReview = {};

    $scope.clearCusRevArrest = function () {
        $scope.custodyReview.newArrestInfo = '';
    }

    $scope.assignedInitByPart = [];

    //Get assigned initiative by participants
    $scope.getAssignedInitByPart = function (participantID, regionID, callback) {
        if (participantID) {
            $http.get('/participants/assignments/initiative/' + participantID +'/'+ regionID).then(function (res) {
                $scope.assignedInitByPart = res.data;
                if (callback) {
                    callback('success');
                }
            }, function (err) {
                if (callback) {
                    callback('error');
                }
                $scope.assignedInitByPart = [];
                $scope.assignedSupplierByInitPart = [];
                $scope.trackDetails = [];
            })
        } else {
            $scope.assignedInitByPart = [];
            $scope.assignedSupplierByInitPart = [];
            $scope.trackDetails = [];
        }
    };

    $scope.assignedSupplierByInitPart = [];
    $scope.getSupplierByAssigendInitPart = function (participantID, initiativeID, regionID, callback) {
        if (participantID && initiativeID) {
            $http.get('/participants/assignments/' + participantID + '/' + initiativeID + '/' + regionID).then(function (res) {
                $scope.assignedSupplierByInitPart = res.data;
                if (callback) {
                    callback('success');
                }
            }, function (err) {
                if (callback) {
                    callback('error');
                }
                $scope.assignedSupplierByInitPart = [];
                $scope.trackDetails = [];
            })
        } else {
            $scope.assignedSupplierByInitPart = [];
            $scope.trackDetails = [];
        }
    };

    $scope.regions = [];
    LookupService.getUserRegions().then(function(res){
        $scope.regions = res.data;
    });

    $scope.trackDetails = [];
    $scope.getPgmReviewTracks = function (participantID, initiativeID, supplierID, regionID, callback) {
        if (participantID && initiativeID && supplierID) {
            $http.get('/participants/assignments/track/' + participantID + '/' + initiativeID + '/' + supplierID + '/' + regionID).then(function (res) {
                $scope.trackDetails = res.data;
                if (callback) {
                    callback('success');
                }
            }, function (err) {
                if (callback) {
                    callback('error');
                }
                $scope.trackDetails = [];
            })
        } else {
            $scope.trackDetails = [];
        }
    };

    $scope.addCustodyReview = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            if ($scope.custodyReview.newArrest == 'No') {
                $scope.custodyReview.newArrestInfo = '';
            }
            if ($scope.common.participantID == undefined || $scope.common.participantID == '' || $scope.common.participantID == 'review') {
                toaster.pop({
                    type: 'error',
                    body: 'Client Not Selected',
                    showCloseButton: true,
                    timeout: 3000
                });
            } else {
                $http.post('/' + $scope.common.participantID + '/participants/custodyreview', $scope.custodyReview).then(function (data) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client custody review added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.custodyReview = {};
                    $scope.custodyReviewedit = false;
                    $scope.getAllParticipantCustodyReview(true);
                    $scope.getAllParticipantsReviews();
                    $scope.getCstyRivwAtchmtSuprtIds();
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Custody review insertion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        }

    }

    $scope.resetReviewForm = function () {
        /*$scope.common = {};*/
        $scope.custodyReview = {};
        $scope.programReview = {};
        $scope.caseMgntReview = {};
        $scope.incidentMgnt = {};
        $scope.cReviewDoc = {};
        $scope.pReviewDoc = {};
        $scope.cmReviewDoc = {};
        $scope.cancelReviewUpdate();
        $scope.$broadcast('show-errors-reset');
    }

    //update custody review of Participant
    $scope.updateCustodyReview = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            if ($scope.custodyReview.newArrest == 'No') {
                $scope.custodyReview.arrestInfo = '';
            }
            $http.put('/participants/custodyreview', $scope.custodyReview)
                .then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client custody review updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.custodyReviewedit = false;
                    $scope.custodyReview = {};
                    $scope.resetFlags();
                    $scope.getAllParticipantCustodyReview(true);
                    $scope.getCstyRivwAtchmtSuprtIds();
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Custody review updation.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
        }
    };

    //get Custody Review by ID
    $scope.getCustodyReviewByID = function (id) {
        $scope.viewCustodyReviewDetails = false;
        $http.get('/participants/custodyreview/' + id).success(function (response) {
            if (response.message == "ID_NOT_FOUND") {
                $scope.custodyReview = {};
                $scope.custodyReviewedit = false;
            } else {

                $scope.custodyReview = response;
                $scope.custodyReview.date = $filter('dateFormat')($scope.custodyReview.date);
                $scope.readOnlyFlag = true;
                $scope.custodyReviewedit = true;
                $scope.hideCReviewForm = false;
            }
        });
        $scope.dtInstancePCR.reloadData();
    };

    $scope.viewCustodyReviewDetails = false;
    $scope.viewCustodyReviewByID = function (id) {
        $scope.viewCustodyReviewDetails = true;
        $http.get('/participants/custodyreview/' + id).success(function (response) {
            if (response.message == "ID_NOT_FOUND") {
                $scope.custodyReview = {};
                $scope.custodyReviewedit = false;
            } else {

                $scope.custodyReview = response;
                $scope.custodyReview.date = $filter('dateFormat')($scope.custodyReview.date);
                $scope.readOnlyFlag = true;
                $scope.custodyReviewedit = false;
                $scope.viewCustodyReviewDetails = true;
                $scope.hideCReviewForm = false;
            }
        });
        $scope.dtInstancePCR.reloadData();
    };

    $scope.setCustodyReview = function () {
        $scope.cancelFormAction();
        $scope.viewCustodyReviewDetails = false;
        $scope.custodyReview = {};
        $scope.resetFlags();
        $scope.$broadcast('show-errors-reset');
        $scope.dtInstancePCR.reloadData();
    }

    //Delete custody review of Participant
    $scope.deleteCustodyReview = function (id) {
        $scope.viewCustodyReviewDetails = false;
        $scope.custodyReviewedit = false;
        $scope.custodyReview = {};
        ConfirmOnDelete.confirm("Are you sure want to delete client custody review?", function (data) {
            if (data) {
                $http.delete('/participants/custodyreview/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client custody review deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getAllParticipantCustodyReview(true);
                    $scope.getCstyRivwAtchmtSuprtIds();
                    /*$scope.getAllParticipantsReviews();*/
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Custody review deletion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    $scope.client = {
        partiName: ''
    }
    $scope.partiStatus = true;
    $scope.hideAddButton = true;
    //get all custody reviews of a participant
    $scope.dtOptionsPCR = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/participants/getAllParticipantCustodyReview/',
            type: 'GET',
            data: function (d, settings) {
                var api = new $.fn.dataTable.Api(settings);
                if ($scope.common.participantID) {
                    api.ajax.url(
                        '/participants/getAllParticipantCustodyReview/' + $scope.common.participantID
                    );
                } else {
                    api.ajax.url(
                        '/participants/getAllParticipantCustodyReview/' + 'review'
                    );
                }

            },
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            dataSrc: function (res) {
                $scope.getParticipantsList();
                var result = true;
                _.forEach($scope.participants, function (participant) {
                    if (participant._id == $scope.common.participantID) {
                        result = false;
                        return false;
                    } else {
                        $scope.client = {
                            partiName:res.firstname+' '+ res.lastname
                        }
                    }
                })
                if (result) {
                    $scope.hideAddButton = false;
                    $scope.participants.push({
                        _id: res._id,
                        birthdate: res.birthdate,
                        firstname: res.firstname,
                        lastname: res.lastname
                    })
                } else {
                    $scope.hideAddButton = true;
                }
                if (res.custodyreviews) {
                    _.forEach(res.custodyreviews, function (list, index) {
                        res.custodyreviews[index].firstname = res.firstname;
                        res.custodyreviews[index].lastname = res.lastname;
                    })
                    return res.custodyreviews;
                } else {
                    return [];
                }
            },
            error: function (res) {
                toaster.pop({
                    type: 'error',
                    body: res.responseJSON.message,
                    showCloseButton: true,
                    timeout: 5000
                });
            }
        })
        .withOption('createdRow', function (row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Custody Review',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Custody Review',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        })
        .withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }]
        });
    $scope.dtColumnsPCR = [
        DTColumnBuilder.newColumn(null).withTitle('Date').renderWith(function (data) {
            return $filter('dateFormat')(data.date);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Program Frequency').renderWith(function (data) {
            return data.type;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('New Arrest/Charges').renderWith(function (data) {
            return data.newArrest;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Supervision Level').renderWith(function (data) {
            return data.supervisionLevel;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Risk of Recidivism').renderWith(function (data) {
            return data.recidivismRisk;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Reference Number').renderWith(function (data) {
            return data.reviewID;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Reviewed By').renderWith(function (data) {
            var userList =[];
            _.forEach( data.reviewedBy,function(review){
                userList.push(review.firstName + " " + review.lastName);
            });
            return userList.toString();
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function (data) {
            var isActive = (data.isActive === true) ? true : false;
            return "<button type='button' class='btn btn-default btn-circle' tooltip-placement='top' tooltip='View Custody Review' ng-disabled='' onclick='angular.element(this).scope().viewCustodyReviewByID(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-eye-open'></i></button> " +
                "<button type='button' ng-show='partiStatus' class='btn btn-warning btn-circle' tooltip-placement='top' tooltip='Edit Custody Review' access='reviews.write' ng-disabled='' onclick='angular.element(this).scope().getCustodyReviewByID(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-edit'></i></button> " +
                "<button type='button' class='btn btn-danger btn-circle' tooltip-placement='top' tooltip='Delete Custody Review' access='reviews.write' ng-disabled='' onclick='angular.element(this).scope().deleteCustodyReview(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-remove'></i> </button>";
        })
    ];

    $scope.getAllParticipantCustodyReview = function (isReloadRequired) {
        $scope.custoReviews = true;
        $scope.programupReviews = false;
        $scope.clientReviews = false;
        $scope.incidentMgntType = false;
        if (isReloadRequired) {
            $scope.dtInstancePCR.reloadData();
        }
    };

    $scope.dtInstancePCR = {};
    $scope.dtInstancePCRCall = function (instance) {
        $scope.dtInstancePCR = instance;
    };

    //To get all custody reviews ID
    $scope.cstyRivwAtchmtSuprtIds = [];
    $scope.getCstyRivwAtchmtSuprtIds = function () {
        $http.get('/participants/cstyRivwAtchmtSuprtIds/' + $scope.common.participantID).then(function (res) {
            $scope.cstyRivwAtchmtSuprtIds = res.data.reviewID;
        }, function (err) {
            $scope.cstyRivwAtchmtSuprtIds = [];
        });
    };

    //cancel upload Custody Review document
    $scope.cancelCRDocUpload = function () {
        $scope.cReviewDoc = {};
        $scope.$broadcast('show-errors-reset');
    }

    //upload participant's custody documents
    $scope.cReviewDoc = {};
    $scope.uploadCRDocument = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $scope.common.participantID + '/participants/document/custodyreview',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.cReviewDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getCRDocs();
                $scope.cReviewDoc = {};
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //used to get participant's custody documents
    $scope.cReviewDocs = [];
    $scope.getCRDocs = function () {
        if ($scope.common.participantID && $scope.common.participantID != 'review') {
            $http.get($scope.common.participantID + '/participants/document/custodyreview').success(function (res) {
                $scope.cReviewDocs = res;
                $scope.getCstyRivwAtchmtSuprtIds();
            });
        } else {
            $scope.cReviewDocs = [];
        }
    }

    //download participant's custody document by id
    $scope.downloadCRDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's custody document by id
    $scope.deleteCRDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getCRDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    }

    //To check Custody review date range upto current date
    $scope.checkCRDate = function (form) {
        $scope.crDate = $rootScope.stringToDateConversion($scope.custodyReview.date);
        $scope.crTodayDate = new Date();
        $scope.crTodayDate.setHours(0, 0, 0, 0);
        if ($scope.crDate.getTime() === $scope.crTodayDate.getTime() || $scope.crDate < $scope.crTodayDate) {
            form.date.$setValidity("invalidCRDate", true);
        } else {
            form.date.$setValidity("invalidCRDate", false);
        }
    };

    /* ---------------- Participatn Custody Review - End  ----------------------*/

    /* ---------------- Participant Program Review - Start  ----------------------*/

    $scope.programReview = {};

    $scope.addProgramReview = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            if ($scope.common.participantID == undefined || $scope.common.participantID == '' || $scope.common.participantID == 'review') {
                toaster.pop({
                    type: 'error',
                    body: 'Client Not Selected',
                    showCloseButton: true,
                    timeout: 3000
                });
            } else {
                $http.post('/' + $scope.common.participantID + '/participants/programreview', $scope.programReview).then(function (data) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client Program Update added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.programReview = {};
                    $scope.programReviewedit = false;
                    $scope.assignedSupplierByInitPart = [];
                    $scope.trackDetails = [];
                    $scope.getAllParticipantProgramReview(true);
                    $scope.getAllParticipantsReviews();
                    $scope.getPgmRivwAtchmtSuprtIds();
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Program Update insertion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        }

    }

    //update program review of Participant
    $scope.updateProgramReview = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $http.put('/participants/programreview', $scope.programReview)
                .then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client Program Update updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.programReviewedit = false;
                    $scope.programReview = {};
                    $scope.assignedSupplierByInitPart = [];
                    $scope.trackDetails = [];
                    $scope.resetFlags();
                    $scope.getAllParticipantProgramReview(true);
                    $scope.getPgmRivwAtchmtSuprtIds();
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Program Update updation.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
        }
    };

    //get Program Review by ID
    $scope.getProgramReviewByID = function (id) {
        $scope.viewProgramReviewDetails = false;
        $scope.regionsrc= true;
        $http.get('/participants/programreview/' + id).then(function (response) {
            if (response.message == "ID_NOT_FOUND") {
                $scope.programReview = {};
                $scope.programReviewedit = false;
            } else {
                $scope.programReview = response.data;
                $scope.programReview.date = $filter('dateFormat')($scope.programReview.date);
                $scope.getAssignedInitByPart($scope.common.participantID, $scope.programReview.region,function (msg) {
                    if (msg == 'success') {
                        $scope.getSupplierByAssigendInitPart($scope.common.participantID, $scope.programReview.initiative, $scope.programReview.region, function (msg) {
                            if (msg == 'success') {
                                $scope.getPgmReviewTracks($scope.common.participantID, $scope.programReview.initiative, $scope.programReview.supplier, $scope.programReview.region, function (msg) {
                                    if (msg == 'success') {
                                        $scope.readOnlyFlag = true;
                                        $scope.programReviewedit = true;
                                        $scope.hidePUpdateForm = false;
                                    } else {
                                        toaster.pop({
                                            type: 'error',
                                            body: 'Something went wrong',
                                            showCloseButton: true,
                                            timeout: 2000
                                        });
                                    }
                                });
                            } else {
                                toaster.pop({
                                    type: 'error',
                                    body: 'Something went wrong',
                                    showCloseButton: true,
                                    timeout: 2000
                                });
                            }
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Something went wrong',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });

            }
        }, function (err) {
            $scope.programReview = {};
            $scope.readOnlyFlag = false;
            $scope.programReviewedit = false;
            toaster.pop({
                type: 'error',
                body: 'Something went wrong',
                showCloseButton: true,
                timeout: 2000
            });
        });
        $scope.dtInstancePU.reloadData();
    };

    $scope.viewProgramReviewDetails = false;
    $scope.viewProgramReviewDetailsByID = function (id) {
        $scope.viewProgramReviewDetails = true;
        $http.get('/participants/programreview/' + id).then(function (response) {
            if (response.message == "ID_NOT_FOUND") {
                $scope.programReview = {};
                $scope.programReviewedit = false;
                $scope.viewProgramReviewDetails = false;
            } else {
                $scope.programReview = response.data;
                $scope.programReview.date = $filter('dateFormat')($scope.programReview.date);
                $scope.getAssignedInitByPart($scope.common.participantID, $scope.programReview.region,function (msg) {
                    if (msg == 'success') {
                        $scope.getSupplierByAssigendInitPart($scope.common.participantID, $scope.programReview.initiative, $scope.programReview.region,function (msg) {
                            if (msg == 'success') {
                                $scope.getPgmReviewTracks($scope.common.participantID, $scope.programReview.initiative, $scope.programReview.supplier, $scope.programReview.region,function (msg) {
                                    if (msg == 'success') {
                                        $scope.readOnlyFlag = true;
                                        $scope.programReviewedit = false;
                                        $scope.viewProgramReviewDetails = true;
                                        $scope.hidePUpdateForm = false;
                                    } else {
                                        toaster.pop({
                                            type: 'error',
                                            body: 'Something went wrong',
                                            showCloseButton: true,
                                            timeout: 2000
                                        });
                                    }
                                });
                            } else {
                                toaster.pop({
                                    type: 'error',
                                    body: 'Something went wrong',
                                    showCloseButton: true,
                                    timeout: 2000
                                });
                            }
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Something went wrong',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });

            }
        }, function (err) {
            $scope.programReview = {};
            $scope.readOnlyFlag = false;
            $scope.programReviewedit = false;
            $scope.viewProgramReviewDetails = false;
            toaster.pop({
                type: 'error',
                body: 'Something went wrong',
                showCloseButton: true,
                timeout: 2000
            });
        });
        $scope.dtInstancePU.reloadData();
    };

    $scope.setProgramReview = function () {
        $scope.assignedSupplierByInitPart = [];
        $scope.trackDetails = [];
        $scope.viewProgramReviewDetails = false;
        $scope.programReview = {};
        $scope.resetFlags();
        $scope.cancelFormAction();
        $scope.$broadcast('show-errors-reset');
        $scope.dtInstancePU.reloadData();
    }


    //Delete custody review of Participant
    $scope.deleteProgramReview = function (id) {
        $scope.programReviewedit = false;
        $scope.viewProgramReviewDetails = false;
        $scope.programReview = {};
        ConfirmOnDelete.confirm("Are you sure want to delete client Program Update?", function (data) {
            if (data) {
                $http.delete('/participants/programreview/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client Program Update deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getAllParticipantProgramReview(true);
                    $scope.getAllParticipantsReviews();
                    $scope.getPgmRivwAtchmtSuprtIds();
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Program Update deletion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    //get all custody reviews of a participant
    $scope.getAllParticipantProgramReview = function (isReloadRequired) {
        $scope.custoReviews = false;
        $scope.programupReviews = true;
        $scope.clientReviews = false;
        $scope.incidentMgntType = false;
        if (isReloadRequired) {
            $scope.dtInstancePU.reloadData();
        }
    };

    $scope.dtOptionsPU = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/participants/getAllParticipantProgramReview/',
            type: 'GET',
            data: function (d, settings) {
                var api = new $.fn.dataTable.Api(settings);
                if ($scope.common.participantID) {
                    api.ajax.url(
                        '/participants/getAllParticipantProgramReview/' + $scope.common.participantID
                    );
                } else {
                    api.ajax.url(
                        '/participants/getAllParticipantProgramReview/' + 'review'
                    );
                }
            },
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            dataSrc: function (res) {
                $scope.getParticipantsList();
                var result = true;
                _.forEach($scope.participants, function (participant) {
                    if (participant._id == $scope.common.participantID) {
                        result = false;
                        return false;
                    } else{
                        $scope.client = {
                            partiName:res.firstname+' '+ res.lastname
                        }
                    }
                })
                if (result) {
                    $scope.hideAddButton = false;
                    $scope.participants.push({
                        _id: res._id,
                        birthdate: res.birthdate,
                        firstname: res.firstname,
                        lastname: res.lastname
                    })
                } else {
                    $scope.hideAddButton = true;
                }
                if (res.programreviews) {
                    return res.programreviews;
                } else {
                    return [];
                }
            },
            error: function (res) {
                toaster.pop({
                    type: 'error',
                    body: res.responseJSON.message,
                    showCloseButton: true,
                    timeout: 5000
                });
            }
        })
        .withOption('createdRow', function (row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Program Update',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Program Update',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        })
        .withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }]
        });
    $scope.dtColumnsPU = [
        DTColumnBuilder.newColumn(null).withTitle('Date of Review').renderWith(function (data) {
            return $filter('dateFormat')(data.date);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Program Frequency').renderWith(function (data) {
            return data.type;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Reference Number').renderWith(function (data) {
            return data.reviewID;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Reviewed By').renderWith(function (data) {
            var userList =[];
            _.forEach( data.reviewedBy,function(review){
                userList.push(review.firstName + " " + review.lastName);
            });
            return userList.toString();
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function (data) {
            return "<button type='button' class='btn btn-default btn-circle' tooltip-placement='top' tooltip='View Program Update' ng-disabled='' onclick='angular.element(this).scope().viewProgramReviewDetailsByID(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-eye-open'></i></button> " +
                "<button type='button' ng-show='partiStatus' class='btn btn-warning btn-circle' tooltip-placement='top' tooltip='Edit Program Update' access='reviews.write' ng-disabled='' onclick='angular.element(this).scope().getProgramReviewByID(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-edit'></i></button> " +
                "<button type='button' class='btn btn-danger btn-circle' tooltip-placement='top' tooltip='Delete Program Update' access='reviews.write' ng-disabled='' onclick='angular.element(this).scope().deleteProgramReview(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-remove'></i> </button>";
        })
    ];

    $scope.dtInstancePU = {};
    $scope.dtInstancePUCall = function (instance) {
        $scope.dtInstancePU = instance;
    };

    //To get all program reviews support ID for attachments
    $scope.pgmRivwAtchmtSuprtIds = [];
    $scope.getPgmRivwAtchmtSuprtIds = function () {
        $http.get('/participants/pgmRivwAtchmtSuprtIds/' + $scope.common.participantID).then(function (res) {
            $scope.pgmRivwAtchmtSuprtIds = res.data.reviewID;
        }, function (err) {
            $scope.pgmRivwAtchmtSuprtIds = [];
        });
    };

    //cancel upload Program Review document
    $scope.cancelPRDocUpload = function () {
        $scope.pReviewDoc = {};
        $scope.$broadcast('show-errors-reset');
    }

    //upload participant's Program documents
    $scope.pReviewDoc = {};
    $scope.uploadPRDocument = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $scope.common.participantID + '/participants/document/programreview',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.pReviewDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getPRDocs();
                $scope.pReviewDoc = {};
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //used to get participant's Program documents
    $scope.pReviewDocs = [];
    $scope.getPRDocs = function () {
        if ($scope.common.participantID && $scope.common.participantID != 'review') {
            $http.get($scope.common.participantID + '/participants/document/programreview').success(function (res) {
                $scope.pReviewDocs = res;
                $scope.getPgmRivwAtchmtSuprtIds();
            });
        } else {
            $scope.pReviewDocs = [];
        }
    }

    //download participant's Program document by id
    $scope.downloadPRDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's Program document by id
    $scope.deletePRDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getPRDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    //To check Program review date range upto current date
    $scope.checkPgmRDate = function (form) {
        $scope.pgmRDate = $rootScope.stringToDateConversion($scope.programReview.date);
        $scope.pgmRTodayDate = new Date();
        $scope.pgmRTodayDate.setHours(0, 0, 0, 0);
        if ($scope.pgmRDate.getTime() === $scope.pgmRTodayDate.getTime() || $scope.pgmRDate < $scope.pgmRTodayDate) {
            form.sdate.$setValidity("invalidPgmRDate", true);
        } else {
            form.sdate.$setValidity("invalidPgmRDate", false);
        }
    };

    /* ---------------- Participatn Program Review - End  ----------------------*/

    /* ---------------- Participant Case Mgnt Review - End  ----------------------*/

    $scope.users = [];
    $scope.usersRole = [];
    $scope.getAllUsers = function () {
        $http.get('/admin/user').success(function (res) {
            $scope.users = res;
        });
        $http.get('/admin/rolesAndUsers').success(function (res) {
            $scope.usersRole = res;
        });
    }
    $scope.getAllUsers();

    $scope.rolesAndUsers = [];
    $scope.getAllUsersRoles = function () {
        $http.get('/admin/userroles').success(function (res) {
            $scope.rolesAndUsers = res;
        });
    }
    $scope.getAllUsersRoles();

    $scope.nonAccountUsers = [];

    $scope.getAllNonAccountUsers = function () {
        $http.get('/admin/nonaccountuser').then(function(res){
            $scope.nonAccountusers=res.data;
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: err.data,
                showCloseButton: true,
                timeout: 2000
            });
        });
    };
    $scope.getAllNonAccountUsers();

    $scope.caseMgntReview = {};

    $scope.clearCost = function (temp) {
        if (temp === 'caseMgntReview') {
            $scope.caseMgntReview.need = '';
            $scope.caseMgntReview.additionalCost = '';
            $scope.caseMgntReview.gdSource = '';
        } else if (temp === 'programReview') {
            $scope.programReview.need = '';
            $scope.programReview.additionalCost = '';
            $scope.programReview.gdSource = '';
        } else if (temp === 'custodyReview') {
            $scope.custodyReview.need = '';
            $scope.custodyReview.additionalCost = '';
            $scope.custodyReview.gdSource = '';
        }
    };

    //To get lookup grant and donations source
    $scope.gdSources = [];
    $scope.getGDSources = function () {
        LookupService.getGDSources().then(function (res) {
            $scope.gdSources = res.data;
        });
    };

    $scope.clearUserType = function () {
         $scope.caseMgntReview.reviewedBy={};
        $scope.caseMgntReview.nonUserReviewedBy={};
    };


    $scope.clearTextValidation = function (mode, form) {
        if (mode === 'nonUserReviewedBy') {
            form.nonUserReviewedBy.$setValidity("nonUserReviewedBy", false);
            if (!_.isEmpty($scope.caseMgntReview.nonUserReviewedBy)) {
                form.nonUserReviewedBy.$setValidity("nonUserReviewedBy", true);
            }
        }
        if (mode === 'reviewedBy') {
            form.reviewedBy.$setValidity("reviewedBy", false);
            if (!_.isEmpty($scope.caseMgntReview.reviewedBy)) {
                form.reviewedBy.$setValidity("reviewedBy", true);
            }
        }
    };

    $scope.addCaseMgntReview = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if ($scope.caseMgntReview.isnonAccountUser) {
            $scope.clearTextValidation('nonUserReviewedBy', form)
        }
        if (!$scope.caseMgntReview.isnonAccountUser) {
            $scope.clearTextValidation('reviewedBy', form)
        }
        if (form.$valid) {
            if ($scope.common.participantID == undefined || $scope.common.participantID == '' || $scope.common.participantID == 'review') {
                toaster.pop({
                    type: 'error',
                    body: 'Client Not Selected',
                    showCloseButton: true,
                    timeout: 3000
                });
            } else {
                $http.post('/' + $scope.common.participantID + '/participants/casemgntreview', $scope.caseMgntReview).then(function (data) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client Contact added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.caseMgntReview = {};
                    $scope.caseMgntReviewEdit = false;
                    $scope.getAllCaseMgntReview(true);
                    $scope.getReviewIds();
                    $scope.getAllParticipantsReviews();
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Client Contact insertion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        }

    }

    $scope.clearValidationError = function (form) {
        if ($scope.caseMgntReview.isnonAccountUser) {
            form.$$parentForm.addCaseMgntReviewForm.nonUserReviewedBy.$setValidity("nonUserReviewedBy", true);
        } else {
            form.$$parentForm.addCaseMgntReviewForm.reviewedBy.$setValidity("reviewedBy", true);
        }
    }

    //update program review of Participant
    $scope.updateCaseMgntReview = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if ($scope.caseMgntReview.isnonAccountUser) {
            $scope.clearTextValidation('nonUserReviewedBy', form)
        }
        if (!$scope.caseMgntReview.isnonAccountUser) {
            $scope.clearTextValidation('reviewedBy', form)
        }
        if (form.$valid) {
            $http.put('/participants/casemgntreview', $scope.caseMgntReview)
                .then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client Contact updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.caseMgntReviewEdit = false;
                    $scope.caseMgntReview = {};
                    $scope.resetFlags();
                    $scope.getAllCaseMgntReview(true);
                    $scope.getReviewIds();
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Client Contact updation.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
        }
    };

    //get Program Review by ID
    $scope.getCaseMgntReviewByID = function (id) {
        $scope.viewCaseMgntReviewDetails = false;
        $http.get('/participants/casemgntreview/' + id).success(function (response) {
            if (response.message == "ID_NOT_FOUND") {
                $scope.caseMgntReview = {};
                $scope.caseMgntReviewEdit = false;
            } else {
                $scope.caseMgntReview = response;
                $scope.caseMgntReview.date = $filter('dateFormat')($scope.caseMgntReview.date);
                $scope.caseMgntReview.followUp = $filter('dateFormat')($scope.caseMgntReview.followUp);
                $scope.readOnlyFlag = true;
                $scope.caseMgntReviewEdit = true;
                $scope.hideCContactForm = false;
            }
        });
        $scope.dtInstanceCC.reloadData();
    };

    $scope.viewCaseMgntReviewDetails = false;
    $scope.viewCaseMgntDetailsByID = function (id) {
        $scope.viewCaseMgntReviewDetails = true;
        $http.get('/participants/casemgntreview/' + id).success(function (response) {
            if (response.message == "ID_NOT_FOUND") {
                $scope.caseMgntReview = {};
                $scope.caseMgntReviewEdit = false;
            } else {

                $scope.caseMgntReview = response;
                $scope.caseMgntReview.date = $filter('dateFormat')($scope.caseMgntReview.date);
                $scope.caseMgntReview.followUp = $filter('dateFormat')($scope.caseMgntReview.followUp);
                $scope.readOnlyFlag = true;
                $scope.caseMgntReviewEdit = false;
                $scope.viewCaseMgntReviewDetails = true;
                $scope.hideCContactForm = false;
            }
        });
        $scope.dtInstanceCC.reloadData();
    };

    $scope.setCaseMgntReview = function () {
        $scope.cancelFormAction();
        $scope.viewCaseMgntReviewDetails = false;
        $scope.caseMgntReview = {};
        $scope.resetFlags();
        $scope.$broadcast('show-errors-reset');
        $scope.dtInstanceCC.reloadData();
    }


    //Delete custody review of Participant
    $scope.deleteCaseMgntReview = function (id) {
        $scope.caseMgntReviewEdit = false;
        $scope.viewCaseMgntReviewDetails = false;
        $scope.caseMgntReview = {};
        ConfirmOnDelete.confirm("Are you sure want to delete Client Contact?", function (data) {
            if (data) {
                $http.delete('/participants/casemgntreview/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client Contact deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getAllParticipantProgramReview(true);
                    $scope.getAllParticipantsReviews();
                    $scope.getAllCaseMgntReview(true);
                    $scope.getReviewIds();
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Client Contact deletion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    //get all custody reviews of a participant
    $scope.getAllCaseMgntReview = function (isReloadRequired) {
        $scope.custoReviews = false;
        $scope.programupReviews = false;
        $scope.incidentMgntType = false;
        $scope.clientReviews = true;
        if (isReloadRequired) {
            $scope.dtInstanceCC.reloadData();
        }
    };

    $scope.dtOptionsCC = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/participants/getAllCaseMgntReview/',
            type: 'GET',
            data: function (d, settings) {
                var api = new $.fn.dataTable.Api(settings);
                if ($scope.common.participantID) {
                    api.ajax.url(
                        '/participants/getAllCaseMgntReview/' + $scope.common.participantID
                    );
                } else {
                    api.ajax.url(
                        '/participants/getAllCaseMgntReview/' + 'review'
                    );
                }
            },
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            dataSrc: function (res) {
                $scope.getParticipantsList();
                var result = true;
                _.forEach($scope.participants, function (participant) {
                    if (participant._id == $scope.common.participantID) {
                        result = false;
                        return false;
                    } else {
                        $scope.client = {
                            partiName:res.firstname+' '+ res.lastname
                        }
                    }
                })
                if (result) {
                    $scope.hideAddButton = false;
                    $scope.participants.push({
                        _id: res._id,
                        birthdate: res.birthdate,
                        firstname: res.firstname,
                        lastname: res.lastname
                    })
                } else {
                    $scope.hideAddButton = true;
                }
                if (res.caseMgntReviews) {
                    return res.caseMgntReviews;
                } else {
                    return [];
                }
            },
            error: function (res) {
                toaster.pop({
                    type: 'error',
                    body: res.responseJSON.message,
                    showCloseButton: true,
                    timeout: 5000
                });
            }
        })
        .withOption('createdRow', function (row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Client Contact',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Client Contact',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        })
        .withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }]
        });
    $scope.dtColumnsCC = [
        DTColumnBuilder.newColumn(null).withTitle('Contact Type').renderWith(function (data) {
            return data.contactType;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date').renderWith(function (data) {
            return $filter('dateFormat')(data.date);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Follow Up Date').renderWith(function (data) {
            return $filter('dateFormat')(data.followUp);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Reference Number').renderWith(function (data) {
            return data.reviewID;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Reviewed By').renderWith(function (data) {
            var userList =[];
            if(!_.isEmpty(data.reviewedBy)) {
                _.forEach(data.reviewedBy, function (review) {
                    userList.push(review.firstName + " " + review.lastName);
                })
             } else {
                _.forEach( data.nonUserReviewedBy,function(review){
                    userList.push(review.firstName + " " + review.lastName);
                })
            }
            return userList.toString();
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function (data) {
            return "<button type='button' class='btn btn-default btn-circle' tooltip-placement='top' tooltip='View Client Contact' ng-disabled='' onclick='angular.element(this).scope().viewCaseMgntDetailsByID(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-eye-open'></i></button> " +
                "<button type='button' ng-show='partiStatus' class='btn btn-warning btn-circle' tooltip-placement='top' tooltip='Edit Client Contact' access='reviews.write' ng-disabled='' onclick='angular.element(this).scope().getCaseMgntReviewByID(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-edit'></i></button> " +
                "<button type='button' class='btn btn-danger btn-circle' tooltip-placement='top' tooltip='Delete Client Contact' access='reviews.write' ng-disabled='' onclick='angular.element(this).scope().deleteCaseMgntReview(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-remove'></i> </button>";

        })
    ];

    $scope.dtInstanceCC = {};
    $scope.dtInstanceCCCall = function (instance) {
        $scope.dtInstanceCC = instance;
    };

    //cancel upload Case Mgmt Review document
    $scope.cancelCMRDocUpload = function () {
        $scope.cmReviewDoc = {};
        $scope.$broadcast('show-errors-reset');
    }

    //upload participant's Case Mgmt Review documents
    $scope.cmReviewDoc = {};
    $scope.uploadCMRDocument = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $scope.common.participantID + '/participants/document/casemgntreview',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.cmReviewDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.cmReviewDoc = {};
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getCMRDocs();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //used to get participant's Case Mgnt Review documents
    $scope.cmReviewDocs = [];
    $scope.getCMRDocs = function () {
        if ($scope.common.participantID && $scope.common.participantID != 'review') {
            $http.get($scope.common.participantID + '/participants/document/casemgntreview').success(function (res) {
                $scope.cmReviewDocs = res;
            });
            $scope.getReviewIds();
        } else {
            $scope.cmReviewDocs = [];
        }
    }

    $scope.cmReviewIds = [];
    $scope.getReviewIds = function () {
        $http.get('/participants/getAllCaseMgntReviewID/' + $scope.common.participantID).then(function (res) {
            $scope.cmReviewIds = res.data.reviewID;
        }, function (err) {
            $scope.cmReviewIds = [];
        });
    };

    //download participant's Case Mgnt Review document by id
    $scope.downloadCMRDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's Case Mgnt Review document by id
    $scope.deleteCMRDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getCMRDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    function cmrDate_StrToDateConv(dateStr, callback) {
        if (dateStr) {
            callback(new Date(dateStr.substring(6, 10), dateStr.substring(0, 2) - 1, dateStr.substring(3, 5)));
        } else {
            callback('');
        }
    }

    //To check Client Contact date range upto current date
    $scope.checkCMRDate = function (form) {
        cmrDate_StrToDateConv($scope.caseMgntReview.date, function (dateSource) {
            if (dateSource) {
                $scope.cmrDate = dateSource;
                $scope.cmrTodayDate = new Date();
                $scope.cmrTodayDate.setHours(0, 0, 0, 0);
                if ($scope.cmrDate.getTime() === $scope.cmrTodayDate.getTime() || $scope.cmrDate < $scope.cmrTodayDate) {
                    form.caseMgntDate.$setValidity("invalidCMRDate", true);
                } else {
                    form.caseMgntDate.$setValidity("invalidCMRDate", false);
                }
            } else {
                form.caseMgntDate.$setValidity("invalidCMRDate", true);
            }
        })
    };

    $scope.checkCMRFollowUp = function (form) {
        $scope.cmrfollowUp = $rootScope.stringToDateConversion($scope.caseMgntReview.followUp);
        $scope.aftercmrDate = $rootScope.stringToDateConversion($scope.caseMgntReview.date);
        if ($scope.aftercmrDate) {
            $scope.aftercmrDate.setDate($scope.aftercmrDate.getDate() + 1);
        }
        if ($scope.cmrfollowUp < $scope.aftercmrDate) {
            form.followUp.$setValidity("invalidCMRFollowup", false);
        } else {
            form.followUp.$setValidity("invalidCMRFollowup", true);
        }
    };
    /* ---------------- Participant Case Mgnt Review - End  ----------------------*/

    //upload Forms and Templates documents
    $scope.formTmpt = {};
    $scope.uploadFormTmpt = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: '/clients/document/formstemplates',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.formTmpt
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getFormTmpts(true);
                $scope.formTmpt = {};
                form.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //To get Forms and Templates documents
    $scope.formTmpts = [];
    $scope.getFormTmpts = function (isReloadRequired) {
        $scope.formTmpt = {};
        if ($rootScope.user.client.clientID) {
            $scope.dtOptionsFD = DTOptionsBuilder.newOptions()
                .withOption('ajax', {
                    url: '/clients/document/formstemplates',
                    type: 'GET',
                    beforeSend: function (xhr) {
                        xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                    },
                    error: function (res) {
                        toaster.pop({
                            type: 'error',
                            body: res.responseJSON.message,
                            showCloseButton: true,
                            timeout: 5000
                        });
                    }
                })
                .withOption('createdRow', function (row) {
                    $compile(angular.element(row).contents())($scope);
                })
                .withPaginationType('full_numbers')
                .withButtons([
                    {
                        extend: 'csv', title: 'Reentry Attachment',
                        exportOptions: {
                            columns: ':not(:last-child)'
                        }
                    },
                    {
                        extend: 'excel', title: 'Reentry Attachment',
                        exportOptions: {
                            columns: ':not(:last-child)'
                        }
                    }
                ])
                .withOption('search', {
                    smart: false
                })
                .withColumnFilter({
                    aoColumns: [{
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }, {
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }, {
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }]
                });
            $scope.dtColumnsFD = [
                DTColumnBuilder.newColumn(null).withTitle('File Name').renderWith(function (data) {
                    return data.fileName;
                }).withOption('defaultContent', ' '),
                DTColumnBuilder.newColumn(null).withTitle('Uploaded On').renderWith(function (data) {
                    return $filter('dateFormat')(data.created);
                }).withOption('defaultContent', ' '),
                DTColumnBuilder.newColumn(null).withTitle('Uploaded By').renderWith(function (data) {
                    return data.createdBy;
                }).withOption('defaultContent', ' '),
                DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function (data) {
                    return "<button type='button' class='btn btn-primary btn-circle' tooltip-placement='top' tooltip='Download Document' onclick='angular.element(this).scope().downloadFormTmpt(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-download-alt'></i></button> " +
                        "<button type='button' class='btn btn-danger btn-circle' tooltip-placement='top' tooltip='Delete Document' onclick='angular.element(this).scope().deleteFormTmpt(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-remove'></i> </button>";
                })
            ];

            if (isReloadRequired) {
                $scope.dtInstanceFD.reloadData();
            }
        } else {
            $scope.formTmpts = [];
        }
    }

    $scope.dtInstanceFD = {};
    $scope.dtInstanceFDCall = function (instance) {
        $scope.dtInstanceFD = instance;
    };

    //download Forms and Templates document by id
    $scope.downloadFormTmpt = function (id) {
        window.open('/clients/document/download/' + id);
    }

    //delete Forms and Templates document by id
    $scope.deleteFormTmpt = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('/clients/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getFormTmpts(true);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    // Risk Analysis implementation
    $scope.genders = [];
    $scope.races = [];
    $scope.getPrcntGedrAndRce = function () {
        LookupService.getAllGender().then(function (res) {
            $scope.genders = res.data;
        });
        /*LookupService.getAllRaces().then(function (res) {
            $scope.races = res.data;
        });*/
    };

    $scope.riskAssmt = {};
    $scope.splPop = [];
    $scope.riskAssmt.specialPopulation = [];
    $scope.riskAssmt.violentOffense = {};
    $scope.riskAssmt.propertyOffense = {};
    $scope.riskAssmt.drugOffense = {};
    $scope.riskAssmt.publicOffense = {};
    $scope.prcntInfoForRnr = {};
    $scope.participantInfoCopy = {};

    $scope.scrollOnTop = function () {
        window.scrollTo(0, 0);
    };

    $scope.getPrcntInfoForRnr = function (analysis) {
        if (analysis === 'riskAnalysis') {
            if ($scope.riskAssmt.participantID) {
                $http.get('/participants/infoforRnr/' + $scope.riskAssmt.participantID).then(function (res) {
                    $scope.prcntInfoForRnr = res.data;
                    $scope.assignPrcntDetails(analysis);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || "Can't retrieve participant data.",
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        } else {
            if ($scope.rnrAssmt.participantID._id) {
                $http.get('/participants/infoforRnr/' + $scope.rnrAssmt.participantID._id).then(function (res) {
                    $scope.prcntInfoForRnr = res.data;
                    $scope.assignPrcntDetails(analysis);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || "Can't retrieve participant data.",
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        }
    };
    var ones = ['', 'one', 'two', 'three', 'four', 'five', 'six'];
    //var races=['White','Black','Other'];
    $scope.assignPrcntDetails = function (analysis) {
        if (!_.isEmpty($scope.prcntInfoForRnr)) {
            if (analysis === 'riskAnalysis') {
                $scope.riskAssmt.gender = $scope.prcntInfoForRnr.gender;
                $scope.participantInfoCopy.gender = $scope.prcntInfoForRnr.gender;
                $scope.riskAssmt.race = ($scope.prcntInfoForRnr.race.toLowerCase() === 'white' || $scope.prcntInfoForRnr.race.toLowerCase() === 'caucasian') ? 'White' : ($scope.prcntInfoForRnr.race.toLowerCase() === 'black' || $scope.prcntInfoForRnr.race.toLowerCase() === 'african american') ? 'Black' : 'Other';
                $scope.participantInfoCopy.race = ($scope.prcntInfoForRnr.race.toLowerCase() === 'white' || $scope.prcntInfoForRnr.race.toLowerCase() === 'caucasian') ? 'White' : ($scope.prcntInfoForRnr.race.toLowerCase() === 'black' || $scope.prcntInfoForRnr.race.toLowerCase() === 'african american') ? 'Black' : 'Other';
                $scope.riskAssmt.dob = $filter('dateFormat')($scope.prcntInfoForRnr.birthdate);
                $scope.participantInfoCopy.birthdate = $filter('dateFormat')($scope.prcntInfoForRnr.birthdate);

                if ($scope.prcntInfoForRnr.priorArrstsCount <= 6) {
                    $scope.riskAssmt.priorArrests = ones[$scope.prcntInfoForRnr.priorArrstsCount];
                    $scope.participantInfoCopy.priorArrests = ones[$scope.prcntInfoForRnr.priorArrstsCount];
                } else if ($scope.prcntInfoForRnr.priorArrstsCount <= 10) {
                    $scope.riskAssmt.priorArrests = "ten";
                    $scope.participantInfoCopy.priorArrests = "ten";
                } else if ($scope.prcntInfoForRnr.priorArrstsCount <= 15) {
                    $scope.riskAssmt.priorArrests = "fifteen";
                    $scope.participantInfoCopy.priorArrests = "fifteen";
                } else if (($scope.prcntInfoForRnr.priorArrstsCount >= 16)) {
                    $scope.riskAssmt.priorArrests = "sixteen";
                    $scope.participantInfoCopy.priorArrests = "sixteen";
                }
            } else {
                $scope.rnrAssmt.gender = $scope.prcntInfoForRnr.gender;
                $scope.participantInfoCopy.gender = $scope.prcntInfoForRnr.gender;
                $scope.rnrAssmt.race = ($scope.prcntInfoForRnr.race.toLowerCase() === 'white' || $scope.prcntInfoForRnr.race.toLowerCase() === 'caucasian') ? 'White' : ($scope.prcntInfoForRnr.race.toLowerCase() === 'black' || $scope.prcntInfoForRnr.race.toLowerCase() === 'african american') ? 'Black' : 'Other';
                $scope.participantInfoCopy.race = ($scope.prcntInfoForRnr.race.toLowerCase() === 'white' || $scope.prcntInfoForRnr.race.toLowerCase() === 'caucasian') ? 'White' : ($scope.prcntInfoForRnr.race.toLowerCase() === 'black' || $scope.prcntInfoForRnr.race.toLowerCase() === 'african american') ? 'Black' : 'Other';
                $scope.rnrAssmt.dob = $filter('dateFormat')($scope.prcntInfoForRnr.birthdate);
                $scope.participantInfoCopy.birthdate = $filter('dateFormat')($scope.prcntInfoForRnr.birthdate);

                if ($scope.prcntInfoForRnr.priorArrstsCount <= 6) {
                    $scope.rnrAssmt.priorArrests = ones[$scope.prcntInfoForRnr.priorArrstsCount];
                    $scope.participantInfoCopy.priorArrests = ones[$scope.prcntInfoForRnr.priorArrstsCount];
                } else if ($scope.prcntInfoForRnr.priorArrstsCount <= 10) {
                    $scope.rnrAssmt.priorArrests = "ten";
                    $scope.participantInfoCopy.priorArrests = "ten";
                } else if ($scope.prcntInfoForRnr.priorArrstsCount <= 15) {
                    $scope.rnrAssmt.priorArrests = "fifteen";
                    $scope.participantInfoCopy.priorArrests = "fifteen";
                } else if (($scope.prcntInfoForRnr.priorArrstsCount >= 16)) {
                    $scope.rnrAssmt.priorArrests = "sixteen";
                    $scope.participantInfoCopy.priorArrests = "sixteen";
                }
            }
        }
    };

    $scope.resetRiskValues = function (analysis, stat) {
        if (analysis === 'riskAnalysis') {
            $scope.riskAssmt.type = '';
            $scope.riskAssmt.dob = '';
            $scope.riskAssmt.gender = '';
            $scope.riskAssmt.race = '';
            $scope.riskAssmt.ethnicity = '';
            $scope.riskAssmt.specialPopulation = [];
            $scope.splPop = [];
            $scope.riskAssmt.offense = '';
            $scope.riskAssmt.violentOffense = {};
            $scope.riskAssmt.propertyOffense = {};
            $scope.riskAssmt.drugOffense = {};
            $scope.riskAssmt.publicOffense = {};
            $scope.riskAssmt.priorArrests = '';
            $scope.riskAssmt.CHPoints = '';
            $scope.riskAssmt.CHCategory = '';
            $scope.riskAssmt.sentenceType = '';
            $scope.riskAssmt.sentenceLength = '';
            $scope.riskAssmt.supervisedRelease = '';
        } else {
            $scope.rnrAssmt.type = '';
            $scope.rnrAssmt.dob = '';
            $scope.rnrAssmt.gender = '';
            $scope.rnrAssmt.race = '';
            $scope.rnrAssmt.ethnicity = '';
            $scope.rnrAssmt.specialPopulation = [];
            $scope.splPop = [];
            $scope.rnrAssmt.offense = '';
            $scope.rnrAssmt.violentOffense = {};
            $scope.rnrAssmt.propertyOffense = {};
            $scope.rnrAssmt.drugOffense = {};
            $scope.rnrAssmt.publicOffense = {};
            $scope.rnrAssmt.priorArrests = '';
            $scope.rnrAssmt.CHPoints = '';
            $scope.rnrAssmt.CHCategory = '';
            $scope.rnrAssmt.sentenceType = '';
            $scope.rnrAssmt.sentenceLength = '';
            $scope.rnrAssmt.supervisedRelease = '';
        }
        $scope.assignPrcntDetails(analysis);
    };
    $scope.resetRiskForm = function () {
        $scope.riskAssmt = {};
        $scope.prcntInfoForRnr = {};
        $scope.participantInfoCopy = {};
        $scope.riskAssmt.resultRisk = [];
        $scope.splPop = [];
        $scope.riskAssmt.specialPopulation = [];
        $scope.riskAssmt.violentOffense = {};
        $scope.riskAssmt.propertyOffense = {};
        $scope.riskAssmt.drugOffense = {};
        $scope.riskAssmt.publicOffense = {};
    };

    $scope.assignPrcntInfoForRnr = function () {
        $scope.assignPrcntDetails();
    };
    $scope.rnrAssmt = {};
    $scope.rnrAssmt.specialPopulation = [];

    $scope.toggleSplPopulation = function (analysis, type) {
        if (analysis === 'riskAnalysis') {
            var idx = $scope.riskAssmt.specialPopulation.indexOf(type);
            if (idx > -1) {
                $scope.riskAssmt.specialPopulation.splice(idx, 1);
            } else {
                $scope.riskAssmt.specialPopulation.push(type);
            }
        } else {
            var idx = $scope.rnrAssmt.specialPopulation.indexOf(type);
            if (idx > -1) {
                $scope.rnrAssmt.specialPopulation.splice(idx, 1);
            } else {
                $scope.rnrAssmt.specialPopulation.push(type);
            }
        }
    };
    $scope.addRiskAssessment = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            if (($scope.riskAssmt.setting == 'federalFacility') || ($scope.riskAssmt.participantID && $scope.prcntInfoForRnr.priorArrstsCount && $scope.riskAssmt.priorArrests != 'none')) {
                $http.post('/riskanalysis', $scope.riskAssmt).then(function (res) {
                    $scope.resetRiskForm();
                    toaster.pop({
                        type: 'success',
                        body: res.data.message || 'Risk Analysed Successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                    $scope.getRiskAssessmentByID(res.data.id + ',' + "Risk Analysis");
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                })
            } else {
                toaster.pop({
                    type: 'error',
                    body: 'No criminal justice history data available',
                    showCloseButton: true,
                    timeout: 2000
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Please answer all mandatory questions.',
                showCloseButton: true,
                timeout: 2000
            });
        }
    };

    $scope.dtOptionsRA = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/riskanalysis',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error: function (res) {
                toaster.pop({
                    type: 'error',
                    body: res.responseJSON.message,
                    showCloseButton: true,
                    timeout: 5000
                });
            }
        })
        .withOption('createdRow', function (row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Prior Analyses',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Prior Analyses',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        })
        .withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }]
        });
    $scope.dtColumnsRA = [
        DTColumnBuilder.newColumn(null).withTitle('Name').renderWith(function (data) {
            return data.firstname + " " + data.lastname;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('State/Federal ID').renderWith(function (data) {
            return data.stateFederal;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Type').renderWith(function (data) {
            return data.type;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Percentage').renderWith(function (data) {
            if (data.type !== 'Need Analysis') {

                // If showContactDate is true
                if ($scope.RNRLINC) {

                    var riskLevel = $scope.getRiskLevel(data.recRate);
                    var riskLevelStyle = $scope.getRiskLevelInlineStyle(data.recRate);

                    var badge = riskLevel
                        ? " <span style='" + riskLevelStyle + "'>" + riskLevel + " Risk</span>"
                        : "";

                    return data.recRate + "%" +
                        badge +
                        "<br/>" +
                        data.recPeriod.split("_")[1] +
                        "-year " +
                        data.recPeriod.split("_")[0];
                }

                // If showContactDate is false
                return data.recRate + "%" +
                    "<br/>" +
                    data.recPeriod.split("_")[1] +
                    "-year " +
                    data.recPeriod.split("_")[0];
            }

            return '';
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date of Assessment').renderWith(function (data) {
            return $filter('dateFormat')(data.created);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function (data) {
            var isActive = (data.isActive === true) ? true : false;
            return "<button type='button' class='btn btn-sm btn-warning' tooltip-placement='top' tooltip='Go to' onclick='angular.element(this).scope().getRiskAssessmentByID(this.value)' value='" + data._id + "," + data.type + "'>Go</button> " +
                "<button type='button' access='rnrtools.write' class='btn btn-sm btn-danger' tooltip-placement='top' tooltip='Delete analysis' onclick='angular.element(this).scope().deleteAnalysis(this.value)' value='" + data._id + "," + data.type + "'><i class='glyphicon glyphicon-remove'></i> </button>";
        })
    ];
    $scope.dtInstanceRA = {};
    $scope.dtInstanceRACall = function (instance) {
        $scope.dtInstanceRA = instance;
    };

    $scope.riskAssessmentDet = {};
    $scope.riskResultSave = 'no';
    $scope.getRiskAssessmentByID = function (analysis) {

        $scope.analysisParams = analysis.split(',');
        $http.get('/prioranalyses/' + $scope.analysisParams[0] + '/' + encodeURIComponent($scope.analysisParams[1])).then(function (res) {

            $scope.resetAssessmentsRnrDates();
            $scope.resetAssessmentsDates();
            switch ($scope.analysisParams[1]) {
                case 'Risk Analysis':
                    $scope.riskAssessmentDet = res.data;
                    $scope.riskAnalysisChartConfig.series[0].data[0] = $scope.riskAssessmentDet.recRate;
                    $scope.riskAnalysisChartConfig.yAxis.title.text = $scope.riskAssessmentDet.recPeriod.split("_")[1] + "-year " + $scope.riskAssessmentDet.recPeriod.split("_")[0];
                    $scope.riskAssessmentDet.period = $scope.riskAssessmentDet.recPeriod.split("_")[1] + "-year " + $scope.riskAssessmentDet.recPeriod.split("_")[0];
                    $scope.riskAssessmentDet.riskLevel = $scope.getRiskLevel($scope.riskAssessmentDet.recRate);
                    $scope.riskAssessmentDet.riskLevelClass = $scope.getRiskLevelClass($scope.riskAssessmentDet.recRate);
                    $state.go("assessments.view_participant_riskanalysis");
                    break;
                case 'Need Analysis':
                    $scope.needAnalysisSubFunc(res, function (result) {
                        $scope.priorAnalysis = res.data.participant;
                        if (res.data.specialPie && res.data.specialPie.length > 0) {
                            $scope.needSpecialPie = [];
                            $scope.subValuesSP = [];
                            $scope.needSpecialPie = res.data.specialPie;
                            $scope.generateNeedAnalysisSP($scope.needSpecialPie);
                            $scope.redrawChartSP({
                                id: $scope.needAnalysisSPieChartConfig.series[0].data[0].id,
                                percentage: $scope.needAnalysisSPieChartConfig.series[0].data[0].y
                            });
                        }
                        if (result) {
                            $state.go('assessments.participant_needanalysis_report');
                        }
                    });
                    break;
                case 'Rnr Analysis':
                    $scope.rnrAnalysisSubFunc(res, function (result) {
                        $scope.priorAnalysis = res.data.participant;
                        $scope.priorAnalysis.riskLevel = $scope.getRiskLevel(res.data.riskAnalysis.recRate);
                        $scope.priorAnalysis.riskLevelClass = $scope.getRiskLevelClass(res.data.riskAnalysis.recRate);
                        if (res.data.needAnalysis.specialPie && res.data.needAnalysis.specialPie.length > 0) {
                            $scope.needSpecialPie = [];
                            $scope.subValuesSP = [];
                            $scope.needSpecialPie = res.data.needAnalysis.specialPie;
                            $scope.generateNeedAnalysisSP($scope.needSpecialPie);
                            $scope.redrawChartSP({
                                id: $scope.needAnalysisSPieChartConfig.series[0].data[0].id,
                                percentage: $scope.needAnalysisSPieChartConfig.series[0].data[0].y
                            });
                        }
                        if (result) {
                            $state.go('assessments.participant_rnranalysis_report');
                        }
                    });
                    break;
                default:

            }

        }, function (err) {
            $scope.riskAssessmentDet = {};
            toaster.pop({
                type: 'error',
                body: err.data.message || 'Something went wrong.',
                showCloseButton: true,
                timeout: 2000
            });
        })
    };

    $scope.saveAnalysis = function (id) {
        if (id) {
            $http.put('/riskanalysis', {"aid": id}).then(function (res) {
                toaster.pop({
                    type: 'success',
                    body: res.data.message || 'Risk Analysis saved Successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.riskAssessmentDet.saved = true;
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.deleteAnalysis = function (analysis) {
        if (analysis) {
            ConfirmOnDelete.confirm("Are you sure want to delete analysis?", function (data) {
                if (data) {
                    $scope.analysisParams = analysis.split(',');
                    $http.delete('/prioranalyses/' + $scope.analysisParams[0] + '/' + encodeURIComponent($scope.analysisParams[1])).then(function (res) {
                        $scope.dtInstanceRA.reloadData();
                        toaster.pop({
                            type: 'success',
                            body: $scope.analysisParams[1] + ' deleted successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }, function (err) {
                        toaster.pop({
                            type: err.data.status || 'error',
                            body: err.data.message || 'Something went wrong!',
                            showCloseButton: true,
                            timeout: 5000
                        });
                    });
                }
                ;
            });
        }
    };

    //Need Anaylsis:
    $scope.dtOptionsNeedAnalysis = DTOptionsBuilder.newOptions()
        .withOption('order', [])
        /*.withDisplayLength(16)*/
        /*.withOption('bFilter', false)*/
        .withOption('paging', false)
        .withOption('searching', false)
        .withOption('search', {smart: false})
        .withOption('responsive', true);

    $scope.dtColumnDefsNeed = [
        // DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap')
        /*DTColumnDefBuilder.newColumnDef(-1).notSortable()*/
    ];

    $scope.needAnalysis = {};
    $scope.assessmentDates = [];

    $scope.resetNeedForm = function () {
        $scope.needAnalysis = {};
        $scope.needAnalysis.need = {};
    };

    $scope.resetAssessmentsDates = function () {
        $scope.needAnalysis.need = {
            cognitiveAndBeh: '',
            directTraumaAssmnt: '',
            lifeStabilizer: '',
            mentalHealth: '',
            selfAssessment: '',
            socialAndFamilialInf: '',
            substanceUse: '',
            vffiAssessmentType: '',
            vffiAssessmentDate: ''
        };
        $scope.selfAssessmentDates = [];
        $scope.mentalHealthDates = [];
        $scope.socialAndFamilialInfDates = [];
        $scope.substanceUseDates = [];
        $scope.directTraumaAssmntDates = [];
        $scope.lifeStabilizerDates = [];
        $scope.cognitiveAndBehDates = [];
        $scope.vffiAssessmentDates = [];
        $scope.riskFactorsMsg = [];
        $scope.needAnalysisBarChartConfig.xAxis.categories = [];
        $scope.needAnalysisBarChartConfig.series[0].data = [];
        $scope.strengthMsgs = [];
        $scope.needAnalysisRiskFactors = [];
        $scope.targetNeeds = [];
        //$scope.needAnalysisPieChartConfig.options.drilldown.series = [];
        $scope.needAnalysisPieChartConfig.series[0].data = [];
        $scope.subValues = [];
        $scope.needAnalysisSPieChartConfig.series[0].data = [];
        $scope.needAnalysisSPieDrillConfig.subtitle.text = '';
        $scope.needAnalysisSPieDrillConfig.series = [];
        $scope.subValuesSP = [];
        $scope.needSpecialPie = [];
    };

    $scope.resetAssessmentsRnrDates = function () {
        $scope.rnrAssmt.need = {
            cognitiveAndBeh: '',
            directTraumaAssmnt: '',
            lifeStabilizer: '',
            mentalHealth: '',
            selfAssessment: '',
            socialAndFamilialInf: '',
            substanceUse: '',
            vffiAssessmentType: '',
            vffiAssessmentDate: ''
        };
        $scope.selfAssessmentDates = [];
        $scope.mentalHealthDates = [];
        $scope.socialAndFamilialInfDates = [];
        $scope.substanceUseDates = [];
        $scope.directTraumaAssmntDates = [];
        $scope.lifeStabilizerDates = [];
        $scope.cognitiveAndBehDates = [];
        $scope.vffiAssessmentDates = [];
        $scope.riskFactorsMsg = [];
        $scope.needAnalysisBarChartConfig.xAxis.categories = [];
        $scope.needAnalysisBarChartConfig.series[0].data = [];
        $scope.strengthMsgs = [];
        $scope.needAnalysisRiskFactors = [];
        $scope.targetNeeds = [];
        $scope.needAnalysisPieChartConfig.series[0].data = [];
        $scope.subValues = [];
        $scope.needAnalysisSPieChartConfig.series[0].data = [];
        $scope.needAnalysisSPieDrillConfig.subtitle.text = '';
        $scope.needAnalysisSPieDrillConfig.series = [];
        $scope.subValuesSP = [];
        $scope.needSpecialPie = [];
    };

    $scope.getAssessmentDates = function (rnrAnalysis) {
        if (rnrAnalysis === 'needAnalysis') {
            $scope.resetAssessmentsDates();
            $http.get('/participants/assessment/dates/' + $scope.needAnalysis.participantID._id + '/' + 'All').then(function (res) {
                $scope.assessmentDates = res.data;
                angular.forEach($scope.assessmentDates, function (date) {
                    switch (date._id.category) {
                        case "cogandbehvlthinking":
                            $scope.cognitiveAndBehDates = date.dates;
                            $scope.needAnalysis.need.cognitiveAndBeh = $scope.cognitiveAndBehDates !== [] ? $scope.cognitiveAndBehDates[0] : [];
                            break;
                        case "directtraumaassessment":
                            $scope.directTraumaAssmntDates = date.dates;
                            $scope.needAnalysis.need.directTraumaAssmnt = $scope.directTraumaAssmntDates !== [] ? $scope.directTraumaAssmntDates[0] : [];
                            break;
                        case "lifestabilizers":
                            $scope.lifeStabilizerDates = date.dates;
                            $scope.needAnalysis.need.lifeStabilizer = $scope.lifeStabilizerDates !== [] ? $scope.lifeStabilizerDates[0] : [];
                            break;
                        case "mentalhealth":
                            $scope.mentalHealthDates = date.dates;
                            $scope.needAnalysis.need.mentalHealth = $scope.mentalHealthDates !== [] ? $scope.mentalHealthDates[0] : [];
                            break;
                        case "selfassessment":
                            $scope.selfAssessmentDates = date.dates;
                            $scope.needAnalysis.need.selfAssessment = $scope.selfAssessmentDates !== [] ? $scope.selfAssessmentDates[0] : [];
                            break;
                        case "socialandfamilialInf":
                            $scope.socialAndFamilialInfDates = date.dates;
                            $scope.needAnalysis.need.socialAndFamilialInf = $scope.socialAndFamilialInfDates !== [] ? $scope.socialAndFamilialInfDates[0] : [];
                            break;
                        case "substanceuse":
                            $scope.substanceUseDates = date.dates;
                            $scope.needAnalysis.need.substanceUse = $scope.substanceUseDates !== [] ? $scope.substanceUseDates[0] : [];
                            break;
                        default:
                            $scope.resetAssessmentsDates();
                    }
                });
            }, function (err) {
                $scope.resetAssessmentsDates();
            })
        } else {
            $scope.resetAssessmentsRnrDates();
            $http.get('/participants/assessment/dates/' + $scope.rnrAssmt.participantID._id + '/' + 'All').then(function (res) {
                $scope.assessmentDates = res.data;
                angular.forEach($scope.assessmentDates, function (date) {
                    switch (date._id.category) {
                        case "cogandbehvlthinking":
                            $scope.cognitiveAndBehDates = date.dates;
                            $scope.rnrAssmt.need.cognitiveAndBeh = $scope.cognitiveAndBehDates !== [] ? $scope.cognitiveAndBehDates[0] : [];
                            break;
                        case "directtraumaassessment":
                            $scope.directTraumaAssmntDates = date.dates;
                            $scope.rnrAssmt.need.directTraumaAssmnt = $scope.directTraumaAssmntDates !== [] ? $scope.directTraumaAssmntDates[0] : [];
                            break;
                        case "lifestabilizers":
                            $scope.lifeStabilizerDates = date.dates;
                            $scope.rnrAssmt.need.lifeStabilizer = $scope.lifeStabilizerDates !== [] ? $scope.lifeStabilizerDates[0] : [];
                            break;
                        case "mentalhealth":
                            $scope.mentalHealthDates = date.dates;
                            $scope.rnrAssmt.need.mentalHealth = $scope.mentalHealthDates !== [] ? $scope.mentalHealthDates[0] : [];
                            break;
                        case "selfassessment":
                            $scope.selfAssessmentDates = date.dates;
                            $scope.rnrAssmt.need.selfAssessment = $scope.selfAssessmentDates !== [] ? $scope.selfAssessmentDates[0] : [];
                            break;
                        case "socialandfamilialInf":
                            $scope.socialAndFamilialInfDates = date.dates;
                            $scope.rnrAssmt.need.socialAndFamilialInf = $scope.socialAndFamilialInfDates !== [] ? $scope.socialAndFamilialInfDates[0] : [];
                            break;
                        case "substanceuse":
                            $scope.substanceUseDates = date.dates;
                            $scope.rnrAssmt.need.substanceUse = $scope.substanceUseDates !== [] ? $scope.substanceUseDates[0] : [];
                            break;
                        default:
                            $scope.resetAssessmentsRnrDates();
                    }
                });
            }, function (err) {
                $scope.resetAssessmentsRnrDates();
            })
        }
    };

    $scope.vffiAssessmentDates = [];
    $scope.getVFFIAssessmentDates = function (analysisType, type) {
        if (type) {
            if (analysisType === 'needAnalysis') {
                if ($scope.needAnalysis.participantID._id) {
                    $http.get('/participants/assessment/dates/' + $scope.needAnalysis.participantID._id + '/' + type).then(function (res) {
                        $scope.vffiAssessmentDates = res.data.length > 0 ? res.data[0].dates : [];
                        $scope.needAnalysis.need.vffiAssessmentDate = [];
                        $scope.needAnalysis.need.vffiAssessmentDate = $scope.vffiAssessmentDates.length > 0 ? $scope.vffiAssessmentDates[0] : [];
                    }, function (err) {
                        $scope.vffiAssessmentDates = [];
                    });
                } else {
                    toaster.pop({
                        type: 'error',
                        body: 'Please select client',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
            } else {
                if ($scope.rnrAssmt.participantID._id) {
                    $http.get('/participants/assessment/dates/' + $scope.rnrAssmt.participantID._id + '/' + type).then(function (res) {
                        $scope.vffiAssessmentDates = res.data.length > 0 ? res.data[0].dates : [];
                        $scope.rnrAssmt.need.vffiAssessmentDate = [];
                        $scope.rnrAssmt.need.vffiAssessmentDate = $scope.vffiAssessmentDates.length > 0 ? $scope.vffiAssessmentDates[0] : [];
                    }, function (err) {
                        $scope.vffiAssessmentDates = [];
                    });
                } else {
                    toaster.pop({
                        type: 'error',
                        body: 'Please select client',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
            }
        } else {
            $scope.vffiAssessmentDates = [];
            $scope.needAnalysis.need.vffiAssessmentDate = [];
            $scope.rnrAssmt.need.vffiAssessmentDate = [];
        }
    };

    //RNR Chart Configurations
    $scope.riskAnalysisChartConfig = {
        options: {
            chart: {
                type: 'solidgauge'
            },
            title: {
                text: "Recidivism Rate",
                style: {color: '#000000', fontWeight: 'bold', fontSize: 12}
            },
            tooltip: false,
            pane: {
                center: ['50%', '85%'],
                size: '140%',
                startAngle: -90,
                endAngle: 90,
                background: {
                    backgroundColor: (Highcharts.theme && Highcharts.theme.background2) || '#EEE',
                    innerRadius: '60%',
                    outerRadius: '100%',
                    shape: 'arc'
                }
            },
            plotOptions: {
                pie: {
                    dataLabels: {
                        format: '{y:.1f}',
                        style: {
                            color: (Highcharts.theme && Highcharts.theme.contrastTextColor) || 'black'
                        }
                    }
                }
            }
        },
        series: [{
            name: 'Recidivism Rate',
            data: [],
            dataLabels: {
                format: '{y:.1f}%'
            },
        }],
        yAxis: {
            min: 0,
            max: 100,
            stops: [
                [0.5, 'green'], // green
                [0.75, 'yellow'], // light red
                [0.1, 'red'] // light red
            ],
            lineWidth: 0,
            minorTickInterval: null,
            tickPixelInterval: 400,
            tickWidth: 0,
            title: {
                y: -80,
                text: "Recidivism Rate",
                style: {color: '#000000', fontWeight: 'bold'}
            },
            labels: {
                y: 16
            }
        },
    }

    //Pie chart
    $scope.NAPChartDrillConfig = {
        title: {
            text: 'Needs Result by Assessment Category'
        },
        subtitle: {
            style: {
                fontSize: '15px'
            },
            text: ''
        },
        options: {
            chart: {
                type: 'pie'
            },
            tooltip: {
                headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                pointFormat: '<span style="color:{point.color}">{point.name}</span> of total<br/>'
            },
            plotOptions: {
                pie: {
                    allowPointSelect: true,
                    cursor: 'pointer',
                    dataLabels: {
                        enabled: false
                    },
                    showInLegend: true
                }
            }
        },
        series: []
    };

    $scope.needAnalysisPieChartConfig = {
        title: {
            text: 'Needs Result by Assessment'
        },
        subtitle: {
            style: {
                fontSize: '15px'
            },
            text: 'Client Need Analysis'
        },
        options: {
            chart: {
                type: 'pie'
            },
            tooltip: {
                headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                pointFormat: '<span style="color:{point.color}">{point.name}</span> of total<br/>'
            },
            plotOptions: {
                pie: {
                    allowPointSelect: true,
                    cursor: 'pointer',
                    dataLabels: {
                        enabled: false
                    },
                    showInLegend: true
                },
                series: {
                    cursor: 'pointer',
                    point: {
                        events: {
                            click: function () {
                                $scope.redrawChart(this);
                            }
                        }
                    }
                }
            }
        },
        series: [{
            name: 'Assessments',
            colorByPoint: true,
            data: []
        }]
    };

    /*Start ---------------- Sample Pie chart for VFFI client assessments*/
    $scope.needAnalysisSPieChartConfig = {
        title: {
            text: 'Needs Results by VFFI Sections'
        },
        subtitle: {
            style: {
                fontSize: '15px'
            },
            text: 'Client Need Analysis'
        },
        plotOptions: {
            series: {
                dataLabels: {
                    enabled: true,
                    allowOverlap: true,
                    format: '{point.name}{point.name}'
                }
            }
        },
        tooltip: {
            headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
            /*pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>{point.y:.2f}%</b> of total<br/>'*/
        },
        options: {
            chart: {
                type: 'pie'
            },
            tooltip: {
                headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                pointFormat: '<span style="color:{point.color}">{point.name}</span> of total<br/>'
            },
            plotOptions: {
                pie: {
                    allowPointSelect: true,
                    cursor: 'pointer',
                    dataLabels: {
                        enabled: false
                    },
                    showInLegend: true
                },
                series: {
                    cursor: 'pointer',
                    allowOverlap: true,
                    point: {
                        events: {
                            click: function () {
                                $scope.redrawChartSP(this);
                            }
                        }
                    }
                }
            }
        },
        series: [{
            name: 'VFFI Assessments',
            colorByPoint: true,
            data: []
        }]
    };

    //Drilldown
    $scope.needAnalysisSPieDrillConfig = {
        title: {
            text: 'Needs Results by VFFI Subsections'
        },
        subtitle: {
            style: {
                fontSize: '15px'
            },
            text: ''
        },
        plotOptions: {
            series: {
                dataLabels: {
                    enabled: true,
                    format: '{point.name}{point.name}'
                }
            }
        },
        tooltip: {
            headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
            /*pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>{point.y:.2f}%</b> of total<br/>'*/
        },
        options: {
            chart: {
                type: 'pie'
            },
            tooltip: {
                headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                pointFormat: '<span style="color:{point.color}">{point.name}</span> of total<br/>'
            },
            plotOptions: {
                pie: {
                    allowPointSelect: true,
                    cursor: 'pointer',
                    dataLabels: {
                        enabled: false
                    },
                    showInLegend: true
                }
            }
        },
        series: []
    };
    /*End ------------------ Sample Pie chart for VFFI client assessments*/

    $scope.redrawChart = function (category, apply) {
        if (category.percentage > 0) {
            $scope.showSubChart = true;
            $scope.NAPChartDrillConfig.subtitle.text = category.id;
            var data = [];
            angular.forEach($scope.subValues, function (value) {
                if (value.id == category.id) {
                    data = value.data;
                }
            });
            $scope.NAPChartDrillConfig.series = [{name: category.id, data: data}];

        } else {
            $scope.showSubChart = false;
        }
        if (!$scope.$$phase) {
            $scope.$apply();
        }
    };

    $scope.redrawChartSP = function (category, apply) {
        if (category.percentage > 0) {
            $scope.showSubChartSP = true;
            $scope.needAnalysisSPieDrillConfig.subtitle.text = category.id;
            var dataTemp = [];
            angular.forEach($scope.subValuesSP, function (value) {
                if (value.id == category.id) {
                    dataTemp = value.data;
                }
            });
            $scope.needAnalysisSPieDrillConfig.series = [{name: category.id, data: dataTemp}];
        } else {
            $scope.showSubChartSP = false;
        }
        if (!$scope.$$phase) {
            $scope.$apply();
        }
    };

    $scope.needAnalysisBarChartConfig = {
        loading: true,
        options: {
            chart: {
                type: 'column'
            }
        },
        title: {
            text: 'Target Needs',
            style: {color: '#000000', fontWeight: 'bold', fontSize: 12}
        },
        xAxis: {
            categories: [],
            labels: {
                style: {
                    color: '#000000', fontWeight: 'bold', fontSize: '9px'
                }
            }
        },
        yAxis: {
            min: 0,
            max: 25,
            title: {
                text: 'Weighted Percentage of Need',
                style: {color: '#000000', fontWeight: 'bold'}
            }
        },
        plotOptions: {
            column: {
                stacking: 'normal',
                dataLabels: {
                    enabled: true
                }
            }
        },
        series: [{
            name: "Target Need",
            colorByPoint: true,
            data: []

        }]
    };

    $scope.generateNeedAnalysisGrid = function (result, callback) {
        $scope.needAnalysisSubCategory = [];
        $scope.needAnalysisType = [];
        $scope.totOfTypePer = 0;
        $scope.needAnalysisStrengths = [];
        $scope.needAnalysisRiskFactors = [];

        angular.forEach(result, function (type) {
            $scope.typeObj = {
                type: '',
                typePer: 0,
                noofCategory: 0,
                totOfSubCategoryPer: 0
            };
            angular.forEach(type.needAnalysis, function (subCategory) {
                $scope.tempObj = {
                    category: '',
                    categoryPer: 0,
                    type: '',
                    categoryPerTooltip: 0
                };
                $scope.tempObj.category = subCategory.category;
                if (subCategory.categoryPercentage < 0) {
                    $scope.tempObj.categoryPer = 0;
                    $scope.assignStrengths(subCategory, function (strength) {
                        if (strength) {
                            $scope.needAnalysisStrengths.push({
                                category: subCategory.category,
                                type: subCategory.type,
                                strengthMsg: strength
                            });
                        }
                    });
                    $scope.tempObj.categoryPerTooltip = 'Strength';
                } else {
                    $scope.tempObj.categoryPer = Math.round(subCategory.categoryPercentage * 100) / 100;
                    $scope.tempObj.categoryPerTooltip = subCategory.categoryPercentage;
                }
                $scope.typeObj.totOfSubCategoryPer = $scope.typeObj.totOfSubCategoryPer + $scope.tempObj.categoryPer;
                $scope.tempObj.type = type.mainType;
                $scope.typeObj.noofCategory += 1;
                $scope.needAnalysisSubCategory.push($scope.tempObj);
            });
            $scope.typeObj.type = type.mainType;
            $scope.typeObj.typePer = Math.round(($scope.typeObj.totOfSubCategoryPer / $scope.typeObj.noofCategory) * 100) / 100;
            $scope.needAnalysisType.push($scope.typeObj);
            $scope.totOfTypePer = $scope.totOfTypePer + $scope.typeObj.typePer;
        });
        $scope.needAnalysisSubCategory = $filter('orderBy')($scope.needAnalysisSubCategory, '-categoryPer');
        $scope.needAnalysisType = $filter('orderBy')($scope.needAnalysisType, '-typePer');

        callback({
            subCategory: $scope.needAnalysisSubCategory,
            category: $scope.needAnalysisType,
            totOfTypePer: $scope.totOfTypePer
        });
    };

    $scope.subValues = [];

    $scope.generateNeedAnalysisPie = function (gridData, callback) {
        $scope.needAnalysisPieChartConfig.series[0].data = [];
        $scope.subValues = [];
        $scope.mainPiePer = 0;
        $scope.mainPiePer = (gridData.totOfTypePer > 0) ? Math.round((100 / gridData.totOfTypePer) * 100) / 100 : 0;
        angular.forEach(gridData.category, function (type) {
            $scope.tempPiePer = type.type + ':' + Math.round((type.typePer * $scope.mainPiePer) * 100) / 100 + "%";
            $scope.tempPiePerID = type.type + '(' + Math.round((type.typePer * $scope.mainPiePer) * 100) / 100 + "%)";
            $scope.tempObj = {
                id: $scope.tempPiePerID,
                name: $scope.tempPiePer,
                visible: true,
                y: Math.round((type.typePer * $scope.mainPiePer) * 100) / 100
            };
            $scope.needAnalysisPieChartConfig.series[0].data.push($scope.tempObj);
            var subObj = {
                id: $scope.tempPiePerID,
                name: $scope.tempPiePer,
                data: []
            };
            $scope.subCategoryPiePer = 0;
            $scope.subCategoryPiePer = ($scope.tempObj.y / type.totOfSubCategoryPer) * 100 / 100;
            /*$scope.subCategoryPiePer = Math.round(($scope.tempObj.y/type.totOfSubCategoryPer)*100)/100;*/
            angular.forEach(gridData.subCategory, function (subtype) {
                if ((type.type === subtype.type) && (type.typePer > 0)) {
                    var subCategoryPiePer = (subtype.categoryPer * $scope.subCategoryPiePer) * 100 / 100;
                    /*var subCategoryPiePer = Math.round((subtype.categoryPer * $scope.subCategoryPiePer) * 100)/ 100;*/
                    subCategoryPiePer = (subCategoryPiePer > 0) ? subCategoryPiePer.toFixed(2) : 0;
                    subObj.data.push({
                        name: subtype.category + ":" + subCategoryPiePer + "%",
                        y: parseFloat(subCategoryPiePer)
                    });
                }
            });
            $scope.subValues.push(subObj);
        });
        callback('success');
    };

    $scope.generateNeedAnalysisSP = function (typeData, callback) {
        $scope.needAnalysisSPieChartConfig.series[0].data = [];
        $scope.needAnalysisSP = [];
        $scope.subValuesSP = [];
        $scope.needAnalysisSPTot = 0;
        $scope.needAnalysisSPlength = 0;
        angular.forEach(typeData, function (type) {
            $scope.typeObj = {};
            $scope.typeObj.subType = [];
            $scope.typeObj.totPercentage = 0;
            angular.forEach(type.needAnalysis, function (subType) {
                $scope.subTypeObj = {
                    type: type.mainType,
                    category: subType.category,
                    categoryPercentage: subType.categoryPercentage
                };
                $scope.typeObj.subType.push($scope.subTypeObj);
                $scope.typeObj.totPercentage = $scope.typeObj.totPercentage + subType.categoryPercentage;
            });
            $scope.typeObj.mainType = type.mainType;
            $scope.typeObj.totPercentageRaw = $scope.typeObj.totPercentage;
            $scope.typeObj.totPercentage = Math.round($scope.typeObj.totPercentage / ($scope.typeObj.subType.length));
            $scope.needAnalysisSPTot += $scope.typeObj.totPercentage;
            $scope.needAnalysisSPlength += 1;

            $scope.needAnalysisSP.push($scope.typeObj);
        });

        //convert maintype percentage into 100%
        $scope.mainTypeCP = (100 / $scope.needAnalysisSPTot);

        angular.forEach($scope.needAnalysisSP, function (type) {
            $scope.tempSPiePer = type.mainType + ':' + Math.round((type.totPercentage * $scope.mainTypeCP) * 100) / 100 + "%";
            $scope.tempSPiePerID = type.mainType + '(' + Math.round((type.totPercentage * $scope.mainTypeCP) * 100) / 100 + "%)";
            $scope.tempObj = {
                id: $scope.tempSPiePerID,
                name: $scope.tempSPiePer,
                visible: true,
                y: Math.round((type.totPercentage * $scope.mainTypeCP) * 100) / 100
            };
            $scope.needAnalysisSPieChartConfig.series[0].data.push($scope.tempObj);
            var subObj = {
                id: $scope.tempSPiePerID,
                name: $scope.tempSPiePer,
                data: []
            };
            $scope.subCategoryPiePer = 0;
            $scope.subCategoryPiePer = ($scope.tempObj.y / type.totPercentageRaw) * 100 / 100;
            /*$scope.subCategoryPiePer = Math.round((type.totPercentageRaw/type.totPercentage)*100)/100;*/
            angular.forEach(type.subType, function (subtype) {
                if ((type.mainType === subtype.type) && (type.totPercentageRaw > 0)) {
                    var subCategoryPiePer = (subtype.categoryPercentage * $scope.subCategoryPiePer) * 100 / 100;
                    /*var subCategoryPiePer = Math.round((subtype.categoryPercentage / $scope.subCategoryPiePer) * 100)/ 100;*/
                    subCategoryPiePer = (subCategoryPiePer > 0) ? subCategoryPiePer.toFixed(2) : 0;
                    subObj.data.push({
                        name: subtype.category + ":" + subCategoryPiePer + "%",
                        y: parseFloat(subCategoryPiePer)
                    });
                }
            });
            $scope.subValuesSP.push(subObj);
        });
    };

    $scope.assignSpecialMsgs = function (category, callback) {
        $scope.tempObj = {};
        $scope.tempObj = category;

        switch ($scope.tempObj.category) {
            case "Mental Health":
                $scope.tempObj.targetNeedText = "Mental Health";
                $scope.tempObj.specialMsg = "The presence of a mental health condition or co-occurring condition can often impact other criminogenic" +
                    " needs and risk areas, and those individuals often respond differentially to treatments for general offender populations";
                callback($scope.tempObj);
                break;

            case "Antisocial/pro-criminal peers/family":
                $scope.tempObj.targetNeedText = "Antisocial peers/family";
                $scope.tempObj.riskFactor = "Close association with pro-criminal others";
                callback($scope.tempObj);
                break;

            case "Antisocial personality pattern":
                $scope.tempObj.targetNeedText = "Antisocial personality pattern";
                $scope.tempObj.riskFactor = "Aggressive/Hedonistic Behavior";
                callback($scope.tempObj);
                break;

            case "Antisocial cognitions":
                $scope.tempObj.targetNeedText = "Antisocial/ criminal thinking pattern";
                $scope.tempObj.riskFactor = "Pro-criminal cognition/attitudes";
                callback($scope.tempObj);
                break;

            case "Substance Use":
                $scope.tempObj.targetNeedText = "Substance Use";
                callback($scope.tempObj);
                break;

            case "Marital/relationship":
                $scope.tempObj.targetNeedText = "Relationship with partner";
                var ansCMsg = "Unstable intimate relationship/partner with anti-social influence";
                var msg = "Unstable intimate relationship";
                _.forEach($scope.needAnalysisAnswers, function (ans) {
                    if (ans.name === 'Partner with anti-social history' && ans.answered === true) {
                        msg = ansCMsg;
                        return false;
                    }
                });
                $scope.tempObj.riskFactor = msg;
                callback($scope.tempObj);
                break;

            case "Dependents":
                $scope.tempObj.targetNeedText = "Relationship with children";
                callback($scope.tempObj);
                break;

            case "Family/social support":
                $scope.tempObj.targetNeedText = "Relationship with Family";
                $scope.tempObj.riskFactor = "Weak Family/Social Support";
                callback($scope.tempObj);
                break;

            case "Leisure and/or recreation":
                $scope.tempObj.targetNeedText = "Leisure and/or recreation";
                $scope.tempObj.riskFactor = "Lack of recreational/leisure activities";
                callback($scope.tempObj);
                break;

            case "Employment":
                $scope.tempObj.targetNeedText = "Employment/ job readiness skills";
                callback($scope.tempObj);
                break;

            case "Housing":
                $scope.tempObj.targetNeedText = "Housing";
                callback($scope.tempObj);
                break;

            case "Finances":
                $scope.tempObj.targetNeedText = "Ability to manage finances";
                callback($scope.tempObj);
                break;

            case "Education":
                $scope.tempObj.targetNeedText = "Lack of education";
                callback($scope.tempObj);
                break;

            default:
                callback($scope.tempObj = {});
        }
    };

    $scope.assignStrengths = function (category, callback) {
        switch (category.category) {
            case "Mental Health":
                callback("No mental health issues identified");
                break;

            case "Antisocial/pro-criminal peers/family":
                callback("Pro-social peers/family");
                break;

            case "Antisocial personality pattern":
                callback("Lifestyle conducive to pro-social behavior");
                break;

            case "Antisocial cognitions":
                callback("Attitudes conducive to pro-social behavior");
                break;

            case "Substance Use":
                callback("No alcohol or substance dependence identified");
                break;

            case "Marital/relationship":
                var ansDMsg = "Strong/pro-social intimate relationship.";
                var msg = "Strong intimate relationship";
                _.forEach($scope.needAnalysisAnswers, function (ans) {
                    if (ans.name === 'Partner has pro-social influence' && ans.answered === true) {
                        msg = ansDMsg;
                        return false;
                    }
                });
                callback(msg);
                break;

            case "Dependents":
                callback("Relationship with children");
                break;

            case "Family/social support":
                callback("Strong family/social support");
                break;

            case "Leisure and/or recreation":
                callback("Involvement in pro-social activities");
                break;

            case "Employment":
                callback("Employed/Job Ready");
                break;

            case "Housing":
                callback("Stable housing");
                break;

            case "Finances":
                callback("Financial stability");
                break;

            case "Education":
                callback("Education");
                break;
            default:
                callback('');
        }
    };

    $scope.generateNeedAnalysisBar = function (gridData, callback) {
        $scope.targetNeeds = [];
        angular.forEach(gridData.subCategory, function (subtype) {
            $scope.targetNeedObj = {};
            $scope.targetNeedObj = subtype;
            if (subtype.categoryPer < 0) {
                $scope.targetNeedObj.targetNeedPer = 0;
                $scope.targetNeeds.push($scope.targetNeedObj);
            } else {
                switch (subtype.type) {
                    case "Mental Health":
                        $scope.targetNeedObj.targetNeedPer = 25 / (100 / subtype.categoryPer);
                        $scope.targetNeeds.push($scope.targetNeedObj);
                        break;
                    case "Direct Trauma":
                        $scope.targetNeedObj.targetNeedPer = 20 / (100 / subtype.categoryPer);
                        $scope.targetNeeds.push($scope.targetNeedObj);
                        break;
                    case "Substance Use":
                        $scope.targetNeedObj.targetNeedPer = 15 / (100 / subtype.categoryPer);
                        $scope.targetNeeds.push($scope.targetNeedObj);
                        break;
                    case "Life Stabilizers":
                        $scope.targetNeedObj.targetNeedPer = 15 / (100 / subtype.categoryPer);
                        $scope.targetNeeds.push($scope.targetNeedObj);
                        break;
                    case "Social and Familial Influences":
                        $scope.targetNeedObj.targetNeedPer = 15 / (100 / subtype.categoryPer);
                        $scope.targetNeeds.push($scope.targetNeedObj);
                        break;
                    case "Cognitive and Behavioral Thinking":
                        $scope.targetNeedObj.targetNeedPer = 10 / (100 / subtype.categoryPer);
                        $scope.targetNeeds.push($scope.targetNeedObj);
                        break;
                }
            }
        });
        $scope.targetNeeds = $filter('orderBy')($scope.targetNeeds, '-targetNeedPer');

        $scope.targetNeedIndex = 0;
        $scope.riskFactorsMsg = [];
        $scope.tempCategoryPer = 0;
        $scope.mentalSubstanceIndicator = 0;

        //To find Top 6 categories
        angular.forEach($scope.targetNeeds, function (target) {
            if (target.categoryPerTooltip !== 'Strength') {
                if ($scope.targetNeedIndex < 6) {
                    if ((target.category !== 'Direct Trauma') && (target.category !== 'History of antisocial/violent behavior')) {
                        if ((target.category === 'Mental Health') || (target.category === 'Substance Use')) {
                            $scope.mentalSubstanceIndicator += 1;
                        }
                        $scope.targetNeedIndex += 1;
                        $scope.targetNeedObj = {};
                        $scope.targetNeedObj = target;
                        $scope.tempCategoryPer = target.categoryPer;
                        $scope.assignSpecialMsgs($scope.targetNeedObj, function (targetNeed) {
                            if (targetNeed) {
                                $scope.needAnalysisRiskFactors.push(targetNeed);
                            }
                        })
                    } else {
                        if (target.category === 'Direct Trauma') {
                            $scope.riskFactorObj = {};
                            $scope.riskFactorObj.riskFactor = "History of trauma";
                            $scope.riskFactorsMsg.push($scope.riskFactorObj);
                        } else {
                            $scope.riskFactorObj = {};
                            $scope.riskFactorObj.riskFactor = "Early onset of antisocial/aggressive behavior";
                            $scope.riskFactorsMsg.push($scope.riskFactorObj);
                        }
                    }
                } else {
                    if ($scope.tempCategoryPer === target.categoryPer) {
                        if ((target.category !== 'Direct Trauma') && (target.category !== 'History of antisocial/violent behavior')) {
                            if ((target.category === 'Mental Health') || (target.category === 'Substance Use')) {
                                $scope.mentalSubstanceIndicator += 1;
                            }
                            $scope.targetNeedObj = {};
                            $scope.targetNeedObj = target;
                            $scope.tempCategoryPer = target.categoryPer;
                            $scope.assignSpecialMsgs($scope.targetNeedObj, function (targetNeed) {
                                if (targetNeed) {
                                    $scope.needAnalysisRiskFactors.push(targetNeed);
                                }
                            })
                        } else {
                            if (target.category === 'Direct Trauma') {
                                $scope.riskFactorObj = {};
                                $scope.riskFactorObj.riskFactor = "History of trauma";
                                $scope.riskFactorsMsg.push($scope.riskFactorObj);
                            } else {
                                $scope.riskFactorObj = {};
                                $scope.riskFactorObj.riskFactor = "Early onset of antisocial/aggressive behavior";
                                $scope.riskFactorsMsg.push($scope.riskFactorObj);
                            }
                        }
                    } else {
                        return false;
                    }
                }
            }
        });
        if ($scope.mentalSubstanceIndicator === 2) {
            $scope.riskFactorObj = {};
            $scope.riskFactorObj.riskFactor = "Co-occurring substance use and mental health issues";
            $scope.riskFactorsMsg.push($scope.riskFactorObj);
        } else {
            $scope.mentalSubstanceIndicator = 0;
        }

        $scope.needAnalysisBarChartConfig.loading = false;
        angular.forEach($scope.needAnalysisRiskFactors, function (riskFactor) {
            $scope.needAnalysisBarChartConfig.xAxis.categories.push(riskFactor.targetNeedText);
            var tper = riskFactor.targetNeedPer.toFixed(2);
            $scope.needAnalysisBarChartConfig.series[0].data.push({
                name: riskFactor.targetNeedText,
                y: parseFloat(tper)
            });
        });
        callback('success');
    };

    $scope.needAnalysisResult = [];
    $scope.runNeedAnalysis = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $http.get('/needanalysis/' + JSON.stringify($scope.needAnalysis)).then(function (res) {
                $scope.needAnalysisSubFunc(res, function (result) {
                    $scope.priorAnalysis = $scope.needAnalysis.participantID;
                    if (res.data.specialPie && res.data.specialPie.length > 0) {
                        $scope.needSpecialPie = [];
                        $scope.subValuesSP = [];
                        $scope.needSpecialPie = res.data.specialPie;
                        $scope.generateNeedAnalysisSP($scope.needSpecialPie);
                        $scope.redrawChartSP({
                            id: $scope.needAnalysisSPieChartConfig.series[0].data[0].id,
                            percentage: $scope.needAnalysisSPieChartConfig.series[0].data[0].y
                        });
                    }
                    if (result) {
                        $state.go('assessments.participant_needanalysis_report');
                    }
                });
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to load data.',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        }
    };
    $scope.priorAnalysis = {};
    $scope.needAnalysisSubFunc = function (result, callback) {
        $scope.needAnalysisResult = result.data.need;
        $scope.needAnalysisAnswers = (result.data.answers) ? result.data.answers : [];
        $scope.needAnalysisSubCategory = [];
        $scope.needAnalysisType = [];
        $scope.targetNeeds = [];
        $scope.generateNeedAnalysisGrid($scope.needAnalysisResult, function (gridData) {
            $scope.generateNeedAnalysisPie(gridData, function (pieData) {
                $scope.redrawChart({
                    id: $scope.needAnalysisPieChartConfig.series[0].data[0].id,
                    percentage: $scope.needAnalysisPieChartConfig.series[0].data[0].y
                });
                $scope.generateNeedAnalysisBar(gridData, function (barData) {
                    //Program recommended
                    $scope.pgmRec = [];
                    if ($scope.needAnalysisRiskFactors != []) {
                        angular.forEach($scope.needAnalysisRiskFactors, function (targetNeed) {
                            $scope.assignPgmRec(targetNeed, function (pgms) {
                                if (pgms !== []) {
                                    $scope.pgmRec = $scope.pgmRec.concat(pgms);
                                }
                            })
                        });
                    }
                    $scope.pgmRec = _.uniq($scope.pgmRec, 'title');
                    if (!(gridData && pieData && barData)) {
                        toaster.pop({
                            type: 'error',
                            body: 'Unable to load data.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                    callback('success');
                });
            });
        });
        /*$state.go('assessments.participant_needanalysis_report');*/
    };

    $scope.saveNeedAnalysisReport = function (save) {
        if (save && $scope.needAnalysisResult) {
            $http.post('/needanalysis', {
                need: $scope.needAnalysisResult,
                answers: $scope.needAnalysisAnswers,
                specialPie: $scope.needSpecialPie,
                participant: $scope.needAnalysis.participantID._id
            }).then(function (res) {
                toaster.pop({
                    type: 'success',
                    body: 'Need Analysis saved successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to save Need Analysis',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        }
    };
    //Need analysis End

    //RNR Analysis Start
    $scope.rnrAssmt = {};
    $scope.rnrAssmt.rnrAssmtSteps = 'rnrAnalysisStepOne';
    $scope.resetRnrForm = function () {
        $scope.rnrAssmt = {};
        $scope.rnrAssmt.rnrAssmtSteps = 'rnrAnalysisStepOne';
        $scope.rnrAnalysisReport = {};
        $scope.rnrAnalysisInfo = {};
        $scope.rnrAssmt.specialPopulation = [];
        $scope.splPop = [];
        $scope.resetAssessmentsRnrDates();
    };

    $scope.nextRnrAnalysis = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            if (($scope.rnrAssmt.setting == 'federalFacility') || ($scope.rnrAssmt.participantID._id && $scope.prcntInfoForRnr.priorArrstsCount && $scope.rnrAssmt.priorArrests != 'none')) {
                $scope.rnrAssmt.rnrAssmtSteps = 'rnranalysisStepTwo';
            } else {
                toaster.pop({
                    type: 'error',
                    body: 'No criminal justice history data available',
                    showCloseButton: true,
                    timeout: 2000
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Please answer all mandatory questions.',
                showCloseButton: true,
                timeout: 2000
            });
        }
    };
    $scope.rnrAnalysisReport = {};
    $scope.rnrAnalysisInfo = {};
    $scope.runRnrAnalysis = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            if ($scope.rnrAssmt.participantID._id && $scope.rnrAssmt.priorArrests != 'none') {
                //if ($scope.rnrAssmt.participantID._id &&  $scope.prcntInfoForRnr.priorArrests && $scope.rnrAssmt.priorArrests !='none') {
                $http.get('/rnranalysis/' + JSON.stringify($scope.rnrAssmt)).then(function (res) {
                    $scope.priorAnalysis = $scope.rnrAssmt.participantID;
                    $scope.rnrAnalysisSubFunc(res, function (result) {
                        if (res.data.needAnalysis.specialPie && res.data.needAnalysis.specialPie.length > 0) {
                            $scope.needSpecialPie = [];
                            $scope.subValuesSP = [];
                            $scope.needSpecialPie = res.data.needAnalysis.specialPie;
                            $scope.generateNeedAnalysisSP($scope.needSpecialPie);
                            $scope.redrawChartSP({
                                id: $scope.needAnalysisSPieChartConfig.series[0].data[0].id,
                                percentage: $scope.needAnalysisSPieChartConfig.series[0].data[0].y
                            });
                        }
                        $scope.saveRnrAnalysisReport(true);
                        if (result) {
                            $state.go('assessments.participant_rnranalysis_report');
                        }
                    })
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                })
            }
        }
    };

    $scope.assignPgmRec = function (target, callback) {
        $scope.pgms = [];
        if (target.category) {
            if ((target.category === 'Employment') || (target.category === 'Education')
                || (target.category === 'Finances')) {
                $scope.pgmObj = {
                    title: "Life Skills Development",
                    pgmRecommends: {
                        summary: "This group of programming focuses on assistance with skills such as financial " +
                            "management, educational and/or Vocational training, and job readiness. Example programs include:",
                        levels: [
                            "Job Readiness services", "GED program/educational advancement", "vocational training", "Financial management"
                        ]
                    }
                };
                $scope.pgms.push($scope.pgmObj);
                if ((target.category === 'Employment') || (target.category === 'Finances')) {
                    $scope.pgmObj = {
                        title: "Situational Assistance",
                        pgmRecommends: {
                            summary: "This program group addresses types of immediate assistance in areas such as housing, finances, " +
                                "and employment. Example programs include:",
                            levels: [
                                "Housing assistance", "Income assistance", "Job placement services", "Support for obtaining entitlement services"
                            ]
                        }
                    };
                    $scope.pgms.push($scope.pgmObj);
                }
            } else if (target.category === 'Housing') {
                $scope.pgmObj = {
                    title: "Situational Assistance",
                    pgmRecommends: {
                        summary: "This program group addresses types of immediate assistance in areas such as housing, finances, " +
                            "and employment. Example programs include:",
                        levels: [
                            "Housing assistance", "Income assistance", "Job placement services", "Support for obtaining entitlement services"
                        ]
                    }
                };
                $scope.pgms.push($scope.pgmObj);
            } else if ((target.category === 'Antisocial personality pattern') || (target.category === 'Antisocial cognitions')) {
                $scope.pgmObj = {
                    title: "Antisocial/Criminal Thinking Interventions",
                    pgmRecommends: {
                        summary: "This program group targets behaviors associated with antisocial cognitions and personality patterns. " +
                            "Some of these programs may use an evidence-based curriculum to improve an individual’s social skills, " +
                            "means-ends problem solving, critical and moral reasoning, cognitive style, self-control, impulse management, and self-efficacy. " +
                            "Example programs include:",
                        levels: [
                            "Aggression management", "Group or individual counseling", "Interpersonal skills development, e.g. conflict resolution, reasoning, enhanced thinking, problem solving, empathy building",
                            "Cognitive behavioral therapy", "Restorative programs", "Multiple coordinated services"
                        ]
                    }
                };
                $scope.pgms.push($scope.pgmObj);
            } else if ((target.category === 'Marital/relationship') || (target.category === 'Dependents') || (target.category === 'Family/social support')
                || (target.category === 'Antisocial/pro-criminal peers/family')) {
                $scope.pgmObj = {
                    title: "Interpersonal Relationships and Family Assistance",
                    pgmRecommends: {
                        summary: "This program group addresses needs in areas such as marital and/or relationship problems, " +
                            "relationship with dependents and parenting skill deficits, as well as lack of family and/or social support. " +
                            "Example programs include:",
                        levels: [
                            "Family reunification services", "Individual and/or family counseling", "Marital counseling",
                            "Domestic violence support", "Mediation/custody services", "Parenting classes"
                        ]
                    }
                };
                $scope.pgms.push($scope.pgmObj);
                if ((target.category === 'Family/social support') || (target.category === 'Antisocial/pro-criminal peers/family')) {
                    $scope.pgmObj = {
                        title: "Pro-Social Community Interventions",
                        pgmRecommends: {
                            summary: "This group of interventions includes those that encourage pro-social community involvement and a pro-social interpersonal environment. " +
                                "Example programs include:",
                            levels: [
                                "Leisure/recreational activities, e.g. clubs", "Religious/church support", "Peer mentoring program, e.g. Big Brother/Sister"
                            ]
                        }
                    };
                }
                $scope.pgms.push($scope.pgmObj);
            } else if (target.category === 'Leisure and/or recreation') {
                $scope.pgmObj = {
                    title: "Pro-Social Community Interventions",
                    pgmRecommends: {
                        summary: "This group of interventions includes those that encourage pro-social community involvement and a pro-social interpersonal environment. " +
                            "Example programs include:",
                        levels: [
                            "Leisure/recreational activities, e.g. clubs", "Religious/church support", "Peer mentoring program, e.g. Big Brother/Sister"
                        ]
                    }
                };
                $scope.pgms.push($scope.pgmObj);
            } else if (target.category === 'Substance Use') {
                $scope.pgmObj = {
                    title: "Substance Use Interventions",
                    pgmRecommends: {
                        summary: "This group of programs recommends interventions based on criteria from the American Society of Addiction Medicine. " +
                            "With levels of care ranging from .5 – 4, these services include both inpatient and outpatient treatment under a continuum of care and intensity based on the severity of dependence. " +
                            "Review ASAM Placement Criteria for accurate treatment placement and evidence-based intervention. Example programs include:",
                        levels: [
                            "Level 1 Outpatient Services", "Level 2.5 Partial Hospitalization Services", "Level 3.5 Clinically Managed High-Intensity Residential Services",
                            "Level 4 Medically Managed Intensive Inpatient Services"
                        ]
                    }
                };
                $scope.pgms.push($scope.pgmObj);
            } else if (target.category === 'Mental Health') {
                $scope.pgmObj = {
                    title: "Mental Health Treatments",
                    pgmRecommends: {
                        summary: "This program group recommends treatment interventions using evidence-based guidelines established by the American Psychiatric Association. " +
                            "Specific treatment levels range from outpatient to inpatient under a continuum of care and intensities based on the specific clinical diagnosis for the individual’s mental health. " +
                            "Review APA and SAMHSA guidelines for appropriate treatment intervention with an evidence-based approach. Example programs include:",
                        levels: [
                            "Level 1 Outpatient Services", "Level 2 Intensive Outpatient Services", "Level 3 Partial Hospitalization/Full-Day Outpatient Care",
                            "Level 4 Placement in Residential Treatment Center", "Level 5 Inpatient Hospitalization"
                        ]
                    }
                };
                $scope.pgms.push($scope.pgmObj);
            } else {
                $scope.pgms = [];
            }
        }
        callback($scope.pgms);
    };

    $scope.rnrAnalysisSubFunc = function (result, callback) {
        $scope.rnrAnalysisReport = result.data;
        $scope.needAnalysisAnswers = (result.data.needAnalysis.answers) ? result.data.needAnalysis.answers : [];
        $scope.riskAnalysisChartConfig.series[0].data = [];
        $scope.riskAnalysisChartConfig.series[0].data[0] = parseFloat($scope.rnrAnalysisReport.riskAnalysis.recRate);
        $scope.riskAnalysisChartConfig.yAxis.title.text = $scope.rnrAnalysisReport.riskAnalysis.period.split("_")[1] + "-year " + $scope.rnrAnalysisReport.riskAnalysis.period.split("_")[0];
        //To get grid of need analysis (subcategories)
        $scope.generateNeedAnalysisGrid($scope.rnrAnalysisReport.needAnalysis.need, function (gridData) {
            $scope.generateNeedAnalysisPie(gridData, function (pieData) {
                $scope.redrawChart({
                    id: $scope.needAnalysisPieChartConfig.series[0].data[0].id,
                    percentage: $scope.needAnalysisPieChartConfig.series[0].data[0].y
                });
                $scope.generateNeedAnalysisBar(gridData, function (barData) {
                    if (!(gridData && pieData && barData)) {
                        toaster.pop({
                            type: 'error',
                            body: 'Unable to load data.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                    //Program recommended
                    $scope.pgmRec = [];
                    if ($scope.needAnalysisRiskFactors != []) {
                        angular.forEach($scope.needAnalysisRiskFactors, function (targetNeed) {
                            $scope.assignPgmRec(targetNeed, function (pgms) {
                                if (pgms !== []) {
                                    $scope.pgmRec = $scope.pgmRec.concat(pgms);
                                }
                            })
                        });
                    }
                    $scope.pgmRec = _.uniq($scope.pgmRec, 'title');
                });
            });
            callback('success');
        });
    };

    $scope.saveRnrAnalysisReport = function (save) {
        if (save && $scope.rnrAnalysisReport) {

            var inputData=JSON.stringify({
                need:$scope.rnrAssmt.need,specialPopulation:$scope.rnrAssmt.specialPopulation,gender:$scope.rnrAssmt.gender,
                race:$scope.rnrAssmt.race,dob:$scope.rnrAssmt.dob,ethnicity:$scope.rnrAssmt.ethnicity,priorArrests:$scope.rnrAssmt.priorArrests,
                setting:$scope.riskAssmt.setting, violentOffense:$scope.rnrAssmt.violentOffense,propertyOffense:$scope.rnrAssmt.propertyOffense,
                drugOffense:$scope.rnrAssmt.drugOffense, publicOffense:$scope.rnrAssmt.publicOffense,CHPoints:$scope.rnrAssmt.CHPoints,
                CHCategory:$scope.rnrAssmt.CHCategory, sentenceType:$scope.rnrAssmt.sentenceType,sentenceLength:$scope.rnrAssmt.sentenceLength
            });

            $scope.rnrAnalysisReport.riskFactors = $scope.riskFactorsMsg.concat($scope.needAnalysisRiskFactors);
            $scope.rnrAnalysisReport.strengths = $scope.needAnalysisStrengths;
            $scope.rnrAnalysisReport.targetNeed = $scope.needAnalysisRiskFactors;
            $scope.rnrAnalysisReport.recidivismRate = $scope.riskAnalysisChartConfig.series[0].data[0];
            $scope.rnrAnalysisReport.recidivisamPeriod = $scope.riskAnalysisChartConfig.yAxis.title.text;
            $scope.rnrAnalysisReport.participant = $scope.rnrAssmt.participantID._id;
            $scope.rnrAnalysisReport.inputData=inputData;
            $http.post('/rnranalysis', $scope.rnrAnalysisReport).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: res.data.message,
                        showCloseButton: true,
                        timeout: 2000
                    });
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to save Rnr Analysis',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        }
    };
    $scope.dtOptionsPrcntSmry = null;

    $scope.dtOptionsPrcntSmry = DTOptionsBuilder.newOptions()
        .withOption('order', [])
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'csv', title: 'Reentry Client Profile'},
            {extend: 'excel', title: 'Reentry Client Profile'}
        ])
        .withOption('search', {
            smart: false
        });

    $scope.resetPrcntSmryForm = function () {
        $scope.prcntSmry = {};
        $scope.prcntSmry.errMgmt = false;
        $scope.prcntSmryInfo = {};
        $scope.isClntinvstmnt = false;
    };

    $scope.prcntSmry = {};
    $scope.prcntSmry.errMgmt = false;
    $scope.prcntSmryInfo = {};
    $scope.getPrcntProfileInfo = function () {
        $scope.printPageName = 'participant';
        if ($scope.prcntSmry.participantID) {
            $scope.isClntinvstmnt = false;
            $http.get('/profile/participantInfo/' + $scope.prcntSmry.participantID).then(function (res) {
                $scope.prcntSmryInfo = res.data;
                if (_.isEmpty($scope.prcntSmryInfo.email)) {
                    $scope.prcntSmryInfo.email = '';
                }
                if (!_.isEmpty($scope.prcntSmryInfo.phone)) {
                    var pPhone = -1;
                    var sPhone = -1;
                    _.forEach($scope.prcntSmryInfo.phone, function (sphoneNum, $index) {
                        if (sphoneNum.phoneNum) {
                            if (sphoneNum.phoneType === 'Primary') {
                                pPhone = $index;
                            } else if (sphoneNum.phoneType === 'Secondary') {
                                if ($index == 0) {
                                    sPhone = $index;
                                }
                            }
                        }
                    });
                    if (pPhone > -1) {
                        $scope.prcntSmryInfo.phoneNum = $scope.prcntSmryInfo.phone[pPhone].phoneNum
                    } else if (((sPhone === 0) && ($scope.prcntSmryInfo.phone.length === 1)) || (sPhone !== 0)) {
                        $scope.prcntSmryInfo.phoneNum = $scope.prcntSmryInfo.phone[0].phoneNum
                    } else {
                        $scope.prcntSmryInfo.phoneNum = $scope.prcntSmryInfo.phone[1].phoneNum
                    }
                } else {
                    $scope.prcntSmryInfo.phoneNum = '';
                }
                if ($scope.prcntSmryInfo.photo) {
                    $http.get('/participants/photo/' + $scope.prcntSmryInfo.photo).then(function (resp) {
                        $scope.prcntSmryInfo.photo = resp.data.photo;
                    }, function (err) {
                        $scope.prcntSmryInfo.photo = null;
                    });
                } else {
                    $http.get('/participants/photo/' + 'rtveDefalutImg').then(function (resp) {
                        $scope.prcntSmryInfo.photo = resp.data.photo;
                    }, function (err) {
                        $scope.prcntSmryInfo.photo = null;
                    });

                }
                $scope.getPrcntProfileSmry();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
        $scope.prcntDemogpcSmry = {};
    };

    $scope.prcntDemogpcSmry = {};
    $scope.getPrcntProfileSmry = function () {
        if ($scope.prcntSmry.participantID) {
            $http.get('/profile/participantSmry/' + $scope.prcntSmry.participantID).then(function (res) {
                $scope.printContent = res.data;
                $scope.printHeading = 'Summary';
                $scope.prcntDemogpcSmry = res.data;
                $scope.prcntDemogpcSmry.errMgmt = true;
            }, function (err) {
                $scope.prcntDemogpcSmry = {};
                $scope.prcntSmry.errMgmt = false;
                toaster.pop({
                    type: 'error',
                    body: err.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //TO get participant program details for assignment
    /*  $scope.prcntPgmSmry = [];
      $scope.getPrcntPgmSmry = function () {
          $scope.printPageName = 'program';
          if($scope.prcntSmry.participantID){
              $http.get('/profile/participantPgmSmry/' + $scope.prcntSmry.participantID).then(function (res) {
                  $scope.printContent = res.data;
                  $scope.printHeading = 'Programming';
                  $scope.prcntPgmSmry = res.data;
              }, function (err) {
                  $scope.prcntPgmSmry = {};
                  toaster.pop({
                      type: 'error',
                      body: err.data.message || 'Something went wrong.',
                      showCloseButton: true,
                      timeout: 2000
                  });
              })
          } else {
              $scope.prcntPgmSmry = {};
          }
      };*/


    //Active Assignments

    $scope.prgmSmry = [];
    $scope.getPrgmSmry = function () {
        $scope.visibleDataTable = 'ACTASS';
        $scope.dtOptionsACTASS = DTOptionsBuilder.newOptions()
            .withOption('ajax', {
                url: '/profile/participantPgmSmry/' + $scope.prcntSmry.participantID,
                type: 'GET',
                beforeSend: function (xhr) {
                    xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                },
                dataSrc: function (res) {
                    $scope.printContent = res;
                    $scope.printHeading = 'Programming';
                    return res.result.assignedInfo.assignedInfo || []
                },
                error: function (res) {
                    toaster.pop({
                        type: 'error',
                        body: res.responseJSON.message,
                        showCloseButton: true,
                        timeout: 5000
                    });
                }
            })
            .withOption('createdRow', function (row) {
                $compile(angular.element(row).contents())($scope);
            })
            .withPaginationType('full_numbers')
            .withButtons([
                {extend: 'csv', title: 'Reentry Active Assignments'},
                {extend: 'excel', title: 'Reentry Active Assignments'}
            ])
            .withOption('search', {
                smart: false
            })
            .withColumnFilter({
                aoColumns: [{
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }]
            });
        $scope.dtInstanceACTASS.reloadData();
    };
    $scope.dtColumnsACTASS = [
        DTColumnBuilder.newColumn(null).withTitle('Initiative').renderWith(function (data) {
            return (data["Initiative"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Service Type').renderWith(function (data) {
            return (data["Service Type"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Partner').renderWith(function (data) {
            return (data["Partner"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Track').renderWith(function (data) {
            return (data["Track"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Enrollment Date').renderWith(function (data) {
            return (data["Enrollment Date"]);
        }).withOption('defaultContent', '  '),
        DTColumnBuilder.newColumn(null).withTitle('Review Frequency').renderWith(function (data) {
            return (data["Review Frequency"]);
        }).withOption('defaultContent', '  '),
        DTColumnBuilder.newColumn(null).withTitle('Is Continuous Program').renderWith(function (data) {
            return (data["Is Continuous Program"]);
        }).withOption('defaultContent', '  '),
        DTColumnBuilder.newColumn(null).withTitle('Enrollment Cost Per Client').renderWith(function (data) {
            return $filter('currency')(data["Enrollment Cost Per Client"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Start Date').renderWith(function (data) {
            return (data["Start Date"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('End Date').renderWith(function (data) {
            return (data["End Date"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('No of Present').renderWith(function (data) {
            return (data["No of Present"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('No of Absent').renderWith(function (data) {
            return (data["No of Absent"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Description').renderWith(function (data) {
            return (data["Description"]);
        }).withOption('defaultContent', ' ')
    ];
    $scope.dtInstanceACTASS = {};
    $scope.dtInstanceACTASSCall = function (instance) {
        $scope.dtInstanceACTASS = instance;
    };

    //Completed Assignments

    $scope.CompletedPrgmSmry = [];
    $scope.getCompletedPrgmSmry = function () {
        $scope.visibleDataTable = 'CMPASS';
        $scope.dtOptionsCMPASS = DTOptionsBuilder.newOptions()
            .withOption('ajax', {
                url: '/profile/participantPgmSmry/' + $scope.prcntSmry.participantID,
                type: 'GET',
                beforeSend: function (xhr) {
                    xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                },
                dataSrc: function (res) {
                    $scope.printContent = res;
                    $scope.printHeading = 'Programming';
                    return res.result.completedInfo.completedInfo || []
                },
                error: function (res) {
                    toaster.pop({
                        type: 'error',
                        body: res.responseJSON.message,
                        showCloseButton: true,
                        timeout: 5000
                    });
                }
            })
            .withOption('createdRow', function (row) {
                $compile(angular.element(row).contents())($scope);
            })
            .withPaginationType('full_numbers')
            .withButtons([
                {extend: 'csv', title: 'Reentry Completed Assignments'},
                {extend: 'excel', title: 'Reentry Completed Assignments'}
            ])
            .withOption('search', {
                smart: false
            })
            .withColumnFilter({
                aoColumns: [{
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }]
            });
        $scope.dtInstanceCMPASS.reloadData();
    };
    $scope.dtColumnsCMPASS = [
        DTColumnBuilder.newColumn(null).withTitle('Initiative').renderWith(function (data) {
            return (data["Initiative"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Service Type').renderWith(function (data) {
            return (data["Service Type"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Partner').renderWith(function (data) {
            return (data["Partner"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Track').renderWith(function (data) {
            return (data["Track"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Enrollment Date').renderWith(function (data) {
            return (data["Enrollment Date"]);
        }).withOption('defaultContent', '  '),
        DTColumnBuilder.newColumn(null).withTitle('Review Frequency').renderWith(function (data) {
            return (data["Review Frequency"]);
        }).withOption('defaultContent', '  '),
        DTColumnBuilder.newColumn(null).withTitle('Is Continuous Program').renderWith(function (data) {
            return (data["Is Continuous Program"]);
        }).withOption('defaultContent', '  '),
        DTColumnBuilder.newColumn(null).withTitle('Enrollment Cost Per Client').renderWith(function (data) {
            return $filter('currency')(data["Enrollment Cost Per Client"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Start Date').renderWith(function (data) {
            return (data["Start Date"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('End Date').renderWith(function (data) {
            return (data["End Date"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Completion Date').renderWith(function (data) {
            return (data["Completion Date"]);
        }).withOption('defaultContent', ' ')
    ];
    $scope.dtInstanceCMPASS = {};
    $scope.dtInstanceCMPASSCall = function (instance) {
        $scope.dtInstanceCMPASS = instance;
    };

    //Droped Assignments

    $scope.DroppedPrgmSmry = [];
    $scope.getDroppedPrgmSmry = function () {
        $scope.visibleDataTable = 'DRPASS';
        $scope.dtOptionsDRPASS = DTOptionsBuilder.newOptions()
            .withOption('ajax', {
                url: '/profile/participantPgmSmry/' + $scope.prcntSmry.participantID,
                type: 'GET',
                beforeSend: function (xhr) {
                    xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                },
                dataSrc: function (res) {
                    $scope.printContent = res;
                    $scope.printHeading = 'Programming';
                    return res.result.droppedInfo.droppedInfo || []
                },
                error: function (res) {
                    toaster.pop({
                        type: 'error',
                        body: res.responseJSON.message,
                        showCloseButton: true,
                        timeout: 5000
                    });
                }
            })
            .withOption('createdRow', function (row) {
                $compile(angular.element(row).contents())($scope);
            })
            .withPaginationType('full_numbers')
            .withButtons([
                {extend: 'csv', title: 'Reentry Dropped Assignments'},
                {extend: 'excel', title: 'Reentry Dropped Assignments'}
            ])
            .withOption('search', {
                smart: false
            })
            .withColumnFilter({
                aoColumns: [{
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }]
            });
        $scope.dtInstanceDRPASS.reloadData();
    };
    $scope.dtColumnsDRPASS = [
        DTColumnBuilder.newColumn(null).withTitle('Initiative').renderWith(function (data) {
            return (data["Initiative"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Service Type').renderWith(function (data) {
            return (data["Service Type"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Partner').renderWith(function (data) {
            return (data["Partner"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Track').renderWith(function (data) {
            return (data["Track"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Enrollment Date').renderWith(function (data) {
            return (data["Enrollment Date"]);
        }).withOption('defaultContent', '  '),
        DTColumnBuilder.newColumn(null).withTitle('Review Frequency').renderWith(function (data) {
            return (data["Review Frequency"]);
        }).withOption('defaultContent', '  '),
        DTColumnBuilder.newColumn(null).withTitle('Is Continuous Program').renderWith(function (data) {
            return (data["Is Continuous Program"]);
        }).withOption('defaultContent', '  '),
        DTColumnBuilder.newColumn(null).withTitle('Enrollment Cost Per Client').renderWith(function (data) {
            return $filter('currency')(data["Enrollment Cost Per Client"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Start Date').renderWith(function (data) {
            return (data["Start Date"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('End Date').renderWith(function (data) {
            return (data["End Date"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Disenroll Date').renderWith(function (data) {
            return (data["Disenroll Date"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Disenrollment Reason').renderWith(function (data) {
            return (data["Disenrollment Reason"]);
        }).withOption('defaultContent', ' ')
    ];
    $scope.dtInstanceDRPASS = {};
    $scope.dtInstanceDRPASS = function (instance) {
        $scope.dtInstanceDRPASS = instance;
    };

    //To get Referral history of Participant
    $scope.prcntRefrlHstry = [];
    $scope.visibleDataTable = 'NONE';
    $scope.getPrcntRefrlHstry = function () {
        $scope.visibleDataTable = 'RFH';
        $scope.dtOptionsRFH = DTOptionsBuilder.newOptions()
            .withOption('ajax', {
                url: '/profile/participantRflHstry/' + $scope.prcntSmry.participantID,
                type: 'GET',
                beforeSend: function (xhr) {
                    xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                },
                dataSrc: function (res) {
                    $scope.printContent = res;
                    $scope.printHeading = 'Referral History';
                    return res.referral;
                },
                error: function (res) {
                    toaster.pop({
                        type: 'error',
                        body: res.responseJSON.message,
                        showCloseButton: true,
                        timeout: 5000
                    });
                }
            })
            .withOption('createdRow', function (row) {
                $compile(angular.element(row).contents())($scope);
            })
            .withPaginationType('full_numbers')
            .withButtons([
                {extend: 'csv', title: 'Reentry Referrals History'},
                {extend: 'excel', title: 'Reentry Referrals History'}
            ])
            .withOption('search', {
                smart: false
            })
            .withColumnFilter({
                aoColumns: [{
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }]
            });
        $scope.dtInstanceRFH.reloadData();
    };
    $scope.dtColumnsRFH = [
        DTColumnBuilder.newColumn(null).withTitle('Referral Date').renderWith(function (data) {
            return (data["Referral Date"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Partner(s)').renderWith(function (data) {
            return (data["Partner(s)"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Service type(s)').renderWith(function (data) {
            return (data["Service type(s)"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Initiative(s)').renderWith(function (data) {
            return (data["Initiative(s)"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Email Message').renderWith(function (data) {
            return (data["Email Message"]);
        }).withOption('defaultContent', ' ')
    ];
    $scope.dtInstanceRFH = {};
    $scope.dtInstanceRFHCall = function (instance) {
        $scope.dtInstanceRFH = instance;
    };

    //To get Case notes details of Participant
    $scope.prcntCaseNotesLog = [];
    $scope.getPrcntCaseNotesLog = function () {
        $scope.visibleDataTable = 'CNL';
        $scope.dtOptionsCNL = DTOptionsBuilder.newOptions()
            .withDOM('<"html5buttons"B>lTfgitp')
            .withOption('ajax', {
                url: '/profile/participantCaseNts/' + $scope.prcntSmry.participantID,
                type: 'GET',
                beforeSend: function (xhr) {
                    xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                },
                dataSrc: function (res) {
                    $scope.printContent = res;
                    $scope.printHeading = 'Case Notes Log';
                    return res.caseNotesLog;
                },
                error: function (res) {
                    toaster.pop({
                        type: 'error',
                        body: res.responseJSON.message,
                        showCloseButton: true,
                        timeout: 5000
                    });
                }
            })
            .withOption('createdRow', function (row) {
                $compile(angular.element(row).contents())($scope);
            })
            .withPaginationType('full_numbers')
            .withButtons([
                {extend: 'csv', title: 'Reentry Case Notes Log'},
                {extend: 'excel', title: 'Reentry Case Notes Log'}
            ])
            .withOption('search', {
                smart: false
            })
            .withColumnFilter({
                aoColumns: [{
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }]
            });
        $scope.dtInstanceCNL.reloadData();
    };
    $scope.dtColumnsCNL = [
        DTColumnBuilder.newColumn(null).withTitle('Date').renderWith(function (data) {
            return (data["Date"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Type').renderWith(function (data) {
            return (data["Type"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Reviewer').renderWith(function (data) {
            return (data["Reviewer"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Case Notes').renderWith(function (data) {
            if (data["Type"] === 'Attendance') {
                return "<button tooltip-placement='top-left' tooltip='View Case Notes' class='label-success' onclick='angular.element(this).scope().getcaseNotesByPrcntSmry(this.value)' value='" + data._id + "'>View Case Notes</button>";
            } else {
                return $filter('lineBrRemove')(data["Case Notes"]);
            }
        }).withOption('defaultContent', ' ')
    ];

    $scope.dtInstanceCNL = {};
    $scope.dtInstanceCNLCall = function (instance) {
        $scope.dtInstanceCNL = instance;
    };

    $scope.prcntSmryCaseNotesInfo = [];
    $scope.getcaseNotesByPrcntSmry = function (caseNotesID) {
        if (caseNotesID) {
            $http.get('/attendance/casenotesbyprcnt/' + caseNotesID).then(function (res) {
                $scope.prcntSmryCaseNotesInfo = res.data;
                $state.go('assessments.view_prcntsmry_casenotes');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.prcntSmryCaseNotesInfo = [];
            })
        } else {
            $scope.prcntSmryCaseNotesInfo = [];
        }
    };

    //To get Contact & Review details of Participant
    $scope.prcntCntctAndRvwLog = [];
    $scope.getPrcntCntctAndRvwLog = function () {
        $scope.visibleDataTable = 'CNRL';
        $scope.dtOptionsCNRL = DTOptionsBuilder.newOptions()
            .withOption('ajax', {
                url: '/profile/participantCntctRivws/' + $scope.prcntSmry.participantID,
                type: 'GET',
                beforeSend: function (xhr) {
                    xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                },
                dataSrc: function (res) {
                    $scope.printContent = res;
                    $scope.printHeading = 'Contacts & Reviews Log';
                    return res.contctAndREviews;
                },
                error: function (res) {
                    toaster.pop({
                        type: 'error',
                        body: res.responseJSON.message,
                        showCloseButton: true,
                        timeout: 5000
                    });
                }
            })
            .withOption('createdRow', function (row) {
                $compile(angular.element(row).contents())($scope);
            })
            .withPaginationType('full_numbers')
            .withButtons([
                {extend: 'csv', title: 'Contacts and Reviews Log'},
                {extend: 'excel', title: 'Contacts and Reviews Log'}
            ])
            .withOption('search', {
                smart: false
            })
            .withColumnFilter({
                aoColumns: [{
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }]
            });
        $scope.dtInstanceCNRL.reloadData();
    }
    $scope.dtColumnsCNRL = [
        DTColumnBuilder.newColumn(null).withTitle('Date Of Contact/ Review').renderWith(function (data) {
            return (data["Date Of Contact/ Review"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Type').renderWith(function (data) {
            return (data["Type"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Review Topic').renderWith(function (data) {
            return (data["Review Topic"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Time Spent With Client').renderWith(function (data) {
            return (data["Time Spent With Client"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Reviewer').renderWith(function (data) {
            return (data["Reviewer"]);
        }).withOption('defaultContent', ' ')
    ];

    $scope.dtInstanceCNRL = {};
    $scope.dtInstanceCNRLCall = function (instance) {
        $scope.dtInstanceCNRL = instance;
    };

    //To get client investment details for participant
    $scope.prcntClntInvstmnt = {};
    $scope.getPrcntClntInvstmnt = function () {
        $scope.isClntinvstmnt = false;
        $scope.printPageName = 'clientinvesment';
        if ($scope.prcntSmry.participantID) {
            $http.get('/profile/participantClntIvsmt/' + $scope.prcntSmry.participantID).then(function (res) {
                $scope.prcntClntInvstmnt = res.data;
                $http.get('/profile/participants/' + $scope.prcntSmry.participantID).then(function (res) {
                    res.data.title = $scope.prcntClntInvstmnt;
                    $scope.printContent = res.data;
                    $scope.printHeading = 'Client Investment';
                }, function (err) {
                    $scope.ass = [];
                });
            }, function (err) {
                $scope.prcntClntInvstmnt = {};
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        } else {
            $scope.prcntClntInvstmnt = {};
        }
    };

    $scope.asgmtsInvsmnts = [];
    $scope.isClntinvstmnt = false;
    $scope.getAsgmtsForClntInvstmt = function () {
        $scope.visibleDataTable = 'CI';
        $scope.invesmentBy = 'assignment';
        $scope.isClntinvstmnt = true;
        $scope.dtOptionsCI = DTOptionsBuilder.newOptions()
            .withOption('ajax', {
                url: '/profile/participantClntIvsmt/assignmentCosts/' + $scope.prcntSmry.participantID,
                type: 'GET',
                beforeSend: function (xhr) {
                    xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                },
                dataSrc: function (res) {
                    $scope.asgmtsInvsmnts = res;
                    return res;
                },
                error: function (res) {
                    toaster.pop({
                        type: 'error',
                        body: res.responseJSON.message,
                        showCloseButton: true,
                        timeout: 5000
                    });
                }
            })
            .withOption('createdRow', function (row) {
                $compile(angular.element(row).contents())($scope);
            })
            .withPaginationType('full_numbers')
            .withButtons([
                {extend: 'csv', title: 'Reentry Program Assignments'},
                {extend: 'excel', title: 'Reentry Program Assignments'}
            ])
            .withOption('search', {
                smart: false
            })
            .withColumnFilter({
                aoColumns: [{
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }]
            });
        $scope.dtInstanceCI.reloadData();
    };
    $scope.dtColumnsCI = [
        DTColumnBuilder.newColumn(null).withTitle('Initiative').renderWith(function (data) {
            return (data["Initiative"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Service').renderWith(function (data) {
            return (data["Service"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Track').renderWith(function (data) {
            return (data["Track"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Enrollment Date').renderWith(function (data) {
            return (data["Enrollment Date"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Start Date').renderWith(function (data) {
            return (data["Start Date"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('End Date').renderWith(function (data) {
            return (data["End Date"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Enrollment Cost per Client').renderWith(function (data) {
            return $filter('currency')(data["Enrollment Cost per Client"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Additional Cost per Client').renderWith(function (data) {
            return $filter('currency')(data["Additional Cost per Client"]);
        }).withOption('defaultContent', ' '),
    ];

    $scope.dtInstanceCI = {};
    $scope.dtInstanceCICall = function (instance) {
        $scope.dtInstanceCI = instance;
    };

    $scope.setVisiblityOfDT = function () {
        $scope.visibleDataTable = 'CI';
    };

    $scope.setVisiblityOfACTASS = function () {
        $scope.visibleDataTable = 'ACTASS';
    };
    $scope.clntContacts = [];
    $scope.getClntCntctsForClntInvstmt = function () {
        $scope.visibleDataTable = 'CIA';
        $scope.invesmentBy = 'clientcontact';
        if ($scope.prcntSmry.participantID) {
            $scope.dtOptionsCIA = DTOptionsBuilder.newOptions()
                .withOption('ajax', {
                    url: '/profile/participantClntIvsmt/additionalCosts/' + $scope.prcntSmry.participantID,
                    type: 'GET',
                    beforeSend: function (xhr) {
                        xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                    },
                    dataSrc: function (res) {
                        $scope.clntContacts = res;
                        return res;
                    },
                    error: function (res) {
                        toaster.pop({
                            type: 'error',
                            body: res.responseJSON.message,
                            showCloseButton: true,
                            timeout: 5000
                        });
                    }
                })
                .withOption('createdRow', function (row) {
                    $compile(angular.element(row).contents())($scope);
                })
                .withPaginationType('full_numbers')
                .withButtons([
                    {extend: 'csv', title: 'Additional Contacts and Reviews'},
                    {extend: 'excel', title: 'Additional Contacts and Reviews'}
                ])
                .withOption('search', {
                    smart: false
                })
                .withColumnFilter({
                    aoColumns: [{
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }, {
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }, {
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }, {
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }, {
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }]
                });
            $scope.dtInstanceCIA.reloadData();
        } else {
            $scope.clntContacts = [];
        }
    };
    $scope.dtColumnsCIA = [
        DTColumnBuilder.newColumn(null).withTitle('Date').renderWith(function (data) {
            return data["Date"]
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Review Topic').renderWith(function (data) {
            return data["Review Topic"];
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Category').renderWith(function (data) {
            return (data["Category"]);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Reviewer').renderWith(function (data) {
            return data["Reviewer"]
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Cost').renderWith(function (data) {
            return $filter('currency')(data["Cost"]);
        }).withOption('defaultContent', ' ')
    ];

    $scope.dtInstanceCIA = {};
    $scope.dtInstanceCIACall = function (instance) {
        $scope.dtInstanceCIA = instance;
    };

// get value for Total participant expenses
    $scope.participantExpenses = [];
    $scope.getParticipantExpenses = function () {
        $scope.visibleDataTable = 'CIC';
        $scope.invesmentBy = 'expenses';
        if ($scope.prcntSmry.participantID) {
            $scope.dtOptionsCIC = DTOptionsBuilder.newOptions()
                .withOption('ajax', {
                    url: '/profile/participants/totalExpenses/' + $scope.prcntSmry.participantID,
                    type: 'GET',
                    beforeSend: function (xhr) {
                        xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                    },
                    dataSrc: function (res) {
                        $scope.participantExpenses = res.contributions;
                        return res.contributions || [];
                    },
                    error: function (res) {
                        toaster.pop({
                            type: 'error',
                            body: res.responseJSON.message,
                            showCloseButton: true,
                            timeout: 5000
                        });
                    }
                })
                .withOption('createdRow', function (row) {
                    $compile(angular.element(row).contents())($scope);
                })
                .withPaginationType('full_numbers')
                .withButtons([
                    {extend: 'csv', title: 'Reentry Client Contributions'},
                    {extend: 'excel', title: 'Reentry Client Contributions'}
                ])
                .withOption('search', {
                    smart: false
                })
                .withColumnFilter({
                    aoColumns: [{
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }, {
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }, {
                            type: 'text',
                            bRegex: false,
                            bSmart: false
                        }
                    ]
                });
            $scope.dtInstanceCIC.reloadData();
        } else {
            $scope.participantExpenses = [];
        }
    };

    $scope.dtColumnsCIC = [
        DTColumnBuilder.newColumn(null).withTitle('Expenses').renderWith(function (data) {
            return (data.Expenses);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Amount').renderWith(function (data) {
            return $filter('currency')(data.Amount);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Paid Date').renderWith(function (data) {
            return (data["Paid Date"]);
        }).withOption('defaultContent', ' '),
    ];

    $scope.dtInstanceCIC = {};
    $scope.dtInstanceCICCall = function (instance) {
        $scope.dtInstanceCIC = instance;
    };

//get value for Net Investment Tab
    $scope.netinvestments = {};
    $scope.getNetInvestment = function () {
        $scope.invesmentBy = 'netInvestmentEx';
        if ($scope.prcntSmry.participantID) {
            $http.get('/profile/participants/totalNetInvestment/' + $scope.prcntSmry.participantID).then(function (res) {
                $scope.netinvestments = res.data ? res.data[0] : {};
            }, function (err) {
                $scope.netinvestments = {};
            });
        } else {
            $scope.netinvestments = {};
        }
    };

    //To get the details of participant documents which are uploaded in many places
    $scope.participantDocs = [];
    $scope.getDocumentsLib = function () {
        $scope.visibleDataTable = 'CDL';
        $scope.dtOptionsCDL = DTOptionsBuilder.newOptions()
            .withOption('ajax', {
                url: '/profile/participants/documents/' + $scope.prcntSmry.participantID,
                type: 'GET',
                beforeSend: function (xhr) {
                    xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                },
                dataSrc: function (res) {
                    $scope.printContent = res;
                    $scope.printHeading = 'Client Document Library';
                    return res.documents;
                },
                error: function (res) {
                    toaster.pop({
                        type: 'error',
                        body: res.responseJSON.message,
                        showCloseButton: true,
                        timeout: 5000
                    });
                }
            })
            .withOption('createdRow', function (row) {
                $compile(angular.element(row).contents())($scope);
            })
            .withPaginationType('full_numbers')
            .withButtons([
                {
                    extend: 'csv', title: 'Reentry Client Document Library',
                    exportOptions: {
                        columns: ':not(:last-child)'
                    }
                },
                {
                    extend: 'excel', title: 'Reentry Client Document Library',
                    exportOptions: {
                        columns: ':not(:last-child)'
                    }
                }
            ])
            .withOption('search', {
                smart: false
            })
            .withColumnFilter({
                aoColumns: [{
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }]
            });
        $scope.dtInstanceCDL.reloadData();
    }
    $scope.dtColumnsCDL = [
        DTColumnBuilder.newColumn(null).withTitle('File Name').renderWith(function (data) {
            return (data['File Name']);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Document Name').renderWith(function (data) {
            return (data['Document Name']);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Category').renderWith(function (data) {
            return (data['Category']);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Uploaded Date').renderWith(function (data) {
            return (data['Upload Date']);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Uploaded By').renderWith(function (data) {
            return (data['Uploaded By']);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function (data) {
            return '<button type="button" class="btn btn-primary btn-circle" tooltip-placement="top" tooltip="Download Client Document" onclick="angular.element(this).scope().downloadDocumentLib(this.value)" value="' + data._id + '"><i class="glyphicon glyphicon-download-alt"></i></button>'
        })
    ];

    $scope.dtInstanceCDL = {};
    $scope.dtInstanceCDLCall = function (instance) {
        $scope.dtInstanceCDL = instance;
    };

    $scope.downloadDocumentLib = function (id) {
        window.open('/participants/document/' + id);
    };

    //Assessment History
    $scope.assessmentHstry = [];
    $scope.getAssessmentsHistory = function () {
        $scope.visibleDataTable = 'AH';
        $scope.dtOptionsAH = DTOptionsBuilder.newOptions()
            .withOption('ajax', {
                url: '/profile/participantAsmntHstry/' + $scope.prcntSmry.participantID,
                type: 'GET',
                beforeSend: function (xhr) {
                    xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                },
                dataSrc: function (res) {
                    $scope.printContent = res;
                    $scope.printHeading = 'Assessment History';
                    var temp = [];
                    _.forEach(res.assessmentHistory, function (assessment) {
                        temp.push(assessment)
                    })
                    return temp;
                },
                error: function (res) {
                    toaster.pop({
                        type: 'error',
                        body: res.responseJSON.message,
                        showCloseButton: true,
                        timeout: 5000
                    });
                }
            })
            .withOption('createdRow', function (row) {
                $compile(angular.element(row).contents())($scope);
            })
            .withPaginationType('full_numbers')
            .withButtons([
                {
                    extend: 'csv', title: 'Reentry Assessment History',
                    exportOptions: {
                        columns: ':not(:last-child)'
                    }
                },
                {
                    extend: 'excel', title: 'Reentry Assessment History',
                    exportOptions: {
                        columns: ':not(:last-child)'
                    }
                }
            ])
            .withOption('search', {
                smart: false
            })
            .withColumnFilter({
                aoColumns: [{
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }]
            });
        $scope.dtInstanceAH.reloadData();
    }
    $scope.dtColumnsAH = [
        DTColumnBuilder.newColumn(null).withTitle('Assessment Type').renderWith(function (data) {
            return $filter('getAssessmentType')(data['Assessment Type']);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Status').renderWith(function (data) {
            return (data['Status']);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Updated On').renderWith(function (data) {
            return (data['Updated On']);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Archive').renderWith(function (data) {
            if (data["Archive"] === true) {
                return '<button type="button" class="btn btn-primary btn-circle" tooltip-placement="top" tooltip="Undo Archive" onclick="angular.element(this).scope().archiveAssessmentByID(this.value)"  value="' + data['assessmentID'] + ',' + $filter('getAssessmentType')(data['Type'])+ ',' + false  + '"><i class="glyphicon glyphicon-share-alt"></i></button>';
            } else {
                if(data["Status"] === 'Completed'){
                    return '<button type="button" access="assessments.write" class="btn btn-default btn-circle" tooltip-placement="top" tooltip="Archive Assessment" onclick="angular.element(this).scope().archiveAssessmentByID(this.value)"  value="' + data['assessmentID'] + ',' + $filter('getAssessmentType')(data['Type'])+ ',' + true  + '"><i class="glyphicon glyphicon-th-list"> </i></button> ';
                }
            }
        }).withOption('defaultContent', ' ')
    ];

    $scope.dtInstanceAH = {};
    $scope.dtInstanceAHCall = function (instance) {
        $scope.dtInstanceAH = instance;
    };

    //profile archive assessment
    $scope.archiveAssessmentByID = function (id) {
        if(id){
            updateArchiveAssessmentService.updateArchive({"assessmentID":id.split(',')[0], "assessmentType": id.split(',')[1], "archive": id.split(',')[2]}).then(function (res) {
                toaster.pop({
                    type: 'success',
                    body: res.data.message,
                    showCloseButton: true,
                    timeout: 3000
                });
                $scope.dtInstanceAH.reloadData();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Something went wrong',
                    showCloseButton: true,
                    timeout: 3000
                });
            });
        }
    };

    $scope.adhocHstry = [];
    $scope.getAdhocServicesHistory = function () {
        $scope.visibleDataTable = 'ADHS';
        $scope.dtOptionsADHS = DTOptionsBuilder.newOptions()
            .withOption('ajax', {
                url: '/profile/participantAdhocHstry/' + $scope.prcntSmry.participantID,
                type: 'GET',
                beforeSend: function (xhr) {
                    xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                },
                dataSrc: function (res) {
                    $scope.printContent = res;
                    $scope.printHeading = 'Adhoc History';
                    var temp = [];
                    _.forEach(res.adhoc, function (adhoc) {
                        temp.push(adhoc)
                    })
                    return temp;
                },
                error: function (res) {
                    toaster.pop({
                        type: 'error',
                        body: res.responseJSON.message,
                        showCloseButton: true,
                        timeout: 5000
                    });
                }
            })
            .withOption('createdRow', function (row) {
                $compile(angular.element(row).contents())($scope);
            })
            .withPaginationType('full_numbers')
            .withButtons([
                {
                    extend: 'csv', title: 'Reentry Adhoc History',
                    /*exportOptions: {
                        columns: ':not(:last-child)'
                    }*/
                },
                {
                    extend: 'excel', title: 'Reentry Adhoc History',
                   /* exportOptions: {
                        columns: ':not(:last-child)'
                    }*/
                }
            ])
            .withOption('search', {
                smart: false
            })
            .withColumnFilter({
                aoColumns: [{
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }]
            });
        $scope.dtInstanceADHS.reloadData();
    }

    $scope.dtColumnsADHS = [
        DTColumnBuilder.newColumn(null).withTitle('Adhoc Service').renderWith(function (data) {
            return (data['Adhoc Service']);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Service Date').renderWith(function (data) {
            return (data['Service Date']);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('AllCost').withTitle('Cost Type').renderWith(function (data, type, full, meta) {
            var Type = '';
            _.forEach(full.AllCost, function (cst) {
                Type = Type + '<p>' + (cst.costType) + ' </p>';
            })
            return Type;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('AllCost').withTitle('Cost').renderWith(function (data, type, full, meta) {
            var Type = '';
            _.forEach(full.AllCost, function (cst) {
                Type = Type + '<p>' + (cst.cost) + ' </p>';
            })
            return Type;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Total Cost').renderWith(function (data) {
            return (data['Total Cost']);
        }).withOption('defaultContent', ' ')
    ];

    $scope.dtInstanceADHS = {};
    $scope.dtInstanceADHSCall = function (instance) {
        $scope.dtInstanceADHS = instance;
    };

    $scope.generateRNRPdf = function (contentInfo, heading) {
        var printableContents = "<div style='font-size: 12px'><h1 style='text-align: center'>" + heading + "</h1><hr/>";
        var totalElements = document.querySelectorAll("[name^=" + contentInfo + '-' + "]");
        _.forEach(totalElements, function (node) {
            var childNodeAttributeName = node.getAttribute('name');
            if (childNodeAttributeName.indexOf('info') > -1) {
                printableContents += '<div align="left" style="padding: 5px;border-width:1px;border-style:groove;">' + node.innerHTML+'</div>';
                printableContents = printableContents.replace('<br>', "");
            } else if (childNodeAttributeName.indexOf('table') > -1) {
                var tempNode = document.querySelectorAll("[name^=" + childNodeAttributeName + "]")[0] || "";
                var tempTable = tempNode.getElementsByTagName('table')[0] || "";
                var tempTableHeading = childNodeAttributeName.replace('table', 'heading');
                if(childNodeAttributeName.indexOf('need') > -1){
                    printableContents += "<br><div style='width: 300px;height: 500px;display: inline-block;float: right'><span><b>" + tempNode.getElementsByTagName('b')[0].innerHTML + "</b></span><br/><br/>" +
                        "<table width='300px' border='1px' cellspacing='0px' cellpadding='5px' style='font-size: 12px;'>" + tempTable.innerHTML + "</table>" +
                        "</div><br>";
                }else{
                    printableContents += "<br><div style='width: 300px;height: 500px;display: inline-block;float: left'><span><b>" + tempNode.getElementsByTagName('b')[0].innerHTML + "</b></span><br/><br/>" +
                        "<table width='300px' border='1px' cellspacing='0px' cellpadding='5px' style='font-size: 12px;'>" + tempTable.innerHTML + "</table>" +
                        "</div><br>";
                }
            } else if ((childNodeAttributeName.indexOf('chart') > -1) || (childNodeAttributeName.indexOf('list') > -1) || (childNodeAttributeName.indexOf('prcnt') > -1)) {
                if (childNodeAttributeName.indexOf('special') > -1) {
                    printableContents += "<div style='float: left'><hr/>" + node.innerHTML + "<hr/></div>";
                } else if (childNodeAttributeName.indexOf('gauge') > -1) {
                    printableContents += "<br><div style='width: 300px;height: 500px; float: left'>" + node.innerHTML+"</div>";
                } else if (childNodeAttributeName.indexOf('type') > -1) {
                    if(childNodeAttributeName.indexOf('subtype') > -1){
                        printableContents += "<div style='height: 520px;float: right'>" + node.innerHTML+"</div>";
                    }else{
                        printableContents += "<div style='height: 520px;float: left'>" + node.innerHTML+"</div>";
                    }
                } else if(childNodeAttributeName.indexOf('bar') > -1){
                    printableContents += "<div style='height: 320px;float: left'>" +node.innerHTML+"</div>";
                }else {
                    printableContents += "<div style='float: left'>" +node.innerHTML+"</div>";
                }
            }
        });
        printableContents += '</div></div>';
        var printWindow = window.open('', 'rnrPrint', '');
        printWindow.document.write(printableContents);
        printWindow.document.title = 'Reentry | ' + heading;
        printWindow.focus();
        printWindow.location.reload();
        printWindow.print();
        printWindow.close();
    };

    //Case Plan starts here

    //CasePlan main grid
    $scope.dtOptionsCP = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/caseplan',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error: function (res) {

            }
        })
        .withOption('createdRow', function (row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Case Plans',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Case Plans',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        })
        .withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }]
        });

    $scope.dtColumnsCP = [
        DTColumnBuilder.newColumn(null).withTitle('Client Name').renderWith(function (data) {
            return data.participantName
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('State Federal ID').renderWith(function (data) {
            return data.state_federal
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Creation Date').renderWith(function (data) {
            return $filter('dateFormat')(data.creationDate);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Updated Date').renderWith(function (data) {
            return $filter('dateFormat')(data.updated);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function (data) {
            var ngShow = (data.participantStatus) ? true : false;
            var edit = 'edit';
            var view = 'view';
            return '<button type="button" class="btn btn-default btn-circle" tooltip-placement="top" tooltip="View Case Plan" onclick="angular.element(this).scope().getCaseplanByID(this.value, \'view\')" value="' + data._id + '"><i class="glyphicon glyphicon-eye-open"></i></button>' +
                '<button type="button" access="case_plan.write" class="btn btn-warning btn-circle" ng-show="' + ngShow + '" tooltip-placement="top" tooltip="Edit Case Plan" onclick="angular.element(this).scope().getCaseplanByID(this.value, \'edit\')" value="' + data._id + '" ><i class="glyphicon glyphicon-edit"></i></button>' +
                '<button type="button" class="btn btn-primary btn-circle" tooltip-placement="top" tooltip="Download Case Plan" onclick="angular.element(this).scope().downloadCaseplan(this.value)" value="' + data._id + '"><i class="glyphicon glyphicon-download-alt"></i></button>' +
                '<button type="button" access="case_plan.write" class="btn btn-danger btn-circle" tooltip-placement="top" tooltip="Delete Case Plan" onclick="angular.element(this).scope().deleteCaseplan(this.value)" value="' + data._id + '"><i class="glyphicon glyphicon-remove"></i> </button>';
        })
    ];

    $scope.dtInstanceCP = {};
    $scope.dtInstanceCPCall = function (instance) {
        $scope.dtInstanceCP = instance;
    };

    $scope.caseplans = [];
    $scope.getCaseplans = function () {
        $http.get("/caseplan").then(function (res) {
            $scope.caseplans = res.data;
        }, function (err) {
            $scope.alertMessage('error', err.data);
        });

    };
    $rootScope.caseplanID = '';
    $scope.caseplanEdit = false;
    $scope.caseplanSelect= false;
    $scope.actionPlanEdit = false;
    $scope.goalEdit = false;
    $scope.goalView = false;
    $scope.sltPlanEdit = false;
    $scope.finNeedEdit = false;
    $scope.logEdit = false;
    $scope.actionPlanView = false;
    $scope.sltPlanView = false;
    $scope.finNeedView = false;
    $scope.logView = false;
    $scope.caseplan = {};
    $scope.caseplan.directServices = [];
    // Debug info for save/create actions (visible in UI)
    $scope.saveDebug = { lastError: null, lastResponse: null, show: false };
    $scope.idServices = [];
    $scope.caseplan.actionPlan = {};
    $scope.caseplan.actionPlans = [];
    $scope.caseplan.sltNeeds = [];
    $scope.slNeed = [];
    $scope.caseplan.FinancialNeeds = [];
    $scope.casePlanSections = ['sectionA', 'sectionB', 'sectionC', 'sectionD'];
    $scope.casePlanSection = $scope.casePlanSections[0];
    $scope.caseplan.goal= {};
    $scope.caseplan.cplanGoals = [];

    $scope.clearCasePlanID = function () {
        $scope.$broadcast('show-errors-reset');
        $rootScope.caseplanID = '';
        $scope.caseplanEdit = false;
        $scope.caseplanSelect=false;
        $scope.caseplan = {};
        $scope.caseplan.directServices = [];
    $scope.caseplan.followupLog = {};
    $scope.caseplan.followupLogs = [];
        $scope.idServices = [];
        $scope.caseplan.actionPlan = {};
        $scope.caseplan.actionPlans = [];
        $scope.caseplan.sltNeeds = [];
        $scope.slNeed = [];
        $scope.caseplan.FinancialNeeds = [];
        $scope.actionPlanEdit = false;
    $scope.goalEdit = false;
    // Reset any "view" flags so the UI does not remain in read-only mode
    // when a user previously opened the Case Plan in view-only mode.
    $scope.actionPlanView = false;
    $scope.sltPlanView = false;
    $scope.finNeedView = false;
    $scope.logView = false;
    $scope.goalView = false;
        $scope.sltPlanEdit = false;
        $scope.finNeedEdit = false;
        $scope.logEdit = false;
        $scope.casePlanSection = $scope.casePlanSections[0];
        $scope.viewCP = false;
        $scope.caseplan.goal= {};
        $scope.caseplan.cplanGoals=[];
        // Clear follow-up note UI state so view/edit modes don't persist
        $scope.noteEdit = false;
        $scope.noteView = false;
        try {
            $scope.caseplan.followUpNote = {};
            $scope.newFollowUpNote = '';
            if ($scope.followUpForm && angular.isFunction($scope.followUpForm.$setPristine)) {
                $scope.followUpForm.$setPristine();
                if (angular.isFunction($scope.followUpForm.$setUntouched)) $scope.followUpForm.$setUntouched();
            }
        } catch (e) {}

                // Diagnostic log: show the initialized caseplan object to verify controller attached
                try {
                        // (debug log removed)
                } catch (e) {}
                    };
    $scope.clearCasePlanID();

    // Debug helper called from templates to avoid complex expressions inside ng-init.
    // Calling this from the template is safe because it's a simple function call.
    $scope.__debugLogCaseplan = function() {
        try {
            // (debug log removed)
        } catch (e) {}
    };

    // Helper used by LINC template: returns true when the current user is LINC
    // and there are no goals in the caseplan (used to disable certain Add buttons).
    $scope.lincRequiresGoals = function() {
        try {
            var isLINC = ($rootScope && $rootScope.user && $rootScope.user.client && (
                $rootScope.user.client.clientID == '6033cd829a349d3909bb8ced' ||
                $rootScope.user.client.clientID == '62010b10b84ad802600dcd18' ||
                $rootScope.user.client.clientID == '690df9f2f3380f3cf256f0a9'
                 || $rootScope.user.client.clientID == '682da90d1ce74132461a2525'
            ));
            var hasGoals = Array.isArray($scope.caseplan.cplanGoals) && $scope.caseplan.cplanGoals.length > 0;
            return isLINC && !hasGoals;
        } catch (e) {
            return false;
        }
    };

    // Ensure Generate Case Plan helper exists here (lazy-loaded controller)
    $scope.generateCasePlan = function(){
        $scope.clearCasePlanID();
    // (debug log removed)

        // Determine which template to include in the wrapper. Prefer $rootScope.user if available,
        // otherwise fetch /users/me. After setting $scope.caseplanTemplateUrl, navigate to the state.
        function navigateWithLogging() {
            // Avoid triggering a redundant transition if we're already on the target state
            try {
                if ($state && $state.current && $state.current.name === 'assessments.participant_caseplan') {
                    // (debug log removed)
                    return;
                }
            } catch (e) {}

            var goPromise = $state.go('assessments.participant_caseplan');
            if (goPromise && typeof goPromise.then === 'function') {
                goPromise.then(function() {
                    // (debug log removed)
                }).catch(function(err) {
                    // ui-router will reject with 'transition superseded' when a newer transition
                    // started before the previous completed. This is benign in our flow and
                    // can be safely ignored. Log only unexpected errors.
                    try {
                        var msg = (err && err.toString) ? err.toString() : '';
                        if (msg.indexOf('transition superseded') !== -1 || msg.indexOf('superseded') !== -1) {
                            // (debug log removed)
                        } else {
                            if (console && console.error) console.error('assessmentctrl.js: $state.go ERROR', err);
                        }
                    } catch (e) {
                        if (console && console.error) console.error('assessmentctrl.js: $state.go ERROR (and failed to parse error)', err);
                    }
                });
            } else {
                // (debug log removed)
            }
        }

        try {
            if ($rootScope && $rootScope.user && $rootScope.user.client && (
                $rootScope.user.client.clientID == '6033cd829a349d3909bb8ced' ||
                $rootScope.user.client.clientID == '62010b10b84ad802600dcd18'
                 || $rootScope.user.client.clientID == '690df9f2f3380f3cf256f0a9'
                 || $rootScope.user.client.clientID == '682da90d1ce74132461a2525'
            )) {
                $scope.caseplanTemplateUrl = 'views/view_caseplan_LINC.html';
                // (debug log removed)
                navigateWithLogging();
                return;
            }
        } catch (e) {}

        // If we don't have the user on $rootScope, fetch it first then decide
        $http.get('/users/me').then(function(res) {
            var user = (res && res.data) ? res.data.user : null;
            if (user && user.client && (
                user.client.clientID == '6033cd829a349d3909bb8ced' ||
                user.client.clientID == '62010b10b84ad802600dcd18'
                 || user.client.clientID == '690df9f2f3380f3cf256f0a9'
                 || user.client.clientID == '682da90d1ce74132461a2525'
            )) {
                $scope.caseplanTemplateUrl = 'views/view_caseplan_LINC.html';
                // (debug log removed)
            } else {
                $scope.caseplanTemplateUrl = 'views/participant_caseplan.html';
                // (debug log removed)
            }
            // stash user on $rootScope to speed future checks
            if (user) $rootScope.user = user;
            navigateWithLogging();
        }, function() {
            $scope.caseplanTemplateUrl = 'views/participant_caseplan.html';
            // (debug log removed)
            navigateWithLogging();
        });
    };

    // If the page was fully reloaded in the browser while on the case plan state,
    // reset to the New Case Plan flow. This prevents stale Add/Edit state from
    // persisting after a hard refresh. Use Performance Navigation where available.
    try {
        var isReload = false;
        if ($window && $window.performance) {
            try {
                // Modern API
                var navEntries = $window.performance.getEntriesByType && $window.performance.getEntriesByType('navigation');
                if (Array.isArray(navEntries) && navEntries.length > 0 && navEntries[0].type) {
                    isReload = (navEntries[0].type === 'reload');
                } else if ($window.performance.navigation && typeof $window.performance.navigation.type !== 'undefined') {
                    // Older API
                    isReload = ($window.performance.navigation.type === 1);
                }
            } catch (e) {
                // ignore - feature detection only
            }
        }
        if (isReload && $state && $state.current && $state.current.name === 'assessments.participant_caseplan') {
            // (debug log removed)
            // generateCasePlan will clear any prior caseplan id and select the
            // correct template (LINC vs default) before navigating.
            $scope.generateCasePlan();
        }
    } catch (e) {}

    $scope.clearGoals=function(){
         $scope.caseplan.goal.timelineDate = "";
        $scope.caseplan.goal.timeline="";
        $scope.caseplan.goal.goalID="";
        $scope.caseplan.goal.outcomeID="";
        $scope.goalEdit = false;
    }

    $scope.goals = [];
    LookupService.getGoals().then(function (res) {
        $scope.goals = res.data;
    });

      $scope.outcome=[];
    LookupService.getAllAssignmentStatus().then(function (res) {
        $scope.outcome = res.data;
    });

    $scope.getParticipantInfo = function (id, isSpecial) {
        if (id) {
            $http.get('/caseplan/participantInfo/' + id).then(function (res) {
                if(isSpecial){
                    $scope.indServicePlan["participantIDNumber"] = res.data.participantIDNumber;
                } else {
                    $scope.caseplan.participantIDNumber = res.data.participantIDNumber;
                    $scope.caseplan.birthdate = $filter('dateFormat')(res.data.birthdate);
                    $scope.caseplan.age = $filter('age')(res.data.birthdate);
                    $scope.caseplan.admitDate = $filter('dateFormat')(res.data.admitDate);
                    $scope.caseplan.dischargeDate = $filter('dateFormat')(res.data.dischargeDate);
                    if (res.data.assignedTo.length > 0) {
                        $scope.caseplan.assignedTo = res.data.assignedTo[res.data.assignedTo.length - 1].userID._id;
                    }
                    $scope.caseplanSelect = true;
                }
            }, function (err) {
                $scope.alertMessage('error', err.data);
            });
        }
    };

    $scope.toggleDirectServices = function (service) {
        var idx = $scope.caseplan.directServices.indexOf(service);
        if (idx > -1) {
            $scope.caseplan.directServices.splice(idx, 1);
        } else {
            $scope.caseplan.directServices.push(service);
        }
    };

    $scope.toggleSLNeed = function (need) {
        var idx = $scope.caseplan.sltNeeds.indexOf(need);
        if (idx > -1) {
            $scope.caseplan.sltNeeds.splice(idx, 1);
        } else {
            $scope.caseplan.sltNeeds.push(need);
        }
    };
    $scope.iDServices=[];
    $scope.getAllImmediateDirectService = function () {
        LookupService.getAllImmediateDirectService().then(function(res){
            $scope.iDServices = res.data;
        });
    };

    $scope.setOutcome=function() {
        if (!_.isEmpty($scope.caseplan.goal.goalID)) {
            if (!_.isEmpty($scope.outcome)) {
                _.forEach($scope.outcome, function (outcome) {
                    if (outcome.assignmentstatusDesc == "Assigned") {
                        $scope.caseplan.goal.outcomeID = outcome._id;
                    }
                })
            }
        }
        else{
            $scope.caseplan.goal.outcomeID ="";
        }
    }

    $scope.calculateDate=function() {
        if ($scope.caseplan.goal.timelineNumber) {
            var selectedmonth = parseInt($scope.caseplan.goal.timelineNumber);
            var mnth = new Date();
            if ($scope.caseplan.goal.timeline && !_.isEmpty($scope.caseplan.goal.timeline)) {
                if ($scope.caseplan.goal.timeline == "Month(s)") {
                    mnth.setMonth(mnth.getMonth() + selectedmonth);
                } else if ($scope.caseplan.goal.timeline == "Week(s)") {
                    mnth.setDate(mnth.getDate() + (7 * selectedmonth));
                } else if ($scope.caseplan.goal.timeline == "Day(s)") {
                    mnth.setDate(mnth.getDate() + selectedmonth);
                }
                $scope.caseplan.goal.timelineDate = $filter('date')(mnth, 'MM-dd-yyyy');
            } else {
                $scope.caseplan.goal.timeline = "Month(s)"
                mnth.setMonth(mnth.getMonth() + selectedmonth);
                $scope.caseplan.goal.timelineDate = $filter('date')(mnth, 'MM-dd-yyyy');
            }
        } else {
            $scope.caseplan.goal.timelineDate = "";
            $scope.caseplan.goal.timeline="";
        }
    }

    $scope.clearDate=function(){
        if( _.isEmpty($scope.caseplan.goal.timelineDate)||$scope.caseplan.goal.timelineDate==null||$scope.caseplan.goal.timelineDate==undefined){
            $scope.caseplan.goal.timeline="";
            $scope.caseplan.goal.timelineNumber="";
        }
    }

    $scope.getCasePlanGoals = function (caseplanId) {
        $http.get('/caseplan/goals/' + caseplanId).then(function (res) {
            $scope.caseplan.cplanGoals = res.data;
        });
    };

    $scope.addCasePlanGoal = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            if ($rootScope.caseplanID) {
                $http.put('/caseplan/goals/' + $rootScope.caseplanID + '/' + $scope.caseplan.participantID, $scope.caseplan.goal).then(function (res) {
                    $scope.caseplan.goal = {};
                    $scope.getCasePlanGoals($rootScope.caseplanID);
                    $scope.alertMessage('success', res.data);
                    form.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    $scope.alertMessage('error', err.data);
                });
            } else {
                $scope.caseplan.cplanGoals.push($scope.caseplan.goal);
                $http.post("/caseplan", $scope.caseplan).then(function (res) {
                    $rootScope.caseplanID = res.data.id;
                    $scope.caseplan.goal = {};
                    $scope.getCasePlanGoals($rootScope.caseplanID);
                    $scope.alertMessage('success', res.data);
                    form.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    $scope.caseplan.cplanGoals = [];
                    $scope.alertMessage('error', err.data);
                });
            }
        }
    }

    $scope.getCasePlanGoal = function (id, action) {
        $http.get('/goals/' + id).then(function (res) {
            $scope.caseplan.goal = res.data.cplanGoals[0];
            if( $scope.caseplan.goal.timelineDate) {
                $scope.caseplan.goal.timelineDate = $filter('dateFormat')($scope.caseplan.goal.timelineDate);
            }
            if (action === 'edit') {
                $scope.goalView = false;
                $scope.goalEdit = true;
            } else {
                $scope.goalEdit = false;
                $scope.goalView = true;
            }
        }, function (err) {
            $scope.alertMessage('error', err.data);
        });
    };

    $scope.updateCasePlanGoal = function (form) {
        var id = $scope.caseplan.goal._id;
        $scope.$broadcast('show-errors-check-validity');
         if (form.$valid) {
                 $http.put('/goals/' + id + '/' + $rootScope.caseplanID + '/' + $scope.caseplan.participantID, $scope.caseplan.goal).then(function (res) {
                     $scope.caseplan.goal = {};
                     $scope.getCasePlanGoals($rootScope.caseplanID);
                     $scope.goalEdit = false;
                     $scope.alertMessage('success', res.data);
                     form.$setPristine();
                     $scope.$broadcast('show-errors-reset');
                 }, function (err) {
                     $scope.alertMessage('error', err.data);
                 });
             }
    };

    $scope.deleteCasePlanGoal = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete goal?", function (data) {
            if (data) {
                $http.delete('/goals/' + id).then(function (res) {
                    $scope.alertMessage('success', res.data);
                    $scope.getCasePlanGoals($rootScope.caseplanID);
                    form.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                    $scope.clearGoals();
                    $scope.caseplan.goal = {};
                }, function (err) {
                    $scope.alertMessage('error', err.data);
                });
            }
        });
    };

    $scope.addActionPlan = function (form) {
        if ($rootScope.caseplanID) {
            $http.put('/caseplan/actionplans/' + $rootScope.caseplanID, $scope.caseplan.actionPlan).then(function (res) {
                $scope.caseplan.actionPlan = {};
                $scope.getActionPlans($rootScope.caseplanID);
                $scope.alertMessage('success', res.data);
            }, function (err) {
                $scope.alertMessage('error', err.data);
            });
        } else {
            if (Object.keys($scope.caseplan.actionPlan).length > 0) {
                $scope.caseplan.actionPlans.push($scope.caseplan.actionPlan);
                $http.post("/caseplan", $scope.caseplan).then(function (res) {
                    $rootScope.caseplanID = res.data.id;
                    $scope.caseplan.actionPlan = {};
                    $scope.getActionPlans($rootScope.caseplanID);
                    $scope.alertMessage('success', res.data);
                }, function (err) {
                    $scope.caseplan.actionPlans = [];
                    $scope.alertMessage('error', err.data);
                });
            } else {
                $scope.alertMessage('error', {message: 'Action plan is empty!'});
            }

        }

    };

    $scope.getActionPlan = function (id, action) {
        $http.get('/actionplans/' + id).then(function (res) {
            $scope.caseplan.actionPlan = res.data.actionPlans[0];
            // Note: LINC template no longer uses fuDate; ensure comments exist
            $scope.caseplan.actionPlan.comments = $scope.caseplan.actionPlan.comments || '';
            if (action === 'edit') {
                $scope.actionPlanEdit = true
                $scope.actionPlanView = false;
            } else {
                $scope.actionPlanView = true;
                $scope.actionPlanEdit = false;
            }
        }, function (err) {
            $scope.alertMessage('error', err.data);
        });
    };

    $scope.updateActionPlan = function () {
        var id = $scope.caseplan.actionPlan._id;
        // Require at least one meaningful field: need, action or comments
        if(!_.isEmpty($scope.caseplan.actionPlan.need) || !_.isEmpty($scope.caseplan.actionPlan.action) || !_.isEmpty($scope.caseplan.actionPlan.comments)) {
            $http.put('/actionplans/' + id, $scope.caseplan.actionPlan).then(function (res) {
                $scope.caseplan.actionPlan = {};
                $scope.getActionPlans($rootScope.caseplanID);
                $scope.actionPlanEdit = false;
                $scope.alertMessage('success', res.data);
            }, function (err) {
                $scope.alertMessage('error', err.data);
            });
        }
        else {
            $scope.alertMessage('error', {message: 'Action plan is empty!'});
        }
    };

    $scope.deleteActionPlan = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete action plan?", function (data) {
            if (data) {
                $http.delete('/actionplans/' + id).then(function (res) {
                    $scope.alertMessage('success', res.data);
                    $scope.getActionPlans($rootScope.caseplanID);
                }, function (err) {
                    $scope.alertMessage('error', err.data);
                });
            }
        });
    };

    $scope.getActionPlans = function (caseplanId) {
        $http.get('/caseplan/actionplans/' + caseplanId).then(function (res) {
            $scope.caseplan.actionPlans = res.data.actionPlans;
        });
    };

    $scope.addSLTPlan = function (form) {
        if ($rootScope.caseplanID) {
            $http.put('/caseplan/sltplans/' + $rootScope.caseplanID, $scope.caseplan.sltPlan).then(function (res) {
                $scope.caseplan.sltPlan = {};
                $scope.alertMessage('success', res.data);
                $scope.getSLTPlans($rootScope.caseplanID);
            }, function (err) {
                $scope.alertMessage('error', err.data);
            });
        } else if (!$scope.caseplan.participantID) {
            toaster.pop({
                type: 'error',
                body: 'Client is required',
                showCloseButton: true,
                timeout: 2000
            });
        }
    };

    $scope.getSLTPlan = function (id, action) {
        $http.get('/sltplans/' + id).then(function (res) {
            $scope.caseplan.sltPlan = res.data.sltPlans[0];
            $scope.caseplan.sltPlan.stfuDate = $filter('dateFormat')($scope.caseplan.sltPlan.stfuDate);
            $scope.caseplan.sltPlan.ltfuDate = $filter('dateFormat')($scope.caseplan.sltPlan.ltfuDate);
            if (action === 'edit') {
                $scope.sltPlanEdit = true;
            } else {
                $scope.sltPlanView = true;
            }
        }, function (err) {
            $scope.alertMessage('error', err.data);
        });
    };

    $scope.updateSLTPlan = function () {
        var id = $scope.caseplan.sltPlan._id;
        if(!_.isEmpty($scope.caseplan.sltPlan.stPlan)||!_.isEmpty($scope.caseplan.sltPlan.problem)||!_.isEmpty($scope.caseplan.sltPlan.goal)||
            !_.isEmpty($scope.caseplan.sltPlan.stTimeline)||!_.isEmpty($scope.caseplan.sltPlan.stResult)||!_.isEmpty($scope.caseplan.sltPlan.stfuDate)||
            !_.isEmpty($scope.caseplan.sltPlan.stfuComments)||!_.isEmpty($scope.caseplan.sltPlan.ltPlan)||!_.isEmpty($scope.caseplan.sltPlan.ltTimeline)||
            !_.isEmpty($scope.caseplan.sltPlan.ltResult)||!_.isEmpty($scope.caseplan.sltPlan.ltfuDate)||!_.isEmpty($scope.caseplan.sltPlan.ltfuComments)) {
            $http.put('/sltplans/' + id, $scope.caseplan.sltPlan).then(function (res) {
                $scope.caseplan.sltPlan = {};
                $scope.getSLTPlans($rootScope.caseplanID);
                $scope.sltPlanEdit = false;
                $scope.alertMessage('success', res.data);
            }, function (err) {
                $scope.alertMessage('error', err.data);
            });
        }
        else {
            $scope.alertMessage('error', {message: 'Short/Long term plan is empty!'});
        }
    };

    $scope.deleteSLTPlan = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete Short/Long term plan?", function (data) {
            if (data) {
                $http.delete('/sltplans/' + id).then(function (res) {
                    $scope.alertMessage('success', res.data);
                    $scope.getSLTPlans($rootScope.caseplanID);
                }, function (err) {
                    $scope.alertMessage('error', err.data);
                });
            }
        });
    };

    $scope.getSLTPlans = function (caseplanId) {
        $http.get('/caseplan/sltplans/' + caseplanId).then(function (res) {
            $scope.caseplan.sltPlans = res.data.sltPlans;
        });
    };

    $scope.addFinancialNeed = function () {
        if ($rootScope.caseplanID) {
            $http.put('/caseplan/financialneeds/' + $rootScope.caseplanID, $scope.caseplan.financialNeed).then(function (res) {
                $scope.caseplan.financialNeed = {};
                $scope.getFinancialNeeds($rootScope.caseplanID);
                $scope.alertMessage('success', res.data);
            }, function (err) {
                $scope.alertMessage('error', err.data);
            });
        } else if (!$scope.caseplan.participantID) {
            toaster.pop({
                type: 'error',
                body: 'Client is required',
                showCloseButton: true,
                timeout: 2000
            });
        }
    };

    $scope.getFinancialNeed = function (id, action) {
        $http.get('/financialneeds/' + id).then(function (res) {
            $scope.caseplan.financialNeed = res.data.financialNeeds[0];
            $scope.caseplan.financialNeed.date = $filter('dateFormat')($scope.caseplan.financialNeed.date);
            // Ensure flags are exclusive: editing should clear view mode and vice-versa
            if (action === 'edit') {
                $scope.finNeedEdit = true;
                $scope.finNeedView = false;
            } else {
                $scope.finNeedView = true;
                $scope.finNeedEdit = false;
            }
        }, function (err) {
            $scope.alertMessage('error', err.data);
        });
    };

    $scope.updateFinancialNeed = function () {
        var id = $scope.caseplan.financialNeed._id;
        if(!_.isEmpty($scope.caseplan.financialNeed.amountNeed)||!_.isEmpty($scope.caseplan.financialNeed.reason)||!_.isEmpty($scope.caseplan.financialNeed.date)||!_.isEmpty($scope.caseplan.financialNeed.source)) {
            $http.put('/financialneeds/' + id, $scope.caseplan.financialNeed).then(function (res) {
                $scope.caseplan.financialNeed = {};
                $scope.getFinancialNeeds($rootScope.caseplanID);
                $scope.finNeedEdit = false;
                $scope.alertMessage('success', res.data);
            }, function (err) {
                $scope.alertMessage('error', err.data);
            });
        }
        else {
            $scope.alertMessage('error', {message: 'Financial need is empty!'});
        }
    };

    $scope.deleteFinancialNeed = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete financial need?", function (data) {
            if (data) {
                $http.delete('/financialneeds/' + id).then(function (res) {
                    $scope.alertMessage('success', res.data);
                    $scope.getFinancialNeeds($rootScope.caseplanID);
                }, function (err) {
                    $scope.alertMessage('error', err.data);
                });
            }
        });
    };

    $scope.getFinancialNeeds = function (caseplanId) {
        $http.get('/caseplan/financialneeds/' + caseplanId).then(function (res) {
            $scope.caseplan.financialNeeds = res.data.financialNeeds;
        });
    };

    // Export Financial Support Needs as CSV/Excel including Client Name and Client ID
    $scope.exportFinancialNeeds = function(format){
        try{
            var rows = Array.isArray($scope.caseplan && $scope.caseplan.financialNeeds) ? $scope.caseplan.financialNeeds : [];
            if(!rows || rows.length === 0){
                toaster.pop({
                    type: 'warning',
                    body: 'No Financial Support Needs to export',
                    showCloseButton: true,
                    timeout: 3000
                });
                return;
            }
            // Build header -> keys mapping; order is preserved when iterating
            var header = {
                participantName: 'Client Name',
                participantIDNumber: 'Client ID',
                amountNeed: 'Amount',
                reason: 'Reason',
                source: 'Source',
                date: 'Date'
            };
            var clientName = ($scope.caseplan && $scope.caseplan.participantName) ? $scope.caseplan.participantName : [($scope.caseplan && $scope.caseplan.firstname) || '', ($scope.caseplan && $scope.caseplan.lastname) || ''].join(' ').trim();
            var clientID = ($scope.caseplan && $scope.caseplan.participantIDNumber) ? $scope.caseplan.participantIDNumber : '';
            var data = rows.map(function(n){
                var d = n && n.date;
                // Normalize date to MM-dd-yyyy using existing filters where possible
                var dateOut = '';
                try {
                    dateOut = d ? $filter('date')($filter('dateFormat')(d), 'MM-dd-yyyy') : '';
                } catch(e) {
                    try { dateOut = d ? $filter('date')(d, 'MM-dd-yyyy') : ''; } catch(ex) { dateOut = d || ''; }
                }
                return {
                    participantName: clientName || '',
                    participantIDNumber: clientID || '',
                    amountNeed: (n && n.amountNeed) || '',
                    reason: (n && n.reason) || '',
                    source: (n && n.source) || '',
                    date: dateOut
                };
            });
            // Reuse ExportService API by passing a faux response shape
            var fauxRes = { data: { header: header, data: data } };
            var title = 'Financial Support Needs';
            ExportService.exportOptService(title, '', '', format, fauxRes);
        } catch(err){
            toaster.pop({
                type: 'error',
                body: 'Unable to export Financial Support Needs',
                showCloseButton: true,
                timeout: 4000
            });
        }
    };

    $scope.addFollowupLog = function () {
        if ($rootScope.caseplanID) {
            $http.put('/caseplan/followuplogs/' + $rootScope.caseplanID, $scope.caseplan.followupLog).then(function (res) {
                $scope.caseplan.followupLog = {};
                $scope.getFollowupLogs($rootScope.caseplanID);
                $scope.alertMessage('success', res.data);
            }, function (err) {
                $scope.alertMessage('error', err.data);
            });
        } else if (!$scope.caseplan.participantID) {
            toaster.pop({
                type: 'error',
                body: 'Client is required',
                showCloseButton: true,
                timeout: 2000
            });
        }
    };

    $scope.getFollowupLog = function (id, action) {
        $http.get('/followuplogs/' + id).then(function (res) {
            $scope.caseplan.followupLog = res.data.followupLogs[0];
            $scope.caseplan.followupLog.date = $filter('dateFormat')($scope.caseplan.followupLog.date);
            (action === 'edit') ? $scope.logEdit = true : $scope.logView = true;
        }, function (err) {
            $scope.alertMessage('error', err.data);
        });
    };

    $scope.updateFollowupLog = function () {
        var id = $scope.caseplan.followupLog._id;
        if(!_.isEmpty($scope.caseplan.followupLog.date)||!_.isEmpty($scope.caseplan.followupLog.date)||!_.isEmpty($scope.caseplan.followupLog.date)){
            $http.put('/followuplogs/' + id, $scope.caseplan.followupLog).then(function (res) {
                $scope.caseplan.followupLog = {};
                $scope.getFollowupLogs($rootScope.caseplanID);
                $scope.logEdit = false;
                $scope.alertMessage('success', res.data);
            }, function (err) {
                $scope.alertMessage('error', err.data);
            });
        }
        else{
            $scope.alertMessage('error', {message: 'Follow-Up Log is empty!'});
        }
    };

    $scope.deleteFollowupLog = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete followup log?", function (data) {
            if (data) {
                $http.delete('/followuplogs/' + id).then(function (res) {
                    $scope.alertMessage('success', res.data);
                    $scope.getFollowupLogs($rootScope.caseplanID);
                }, function (err) {
                    $scope.alertMessage('error', err.data);
                });
            }
        });
    };

    $scope.getFollowupLogs = function (caseplanId) {
        $http.get('/caseplan/followuplogs/' + caseplanId).then(function (res) {
            $scope.caseplan.followupLogs = res.data.followupLogs;
        });
    };

    // Ensure LINC Add Follow-up Note is available on this (lazy) controller.
    // If a shared implementation exists on a parent scope, prefer that; otherwise
    // implement the same POST logic used elsewhere so the template's ng-click works.
    // Helper: merge/normalize followUpNotes arrays and deduplicate by note text + createdBy
    $scope._mergeFollowUpNotes = function(caseplan, serverNotes) {
        caseplan.followUpNotes = caseplan.followUpNotes || [];
        // If serverNotes provided prefer server ordering and replace local array (server authoritative).
        if (Array.isArray(serverNotes) && serverNotes.length > 0) {
            var byKey = {};
            var out = [];
            serverNotes.forEach(function(n){
                // prefer dedupe by _id when available
                var idKey = (n && n._id) ? (n._id.toString ? n._id.toString() : n._id) : null;
                if (idKey) {
                    if (!byKey[idKey]) { byKey[idKey] = true; out.push(n); }
                } else {
                    var createdAtKey = '';
                    try { createdAtKey = (n && n.createdAt) ? (new Date(n.createdAt)).toISOString() : ''; } catch (e) { createdAtKey = ''; }
                    var key = ((n && n.note) ? n.note.toString().trim() : '') + '|' + createdAtKey + '|' + ((n && n.createdBy) ? n.createdBy : '');
                    if (!byKey[key]) { byKey[key] = true; out.push(n); }
                }
            });
            caseplan.followUpNotes = out;
            return caseplan.followUpNotes;
        }

        // No serverNotes provided - dedupe existing local notes by _id or note+createdAt+createdBy
        var map = {}, out = [];
        caseplan.followUpNotes.forEach(function(n){
            var idKey = (n && n._id) ? (n._id.toString ? n._id.toString() : n._id) : null;
            var createdAtKey = '';
            try { createdAtKey = (n && n.createdAt) ? (new Date(n.createdAt)).toISOString() : ''; } catch (e) { createdAtKey = ''; }
            var key = idKey || ((n && n.note) ? n.note.toString().trim() : '') + '|' + createdAtKey + '|' + ((n && n.createdBy) ? n.createdBy : '');
            if (!map[key]) { map[key] = true; out.push(n); }
        });
        caseplan.followUpNotes = out;
        return caseplan.followUpNotes;
    };
    if (typeof $scope.addFollowUpNote !== 'function') {
        // Accept an optional form so we can mark it submitted and show validation errors
        $scope.addFollowUpNote = function (form) {
            // Clear previous inline alert
            $scope.inlineAlertMessage = null;

            // DEBUG: surface form and model state to console to help diagnose validation issues
            try {
                // (debug log removed)
            } catch (e) {}

            // If form is supplied, mark it submitted so validation messages appear
            if (form && angular.isFunction(form.$setSubmitted)) {
                form.$setSubmitted();
            }

            // Enforce this feature only for LINC clients on the client-side as well.
            var isLINC = ($rootScope && $rootScope.user && $rootScope.user.client && (
                $rootScope.user.client.clientID == '6033cd829a349d3909bb8ced' ||
                $rootScope.user.client.clientID == '62010b10b84ad802600dcd18'
                 || $rootScope.user.client.clientID == '690df9f2f3380f3cf256f0a9'
                 ||$rootScope.user.client.clientID == '682da90d1ce74132461a2525'
            ));
            if (!isLINC) {
                toaster.pop({ type: 'error', body: 'Follow-up notes are available only for LINC clients.', showCloseButton: true, timeout: 4000 });
                return;
            }

            // Participant must be selected
            if (!$scope.caseplan || !$scope.caseplan.participantID) {
                $scope.inlineAlertMessage = { type: 'danger', text: 'Participant is required.' };
                toaster.pop({ type: 'error', body: 'Participant is required.', showCloseButton: true, timeout: 2000 });
                return;
            }

            // Note must be present (trimmed).
            // Use the form field's $viewValue when available as a fallback in case model binding
            // isn't updated due to other directives. The `form` parameter comes from the
            // template (followUpForm).
            var rawCandidate = null;
            try {
                if (form && form.newFollowUpNote && form.newFollowUpNote.$viewValue !== undefined) {
                    rawCandidate = form.newFollowUpNote.$viewValue;
                }
            } catch (e) {}
            if (rawCandidate === null) rawCandidate = $scope.newFollowUpNote;
            var noteText = (rawCandidate || '').toString().trim();
            // (debug log removed)
            if (!noteText) {
                $scope.inlineAlertMessage = { type: 'danger', text: 'Note is required.' };
                toaster.pop({ type: 'error', body: 'Note is required.', showCloseButton: true, timeout: 2000 });
                return;
            }

            $scope.isSavingNote = true;

            // If caseplan already exists on server, append using the append endpoint
                var existingId = $rootScope.caseplanID || $scope.caseplan._id;
                if (existingId) {
                    var payload = { note: noteText };
                    // Use singular /caseplan/:id/followUpNotes alias to match server routing
                    $http.post('/caseplan/' + existingId + '/followUpNotes', payload).then(function (resp) {
                        // Prefer server-returned followUpNotes; if absent, optimistically push the note
                        if (resp && resp.data && Array.isArray(resp.data.followUpNotes) && resp.data.followUpNotes.length >= 0) {
                            $scope._mergeFollowUpNotes($scope.caseplan, resp.data.followUpNotes);
                            // Sync full caseplan state if server returned _id or document
                            if (resp.data._id) {
                                $rootScope.caseplanID = resp.data._id;
                                $scope.caseplan._id = resp.data._id;
                            }
                        } else if (resp && resp.data && resp.data.followUpNotes) {
                            // defensive exact check
                            $scope._mergeFollowUpNotes($scope.caseplan, resp.data.followUpNotes || []);
                        } else {
                            // Server didn't return the updated array — update the UI optimistically so the grid shows the note immediately
                            $scope.caseplan.followUpNotes = $scope.caseplan.followUpNotes || [];
                            var displayName = '';
                            try {
                                if ($rootScope && $rootScope.user && $rootScope.user.firstName) displayName = ($rootScope.user.firstName || '') + ' ' + ($rootScope.user.lastName || '');
                            } catch (e) {}
                            $scope.caseplan.followUpNotes.push({ note: noteText, createdAt: new Date(), createdBy: displayName });
                            // Also defensively refresh the caseplan in background to ensure server-authoritative data
                            try { $scope.getCaseplanByID($scope.caseplan._id, 'edit'); } catch (e) {}
                        }
                        $scope.$evalAsync(function(){
                            try {
                                $scope.newFollowUpNote = '';
                                try {
                                    if (form && form.newFollowUpNote && angular.isFunction(form.newFollowUpNote.$setViewValue)) {
                                        form.newFollowUpNote.$setViewValue('');
                                        if (angular.isFunction(form.newFollowUpNote.$render)) form.newFollowUpNote.$render();
                                    }
                                } catch (e) {}
                                try {
                                    if ($scope.followUpForm && $scope.followUpForm.newFollowUpNote && angular.isFunction($scope.followUpForm.newFollowUpNote.$setViewValue)) {
                                        $scope.followUpForm.newFollowUpNote.$setViewValue('');
                                        if (angular.isFunction($scope.followUpForm.newFollowUpNote.$render)) $scope.followUpForm.newFollowUpNote.$render();
                                    }
                                } catch (e) {}
                                if (form && angular.isFunction(form.$setPristine)) { form.$setPristine(); if (angular.isFunction(form.$setUntouched)) form.$setUntouched(); }
                            } catch (e) {}
                        });
                        // Show a focused success message for adding a note (do not reuse generic "Case Plan saved" message)
                        $scope.inlineAlertMessage = { type: 'success', text: 'Note added successfully.' };
                        toaster.pop({ type: 'success', body: 'Note added successfully.', showCloseButton: true, timeout: 2000 });
                        $scope.isSavingNote = false;
                    }, function (err) {
                        var msg = (err && err.data && err.data.message) ? err.data.message : 'Error saving follow-up note';
                        $scope.inlineAlertMessage = { type: 'danger', text: msg };
                        toaster.pop({ type: 'error', body: msg, showCloseButton: true, timeout: 4000 });
                        $scope.isSavingNote = false;
                    });
                } else {
                // No caseplan._id yet — create the caseplan and include the followUpNote in the create payload
                // Build a sanitized payload from the current model but avoid controller-only helper properties
                try {
                    var payloadCaseplan = angular.copy($scope.caseplan) || {};
                    // Remove transient/controller-only properties that are not part of the Caseplan schema
                    delete payloadCaseplan.actionPlan;
                    delete payloadCaseplan.goal;
                    delete payloadCaseplan.financialNeed;
                    delete payloadCaseplan.sltPlan;
                    delete payloadCaseplan.followupLog;
                    delete payloadCaseplan.followupLogs;
                    delete payloadCaseplan.actionPlans; // server handles actionPlans via dedicated endpoints; omit to reduce risk
                    delete payloadCaseplan.cplanGoals; // same for goals — safer to let dedicated endpoints manage them

                    // Ensure followUpNotes is an array and append the new note
                    payloadCaseplan.followUpNotes = Array.isArray(payloadCaseplan.followUpNotes) ? payloadCaseplan.followUpNotes.slice() : [];
                    payloadCaseplan.followUpNotes.push({ note: noteText, createdAt: new Date() });

                    // POST the full payload so the server creates a single document containing all fields and the note
                    $http.post('/caseplan', payloadCaseplan).then(function (resCreate) {
                        var newId = (resCreate && resCreate.data && (resCreate.data.id || resCreate.data._id)) ? (resCreate.data.id || resCreate.data._id) : null;
                        if (newId) {
                            $rootScope.caseplanID = newId;
                            $scope.caseplan._id = newId;
                        }
                        // Reload authoritative caseplan and show success messages. Prefer server-supplied notes.
                        $scope.getCaseplanByID(newId || $scope.caseplan._id, 'edit').then(function(getRes) {
                            var notes = (getRes && getRes.data && Array.isArray(getRes.data.followUpNotes)) ? getRes.data.followUpNotes : [];
                            var found = notes.some(function(n){ return (n && n.note && n.note.toString().trim() === noteText); });
                            $scope.inlineAlertMessage = { type: 'success', text: 'Case Plan created.' };
                            toaster.pop({ type: 'success', body: 'Case Plan created.', showCloseButton: true, timeout: 3000 });
                            if (found) {
                                $scope.inlineAlertMessage = { type: 'success', text: 'Note added successfully.' };
                                toaster.pop({ type: 'success', body: 'Note added successfully.', showCloseButton: true, timeout: 3000 });
                            } else {
                                // Server didn't include the note after create — warn but leave created message
                                if (console && console.warn) console.warn('Follow-up note not found in server caseplan after create', { caseplanId: newId, noteText: noteText, serverNotes: notes });
                                toaster.pop({ type: 'warning', body: 'Case Plan created but follow-up note was not found on the server.', showCloseButton: true, timeout: 4000 });
                            }
                            $scope.$evalAsync(function(){
                                try {
                                    $scope.newFollowUpNote = '';
                                    try {
                                        if (form && form.newFollowUpNote && angular.isFunction(form.newFollowUpNote.$setViewValue)) {
                                            form.newFollowUpNote.$setViewValue('');
                                            if (angular.isFunction(form.newFollowUpNote.$render)) form.newFollowUpNote.$render();
                                        }
                                    } catch (e) {}
                                    try {
                                        if ($scope.followUpForm && $scope.followUpForm.newFollowUpNote && angular.isFunction($scope.followUpForm.newFollowUpNote.$setViewValue)) {
                                            $scope.followUpForm.newFollowUpNote.$setViewValue('');
                                            if (angular.isFunction($scope.followUpForm.newFollowUpNote.$render)) $scope.followUpForm.newFollowUpNote.$render();
                                        }
                                    } catch (e) {}
                                    if (form && angular.isFunction(form.$setPristine)) { form.$setPristine(); if (angular.isFunction(form.$setUntouched)) form.$setUntouched(); }
                                } catch (e) {}
                            });
                            $scope.isSavingNote = false;
                        }, function (errGet) {
                            // GET failed but create may have succeeded; show created message
                            $scope.inlineAlertMessage = { type: 'success', text: 'Case Plan created.' };
                            toaster.pop({ type: 'success', body: 'Case Plan created.', showCloseButton: true, timeout: 3000 });
                            $scope.isSavingNote = false;
                        });
                    }, function (errCreate) {
                        var msg = (errCreate && errCreate.data && errCreate.data.message) ? errCreate.data.message : 'Error creating Case Plan with note';
                        $scope.inlineAlertMessage = { type: 'danger', text: msg };
                        toaster.pop({ type: 'error', body: msg, showCloseButton: true, timeout: 4000 });
                        $scope.isSavingNote = false;
                    });
                } catch (e) {
                    $scope.inlineAlertMessage = { type: 'danger', text: 'Unexpected error preparing case plan create payload.' };
                    toaster.pop({ type: 'error', body: 'Unexpected error preparing case plan create payload.', showCloseButton: true, timeout: 4000 });
                    $scope.isSavingNote = false;
                }
            }
        };
    }

    // --- Follow-up Notes: view / edit / delete (LINC-only) ---
    $scope.noteEdit = false;
    $scope.noteView = false;
    $scope.caseplan.followUpNote = $scope.caseplan.followUpNote || {};

    $scope.getFollowUpNote = function (id, action) {
        $http.get('/followUpNotes/' + id).then(function (res) {
            var note = (res.data && res.data.followUpNotes && res.data.followUpNotes[0]) ? res.data.followUpNotes[0] : (res.data && res.data[0]) ? res.data[0] : null;
            if (note) {
                $scope.caseplan.followUpNote = note;
                if (note.createdAt) {
                    $scope.caseplan.followUpNote.createdAt = $filter('dateFormat')(note.createdAt);
                }
                // Ensure mode flags are exclusive so switching between Edit/View renders correctly.
                if (action === 'edit') {
                    $scope.noteEdit = true;
                    $scope.noteView = false;
                } else {
                    $scope.noteView = true;
                    $scope.noteEdit = false;
                }
            } else {
                $scope.alertMessage('error', {message: 'Follow-up note not found.'});
            }
        }, function (err) {
            $scope.alertMessage('error', err.data);
        });
    };

    $scope.updateFollowUpNote = function () {
        var id = $scope.caseplan.followUpNote && $scope.caseplan.followUpNote._id;
        if (!id) {
            $scope.alertMessage('error', {message: 'No follow-up note selected for update.'});
            return;
        }
        // send only updatable fields
        var payload = { note: $scope.caseplan.followUpNote.note };
        $http.put('/followUpNotes/' + id, payload).then(function (res) {
            $scope.caseplan.followUpNote = {};
            $scope.noteEdit = false;
            // Clear any transient add-mode model and reset the follow-up form state if present
                try {
                $scope.$evalAsync(function(){
                    try {
                        $scope.newFollowUpNote = '';
                        try {
                            if (form && form.newFollowUpNote && angular.isFunction(form.newFollowUpNote.$setViewValue)) {
                                form.newFollowUpNote.$setViewValue('');
                                if (angular.isFunction(form.newFollowUpNote.$render)) form.newFollowUpNote.$render();
                            }
                        } catch (e) {}
                        try {
                            if ($scope.followUpForm && $scope.followUpForm.newFollowUpNote && angular.isFunction($scope.followUpForm.newFollowUpNote.$setViewValue)) {
                                $scope.followUpForm.newFollowUpNote.$setViewValue('');
                                if (angular.isFunction($scope.followUpForm.newFollowUpNote.$render)) $scope.followUpForm.newFollowUpNote.$render();
                            }
                        } catch (e) {}
                        if ($scope.followUpForm && angular.isFunction($scope.followUpForm.$setPristine)) {
                            $scope.followUpForm.$setPristine();
                            if (angular.isFunction($scope.followUpForm.$setUntouched)) $scope.followUpForm.$setUntouched();
                        }
                    } catch (e) {}
                });
            } catch (e) {}
            // reload authoritative caseplan data
            try { $scope.getCaseplanByID($rootScope.caseplanID); } catch (e) {}
            // Prefer server-provided message, otherwise use friendly default to match other grids
            var successMsg = (res && res.data && res.data.message) ? res.data.message : 'Follow-up updated successfully!';
            $scope.alertMessage('success', { message: successMsg });
        }, function (err) {
            $scope.alertMessage('error', err.data);
        });
    };

    $scope.deleteFollowUpNote = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete followup note?", function (data) {
            if (data) {
                $http.delete('/followUpNotes/' + id).then(function (res) {
                    $scope.alertMessage('success', res.data);
                    try { $scope.getCaseplanByID($rootScope.caseplanID); } catch (e) {}
                }, function (err) {
                    $scope.alertMessage('error', err.data);
                });
            }
        });
    };

    $scope.cancelNoteAction = function() {
        $scope.noteEdit = false;
        $scope.noteView = false;
        $scope.caseplan.followUpNote = {};
        // Also clear add-mode input and reset follow-up form state
        try {
            $scope.newFollowUpNote = '';
            try {
                if ($scope.followUpForm && $scope.followUpForm.newFollowUpNote && angular.isFunction($scope.followUpForm.newFollowUpNote.$setViewValue)) {
                    $scope.followUpForm.newFollowUpNote.$setViewValue('');
                    if (angular.isFunction($scope.followUpForm.newFollowUpNote.$render)) $scope.followUpForm.newFollowUpNote.$render();
                }
            } catch (e) {}
            if ($scope.followUpForm && angular.isFunction($scope.followUpForm.$setPristine)) {
                $scope.followUpForm.$setPristine();
                if (angular.isFunction($scope.followUpForm.$setUntouched)) $scope.followUpForm.$setUntouched();
            }
        } catch (e) {}
    };

    $scope.updateCasePlan = function (form) {
        if (form.$dirty && $rootScope.caseplanID) {
            if (_.isEmpty($scope.caseplan.otherDirectServices)) {
                $scope.caseplan.otherDirectServices = [];
            }
            $http.put("/caseplan/" + $rootScope.caseplanID, $scope.caseplan).then(function (res) {
                $scope.alertMessage('success', res.data);
                form.$setPristine();
                // Store successful response for debug visibility
                $scope.saveDebug.lastResponse = res.data || res;
                $scope.saveDebug.lastError = null;
                // Reload authoritative document to refresh server-populated fields
                try { $scope.getCaseplanByID($rootScope.caseplanID); } catch (e) {}
            }, function (err) {
                $scope.alertMessage('error', err.data);
                $scope.saveDebug.lastError = err.data || err;
            });
        } else {

        }
    }

    // Save wrapper: create or update caseplan depending on presence of caseplanID
    $scope.saveCasePlan = function(form) {
        // Diagnostic: log form validity and model to help troubleshoot save issues
        try {
            // (debug log removed)
        } catch (e) {}

        // Basic client-side checks to avoid predictable server errors
        if (!$scope.caseplan || !$scope.caseplan.participantID) {
            $scope.alertMessage('error', {message: 'Participant is required.'});
            return;
        }
        var isLINC = ($rootScope && $rootScope.user && $rootScope.user.client && (
            $rootScope.user.client.clientID == '6033cd829a349d3909bb8ced' ||
            $rootScope.user.client.clientID == '62010b10b84ad802600dcd18'
             || $rootScope.user.client.clientID == '690df9f2f3380f3cf256f0a9'
             ||$rootScope.user.client.clientID == '682da90d1ce74132461a2525'
        ));
        if (isLINC && (!$scope.caseplan.creationDate || $scope.caseplan.creationDate === '')) {
            $scope.alertMessage('error', {message: 'Plan Creation Date is required.'});
            return;
        }

        if (form && form.$invalid) {
            // Only LINC should tolerate empty optional nested sub-forms like followUpForm or goalsForm.
            // Non-LINC clients should keep the default blocking behavior.
            var isBlocking = true;
            try {
                var errorKeys = Object.keys(form.$error || {});
                if (isLINC) {
                    // For LINC clients we allow some nested sub-forms / ui-select controls
                    // to be empty without blocking the full save. The common cases are:
                    // - `followUpForm` (nested follow-up note form)
                    // - `goalsForm` (nested goals form)
                    // - `otherDirectServices` (a ui-select multiple used for optional services)
                    // We'll treat these specific validation entries as non-blocking when
                    // they are the only errors present.
                    var reqArr = Array.isArray(form.$error.required) ? form.$error.required.slice() : [];
                    var uiArr = Array.isArray(form.$error.uiSelectRequired) ? form.$error.uiSelectRequired.slice() : [];

                    // Helper to filter out known non-blocking entries
                    function isNonBlockingEntry(e) {
                        if (!e) return true;
                        var n = e.$name || '';
                        return (n === 'followUpForm' || n === 'goalsForm' || n === 'otherDirectServices');
                    }

                    var filteredReq = reqArr.filter(function(e){ return !isNonBlockingEntry(e); });
                    var filteredUi = uiArr.filter(function(e){ return !isNonBlockingEntry(e); });

                    // If after removing known non-blocking entries there are no remaining
                    // required/uiSelectRequired errors, allow save for LINC.
                    if (filteredReq.length === 0 && filteredUi.length === 0) {
                        // Also ensure there are no other error keys beyond these two types
                        var remainingErrorKeys = errorKeys.filter(function(k){ return k !== 'required' && k !== 'uiSelectRequired'; });
                        if (remainingErrorKeys.length === 0) {
                            isBlocking = false;
                        }
                    }
                } else {
                    // Non-LINC: keep original blocking behavior (isBlocking stays true)
                }
            } catch (e) {
                // be conservative: if our check fails, treat as blocking
                isBlocking = true;
            }

            if (isBlocking) {
                // Log validation errors for developer visibility
                try { if (console && console.error) console.error('saveCasePlan: form invalid', form.$error); } catch (e) {}
                $scope.alertMessage('error', {message: 'Please fix validation errors before saving.'});
                return;
            }
        }
        if ($rootScope.caseplanID) {
            // update existing
            $scope.updateCasePlan(form);
        } else {
            // create new
            if (_.isEmpty($scope.caseplan.otherDirectServices)) {
                $scope.caseplan.otherDirectServices = [];
            }
            $http.post('/caseplan', $scope.caseplan).then(function(res) {
                // server returns id in res.data.id or document
                $rootScope.caseplanID = res.data.id || res.data._id;
                $scope.alertMessage('success', res.data);
                $scope.saveDebug.lastResponse = res.data || res;
                $scope.saveDebug.lastError = null;
                if (form) form.$setPristine();
                $scope.caseplanEdit = true;
                // Immediately reload authoritative caseplan so client shows server-populated fields
                try { $scope.getCaseplanByID($rootScope.caseplanID); } catch (e) {}
            }, function(err) {
                $scope.alertMessage('error', err.data);
                $scope.saveDebug.lastError = err.data || err;
            });
        }
    };

    $scope.casePlanNext = function (next, form) {
        if (form.$dirty && $scope.viewCP === false) {
            if ($rootScope.caseplanID) {
                $http.put("/caseplan/" + $rootScope.caseplanID, $scope.caseplan).then(function (res) {
                    $scope.alertMessage('success', res.data);
                    form.$setPristine();
                    if (next === 4) {
                        $state.go('assessments.view_caseplan');
                    } else {
                        $scope.casePlanSection = $scope.casePlanSections[next];
                    }
                }, function (err) {
                    $scope.alertMessage('error', err.data);
                });
            } else {
                $http.post("/caseplan", $scope.caseplan).then(function (res) {
                    $rootScope.caseplanID = res.data.id;
                    $scope.alertMessage('success', res.data);
                    form.$setPristine();
                    $scope.casePlanSection = $scope.casePlanSections[next];
                }, function (err) {
                    $scope.alertMessage('error', err.data);
                    $scope.casePlanSection = $scope.casePlanSections[0];
                });
            }
        } else {
            if (next === 4) {
                $state.go('assessments.view_caseplan');
            } else {
                $scope.casePlanSection = $scope.casePlanSections[next];
            }
        }
    };

    $scope.casePlanBack = function (section) {
        $scope.casePlanSection = $scope.casePlanSections[section];
    };

    /*$scope.viewCP = true;*/
    $scope.otherDirectServicesisempty=false;
    $scope.getCaseplanByID = function (id, mode) {
        $scope.clearCasePlanID();
        $scope.viewCP = mode == 'view' ? true : false;
        // Return the $http promise so callers can chain and inspect server data
        return $http.get("/caseplan/" + id).then(function (res) {
            $scope.caseplan.timelineDate="";
            if (res.data.assignedTo && Object.keys(res.data.assignedTo).length === 0) {
                res.data.assignedTo = null;
            }
            $scope.caseplan = res.data;
            // Ensure followUpNotes is always an array for templates/controllers and normalize/dedupe
            $scope.caseplan.followUpNotes = Array.isArray(res.data.followUpNotes) ? res.data.followUpNotes : (res.data.followUpNotes || []);
            try { $scope._mergeFollowUpNotes($scope.caseplan, $scope.caseplan.followUpNotes); } catch (e) {}
            $rootScope.caseplanID = res.data._id;
            $scope.caseplan.age = $filter('age')($scope.caseplan.birthdate);
            $scope.caseplan.birthdate = $filter('dateFormat')($scope.caseplan.birthdate);
            $scope.caseplan.admitDate = $filter('dateFormat')($scope.caseplan.admitDate);
            $scope.caseplan.dischargeDate = $filter('dateFormat')($scope.caseplan.dischargeDate);
            $scope.caseplan.creationDate = $filter('dateFormat')($scope.caseplan.creationDate);
            $scope.caseplan.timeSpent=res.data.timeSpent;
            if(_.isEmpty($scope.caseplan.otherDirectServices)){
                $scope.otherDirectServicesisempty=true;
            }
            $scope.caseplan.directServices.forEach(function (serv) {
                $scope.idServices[serv] = true;
            });
            $scope.caseplan.sltNeeds.forEach(function (serv) {
                $scope.slNeed[serv] = true;
            });
            $scope.caseplanEdit = true;
            if (($scope.caseplan.followupLogs.length === 1) && (Object.keys($scope.caseplan.followupLogs[0]).length === 0)) {
                $scope.caseplan.followupLogs = [];
            }
            // Ensure related collections/grids are loaded so templates (including LINC one-page)
            // render their tables (action plans, goals, financial needs, follow-up notes)
            try {
                if ($rootScope.caseplanID) {
                    // load action plans
                    if (typeof $scope.getActionPlans === 'function') {
                        $scope.getActionPlans($rootScope.caseplanID);
                    }
                    // load goals
                    if (typeof $scope.getCasePlanGoals === 'function') {
                        $scope.getCasePlanGoals($rootScope.caseplanID);
                    }
                    // load financial needs
                    if (typeof $scope.getFinancialNeeds === 'function') {
                        $scope.getFinancialNeeds($rootScope.caseplanID);
                    }
                    // load follow-up logs (and followUpNotes if endpoint supports it)
                    if (typeof $scope.getFollowupLogs === 'function') {
                        $scope.getFollowupLogs($rootScope.caseplanID);
                    }
                    // defensive: if API returns followUpNotes inside caseplan doc, preserve them
                    if (!Array.isArray($scope.caseplan.followUpNotes)) {
                        $scope.caseplan.followUpNotes = $scope.caseplan.followUpNotes || [];
                    }
                }
            } catch (e) {
                if (console && console.error) console.error('Error loading caseplan related lists', e);
            }
            // Ensure the wrapper has a template URL selected before navigating so
            // `caseplan-wrapper.html` doesn't show the "Loading case plan..." stub.
            try {
                if (!$scope.caseplanTemplateUrl) {
                        if ($rootScope && $rootScope.user && $rootScope.user.client && (
                        $rootScope.user.client.clientID == '6033cd829a349d3909bb8ced' ||
                        $rootScope.user.client.clientID == '62010b10b84ad802600dcd18'
                         || $rootScope.user.client.clientID == '690df9f2f3380f3cf256f0a9'
                         ||$rootScope.user.client.clientID == '682da90d1ce74132461a2525'
                    )) {
                        $scope.caseplanTemplateUrl = 'views/view_caseplan_LINC.html';
                    } else if ($rootScope && $rootScope.user && $rootScope.user.client) {
                        $scope.caseplanTemplateUrl = 'views/participant_caseplan.html';
                    } else {
                        // best-effort: fall back to default; generateCasePlan will fetch /users/me if needed
                        $scope.caseplanTemplateUrl = 'views/participant_caseplan.html';
                    }
                }
            } catch (e) {}
            $state.go('assessments.participant_caseplan');
            // Return the original response so callers can inspect server data
            return res;
        }, function (err) {
            $scope.alertMessage('error', err.data);
        });
    };

    $scope.deleteCaseplan = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete Case Plan?", function (data) {
            if (data) {
                $http.delete('/caseplan/' + id).then(function (res) {
                    $scope.alertMessage('success', res.data);
                    $scope.dtInstanceCP.reloadData();
                    //$scope.getCaseplans();
                }, function (err) {
                    $scope.alertMessage('error', err.data);
                });
            }
        });
    };
    $scope.cancelGoal = function () {
        $scope.$broadcast('show-errors-reset');
        $scope.caseplan.goal = {};
        $scope.goalEdit = false;
        $scope.goalView = false;
        }

    $scope.cancelAction = function () {
        $scope.caseplan.actionPlan = {};
        $scope.actionPlanEdit = false;
        $scope.actionPlanView = false;
        $scope.caseplan.sltPlan = {};
        $scope.sltPlanEdit = false;
        $scope.sltPlanView = false;
        $scope.caseplan.financialNeed = {};
        $scope.finNeedEdit = false;
        $scope.finNeedView = false;
        $scope.caseplan.followupLog = {};
        $scope.logEdit = false;
        $scope.logView = false;
    };

    $scope.downloadCaseplan = function (id) {
        $http.get('caseplan/' + id + '/download').then(function (resp) {
            var downloadData = resp.data;
            var isLINC = ($rootScope && $rootScope.user && $rootScope.user.client && (
                $rootScope.user.client.clientID == '6033cd829a349d3909bb8ced' ||
                $rootScope.user.client.clientID == '62010b10b84ad802600dcd18'
                 || $rootScope.user.client.clientID == '690df9f2f3380f3cf256f0a9'
                 ||$rootScope.user.client.clientID == '682da90d1ce74132461a2525'
            ));

            // Helper that continues generative flow once we have the correct caseplan
            // shape (downloadData possibly merged with full caseplan data).
            var continueWithCaseplan = function (caseplanObj) {
                $scope.caseplan = caseplanObj;
                // For LINC clients, creationDate is preferred but not required for download.
                // Previously we blocked PDF generation if creationDate was missing.
                // Relax that rule: show a warning but continue so older records can be exported.
                if (isLINC && (!$scope.caseplan.creationDate || $scope.caseplan.creationDate === '')) {
                    /*toaster.pop({
                        type: 'warning',
                        body: 'Plan Creation Date is missing; the downloaded filename may be less descriptive.',
                        showCloseButton: true,
                        timeout: 5000
                    });*/
                    // continue to generate the PDF even if creationDate is empty
                }
            function generatePdf() {
                var pdfContentsDefinition = {
                defaultStyle: {
                    fontSize: 11,
                },
                header: {text: '\nCase Plan\n\n', alignment: 'center', fontSize: 14, bold: true},
                footer: {text: "www.reentrysoftware.com", alignment: 'center'},
                content: [],
                pageBreakBefore: function (currentNode, followingNodesOnPage, nodesOnNextPage, previousNodesOnPage) {
                    if ((currentNode.headlineLevel == 1) && (currentNode.pageNumbers.length > 1)) {
                        return true;
                    }
                    return false;
                }
            };
            $scope.table = function (obj) {
                if (obj.length != 0) {
                    for (var i = 0; i < obj.length; i++) {
                        var actionTable =
                            {
                                table: {
                                    margin: [0, 15, 0, 15],
                                    widths: [140, 350],
                                    body: []
                                },

                                headlineLevel: 1
                            };

                        actionTable.table.widths.push(140);
                        var tablecolumn = [];
                        $.each(obj[i], function (k, v) {
                            var tableval =
                                {
                                    fillColor: '#dddddd',
                                    bold: true,
                                    text: k
                                };
                            tablecolumn.push(tableval);

                            tableval = {
                                text: v
                            };
                            tablecolumn.push(tableval);
                            actionTable.table.body.push(tablecolumn);
                            tablecolumn = [];
                        })
                        pdfContentsDefinition.content.push({text: '\n'});
                        pdfContentsDefinition.content.push(actionTable);
                    }
                } else {
                    var actionTable =
                        {
                            table: {
                                margin: [0, 15, 0, 15],
                                widths: [500],
                                body: []
                            },

                            headlineLevel: 1
                        };
                    var tablecolumn = [];
                    var tableval =
                        {
                            fillColor: '#dddddd',
                            bold: true,
                            text: 'No data available in table',
                            alignment: 'center'
                        };
                    tablecolumn.push(tableval);
                    actionTable.table.body.push(tablecolumn);
                    pdfContentsDefinition.content.push({text: '\n'});
                    pdfContentsDefinition.content.push(actionTable);
                }
            }
            var clientdata = [
                {text: '\n'},
                {
                    table:
                        {
                            widths: ['*', 20, '*', '*', 20, '*'],
                            body: [
                                [
                                    {
                                        bold: true,
                                        text: 'Client Name'
                                    },
                                    {
                                        text: ':'
                                    },
                                    {
                                        text: $scope.caseplan.participantName,
                                        color: 'blue'
                                    },
                                    {
                                        bold: true,
                                        text: 'Client ID Number'
                                    },
                                    {
                                        text: ':'
                                    },
                                    {
                                        text: $scope.caseplan.participantIDNumber,
                                        color: 'blue'
                                    },

                                ],
                                [
                                    {
                                        bold: true,
                                        text: 'Birth Date'
                                    },
                                    {
                                        text: ':'
                                    },
                                    {
                                        text: $filter('dateFormat')($scope.caseplan.birthdate),
                                        color: 'blue'
                                    },
                                    {
                                        bold: true,
                                        text: 'Admit Date'
                                    },
                                    {
                                        text: ':'
                                    },
                                    {
                                        text: $filter('dateFormat')($scope.caseplan.admitDate),
                                        color: 'blue'
                                    },

                                ],
                                [
                                    {
                                        bold: true,
                                        text: 'Discharge Date'
                                    },
                                    {
                                        text: ':'
                                    },
                                    {
                                        text: $filter('dateFormat')($scope.caseplan.dischargeDate) + '',
                                        color: 'blue'
                                    },
                                    {
                                        bold: true,
                                        text: 'Assigned'
                                    },
                                    {
                                        text: ':'
                                    },
                                    {
                                        text: $scope.caseplan.assignedTo + '',
                                        color: 'blue'
                                    }

                                ],

                                [
                                    {
                                        bold: true,
                                        text: 'Plan Creation Date'
                                    },
                                    {
                                        text: ':'
                                    },
                                    {
                                        text: $filter('dateFormat')($scope.caseplan.creationDate),
                                        color: 'blue'
                                    },
                                    {
                                        bold: true,
                                        text: ''
                                    },
                                    {
                                        text: ''
                                    },
                                    {
                                        text: ''
                                    }
                                ]
                            ]
                        },
                    layout: 'noBorders'
                },
                {text: '\n'},
            ];

            pdfContentsDefinition.content.push(clientdata);

            // For LINC clients we need a different ordering and to omit several sections
            var immediateData = [
                {text: '\n'},
                {text: 'Immediate Direct Services Requirements', style: 'header', bold: 'true', fontSize: 12},
                {text: $scope.caseplan.directServices.join(', ')},
                {text: '\n'},
            ];

            var otherImmediateData = [
                {text: 'Other Immediate Direct Services Requirements', style: 'header', bold: 'true', fontSize: 12},
                {text: $scope.caseplan.otherDirectServices.join(', ')},
                {text: '\n'},
            ];

            var GoalData = [
                {text: 'Goals', style: 'header', bold: 'true', fontSize: 12},
            ];

            var actionData = [
                {text: '\n'},
                {text: 'Action Plans', style: 'header', bold: 'true', fontSize: 12},
            ];

            var strengthData = [
                {
                    text: '\n Strength Analysis Statement',
                    style: 'header',
                    bold: 'true',
                    fontSize: 12
                },
                {text: '\n'},
                {text: 'Comments', style: 'header', bold: 'true', fontSize: 12},
                {text: $scope.caseplan.sasComments},
                {text: '\n'},
                {text: 'Client Identified Concerns', style: 'header', bold: 'true', fontSize: 12}
            ];

            var cictable = [{
                "Concerns": $scope.caseplan.cicConcerns,
                "Response": $scope.caseplan.cicResponse
            }];

            // Apply ordering and exclusions for LINC clients only
            if (isLINC) {
                // 1) Strength Analysis, Comments, Client Identified Concerns
                pdfContentsDefinition.content.push(strengthData);
                $scope.table(cictable);

                // 2) Immediate Direct Services (after strength/comments/concerns)
                pdfContentsDefinition.content.push(immediateData);
                pdfContentsDefinition.content.push(otherImmediateData);

                // 3) Goals and Action Plans
                pdfContentsDefinition.content.push(GoalData);
                $scope.table($scope.caseplan.cplanGoals);
                pdfContentsDefinition.content.push(actionData);
                // For LINC clients remove Follow up date and Follow up Notes columns from action table
                // Replace actiontable Need values (which may be goal IDs) with
                // human-friendly goal descriptions when possible. This attempts
                // multiple strategies for turning stored ObjectIds or nested id
                // objects into comparable strings.
                var sanitizedActionTable = (function () {
                    var goals = ($scope.caseplan && Array.isArray($scope.caseplan._goalsForLookup)) ? $scope.caseplan._goalsForLookup : (($scope.caseplan && Array.isArray($scope.caseplan.cplanGoals)) ? $scope.caseplan.cplanGoals : []);

                    function idToString(x) {
                        if (x === null || x === undefined) return '';
                        if (typeof x === 'string') return x;
                        try {
                            if (typeof x === 'object') {
                                if (x.$oid) return '' + x.$oid;
                                if (x['$id']) return '' + x['$id'];
                                if (x._id) return '' + x._id;
                                if (x.id) return '' + x.id;
                                // Some Mongo ObjectId objects stringify to their hex value
                                var s = x.toString();
                                if (s && s !== '[object Object]') return s;
                            }
                        } catch (e) {
                        }
                        return '' + x;
                    }

                    return ($scope.caseplan.actiontable || []).map(function (r) {
                        if (!r || typeof r !== 'object') return r;
                        var out = {};
                        Object.keys(r).forEach(function (k) {
                            if (k === 'Follow up date' || k === 'Follow up Notes') return;
                            var val = r[k];
                            if (k === 'Need' && goals.length > 0) {
                                try {
                                    var valId = idToString(val).trim();
                                    var found = null;
                                    for (var i = 0; i < goals.length; i++) {
                                        var g = goals[i] || {};
                                        var gGoalId = idToString(g.goalID || g._id || g.id || '').trim();
                                        var gAlt = idToString(g._id || g.goalID || g.id || '').trim();
                                        if (gGoalId && (gGoalId === valId || gAlt === valId)) {
                                            found = g; break;
                                        }
                                        // Also compare against stored goalDesc in case Need already
                                        // contains the description and formatting differs slightly
                                        if (g.goalDesc && idToString(g.goalDesc).trim() === valId) {
                                            found = g; break;
                                        }
                                    }
                                    if (found && (found.goalDesc || found.goalDescription)) {
                                        val = found.goalDesc || found.goalDescription;
                                    }
                                } catch (e) {
                                    // ignore and leave val as-is
                                }
                            }
                            out[k] = val;
                        });
                        return out;
                    });
                })();

                $scope.table(sanitizedActionTable);

                // NOTE: For LINC omit Short/Long Term Need Interventions and S/L Term Plans entirely
            } else {
                // original ordering for non-LINC
                pdfContentsDefinition.content.push(immediateData);
                pdfContentsDefinition.content.push(otherImmediateData);

                pdfContentsDefinition.content.push(GoalData);
                $scope.table($scope.caseplan.cplanGoals);

                pdfContentsDefinition.content.push(actionData);
                $scope.table($scope.caseplan.actiontable);

                var shortData = [
                    {
                        text: '\n Short/Long Term Need Interventions',
                        style: 'header',
                        bold: 'true',
                        fontSize: 12
                    },
                    {text: $scope.caseplan.sltNeeds.join(', ')},
                    {text: '\n'},
                    {text: 'S/L Term Plans', style: 'header', bold: 'true', fontSize: 12},
                ];
                pdfContentsDefinition.content.push(shortData);
                $scope.table($scope.caseplan.sltable);

                // then the strength block
                pdfContentsDefinition.content.push(strengthData);
                $scope.table(cictable);
            }
            // Build the budget block but for LINC we will insert it after Follow-Up Notes and Release Plan
            var budget = [
                {text: '\n'},
                {
                    text: 'Budget Requirements', style: 'header', bold: 'true', fontSize: 12
                },
                {text: 'Do areas of this case plan require financial support ?:' + (($scope.caseplan.financialtable && $scope.caseplan.financialtable.length != 0) ? ' Yes' : ' No')},
                {text: '\nFinancial Support Needs', style: 'header', bold: 'true', fontSize: 12},
            ];
            // For non-LINC clients keep original placement (push now). For LINC we'll push the budget later.
            if (!isLINC) {
                pdfContentsDefinition.content.push(budget);
                $scope.table($scope.caseplan.financialtable);
            }

            // Defensive fallback: some server responses may include `followupLogs` but not the
            // pre-mapped `followuptable`. If that's the case, map `followupLogs` into the
            // expected `followuptable` shape so the PDF renderer can print it for non-LINC clients.
            if (!isLINC) {
                try {
                    var hasFollowupTable = Array.isArray($scope.caseplan.followuptable) && $scope.caseplan.followuptable.length > 0;
                    var hasFollowupLogs = Array.isArray($scope.caseplan.followupLogs) && $scope.caseplan.followupLogs.length > 0;
                    if (!hasFollowupTable && hasFollowupLogs) {
                        $scope.caseplan.followuptable = $scope.caseplan.followupLogs.map(function (l) {
                            // Format date as MM-dd-yyyy hh:mm:ss AM/PM to match other displays
                            var dateStr = '';
                            try { dateStr = l && (l.date || l.Date) ? $filter('date')(l.date || l.Date, 'MM-dd-yyyy hh:mm:ss a') : ''; } catch (e) { dateStr = (l && (l.date || l.Date)) ? String(l.date || l.Date) : ''; }
                            var userStr = '';
                            try {
                                if (l && l.user) {
                                    if (typeof l.user === 'string') userStr = l.user;
                                    else userStr = ((l.user.firstName || '') + ' ' + (l.user.lastName || '')).trim();
                                }
                            } catch (e) { userStr = '' }
                            return {
                                'Date': dateStr,
                                'User': userStr,
                                'Reason': l.reason || '',
                                'Action': l.action || ''
                            };
                        });
                    }
                } catch (e) {
                    // ignore and continue
                }
            }

            // Insert Follow-Up Notes before Release Plan (for LINC)
            // NOTE: server sometimes uses different property naming; accept either `followUpNotes` or `followupNotes`.
            var notes = $scope.caseplan.followUpNotes || $scope.caseplan.followupNotes || [];
            // (Debug instrumentation removed) follow-up notes are used directly below.
            if (isLINC && Array.isArray(notes) && notes.length > 0) {
                pdfContentsDefinition.content.push({text: '\nFollow-Up Notes', style: 'header', bold: true, fontSize: 12});
                var notesTable = {
                    table: {
                        headerRows: 1,
                        widths: [100, 150, '*'],
                        body: []
                    }
                };
                // Reordered columns for PDF: Note, By, Date & Time
                notesTable.table.body.push([
                    {text: 'Note', bold: true, fillColor: '#dddddd'},
                    {text: 'By', bold: true, fillColor: '#dddddd'},
                    {text: 'Date & Time', bold: true, fillColor: '#dddddd'}
                ]);
                notes.forEach(function(n){
                    // Defensive accessors in case server returned minimal fields
                    // Use full datetime format: MM-dd-yyyy hh:mm:ss AM/PM
                    var d = n && (n.createdAt || n.date) ? $filter('date')(n.createdAt || n.date, 'MM-dd-yyyy hh:mm:ss a') : '';
                    var by = (n && (n.createdBy || n.by)) ? (n.createdBy || n.by) : '';
                    var noteText = (n && (n.note || n.text)) ? (n.note || n.text) : '';
                    // Push in same order as header: Note, By, Date
                    notesTable.table.body.push([
                        {text: noteText},
                        {text: by},
                        {text: d}
                    ]);
                });
                pdfContentsDefinition.content.push(notesTable);
            }

            // Release Plan and Outcome Statement (exclude Follow-Up Log for LINC)
            var followupData = [
                {
                    text: '\n Release Plan and Outcome Statement',
                    style: 'header',
                    bold: 'true',
                    fontSize: 12
                },
                {text: '\n'},
                {text: 'Comments', style: 'header', bold: 'true', fontSize: 12},
                {text: $scope.caseplan.rpoComments},
                {text: '\n'},
            ];
            pdfContentsDefinition.content.push(followupData);
            // For non-LINC clients include the Follow-Up Log table
            if (!isLINC) {
                // Add a visible heading for the Follow-Up Log when data exists. Previously
                // the table was printed without a title which made the section unclear.
                var hasFollowupTable = Array.isArray($scope.caseplan.followuptable) && $scope.caseplan.followuptable.length > 0;
                var hasFollowupLogs = Array.isArray($scope.caseplan.followupLogs) && $scope.caseplan.followupLogs.length > 0;
                if (hasFollowupTable || hasFollowupLogs) {
                    pdfContentsDefinition.content.push({text: '\nFollow-Up Log', style: 'header', bold: true, fontSize: 12});
                }
                $scope.table($scope.caseplan.followuptable);
            }

            // For LINC clients: after Follow-Up Notes + Release Plan, insert Budget Requirements here
            if (isLINC) {
                // insert the budget block we built earlier
                pdfContentsDefinition.content.push(budget);
                $scope.table($scope.caseplan.financialtable);
            }

            // (Deprecated duplicate block removed) follow-up notes already rendered above.
            // Filename rules:
            // - If Plan Creation Date is available, use `caseplan_{yyyy-MM-dd}.pdf` (e.g. caseplan_2025-02-06.pdf)
            // - If Creation Date is missing, use `caseplan.pdf`
            var filename = 'caseplan.pdf';
            try {
                if ($scope.caseplan && $scope.caseplan.creationDate) {
                    var cdate = $filter('date')($scope.caseplan.creationDate, 'yyyy-MM-dd');
                    if (cdate) filename = 'caseplan_' + cdate + '.pdf';
                }
            } catch (e) {
                // fallback to generic name
                filename = 'caseplan.pdf';
            }

            pdfMake.createPdf(pdfContentsDefinition).download(filename);
            }

            // Ensure follow-up logs are available for non-LINC clients. Some server
            // responses omit `followuptable` and `followupLogs` from the download
            // endpoint; in that case request them separately and then generate PDF.
            try {
                if (!isLINC) {
                    var hasFollowupTable = Array.isArray($scope.caseplan.followuptable) && $scope.caseplan.followuptable.length > 0;
                    var hasFollowupLogs = Array.isArray($scope.caseplan.followupLogs) && $scope.caseplan.followupLogs.length > 0;
                    if (!hasFollowupTable && !hasFollowupLogs) {
                        // fetch followup logs separately and then generate PDF
                        $http.get('/caseplan/followuplogs/' + id).then(function (resLogs) {
                            try {
                                $scope.caseplan.followupLogs = resLogs.data.followupLogs || [];
                            } catch (e) {
                                $scope.caseplan.followupLogs = [];
                            }
                            generatePdf();
                        }, function () {
                            // on error just generate PDF without followup logs
                            generatePdf();
                        });
                    } else {
                        generatePdf();
                    }
                } else {
                    generatePdf();
                }
            } catch (e) {
                // fallback: try to generate PDF regardless
                generatePdf();
            }
        };

            // Decide if we need to fetch the full caseplan (non-download API) to
            // get richer goal IDs/descriptions used by the on-screen UI. Some
            // `download` responses include only simplified `cplanGoals` (e.g.
            // with capitalized fields) which prevents mapping goal IDs to
            // descriptions. If actiontable Needs look like ObjectIds and the
            // provided cplanGoals lack identifiable id fields, fetch the full
            // caseplan and merge its goals/actiondata, then continue.
        try {
            var needRefresh = false;
            var at = Array.isArray(downloadData.actiontable) ? downloadData.actiontable : [];
            var cg = Array.isArray(downloadData.cplanGoals) ? downloadData.cplanGoals : [];
            if (at.length > 0) {
                // detect hex-id like values in Need column
                var looksLikeId = function (v) { return (typeof v === 'string' && /^[0-9a-fA-F]{24}$/.test(v)); };
                var anyNeedId = at.some(function (r) { return r && looksLikeId(r.Need); });
                var goalsHaveIds = cg.some(function (g) {
                    if (!g || typeof g !== 'object') return false;
                    return (g.goalID || g._id || g.id || g.goalId);
                });
                if (anyNeedId && !goalsHaveIds) needRefresh = true;
            }
            if (needRefresh) {
                $http.get('/caseplan/' + id).then(function (fullRes) {
                    try {
                        var merged = angular.copy(downloadData || {});
                        // Keep the downloadData's cplanGoals (preserve visual layout),
                        // but store the richer goals separately for id->description
                        // lookups so we don't change the displayed goals table.
                        merged._goalsForLookup = fullRes.data.cplanGoals || merged._goalsForLookup;
                        // Use full actiontable for mapping only if provided, but do not
                        // overwrite the visual actiontable from the download payload.
                        merged._actiontableForLookup = fullRes.data.actiontable || merged._actiontableForLookup;
                        continueWithCaseplan(merged);
                    } catch (e) {
                        continueWithCaseplan(downloadData);
                    }
                }, function () {
                    continueWithCaseplan(downloadData);
                });
            } else {
                continueWithCaseplan(downloadData);
            }
        } catch (e) {
            continueWithCaseplan(downloadData);
        }
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: 'Something went wrong! Try again.',
                showCloseButton: true,
                timeout: 5000
            });
        });
    };

    //Case plan ends here

    $scope.alertMessage = function (type, data) {
        toaster.pop({
            type: type,
            body: (data.message) ? data.message : (type === 'error') ? 'Something went wrong.' : 'Operation success!',
            showCloseButton: true,
            timeout: 2000
        });
    };

    //Pdf page size and type

    $scope.setPDFOrientation = function (orient) {
        $scope.pdfOrientation = orient;
    };
    $scope.setPDFPageSize = function (size) {
        $scope.pdfSize = size;
    };

    $scope.printPdf = function (contentInfo, heading) {
        $scope.sortProperties = function (obj, sortedBy, isNumericSort, reverse) {
            sortedBy = sortedBy || 1; // by default first key
            isNumericSort = isNumericSort || false; // by default text sort
            reverse = reverse || false; // by default no reverse
            var reversed = (reverse) ? -1 : 1;
            var sortable = [];
            for (var key in obj) {
                if (obj.hasOwnProperty(key)) {
                    sortable.push([key, obj[key]]);
                }
            }
            if (isNumericSort) {
                sortable.sort(function (a, b) {
                    return reversed * (a[1][sortedBy] - b[1][sortedBy]);
                });
            } else {
                sortable.sort(function (a, b) {
                    var x = a[1][sortedBy].toLowerCase(),
                        y = b[1][sortedBy].toLowerCase();
                    return x < y ? reversed * -1 : x > y ? reversed : 0;
                });
            }
            return sortable; // array in format [ [ key1, val1 ], [ key2, val2 ], ... ]
        };
        var sortedArray = $scope.sortProperties(contentInfo, 'order', true, false);
        var contentInfo = {};
        for (var i = 0; i < sortedArray.length; i++) {
            var key = sortedArray[i][0];
            var value = sortedArray[i][1];
            contentInfo[key] = value;
        }
        var pdfContentsDefinition = {
            defaultStyle: {
                fontSize: 11,
                columnGap: 10
            },
            pageSize: ($scope.pdfSize) ? $scope.pdfSize : 'A4',
            pageOrientation: ($scope.pdfOrientation) ? $scope.pdfOrientation : 'portrait',
            header: {text: '\n' + 'Client Summary' + '\n\n', alignment: 'center', fontSize: 14, bold: true},
            footer: {text: "www.reentrysoftware.com", alignment: 'center'},
            content: [],
            pageBreakBefore: function (currentNode, followingNodesOnPage, nodesOnNextPage, previousNodesOnPage) {
                if ((currentNode.headlineLevel == 1) && (currentNode.pageNumbers.length > 1)) {
                    return true;
                }
                return false;
            }
        };
        pdfContentsDefinition.content.push({
            text: 'Name:' + $scope.prcntSmryInfo.firstname + ' ' + $scope.prcntSmryInfo.lastname,
            fontSize: 12,
            bold: true
        });
        pdfContentsDefinition.content.push({text: '\n'});
        var clientdetails = {
            columns: [
                {
                    image: 'data:image/jpeg;base64,' + $scope.prcntSmryInfo.photo,
                    width: 100, height: 120
                },
                {
                    text: 'State/ Federal ID : ' + $scope.prcntSmryInfo.state_federal +
                        '\nBirth Date : ' + $filter('dateFormat')($scope.prcntSmryInfo.birthdate) +
                        '\nAdmit Date: ' + $filter('dateFormat')($scope.prcntSmryInfo.admitDate) +
                        '\nDischarge Date: ' + $filter('dateFormat')($scope.prcntSmryInfo.dischargeDate) +
                        '\nActive ' + $filter('dateFormat')($scope.prcntSmryInfo.statusChangeDate)
                },
                {
                    text: 'Email : ' + $scope.prcntSmryInfo.email +
                        '\nPhone : ' + $scope.prcntSmryInfo.phoneNum +
                        '\nUpdated On : ' + $filter('date')($scope.prcntSmryInfo.updated, 'MM-dd-yyyy hh:mm a') +
                        '\nUpdated By : ' + $scope.prcntSmryInfo.userFirstName + $scope.prcntSmryInfo.userlastName
                }
            ]
        };
        pdfContentsDefinition.content.push(clientdetails);
        pdfContentsDefinition.content.push({text: '\n'});
        pdfContentsDefinition.content.push({text: heading, fontSize: 12, bold: true});
        pdfContentsDefinition.content.push({text: '\n'});
        if (!contentInfo.style) {
            _.forEach(contentInfo, function (value1, key) {
                var dd = {
                    table: {
                        headerRows: 1,
                        widths: ['*'],
                        body: [],
                    },
                    headlineLevel: 1,
                    layout: {
                        hLineWidth: function (i, node) {
                            return (i === 0 || i === node.table.body.length) ? 1 : 0;
                        },
                        vLineWidth: function (i, node) {
                            return (i === 0 || i === node.table.widths.length) ? 1 : 0;
                        },
                        hLineColor: function (i, node) {
                            return (i === 0 || i === node.table.body.length) ? '#734993' : 'gray';
                        },
                        vLineColor: function (i, node) {
                            return (i === 0 || i === node.table.widths.length) ? '#734993' : 'gray';
                        },
                    }
                };
                if (value1.heading) {
                    dd.table.body.push([{
                        text: value1.heading,
                        style: {fillColor: '#734993', color: 'white', bold: true,},
                        alignment: 'center'
                    }]);
                    _.forEach(value1["TH"], function (column, index) {
                        if (_.isArray(column)) {
                            var dd2 = {
                                table: {
                                    headerRows: 1,
                                    widths: ['*'],
                                    body: [],
                                }
                            }
                            var tablecolumn = [];
                            for (var i = 1; i < column.length; i++) {
                                tablecolumn.push({text: column[i]});
                                dd2.table.widths.push('*');
                            }
                            dd2.table.body.push(tablecolumn);
                            tablecolumn = [];
                            if (!_.isEmpty(value1[key][column[0]])) {
                                _.forEach(value1[key][column[0]], function (tdata) {
                                    _.forEach(tdata, function (data) {
                                        tablecolumn.push({text: data || ''});
                                    });
                                    dd2.table.body.push(tablecolumn);
                                    tablecolumn = [];
                                });
                            }
                            dd.table.body.push([dd2]);
                        } else {
                            if (column.indexOf('Subheading') == -1) {
                                if (_.isArray(value1[key][column])) {
                                    dd.table.body.push([{text: column + '  :  ' + (value1[key][column].join(', ') || '')}]);
                                } else {
                                    dd.table.body.push([{text: column + '  :  ' + (value1[key][column] || '')}]);
                                }
                            } else {
                                dd.table.body.push([{text: column.replace('Subheading ', '') || ''}]);
                            }
                        }
                    })
                    pdfContentsDefinition.content.push(dd);
                    pdfContentsDefinition.content.push({text: '\n'});
                }
            });
        } else {
            $scope.ParticipantTable = function (contentInfo) {
                var dd2 = {
                    table: {
                        headerRows: 1,
                        widths: [],
                        heights: [15],
                        body: []
                    }
                }
                var tablecolumn = [];
                for (var i = 0; i < contentInfo.TH.length; i++) {
                    tablecolumn.push({text: contentInfo.TH[i], bold: true, fillColor: '#dddddd'});
                    dd2.table.widths.push('*');
                }
                dd2.table.body.push(tablecolumn);
                if (!_.isEmpty(contentInfo[contentInfo.name])) {
                    _.forEach(contentInfo[contentInfo.name], function (tdata) {
                        tablecolumn = [];
                        _.forEach(contentInfo.TH, function (data) {
                            if (_.isArray(tdata[data])) {
                                tablecolumn.push({text: tdata[data].join(', ') || ''});
                            } else if(data.indexOf('Assessment Type') > -1) {
                                tablecolumn.push({text: $filter('getAssessmentType')(tdata[data]) || ''});
                            }/*else if ((data.indexOf('Type') > -1) || (data.indexOf('Service Type') < -1)) {
                                tablecolumn.push({text: $filter('getAssessmentType')(tdata[data]) || ''});
                            }*/else if ((data.indexOf('Archive') > -1)) {
                                tablecolumn.push({text: tdata[data] ? 'Yes' : 'No'});
                            } else {
                                if (data == 'Case Notes' && tdata[data] == '') {
                                    tablecolumn.push({
                                        text: 'View Case Notes',
                                        decoration: 'underline',
                                        fillColor: '#1ab394'
                                    });
                                } else if ((data.indexOf('Cost') > -1) || (data.indexOf('Amount') > -1)) {
                                    tablecolumn.push({text: $filter('currencyFormat')(tdata[data]) || ''});
                                } else if ((data.indexOf('No of') > -1)) {
                                    tablecolumn.push({text: tdata[data]});
                                } else {
                                    tablecolumn.push({text: tdata[data] || ''});
                                }
                            }
                        });
                        dd2.table.body.push(tablecolumn);
                    });
                } else {
                    tablecolumn = [];
                    tablecolumn.push({
                        text: 'No data available in table',
                        colSpan: contentInfo.TH.length,
                        alignment: 'center'
                    });
                    for (var i = 0; i < contentInfo.TH.length - 1; i++) {
                        tablecolumn.push({});
                    }
                    dd2.table.body.push(tablecolumn);
                }
                pdfContentsDefinition.content.push(dd2);
                pdfContentsDefinition.content.push({text: '\n'});
            }
            if (contentInfo.heading == 'Client invesment' || contentInfo.heading == 'Programming') {
                if (contentInfo.heading == 'Client invesment') {
                    pdfContentsDefinition.content.push({text: 'From Program Assignments:' + $filter('currencyFormat')(contentInfo.title.asgmtCosts)});
                    pdfContentsDefinition.content.push({text: 'From Additional Contacts & Reviews:' + $filter('currencyFormat')(contentInfo.title.clntCnctCosts)});
                    pdfContentsDefinition.content.push({text: 'Total Investment:' + $filter('currencyFormat')(contentInfo.title.totInvestments)});
                    pdfContentsDefinition.content.push({text: '\n'});
                }
                var sortedArray = $scope.sortProperties(contentInfo.result, 'order', true, false);
                var contentInfo = {};
                for (var i = 0; i < sortedArray.length; i++) {
                    var key = sortedArray[i][0];
                    var value = sortedArray[i][1];
                    contentInfo[key] = value;
                }
                _.forEach(contentInfo, function (tdata) {
                    if (tdata.order && !tdata.style) {
                        pdfContentsDefinition.content.push({text: tdata.heading, fontSize: 12, bold: true});
                        $scope.ParticipantTable(tdata);
                    } else {
                        pdfContentsDefinition.content.push({text: tdata.heading, fontSize: 12, bold: true});
                        var invesmenttable = {
                            style: {alignment: 'right',},
                            table: {
                                widths: [200, '*', '*'],
                                headerRows: 1,
                                body: [
                                    ['\n', '', ''],
                                    ['', 'Total Investment :', $filter('currencyFormat')($scope.prcntClntInvstmnt.totInvestments)],
                                    ['', 'Total Client Contributions :', $filter('currencyFormat')(tdata.netInves[0].totParticipantCost)],
                                    ['', 'Net Investment :', $filter('currencyFormat')($scope.prcntClntInvstmnt.totInvestments - tdata.netInves[0].totParticipantCost)],
                                    ['\n', '', ''],
                                ],
                                headlineLevel: 1,
                            },
                            layout: {
                                hLineWidth: function (i, node) {
                                    return (i === 0 || i === node.table.body.length) ? 2 : 0;
                                },
                                vLineWidth: function (i, node) {
                                    return (i === 0 || i === node.table.widths.length) ? 2 : 0;
                                },
                                hLineColor: function (i, node) {
                                    return (i === 0 || i === node.table.body.length) ? 'black' : 'gray';
                                },
                                vLineColor: function (i, node) {
                                    return (i === 0 || i === node.table.widths.length) ? 'black' : 'gray';
                                }
                            }
                        }
                        pdfContentsDefinition.content.push(invesmenttable);
                    }
                });
            } else {
                $scope.ParticipantTable(contentInfo);
            }
        }
        pdfMake.createPdf(pdfContentsDefinition).download('clientSummary'.split('-')[0] + '.pdf');
    }

    $scope.generatePdf = function (contentInfo, heading) {
        var pdfContentsDefinition = {
            defaultStyle: {
                fontSize: 11,
                columnGap: 10
            },
            header: {text: '\n' + heading + '\n\n', alignment: 'center', fontSize: 14, bold: true},
            footer: {text: "www.reentrysoftware.com", alignment: 'center'},
            content: [],
            pageBreakBefore: function (currentNode, followingNodesOnPage, nodesOnNextPage, previousNodesOnPage) {
                if ((currentNode.headlineLevel == 1) && (currentNode.pageNumbers.length > 1)) {
                    return true;
                }
                return false;
            }
        };

        var totalContents = document.querySelectorAll("[name^=" + contentInfo + '-' + "]");
        _.forEach(totalContents, function (node) {
            var childNodeAttributeName = node.getAttribute('name');
            if (childNodeAttributeName.indexOf('chart') > -1) {
                _.forEach(node.querySelectorAll("svg"), function (chartNode) {
                    var canvas = document.createElement('canvas');
                    var canvasIE = document.createElement('canvas');
                    var context = canvas.getContext('2d');

                    var DOMURL = window.URL || window.webkitURL || window;
                    var data = (new XMLSerializer()).serializeToString(chartNode);
                    canvg(canvas, data);
                    var svgBlob = new Blob([data], {
                        type: 'image/svg+xml;charset=utf-8'
                    });

                    var url = DOMURL.createObjectURL(svgBlob);

                    var dataUrl = canvas.toDataURL('image/jpeg');

                    if (childNodeAttributeName.indexOf('bar') > -1) {
                        pdfContentsDefinition.content.push({
                            image: dataUrl,
                            width: 500,
                            height: 290,
                            alignment: 'left',
                            headlineLevel: 1
                        })
                    } else if (childNodeAttributeName.indexOf('gauge') > -1) {
                        pdfContentsDefinition.content.push({
                            image: dataUrl,
                            width: 600,
                            height: 250,
                            alignment: 'center',
                            headlineLevel: 1
                        })
                    } else {
                        pdfContentsDefinition.content.push({
                            image: dataUrl,
                            width: 750,
                            height: 280,
                            alignment: 'center',
                            headlineLevel: 1
                        })
                    }
                })
            } else if (childNodeAttributeName.indexOf('table') > -1) {
                _.forEach(node.querySelectorAll("table"), function (columnNode, index) {
                    var headingSub = node.querySelectorAll('h4')[index];
                    if (headingSub && headingSub.textContent.trim()) {
                        pdfContentsDefinition.content.push({
                            text: headingSub.textContent.trim() + '\n\n',
                            bold: true,
                            fontSize: 12
                        });
                    }
                    var tempTableObj = {
                        table: {
                            margin: [0, 15, 0, 15],
                            widths: [],
                            heights: [15],
                            body: []
                        },
                        headlineLevel: 1
                    };
                    var tempColumns = [];
                    _.forEach(columnNode.querySelectorAll('thead th'), function (thNode) {
                        if (thNode.textContent.trim()) {
                            tempColumns.push({
                                text: thNode.textContent.trim(),
                                fillColor: thNode.style.backgroundColor,
                                bold: true
                            });
                            tempTableObj.table.widths.push('*');
                        }
                    });
                    tempTableObj.table.body.push(tempColumns);
                    _.forEach(columnNode.querySelectorAll('tbody tr'), function (trNode) {
                        tempColumns = [];
                        _.forEach(trNode.querySelectorAll('td'), function (tdNode) {
                            if (tdNode.textContent.trim()) {
                                var textOptions = {
                                    text: tdNode.textContent.trim(),
                                    colSpan: tdNode.getAttribute('colspan')
                                };
                                tempColumns.push(textOptions);
                            }
                        });
                        tempTableObj.table.body.push(tempColumns);
                    });
                    pdfContentsDefinition.content.push(tempTableObj);
                    pdfContentsDefinition.content.push({text: '\n'});
                });
            } else if (childNodeAttributeName.indexOf('list') > -1) {
                var boldLetter = true;
                var listType;
                if (childNodeAttributeName.indexOf('special') > -1) {
                    boldLetter = false;
                    if (childNodeAttributeName.indexOf('msg') > -1) {
                        listType = "none";
                    }
                }
                if (node.querySelector('h4') || node.querySelector('label')) {
                    var headingSub = node.querySelector('h4') || node.querySelector('label');
                    var head = {text: headingSub.textContent.trim(), style: 'header', bold: true, fontSize: 12};
                    pdfContentsDefinition.content.push(head);
                }
                var lists = {
                    ul: []
                };
                _.forEach(node.childNodes, function (child) {
                    if (child.tagName == 'UL') {
                        var temp = {
                            ul: [],
                            headlineLevel: 1
                        }
                        _.forEach(child.childNodes, function (subChild) {
                            if (subChild.tagName == 'UL') {
                                _.forEach(subChild.childNodes, function (subChild1) {
                                    var tempSub = {
                                        ul: []
                                    };
                                    if (subChild1.tagName == 'LI') {
                                        if (subChild1.textContent) {
                                            tempSub.ul.push({text: subChild1.textContent.trim(), listType: 'circle'});
                                        }
                                    } else {
                                        var tempSub1 = {
                                            ul: []
                                        };
                                        _.forEach(subChild1.childNodes, function (subChild2) {
                                            if (subChild2.tagName == 'LI') {
                                                if (subChild1.textContent) {
                                                    tempSub1.ul.push({
                                                        text: subChild2.textContent.trim(),
                                                        listType: 'square'
                                                    });
                                                }
                                            }
                                        });
                                        tempSub.ul.push(tempSub1);
                                    }
                                    temp.ul.push(tempSub);
                                })
                                lists.ul.push(temp);
                                temp.ul.push({text: '\n', listType: 'none'});
                                temp = {
                                    ul: [],
                                    headlineLevel: 1
                                }
                            } else {
                                if (subChild.textContent.trim() && subChild.textContent.trim().indexOf('ngIf:') == -1) {
                                    if (boldLetter) {
                                        temp.ul.push({
                                            text: subChild.textContent.trim(),
                                            style: 'header',
                                            bold: boldLetter,
                                            listType: listType
                                        })
                                    } else {
                                        lists.ul.push({
                                            text: subChild.textContent.trim(),
                                            style: 'header',
                                            bold: boldLetter,
                                            listType: listType
                                        });
                                    }
                                }
                            }

                        })
                    }

                });
                pdfContentsDefinition.content.push(lists);
                pdfContentsDefinition.content.push({text: '\n'});
            } else if (childNodeAttributeName.indexOf('image') > -1) {
                if (node.querySelector('img')) {
                    var imgSrc = node.querySelector('img');
                    var img = {image: imgSrc.src.trim(), width: 50, height: 50};
                    pdfContentsDefinition.content.push(img);
                }
            } else {
                if (node.getAttribute('class') == 'row') {
                    var tempObj = {
                        columns: []
                    };
                    _.forEach(node.querySelectorAll("[class^='col-']"), function (columnNode) {
                        if (columnNode.textContent.trim()) {
                            tempObj.columns.push({text: columnNode.textContent.trim()});
                            if (node.querySelector("br")) {
                                tempObj.columns.push({text: '\n\n'});
                            }
                        }
                    });
                    _.forEach(node.querySelectorAll("[class^='color-box-center']"), function (columnNode, index) {
                        if (columnNode.textContent.trim()) {
                            tempObj.columns.push([
                                {
                                    canvas: [{
                                        type: 'rect',
                                        x: 1,
                                        y: 1,
                                        w: 15,
                                        h: 15,
                                        r: 0,
                                        lineColor: columnNode.firstElementChild.className.replace('color-box-', ''),
                                        color: columnNode.firstElementChild.className.replace('color-box-', '')
                                    }]
                                },
                                {
                                    text: '\n' + columnNode.textContent.trim() + '\n\n'
                                }
                            ]);
                        }
                    });
                    pdfContentsDefinition.content.push(tempObj);
                }
            }
        });
        pdfMake.createPdf(pdfContentsDefinition).download(contentInfo.split('-')[0] + '.pdf');
    };

    function isIEBrowser() {
        var ieBrowser;
        var ua = window.navigator.userAgent;
        var msie = ua.indexOf("MSIE ");

        if (msie > 0 || !!navigator.userAgent.match(/Trident.*rv\:11\./)) // Internet Explorer
        {
            ieBrowser = true;
        } else  //Other browser
        {
            // (debug log removed)
            ieBrowser = false;
        }

        return ieBrowser;
    };

    function deleteAssessment(id) {
        var assessmentID = id.split(',')[0];
        var assessmentType = id.split(',')[1];
        ConfirmOnDelete.confirm("Are you sure want to delete assessment?", function (data) {
            if (data) {
                if (assessmentType == "Final Measures") {
                    $http.delete('/participants/finalassessment/' + assessmentID).then(function (response) {
                        toaster.pop({
                            type: 'success',
                            body: 'Assessment deleted successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        vm.dtInstanceASS.reloadData();
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: err.data.message || 'Something went wrong.',
                            showCloseButton: true,
                            timeout: 3000
                        });
                    });
                } else {
                    $http.delete('/participants/assessment/' + assessmentID).then(function (response) {
                        toaster.pop({
                            type: 'success',
                            body: 'Assessment deleted successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        vm.dtInstanceASS.reloadData();
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: err.data.message || 'Something went wrong.',
                            showCloseButton: true,
                            timeout: 3000
                        });
                    });
                }
            }
        });
    };

    function archiveAssessmentByID(id) {
        if(id){
            updateArchiveAssessmentService.updateArchive({"assessmentID":id.split(',')[0], "assessmentType": id.split(',')[1], "archive": 'true'}).then(function (res) {
                toaster.pop({
                    type: 'success',
                    body: res.data.message,
                    showCloseButton: true,
                    timeout: 3000
                });
                vm.dtInstanceASS.reloadData();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Something went wrong',
                    showCloseButton: true,
                    timeout: 3000
                });
            });
        }
    }

    //Individualized Service Plan
    $scope.gotoIndServicePlan = function () {
        $scope.resetIndServicePlan();
        $scope.addIndServicePlanSteps();
        $scope.formTabInd = true;
        //$state.go("assessments.ind_service_plan");
    }

    $scope.resetIndServicePlan = function () {
        $scope.indServicePlan = {
            page: 1,
            formAction: 'Initial',
            parentSkillDev: {
                steps: []
            },
            effectiveCoParent: {
                steps: []
            },
            employment: {
                steps: []
            },
            education: {
                steps: []
            },
            domesticViolence: {
                steps: []
            },
            childSupport: {
                steps: []
            }
        }
    }

    $scope.addIndServicePlanStep = function (type, index) {
        $scope.indServicePlanPS = "";
        $scope.indServicePlanPSIndex = index+1;
        if($scope.indServicePlanPSIndex < 4){
            $scope.indServicePlanPS = 30;
            if($scope.indServicePlanPSIndex === 0){
                $scope.indServicePlanPS = "30 Days-";
            } else if($scope.indServicePlanPSIndex === 1){
                $scope.indServicePlanPS = "60 Days-";
            } else if($scope.indServicePlanPSIndex === 2){
                $scope.indServicePlanPS = "90 Days-";
            } else if($scope.indServicePlanPSIndex === 3){
                $scope.indServicePlanPS = "180 Days-";
            }
            $scope.indServicePlan[type]["steps"].push({
                need: "",
                help: "",
                progress: $scope.indServicePlanPS
            });
        } else {
            alert('Only 4 steps allowed');
        }
    }

    $scope.addIndServicePlanSteps = function () {
        $scope.addIndServicePlanStep('parentSkillDev', -1);
        $scope.addIndServicePlanStep('effectiveCoParent', -1);
        $scope.addIndServicePlanStep('employment', -1);
        $scope.addIndServicePlanStep('education', -1);
        $scope.addIndServicePlanStep('domesticViolence', -1);
        $scope.addIndServicePlanStep('childSupport', -1);
    }

    $scope.resetIndServicePlan();
    $scope.addIndServicePlanSteps();

    $scope.removeIndServicePlanStep = function (type, index) {
        if (index) {
            $scope.indServicePlan[type]["steps"].splice(index, 1);
        } else {
            $scope.indServicePlan[type]["steps"][index] = {
                need: "",
                help: "",
                progress: "30 Days-"
            };
        }
    }

    $scope.addIndServicePlan = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
                $http.put("/serviceplan", $scope.indServicePlan).then(function (res) {
                    $scope.indServicePlan._id = res.data ? res.data._id : null
                    $scope.indServicePlan.page += 1;
                    $scope.alertMessage('success', res.data);
                    if ($scope.indServicePlan.page > 3) {
                        form.$setPristine();
                        form.$$parentForm.$setPristine();
                        $scope.formTabInd = false
                        //$state.go('assessments.view_ind_service_plan');
                    }
                }, function (err) {
                    $scope.alertMessage('error', err.data);
                })
        }
    }
    $scope.previousIndServicePlan = function () {
        $scope.indServicePlan.page -= 1;
    }

    $scope.nextIndServicePlan = function () {
        $scope.indServicePlan.page += 1;
    }

    $scope.cancelIndServicePlan = function () {
        $scope.formTabInd = false;
        //$state.go('assessments.view_ind_service_plan');
    }

    $scope.dtOptionsISP = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/serviceplan',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error: function (res) {

            }
        })
        .withOption('createdRow', function (row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {
                extend: 'csv', title: 'Individualized Service Plan',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Individualized Service Plan',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        })
        .withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, ]
        });

    $scope.dtColumnsISP = [
        DTColumnBuilder.newColumn(null).withTitle('Client Name').renderWith(function (data) {
            return data.participantName
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('State Federal ID').renderWith(function (data) {
            return data.state_federal
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Creation Date').renderWith(function (data) {
            return $filter('dateFormat')(data.created);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Updated Date').renderWith(function (data) {
            return $filter('dateFormat')(data.updated);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function (data) {
            var ngShow = (data.participantStatus) ? true : false;
            return '<button type="button" class="btn btn-default btn-circle" tooltip-placement="top" tooltip="View Individualized Service Plan" onclick="angular.element(this).scope().getIndServicePlan(this.value, \'view\')" value="' + data._id + '"><i class="glyphicon glyphicon-eye-open"></i></button>' +
                '<button type="button" class="btn btn-warning btn-circle" ng-show="' + ngShow + '" tooltip-placement="top" tooltip="Edit Individualized Service Plan" access="indserviceplan.write" onclick="angular.element(this).scope().getIndServicePlan(this.value, \'edit\')" value="' + data._id + '" ><i class="glyphicon glyphicon-edit"></i></button>' +
                '<button type="button" class="btn btn-primary btn-circle" tooltip-placement="top" tooltip="Download Individualized Service Plan" onclick="angular.element(this).scope().downloadIndServicePlan(this.value)" value="' + data._id + '"><i class="glyphicon glyphicon-download-alt"></i></button>' +
                '<button type="button" class="btn btn-danger btn-circle" tooltip-placement="top" tooltip="Delete Individualized Service Plan" access="indserviceplan.write" onclick="angular.element(this).scope().deleteIndServicePlan(this.value)" value="' + data._id + '"><i class="glyphicon glyphicon-remove"></i> </button>';
        })
    ];

    $scope.dtInstanceISP = {};
    $scope.dtInstanceISPCall = function (instance) {
        $scope.dtInstanceISP = instance;
    };

    $scope.getIndServicePlan = function (id, opt) {
        $http.get('/serviceplan/' + id).then(function (res) {
            $scope.indServicePlan = res.data;
            if($scope.indServicePlan.participantID){
                $scope.indServicePlan.participantIDNumber = res.data.participantID.participantIDNumber || "";
                $scope.indServicePlan.participantID = res.data.participantID._id || "";
            }
            if($scope.indServicePlan.parentSkillDev){
                if($scope.indServicePlan.parentSkillDev.toBeCompletedBy){
                    $scope.indServicePlan.parentSkillDev.toBeCompletedBy = $filter('dateFormat')($scope.indServicePlan.parentSkillDev.toBeCompletedBy);
                }
            }
            if($scope.indServicePlan.effectiveCoParent){
                if($scope.indServicePlan.effectiveCoParent.toBeCompletedBy){
                    $scope.indServicePlan.effectiveCoParent.toBeCompletedBy = $filter('dateFormat')($scope.indServicePlan.effectiveCoParent.toBeCompletedBy);
                }
            }
            if($scope.indServicePlan.employment){
                if($scope.indServicePlan.employment.toBeCompletedBy){
                    $scope.indServicePlan.employment.toBeCompletedBy = $filter('dateFormat')($scope.indServicePlan.employment.toBeCompletedBy);
                }
            }
            if($scope.indServicePlan.education){
                if($scope.indServicePlan.education.toBeCompletedBy){
                    $scope.indServicePlan.education.toBeCompletedBy = $filter('dateFormat')($scope.indServicePlan.education.toBeCompletedBy);
                }
            }
            if($scope.indServicePlan.domesticViolence){
                if($scope.indServicePlan.domesticViolence.toBeCompletedBy){
                    $scope.indServicePlan.domesticViolence.toBeCompletedBy = $filter('dateFormat')($scope.indServicePlan.domesticViolence.toBeCompletedBy);
                }
            }
            if(!$scope.indServicePlan.domesticViolence.steps.length){
                $scope.indServicePlan.domesticViolence.steps = [{help: "", need: "", progress: "30 Days-"}]
            }
            if(!$scope.indServicePlan.childSupport.steps.length){
                $scope.indServicePlan.childSupport.steps = [{help: "", need: "", progress: "30 Days-"}]
            }
            if($scope.indServicePlan.childSupport){
                if($scope.indServicePlan.childSupport.toBeCompletedBy){
                    $scope.indServicePlan.childSupport.toBeCompletedBy = $filter('dateFormat')($scope.indServicePlan.childSupport.toBeCompletedBy);
                }
            }
            if($scope.indServicePlan.officeData){
                if($scope.indServicePlan.officeData.completedDate){
                    $scope.indServicePlan.officeData.completedDate = $filter('dateFormat')($scope.indServicePlan.officeData.completedDate);
                }
            }
            $scope.indServicePlan.page = 1;
            $scope.indServicePlan.isViewOpt = true;
            if(opt !== 'view'){
                $scope.indServicePlan.formAction = "Update";
                $scope.indServicePlan.isViewOpt = false;
            }
            $scope.formTabInd = true;
            //$state.go("assessments.ind_service_plan");
        }, function (err) {
            $scope.alertMessage('error', err.data);
        })
    };

    $scope.downloadIndServicePlan = function (id) {
        $http.get('/serviceplan/download/' + id).then(function (res) {
            //PDF generation
            $scope.indServicePlanPDF = res.data;
            var pdfContentsDefinition = {
                defaultStyle: {
                    fontSize: 11,
                },
                header: {text: '\nIndividualized Service Plan\n\n', alignment: 'center', fontSize: 14, bold: true},
                footer: {text: "www.reentrysoftware.com", alignment: 'center'},
                content: [],
                pageBreakBefore: function (currentNode, followingNodesOnPage, nodesOnNextPage, previousNodesOnPage) {
                    if ((currentNode.headlineLevel == 1) && (currentNode.pageNumbers.length > 1)) {
                        return true;
                    }
                    return false;
                }
            };
            var tableFormat1 = {
                style: 'tableExample',
                table: {
                    headerRows: 1,
                    body: []
                }
            };
            var tableFormat2 = {
                style: 'tableExample',
                table: {
                    headerRows: 1,
                    body: []
                }
            };
            var tableFormat3 = {
                style: 'tableExample',
                table: {
                    headerRows: 1,
                    body: []
                }
            };
            var tableFormat4 = {
                style: 'tableExample',
                table: {
                    headerRows: 1,
                    body: []
                }
            };
            var tableFormat5 = {
                style: 'tableExample',
                table: {
                    headerRows: 1,
                    body: []
                }
            };
            var tableFormat6 = {
                style: 'tableExample',
                table: {
                    headerRows: 1,
                    body: []
                }
            };
            var tableFormat7 = {
                style: 'tableExample',
                table: {
                    widths: [119, 119, 119, 119],
                    headerRows: 1,
                    body: []
                }
            };
            var contentFormat1 = {
                style: 'tableExample',
                table: {
                    widths: [400, '*'],
                    headerRows: 1,
                    body: []
                },
                layout: 'noBorders'
            };
            var contentFormat2 = {
                style: 'tableExample',
                table: {
                    widths: [400, '*'],
                    headerRows: 1,
                    body: []
                },
                layout: 'noBorders'
            };
            var contentFormat3 = {
                style: 'tableExample',
                table: {
                    widths: [400, '*'],
                    headerRows: 1,
                    body: []
                },
                layout: 'noBorders'
            };
            var contentFormat4 = {
                style: 'tableExample',
                table: {
                    widths: [400, '*'],
                    headerRows: 1,
                    body: []
                },
                layout: 'noBorders'
            };
            var contentFormat5 = {
                style: 'tableExample',
                table: {
                    widths: [400, '*'],
                    headerRows: 1,
                    body: []
                },
                layout: 'noBorders'
            };
            var contentFormat6 = {
                style: 'tableExample',
                table: {
                    widths: [400, '*'],
                    headerRows: 1,
                    body: []
                },
                layout: 'noBorders'
            };
            var contentHeading = [[{text: 'The goal I am working on is', style: 'tableHeader', bold: true}, {
                text: 'To be completed by',
                style: 'tableHeader',
                bold: true
            }]];
            var clientdata = [
                {text: '\n'},
                {
                    table:
                        {
                            widths: ['*', 20, '*', '*', 20, '*'],
                            body: [
                                [
                                    {
                                        bold: true,
                                        text: 'Client Name'
                                    },
                                    {
                                        text: ':'
                                    },
                                    {
                                        text: $scope.indServicePlanPDF.clientName,
                                        color: 'blue'
                                    },
                                    {
                                        bold: true,
                                        text: 'Client ID Number'
                                    },
                                    {
                                        text: ':'
                                    },
                                    {
                                        text: $scope.indServicePlanPDF.clientID,
                                        color: 'blue'
                                    },
                                ],
                                [
                                    $scope.indServicePlanPDF.formAction," ",
                                    $scope.indServicePlanPDF.contactType,
                                    "","",""
                                ]
                            ]
                        },
                    layout: 'noBorders'
                },
                {text: '\n'},
            ];
            pdfContentsDefinition.content.push(clientdata);
            //1
            pdfContentsDefinition.content.push({
                text: 'Parenting Skills Development',
                style: 'subheader',
                bold: true
            });
            contentFormat1.table.body = [[{text: 'The goal I am working on is', style: 'tableHeader', bold: true}, {
                text: 'To be completed by',
                style: 'tableHeader',
                bold: true
            }]];
            contentFormat1.table.body.push($scope.indServicePlanPDF.psdTable.data);
            pdfContentsDefinition.content.push(contentFormat1);
            pdfContentsDefinition.content.push("\n");
            tableFormat1.table.body = $scope.indServicePlanPDF.psdTable.steps;
            tableFormat1.table.body.splice(0, 0, [{
                text: 'The steps I need to take to complete the goal are',
                style: 'tableHeader',
                bold: true
            }, {
                text: 'The things I will need help with to achieve this step are',
                style: 'tableHeader',
                bold: true
            }, {
                text: 'Progress towards Completing Step', style: 'tableHeader',
                bold: true
            }]);
            pdfContentsDefinition.content.push(tableFormat1);

            //2
            pdfContentsDefinition.content.push("\n");
            pdfContentsDefinition.content.push({
                text: 'Effective Co-Parenting With the Child’s Guardian',
                style: 'subheader',
                bold: true
            });
            contentFormat2.table.body = [[{text: 'The goal I am working on is', style: 'tableHeader', bold: true}, {
                text: 'To be completed by',
                style: 'tableHeader',
                bold: true
            }]];
            contentFormat2.table.body.push($scope.indServicePlanPDF.ecpTable.data);
            pdfContentsDefinition.content.push(contentFormat2);
            pdfContentsDefinition.content.push("\n");
            tableFormat2.table.body = $scope.indServicePlanPDF.ecpTable.steps;
            tableFormat2.table.body.splice(0, 0, [{
                text: 'The steps I need to take to complete the goal are',
                style: 'tableHeader',
                bold: true
            }, {
                text: 'The things I will need help with to achieve this step are',
                style: 'tableHeader',
                bold: true
            }, {
                text: 'Progress towards Completing Step', style: 'tableHeader',
                bold: true
            }]);
            pdfContentsDefinition.content.push(tableFormat2);

            //3
            pdfContentsDefinition.content.push("\n");
            pdfContentsDefinition.content.push({
                text: 'Employment',
                style: 'subheader',
                bold: true
            });
            contentFormat3.table.body = [[{text: 'The goal I am working on is', style: 'tableHeader', bold: true}, {
                text: 'To be completed by',
                style: 'tableHeader',
                bold: true
            }]];
            contentFormat3.table.body.push($scope.indServicePlanPDF.empTable.data);
            pdfContentsDefinition.content.push(contentFormat3);
            pdfContentsDefinition.content.push("\n");
            tableFormat3.table.body = $scope.indServicePlanPDF.empTable.steps;
            tableFormat3.table.body.splice(0, 0, [{
                text: 'The steps I need to take to complete the goal are',
                style: 'tableHeader',
                bold: true
            }, {
                text: 'The things I will need help with to achieve this step are',
                style: 'tableHeader',
                bold: true
            }, {
                text: 'Progress towards Completing Step', style: 'tableHeader',
                bold: true
            }]);
            pdfContentsDefinition.content.push(tableFormat3);

            //4
            pdfContentsDefinition.content.push("\n");
            pdfContentsDefinition.content.push({
                text: 'Education',
                style: 'subheader',
                bold: true
            });
            contentFormat4.table.body = [[{text: 'The goal I am working on is', style: 'tableHeader', bold: true}, {
                text: 'To be completed by',
                style: 'tableHeader',
                bold: true
            }]];
            contentFormat4.table.body.push($scope.indServicePlanPDF.eduTable.data);
            pdfContentsDefinition.content.push(contentFormat4);
            pdfContentsDefinition.content.push("\n");
            tableFormat4.table.body = $scope.indServicePlanPDF.eduTable.steps;
            tableFormat4.table.body.splice(0, 0, [{
                text: 'The steps I need to take to complete the goal are',
                style: 'tableHeader',
                bold: true
            }, {
                text: 'The things I will need help with to achieve this step are',
                style: 'tableHeader',
                bold: true
            }, {
                text: 'Progress towards Completing Step', style: 'tableHeader',
                bold: true
            }]);
            pdfContentsDefinition.content.push(tableFormat4);

            //5
            pdfContentsDefinition.content.push("\n");
            pdfContentsDefinition.content.push({
                text: 'Domestic Violence',
                style: 'subheader',
                bold: true
            });
            contentFormat5.table.body = [[{text: 'The goal I am working on is', style: 'tableHeader', bold: true}, {
                text: 'To be completed by',
                style: 'tableHeader',
                bold: true
            }]];
            contentFormat5.table.body.push($scope.indServicePlanPDF.dvTable.data);
            pdfContentsDefinition.content.push(contentFormat5);
            pdfContentsDefinition.content.push("\n");
            if(!$scope.indServicePlanPDF.dvTable.steps){
                $scope.indServicePlanPDF.dvTable.steps = [["", "", "30 Days-"]]
            }
            tableFormat5.table.body = $scope.indServicePlanPDF.dvTable.steps;
            tableFormat5.table.body.splice(0, 0, [{
                text: 'The steps I need to take to complete the goal are',
                style: 'tableHeader',
                bold: true
            }, {
                text: 'The things I will need help with to achieve this step are',
                style: 'tableHeader',
                bold: true
            }, {
                text: 'Progress towards Completing Step', style: 'tableHeader',
                bold: true
            }]);
            pdfContentsDefinition.content.push(tableFormat5);

            //6
            pdfContentsDefinition.content.push("\n");
            pdfContentsDefinition.content.push({
                text: 'Child Support',
                style: 'subheader',
                bold: true
            });
            contentFormat6.table.body = [[{text: 'The goal I am working on is', style: 'tableHeader', bold: true}, {
                text: 'To be completed by',
                style: 'tableHeader',
                bold: true
            }]];
            contentFormat6.table.body.push($scope.indServicePlanPDF.csTable.data);
            pdfContentsDefinition.content.push(contentFormat6);
            pdfContentsDefinition.content.push("\n");
            if(!$scope.indServicePlanPDF.csTable.steps){
                $scope.indServicePlanPDF.csTable.steps = [["", "", "30 Days-"]]
            }
            tableFormat6.table.body = $scope.indServicePlanPDF.csTable.steps;
            tableFormat6.table.body.splice(0, 0, [{
                text: 'The steps I need to take to complete the goal are',
                style: 'tableHeader',
                bold: true
            }, {
                text: 'The things I will need help with to achieve this step are',
                style: 'tableHeader',
                bold: true
            }, {
                text: 'Progress towards Completing Step', style: 'tableHeader',
                bold: true
            }]);
            pdfContentsDefinition.content.push(tableFormat6);

            //7
            pdfContentsDefinition.content.push("\n");
            tableFormat7.table.body = [
                [{text: "For Office Use Only", colSpan: 4, alignment: 'center', bold: true}, {}, {}, {}],
                ["Form Completed By:", $scope.indServicePlanPDF.officeData.completedBy, "Date Completed:", $scope.indServicePlanPDF.officeData.completedDate],
                [{text: "If update, please indicate timeframe:", colSpan: 3}, {}, {}, $scope.indServicePlanPDF.officeData.timeFrame]];
            pdfContentsDefinition.content.push(tableFormat7);
            pdfMake.createPdf(pdfContentsDefinition).download('Individualized Service Plan'.split('-')[0] + '.pdf');
        }, function (err) {

        })
    };

    $scope.deleteIndServicePlan = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete Individualized Service Plan?", function (data) {
            if (data) {
                $http.delete('/serviceplan/' + id).then(function (res) {
                    $scope.alertMessage('success', res.data);
                    $scope.dtInstanceISP.reloadData();
                }, function (err) {
                    $scope.alertMessage('error', err.data);
                });
            }
        });
    };

    $scope.disclosure = {};
    $scope.downloadDisclosureForm = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $http.get('/disclosure/download/' + $scope.disclosure.participantID).then(function (res) {
                if (res.data.message === 'created') {
                    var popup_window = $window.open('/reports/disclosure/' + $scope.disclosure.participantID);
                    if (!popup_window) {
                        $scope.alertMessage('error', {message: "Pop-up Blocker is enabled! Please add this site to your exception list."});
                    }
                }
            }, function (err) {
                $scope.alertMessage('error', err.data);
            })
        }
    }
    $scope.incidentMgnt = {};
    $scope.addIncidentManagement = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            if ($scope.common.participantID == undefined || $scope.common.participantID == '' || $scope.common.participantID == 'review') {
                toaster.pop({
                    type: 'error',
                    body: 'Client Not Selected',
                    showCloseButton: true,
                    timeout: 3000
                });
            } else {
                $http.post('/' + $scope.common.participantID + '/participants/incidentmgnt', $scope.incidentMgnt).then(function (data) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client Incident Management added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.incidentMgnt = {};
                    $scope.incidentMgntedit = false;
                    $scope.getAllParticipantIncidentMgnt(true);
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Incident Management insertion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        }

    }

    $scope.partiStatus = true;
    $scope.hideAddButton = true;
    $scope.dtOptionsPINC = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/participants/getAllParticipantIncidentMgnt/',
            type: 'GET',
            data: function (d, settings) {
                var api = new $.fn.dataTable.Api(settings);
                if ($scope.common.participantID) {
                    api.ajax.url(
                        '/participants/getAllParticipantIncidentMgnt/' + $scope.common.participantID
                    );
                } else {
                    api.ajax.url(
                        '/participants/getAllParticipantIncidentMgnt/' + 'review'
                    );
                }

            },
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            dataSrc: function (res) {
                $scope.getParticipantsList();
                var result = true;
                _.forEach($scope.participants, function (participant) {
                    if (participant._id == $scope.common.participantID) {
                        result = false;
                        return false;
                    }
                })
                if (result) {
                    $scope.hideAddButton = false;
                    $scope.participants.push({
                        _id: res._id,
                        birthdate: res.birthdate,
                        firstname: res.firstname,
                        lastname: res.lastname
                    })
                } else {
                    $scope.hideAddButton = true;
                }
                if (res.incidentMgnts) {
                    _.forEach(res.incidentMgnts, function (list, index) {
                        res.incidentMgnts[index].firstname = res.firstname;
                        res.incidentMgnts[index].lastname = res.lastname;
                    })
                    return res.incidentMgnts;
                } else {
                    return [];
                }
            },
            error: function (res) {
                toaster.pop({
                    type: 'error',
                    body: res.responseJSON.message,
                    showCloseButton: true,
                    timeout: 5000
                });
            }
        })
        .withOption('createdRow', function (row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Incident Management',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Incident Management',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        })
        .withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }, /*{
                type: 'text',
                bRegex: false,
                bSmart: false
            }*/]
        });
    $scope.dtColumnsPINC = [
        DTColumnBuilder.newColumn(null).withTitle('Incident Date').renderWith(function (data) {
            return $filter('dateFormat')(data.date);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Incident Name').renderWith(function (data) {
            return data.incidentName;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Type of Incident').renderWith(function (data) {
            return data.typeOfIncident;
        }).withOption('defaultContent', ' '),
       /* DTColumnBuilder.newColumn(null).withTitle('Number of Persons Involved').renderWith(function (data) {
            return data.involvedPerson;
        }).withOption('defaultContent', ' '),*/
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function (data) {
            var isActive = (data.isActive === true) ? true : false;
            return "<button type='button' class='btn btn-default btn-circle' tooltip-placement='top' tooltip='View Incident Management' ng-disabled='' onclick='angular.element(this).scope().viewIncidentMgntByID(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-eye-open'></i></button> " +
                "<button type='button' ng-show='partiStatus' class='btn btn-warning btn-circle' tooltip-placement='top' tooltip='Edit Incident Management' access='reviews.write' ng-disabled='' onclick='angular.element(this).scope().getIncidentMngntByID(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-edit'></i></button> " +
                "<button type='button' class='btn btn-danger btn-circle' tooltip-placement='top' tooltip='Delete Incident Management' access='reviews.write' ng-disabled='' onclick='angular.element(this).scope().deleteIncidentMgnt(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-remove'></i> </button>";
        })
    ];

    $scope.getAllParticipantIncidentMgnt = function (isReloadRequired) {
        $scope.incidentMgntType = true;
        $scope.custoReviews = false;
        $scope.programupReviews = false;
        $scope.clientReviews = false;
        if (isReloadRequired) {
            $scope.dtInstancePINC.reloadData();
        }
    };

    $scope.dtInstancePINC = {};
    $scope.dtInstancePINCCall = function (instance) {
        $scope.dtInstancePINC = instance;
    };

    $scope.updateIncidentMgnt = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $http.put('/participants/incidentmgnt', $scope.incidentMgnt)
                .then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client Incident Management updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.incidentMgntedit = false;
                    $scope.incidentMgnt = {};
                    $scope.resetFlags();
                    $scope.getAllParticipantIncidentMgnt(true);
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Incident Management updation.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
        }
    };

    $scope.getIncidentMngntByID = function (id) {
        $scope.viewincidentMgntDetails = false;
        $http.get('/participants/incidentmgnt/' + id).success(function (response) {
            if (response.message == "ID_NOT_FOUND") {
                $scope.incidentMgnt = {};
                $scope.incidentMgntedit = false;
            } else {
                $scope.incidentMgnt = response;
                $scope.incidentMgnt.date = $filter('dateFormat')($scope.incidentMgnt.date);
                $scope.readOnlyFlag = true;
                $scope.incidentMgntedit = true;
                $scope.hideInMgntForm = false;
            }
        });
        $scope.dtInstancePINC.reloadData();
    };

    $scope.viewincidentMgntDetails = false;
    $scope.viewIncidentMgntByID = function (id) {
        $scope.viewincidentMgntDetails = true;
        $http.get('/participants/incidentmgnt/' + id).success(function (response) {
            if (response.message == "ID_NOT_FOUND") {
                $scope.incidentMgnt = {};
                $scope.incidentMgntedit = false;
            } else {

                $scope.incidentMgnt = response;
                $scope.incidentMgnt.date = $filter('dateFormat')($scope.incidentMgnt.date);
                $scope.readOnlyFlag = true;
                $scope.incidentMgntedit = false;
                $scope.viewincidentMgntDetails = true;
                $scope.hideInMgntForm = false;
            }
        });
        $scope.dtInstancePINC.reloadData();
    };

    $scope.setIncidentMgnt = function () {
        $scope.cancelFormAction();
        $scope.viewincidentMgntDetails = false;
        $scope.incidentMgnt = {};
        $scope.resetFlags();
        $scope.$broadcast('show-errors-reset');
        $scope.dtInstancePINC.reloadData();
    }

    $scope.deleteIncidentMgnt = function (id) {
        $scope.viewincidentMgntDetails = false;
        $scope.incidentMgntedit = false;
        $scope.incidentMgnt = {};
        ConfirmOnDelete.confirm("Are you sure want to delete client Incident Management?", function (data) {
            if (data) {
                $http.delete('/participants/incidentmgnt/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client Incident Management deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getAllParticipantIncidentMgnt(true);
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Incident Management deletion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    $scope.RNRLINC = ($rootScope && $rootScope.user && $rootScope.user.client && (
        $rootScope.user.client.clientID == '6033cd829a349d3909bb8ced'
    ));

    $scope.riskLevelThresholds = {
        high: 15,
        moderate: 8
    };

    $scope.getRiskLevel = function (rate) {
        rate = parseFloat(rate);
        if (isNaN(rate)) {
            return '';
        }
        if (rate >= $scope.riskLevelThresholds.high) {
            return 'High';
        }
        if (rate >= $scope.riskLevelThresholds.moderate) {
            return 'Moderate';
        }
        return 'Low';
    };

    $scope.getRiskLevelClass = function (rate) {
        var level = $scope.getRiskLevel(rate);
        switch (level) {
            case 'High':
                return 'risk-badge risk-badge-high';
            case 'Moderate':
                return 'risk-badge risk-badge-moderate';
            case 'Low':
                return 'risk-badge risk-badge-low';
            default:
                return '';
        }
    };

    $scope.getRiskLevelInlineStyle = function (rate) {
        var level = $scope.getRiskLevel(rate);
        var colors = {High: '#d9534f', Moderate: '#f0ad4e', Low: '#5cb85c'};
        if (!colors[level]) {
            return '';
        }
        return 'display:inline-block;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:600;color:#fff;background-color:' + colors[level] + ';';
    };
}

angular
    .module('reentry')
    .controller('assessmentCtrl', assessmentCtrl);
