function participantCustomFollowupCtrl($state, $stateParams, $scope, $http, toaster,  $filter, $rootScope,  $controller) {

    $controller('documentCtrl', {$scope: $scope});

    $scope.participantID;

    function init() {
     $scope.participantID = $stateParams.participantID;
        if (!$scope.participantID) {
            $state.go("participants.view_participants");
        }
    }

    init();

    //get Followup details of participant
    $scope.getFollowup = function () {
        $http.get('/participants/custFollowup/' + $scope.participantID).then(function (res) {
            console.log("followup",res.data);
            if (res.data != null && res.data.message != "ID_NOT_FOUND") {
                $scope.firstname = res.data.firstname;
                $scope.lastname = res.data.lastname;
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.custFollowup= res.data.custFollowup[0];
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
    $scope.getFollowup();

    $scope.custFollowup = {};

    $scope.addFollowup = function (form, partFollowUpForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid&&$scope.emptyValueCheck($scope.custFollowup)) {
            $scope.saveFollowup(0,form,partFollowUpForm);
        }
        else if(!$scope.emptyValueCheck($scope.custFollowup)) {
            toaster.pop({
                type: 'error',
                body: 'Client followp is empty',
                showCloseButton: true,
                timeout: 2000
            });
        }
    }

    //save Followup
    $scope.saveFollowup = function (next,form, partFollowUpForm) {
            $http.post('/' + $scope.participantID + '/custFollowup', $scope.custFollowup).then(function (data) {
                $scope.custFollowup = {};
                toaster.pop({
                    type: 'success',
                    body: 'Client Followup saved successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getFollowup();
                partFollowUpForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to add client followup',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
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
    // $scope.nextPage = function (pages,next,form,partFollowUpForm) {
    //     _.some(pages, function (page) {
    //             if ($rootScope.currentUser.user.roles.indexOf(page) >= 0) {
    //                 if ((page == 'outcome_exit.write') || (page == 'outcome_exit.read')) {
    //                     $state.go("participants.participant_outcomexit", {participantID: $rootScope.participantID});
    //                     return true;
    //                 }
    //                 if ((page == 'part_assessments.write') || (page == 'part_assessments.read')) {
    //                     $state.go("participants.participant_assesmnt", {participantID: $rootScope.participantID});
    //                     return true;
    //                 }
    //             }
    //     });
    // };

}

angular
    .module('reentry')
    .controller('participantCustomFollowupCtrl', participantCustomFollowupCtrl);