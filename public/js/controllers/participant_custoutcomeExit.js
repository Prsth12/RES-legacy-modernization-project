function participantCustomOutcomeExitCtrl($state, $stateParams, $scope, $http, toaster,  $filter, $rootScope,  $controller) {

    $controller('documentCtrl', {$scope: $scope});

    $scope.participantID;

    function init() {
     $scope.participantID = $stateParams.participantID;
        if (!$scope.participantID) {
            $state.go("participants.view_participants");
        }
    }

    init();

    //get Outcome Exit details of participant
    $scope.getOutcomeExit = function () {
        $http.get('/participants/custOutcomeExit/' + $scope.participantID).then(function (res) {
            if (res.data != null && res.data.message != "ID_NOT_FOUND") {
                $scope.firstname = res.data.firstname;
                $scope.lastname = res.data.lastname;
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                console.log("outcomeExit",res.data);
                $scope.custOutcomeExit= res.data.custOutcomeExit[0];
                if(res.data.custOutcomeExit.length!=0){
                    $scope.custOutcomeExit.dateofArrested = $filter('dateFormat')(res.data.custOutcomeExit[0].dateofArrested);
                    $scope.custOutcomeExit.dateofreIncarcerated = $filter('dateFormat')(res.data.custOutcomeExit[0].dateofreIncarcerated);
                    $scope.custOutcomeExit.dateOfChargesDropped = $filter('dateFormat')(res.data.custOutcomeExit[0].dateOfChargesDropped);
                    $scope.custOutcomeExit.dateOfProgramExit = $filter('dateFormat')(res.data.custOutcomeExit[0].dateOfProgramExit);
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
    $scope.getOutcomeExit();

    $scope.custOutcomeExit = {};

    $scope.addOutcomeExit= function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid&&$scope.emptyValueCheck($scope.custOutcomeExit)) {
            $scope.saveOutcomeExit(0,form);
        }
        else if(!$scope.emptyValueCheck($scope.custOutcomeExit)) {
            toaster.pop({
                type: 'error',
                body: 'Client outcome exit is empty',
                showCloseButton: true,
                timeout: 2000
            });
        }
    }

    //save OutcomeExit
    $scope.saveOutcomeExit = function (next,form) {
            $http.post('/' + $scope.participantID + '/custOutcomeExit', $scope.custOutcomeExit).then(function (data) {
                $scope.custOutcomeExit = {};
                toaster.pop({
                    type: 'success',
                    body: 'Client Outcome saved successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getOutcomeExit();
              //  form.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to add client outcome',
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
    // $scope.nextPage = function (pages,next,form,partOutcomeForm) {
    //     _.some(pages, function (page) {
    //             if ($rootScope.currentUser.user.roles.indexOf(page) >= 0) {
    //                 if ((page == 'followup.write') || (page == 'followup.read')) {
    //                     $state.go("participants.partcipant_followup", {participantID: $rootScope.participantID});
    //                     return true;
    //                 }
    //             }
    //     });
    // };

}

angular
    .module('reentry')
    .controller('participantCustomOutcomeExitCtrl', participantCustomOutcomeExitCtrl);