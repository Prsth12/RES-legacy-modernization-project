function participantCustomEmpEduCredentialCtrl($state, $stateParams, $scope, $http, toaster,  $filter, $rootScope, $controller) {

    $controller('documentCtrl', {$scope: $scope});

    $scope.participantID;

    function init() {
     $scope.participantID = $stateParams.participantID;
        if (!$scope.participantID) {
            $state.go("participants.view_participants");
        }
    }

    init();

    //get Employee Education Credential details for participant
    $scope.getEmpEduCredentials = function () {
        $http.get('/participants/custEmpEduCredential/' + $scope.participantID).then(function (res) {
            if (res.data != null && res.data.message != "ID_NOT_FOUND") {
                $scope.firstname = res.data.firstname;
                $scope.lastname = res.data.lastname;
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.custEmpEduCredentials= res.data.custEmpEduCredential[0];
                if(res.data.custEmpEduCredential.length!=0) {
                    $scope.custEmpEduCredentials.empInitDate = $filter('dateFormat')(res.data.custEmpEduCredential[0].empInitDate);
                    $scope.custEmpEduCredentials.empCurrntInitDate = $filter('dateFormat')(res.data.custEmpEduCredential[0].empCurrntInitDate);
                    $scope.custEmpEduCredentials.eduDateAttainedCredential1 = $filter('dateFormat')(res.data.custEmpEduCredential[0].eduDateAttainedCredential1);
                    $scope.custEmpEduCredentials.eduDateAttainedCredential2 = $filter('dateFormat')(res.data.custEmpEduCredential[0].eduDateAttainedCredential2);
                    $scope.custEmpEduCredentials.eduDateAttainedCredential3 = $filter('dateFormat')(res.data.custEmpEduCredential[0].eduDateAttainedCredential3);
                    $scope.custEmpEduCredentials.eduDateofEFL = $filter('dateFormat')(res.data.custEmpEduCredential[0].eduDateofEFL);
                    $scope.custEmpEduCredentials.eduDateofPostsecondary = $filter('dateFormat')(res.data.custEmpEduCredential[0].eduDateofPostsecondary);
                    $scope.custEmpEduCredentials.eduDateofSecondary = $filter('dateFormat')(res.data.custEmpEduCredential[0].eduDateofSecondary);
                    $scope.custEmpEduCredentials.eduDateofTraining = $filter('dateFormat')(res.data.custEmpEduCredential[0].eduDateofTraining);
                    $scope.custEmpEduCredentials.eduDateofSkills = $filter('dateFormat')(res.data.custEmpEduCredential[0].eduDateofSkills);
                    $scope.custEmpEduCredentials.eduDateofPostExit = $filter('dateFormat')(res.data.custEmpEduCredential[0].eduDateofPostExit);
                    $scope.custEmpEduCredentials.eduDateofPrgrmCompleted = $filter('dateFormat')(res.data.custEmpEduCredential[0].eduDateofPrgrmCompleted);
                    $scope.custEmpEduCredentials.eduDateofGraduate = $filter('dateFormat')(res.data.custEmpEduCredential[0].eduDateofGraduate);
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
    $scope.getEmpEduCredentials();

    $scope.custEmpEduCredentials = {};

    $scope.addEmpEduCredentials = function (form) {
     //   $scope.$broadcast('show-errors-check-validity');
        console.log("test",form.$valid);
        if (form.$valid&&$scope.emptyValueCheck($scope.custEmpEduCredentials)) {
            $scope.saveEmpEduCredentials(0,form);
        }
        else if(!$scope.emptyValueCheck($scope.custEmpEduCredentials)) {
            toaster.pop({
                type: 'error',
                body: 'Client credentials is empty',
                showCloseButton: true,
                timeout: 2000
            });
        }
    }

    //save Employee Education Credential
    $scope.saveEmpEduCredentials = function (next,form, partAssessmentsForm) {
        if(form.$dirty) {
            $http.post('/' + $scope.participantID + '/custEmpEduCredential', $scope.custEmpEduCredentials).then(function (data) {
                $scope.custAssessments = {};
                    toaster.pop({
                        type: 'success',
                        body: 'Client credential saved successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                $scope.getEmpEduCredentials();
                partAssessmentsForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to add client credential',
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
    //
    //                 if ($scope.emptyValueCheck($scope.custAssessments)) {
    //                     $scope.$broadcast('show-errors-check-validity');
    //                     if (form.$valid) {
    //                         $scope.saveAssessments(next, form, partAssessmentsForm);
    //                         if(next==2) {
    //                             if ((page == 'notes.write') || (page == 'notes.read')) {
    //                                 $state.go("participants.participant_notes", {participantID: $rootScope.participantID});
    //                                 return true;
    //                             }
    //                         }
    //                         if(next==1) {
    //                             if ((page == 'followup.write') || (page == 'followup.read')) {
    //                                 $state.go("participants.partcipant_followup", {participantID: $rootScope.participantID});
    //                                 return true;
    //                             }
    //                         }
    //                     }
    //                 }
    //             }
    //     });
    // };

}

angular
    .module('reentry')
    .controller('participantCustomEmpEduCredentialCtrl', participantCustomEmpEduCredentialCtrl);