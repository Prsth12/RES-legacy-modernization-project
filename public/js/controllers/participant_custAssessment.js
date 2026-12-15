function participantCustomAssessmentCtrl($state, $stateParams, $scope, $http, toaster,  $filter, $rootScope, $controller) {

    $controller('documentCtrl', {$scope: $scope});

    $scope.participantID;

    function init() {
     $scope.participantID = $stateParams.participantID;
        if (!$scope.participantID) {
            $state.go("participants.view_participants");
        }
    }

    init();

    //get Assessment details for participant
    $scope.getAssessments = function () {
        $http.get('/participants/custAssesments/' + $scope.participantID).then(function (res) {
            if (res.data != null && res.data.message != "ID_NOT_FOUND") {
                $scope.firstname = res.data.firstname;
                $scope.lastname = res.data.lastname;
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.custAssessments= res.data.custAssessments[0];
                if(res.data.custAssessments.length!=0) {
                    $scope.custAssessments.dateOfPreTestScore1 = $filter('dateFormat')(res.data.custAssessments[0].dateOfPreTestScore1);
                    $scope.custAssessments.dateOfPostTestScore1 = $filter('dateFormat')(res.data.custAssessments[0].dateOfPostTestScore1);
                    $scope.custAssessments.dateOfPreTestScore2 = $filter('dateFormat')(res.data.custAssessments[0].dateOfPreTestScore2);
                    $scope.custAssessments.dateOfPostTestScore2 = $filter('dateFormat')(res.data.custAssessments[0].dateOfPostTestScore2);
                    $scope.custAssessments.dateOfPreTestScore3 = $filter('dateFormat')(res.data.custAssessments[0].dateOfPreTestScore3);
                    $scope.custAssessments.dateOfPostTestScore3 = $filter('dateFormat')(res.data.custAssessments[0].dateOfPostTestScore3);
                }
            }else {
                $scope.participantID = false;
                $rootScope.participantID = false;
                $state.go("participants.view_participants");
                toaster.pop({
                    type: 'error',
                    body: 'Something went wrong !',
                    showCloseButton: true,
                    timeout: 2000
                });
            }
        }, function (err) {
            $scope.participantID = false;
            $rootScope.participantID = false;
            $state.go("participants.view_participants");
            toaster.pop({
                type: 'error',
                body: 'Something went wrong !',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };
    $scope.getAssessments();

    $scope.custAssessments = {};

    $scope.addAssessment = function (form, partAssessmentsForm) {
        $scope.$broadcast('show-errors-check-validity');
        if ($scope.emptyValueCheck($scope.custAssessments)) {
            $scope.saveAssessments(0,form,partAssessmentsForm);
        }
        else if(!$scope.emptyValueCheck($scope.custAssessments)) {
            toaster.pop({
                type: 'error',
                body: 'Client assessment is empty',
                showCloseButton: true,
                timeout: 2000
            });
        }
    }

    //save Assessments
    $scope.saveAssessments = function (next,form, partAssessmentsForm) {
        if(form.$dirty) {
            console.log("tes",form.$valid);
            $http.post('/' + $scope.participantID + '/custAssesments', $scope.custAssessments).then(function (data) {
                $scope.custAssessments = {};
                    toaster.pop({
                        type: 'success',
                        body: 'Client Assessments saved successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                $scope.getAssessments();
                partAssessmentsForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to add client assessment',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
        };

    //Empty value check
    $scope.emptyValueCheck = function (input) {
        var result = false;
        _.forEach(input, function (value, key) {
            if (_.isArray(value)) {
                _.forEach(value, function (value1, key1) {
                    _.forEach(value1, function (value2, key2) {
                        if (key2 != '_id' && key2 != '$$hashKey') {
                            if (!_.isEmpty(value2)) {
                                result = true;
                                return false;
                            }
                        }
                    });
                });
            }
            else if (key != 'updatedBy' && key != 'updated' && key != 'createdBy' && key != 'created' && key != '_id') {
                if (!_.isEmpty(value)) {
                    result = true;
                    return false;
                }
            }
        });
        return result;
    };

    //next page
    // $scope.nextPage = function (pages,next,form,partAssessmentsForm) {
    //     _.some(pages, function (page) {
    //             if ($rootScope.currentUser.user.roles.indexOf(page) >= 0) {
    //                 if ($scope.emptyValueCheck($scope.custAssessments)) {
    //                     $scope.$broadcast('show-errors-check-validity');
    //                     if (form.$valid) {
    //                         $scope.saveAssessments(next, form, partAssessmentsForm);
    //                         // if(next==2) {
    //                         //     if ((page == 'notes.write') || (page == 'notes.read')) {
    //                         //         $state.go("participants.participant_notes", {participantID: $rootScope.participantID});
    //                         //         return true;
    //                         //     }
    //                         // }
    //                         // if(next==1) {
    //                         //     if ((page == 'followup.write') || (page == 'followup.read')) {
    //                         //         $state.go("participants.partcipant_followup", {participantID: $rootScope.participantID});
    //                         //         return true;
    //                         //     }
    //                         // }
    //                     }
    //                 }
    //             }
    //     });
    // };

}

angular
    .module('reentry')
    .controller('participantCustomAssessmentCtrl', participantCustomAssessmentCtrl);