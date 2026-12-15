function assessmentlinkctrl($scope, $http, $compile, $state, $stateParams, toaster, AssessmentService, $translate) {
    $scope.currentPage = 0;
    $scope.selfAssessmentQuestions = [];
    $scope.mentalHealthAssmtQuests=[];
    $scope.socAndFamInfAssmtQuests = [];
    $scope.clientPerProAssmtQuests = [];
    $scope.subsUseAssmtQuests = [];
    $scope.cogAndBehThkingAssmtQuests = [];
    $scope.traumaAssessmentQuestions = [];
    $scope.lifeStabzAssmtQuests = [];
    $scope.uricaAssmtQuests = [];
    $scope.aceAssmtQuests = [];
    $scope.substanceUseCond = {};
    $scope.pageSize = 1;
    $scope.subsUseCurrentPage = 0;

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

    $scope.getSelfAssessmentQuest = function () {
        $scope.fmHasSubmitted = false;
        $scope.showRnrMsg = true;
        $http.get('/selfassessment/assessment/questions/selfassessment/' +
            $stateParams['token'] + '?via=link').then(function (res) {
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

    $scope.scrollOnTop = function () {
        window.scrollTo(0, 0);
    };
    $scope.noOfPages = function (questions) {
        return Math.ceil(questions.length / $scope.pageSize);
    };

    $scope.submitSelfAssmt = function (status, form) {
        $scope.isValidAssessment($scope.selfAssessmentQuestions, function (isValid) {
            if (isValid === 'enter') {
                AssessmentService.addAssessmentLink($scope.selfAssessmentQuestions,
                    status, true, $stateParams['token'])
                    .then(function (res) {
                        toaster.pop({
                            type: 'success',
                            body: 'Self Assessment submitted successfully',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $state.go("landing");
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
        $state.go("landing");
    };

    $scope.languageChosen = function () {
        $translate.use($scope.language);
    };

    $scope.updateAssessAnswerValue = function (assessment, answer, parent, child) {
        assessment[parent].questions[child].answer.forEach(function (d) {
            d.answered = answer === d;
        })
    };

    $scope.getMentlHealthAssmntQuest = function () {
        $scope.fmHasSubmitted = false;
        $scope.showRnrMsg = true;
        $http.get('/mentalhealth/assessment/questions/mentalhealth/' +
            $stateParams['token'] + '?via=link').then(function (res) {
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

    $scope.submitMentalHealthAssmt = function (status, form) {
        $scope.isValidAssessment($scope.mentalHealthAssmtQuests, function (isValid) {
            if (isValid === 'enter') {
                AssessmentService.addAssessmentLink($scope.mentalHealthAssmtQuests,
                    status, true, $stateParams['token'])
                    .then(function (res) {
                        toaster.pop({
                            type: 'success',
                            body: 'Mental Health Assessment submitted successfully',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $state.go("landing");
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
    };

    //Social family influence
    $scope.getSocialillnessQuest = function () {
        $scope.fmHasSubmitted = false;
        $scope.showRnrMsg = true;
        $http.get('/socialandfamilialInf/assessment/questions/socialandfamilialInf/' +
            $stateParams['token'] + '?via=link').then(function (res) {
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

    $scope.submitSocialFamIllnessAssmt = function (status, form) {
        $scope.isValidAssessment($scope.socAndFamInfAssmtQuests, function (isValid) {
            if (isValid === 'enter') {
                AssessmentService.addAssessmentLink($scope.socAndFamInfAssmtQuests,
                    status, true, $stateParams['token'])
                    .then(function (res) {
                        toaster.pop({
                            type: 'success',
                            body: 'Social And Familial Influences Assessment submitted successfully',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $state.go("landing");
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
    };

    //Substance Use
    $scope.getSubstanceUseAssmtQuest = function () {
        $scope.fmHasSubmitted = false;
        $scope.showRnrMsg = true;
        $http.get('/substanceuse/assessment/questions/substanceuse/' +
            $stateParams['token'] + '?via=link').then(function (res) {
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

    $scope.submitSubsUseAssmt = function (status, form) {
        $scope.isValidAssessment($scope.subsUseAssmtQuests, function (isValid) {
            if (isValid === 'enter') {
                AssessmentService.addAssessmentLink($scope.subsUseAssmtQuests,
                    status, true, $stateParams['token'])
                    .then(function (res) {
                        toaster.pop({
                            type: 'success',
                            body: 'Substance Use Assessment submitted successfully',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $state.go("landing");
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
    };

    //Direct Trauma assessment
    $scope.getDirectTraumaAssmtQuest = function () {
        $http.get('/directtraumaassessment/assessment/questions/directtraumaassessment/' +
            $stateParams['token'] + '?via=link').then(function (res) {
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

    $scope.submitTraumaAssessment = function (status, form) {
        $scope.isValidAssessment($scope.traumaAssessmentQuestions, function (isValid) {
            if (isValid === 'enter') {
                AssessmentService.addAssessmentLink($scope.traumaAssessmentQuestions,
                    status, true, $stateParams['token'])
                    .then(function (res) {
                        toaster.pop({
                            type: 'success',
                            body: 'Direct Trauma Assessment submitted successfully',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $state.go("landing");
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
    };

    //Life Stabilizers
    $scope.getLifeStabilizAssmtQuest = function () {
        $http.get('/lifestabilizers/assessment/questions/lifestabilizers/' +
            $stateParams['token'] + '?via=link').then(function (res) {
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

    $scope.submitLifeStabzAssmt = function (status, form) {
        $scope.isValidAssessment($scope.lifeStabzAssmtQuests, function (isValid) {
            if (isValid === 'enter') {
                AssessmentService.addAssessmentLink($scope.lifeStabzAssmtQuests,
                    status, true, $stateParams['token'])
                    .then(function (res) {
                        toaster.pop({
                            type: 'success',
                            body: 'Life Stabilizers Assessment submitted successfully',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $state.go("landing");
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
    };

    //Cognitive and Behavioral Thinking
    $scope.getCognAndBehThkingAssmtQuest = function () {
        $http.get('/cogandbehvlthinking/assessment/questions/cogandbehvlthinking/' +
            $stateParams['token'] + '?via=link').then(function (res) {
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

    $scope.submitCogAndBehThkingAssmt = function (status, form) {
        $scope.isValidAssessment($scope.cogAndBehThkingAssmtQuests, function (isValid) {
            if (isValid === 'enter') {
                AssessmentService.addAssessmentLink($scope.cogAndBehThkingAssmtQuests,
                    status, true, $stateParams['token'])
                    .then(function (res) {
                        toaster.pop({
                            type: 'success',
                            body: 'Cognitive and Behavioral Thinking Assessment submitted successfully',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $state.go("landing");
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
    };

    //URICA Scale
    $scope.getUricaAssessmntQuest = function () {
        $http.get('/uricaAssessment/assessment/questions/uricaAssessment/' +
            $stateParams['token'] + '?via=link').then(function (res) {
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

    $scope.submitUricaAssmt = function (status, form) {
        $scope.isValidAssessment($scope.uricaAssmtQuests, function (isValid) {
            if (isValid === 'enter') {
                AssessmentService.addAssessmentLink($scope.uricaAssmtQuests,
                    status, true, $stateParams['token'])
                    .then(function (res) {
                        toaster.pop({
                            type: 'success',
                            body: 'URICA Scale Assessment submitted successfully',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $state.go("landing");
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
    };

    //Client Periodical Progress
    $scope.getCppaAssessmntQuest = function () {
        $http.get('/clientperiodicalprogress/assessment/questions/clientperiodicalprogress/' +
            $stateParams['token'] + '?via=link').then(function (res) {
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

    $scope.submitCppaAssmt = function (status, form) {
        $scope.isValidAssessment($scope.clientPerProAssmtQuests, function (isValid) {
            if (isValid === 'enter') {
                AssessmentService.addAssessmentLink($scope.clientPerProAssmtQuests,
                    status, true, $stateParams['token'])
                    .then(function (res) {
                        toaster.pop({
                            type: 'success',
                            body: 'Client Periodical Progress Assessment submitted successfully',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $state.go("landing");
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
    };

    //Client Periodical Progress
    $scope.getAceAssessmntQuest = function () {
        $http.get('/ace/assessment/questions/ace/' +
            $stateParams['token'] + '?via=link').then(function (res) {
            $scope.assessmentquestions = res.data;
            if ($scope.assessmentquestions["ace"]) {
                $scope.aceAssmtQuests = $scope.assessmentquestions["ace"];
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

    $scope.submitACEAssmt = function (status, form) {
        $scope.isValidAssessment($scope.aceAssmtQuests, function (isValid) {
            if (isValid === 'enter') {
                AssessmentService.addAssessmentLink($scope.aceAssmtQuests,
                    status, true, $stateParams['token'])
                    .then(function (res) {
                        toaster.pop({
                            type: 'success',
                            body: 'Adverse Childhood Experience Assessment submitted successfully',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $state.go("landing");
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
    };

}

angular
    .module('reentry')
    .controller('AssessmentLinkCtrl', assessmentlinkctrl);