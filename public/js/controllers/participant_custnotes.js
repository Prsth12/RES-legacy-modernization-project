function participantCustomNotesCtrl($state, $stateParams, $scope, $http, toaster, LookupService, ConfirmOnDelete, $filter, $rootScope, Upload, $controller) {

    $controller('documentCtrl', {$scope: $scope});

    $scope.participantID;

    function init() {
     $scope.participantID = $stateParams.participantID;
        $scope.editNote = false;
        $scope.viewNote = false;
        if (!$scope.participantID) {
            $state.go("participants.view_participants");
        }
    }

    init();

    $scope.participantNotes=[];

    //get all notes details for participant
    $scope.getNotes = function () {
        $http.get('/participants/custNotes/' + $scope.participantID).then(function (res) {
            if (res.data != null && res.data.message != "ID_NOT_FOUND") {
                $scope.firstname = res.data.firstname;
                $scope.lastname = res.data.lastname;
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.participantNotes = res.data.custNotes;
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
    $scope.getNotes();

    $scope.participantNote = {};

    //add participant Notes
    $scope.addNotes = function (notesForm) {
        $scope.$broadcast('show-errors-check-validity');
        if(notesForm.$valid){
            $http.post('/' + $scope.participantID + '/participants/custNotes', $scope.participantNote).then(function (data) {
                console.log("tes",$scope.data);
           $scope.getNotes();
                $scope.participantNotes = {};
                toaster.pop({
                    type: 'success',
                    body: 'Notes added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                notesForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        } else if (addEducationForm.$invalid) {
            toaster.pop({
                type: 'error',
                body: 'Client education is invalid',
                showCloseButton: true,
                timeout: 2000
            });
        } else {
            toaster.pop({
                type: 'error',
                body: 'Client education is empty',
                showCloseButton: true,
                timeout: 2000
            });
        }
    };

    //get participant Notes by id
    $scope.getNotesByID = function (id) {
        $http.get('/participants/Notes/' + id).then(function (response) {
            if(response.message != "ID_NOT_FOUND") {
                $scope.participantNote = response.data.custNotes[0];
                $scope.participantNote.notesDate = $filter('dateFormat')($scope.participantNote.notesDate);
                $scope.editNote = true;
                $scope.viewNote = false;
            }
        });
    };

    //View participant Notes by id
    $scope.viewNotes = function (id,action) {
        $http.get('/participants/Notes/' + id).then(function (response) {
            if(response.message != "ID_NOT_FOUND") {
                $scope.participantNote = response.data.custNotes[0];
                $scope.participantNote.notesDate = $filter('dateFormat')($scope.participantNote.notesDate);
                   $scope.viewNote = true;
                  $scope.editNote = true;
            }
        });
    };

    //cancel Notes update
    $scope.cancelUpdate = function (form) {
        $scope.editNote = false;
        $scope.viewNote = false;
        $scope.participantNote = {};
        form.$setPristine();
        $scope.$broadcast('show-errors-reset');
    };

    //update participant Notes
    $scope.updateNotes = function (form,partNotesForm) {
        $scope.$broadcast('show-errors-check-validity');
        console.log("test",form.$valid);
        if (form.$valid) {
            $http.put('/participants/custNotes', $scope.participantNote).then(function (response) {
                $scope.getNotes();
                $scope.participantNote = {};
                $scope.editNote = false;
                toaster.pop({
                    type: 'success',
                    body: 'Notes updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                partNotesForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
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

    //delete participant Notes
    $scope.deleteNotes = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete client Notes?", function (data) {
            if(data){
                $http.delete('/participants/custNotes/' + id).then(function (response) {
                    $scope.getNotes();
                    toaster.pop({
                        type: 'success',
                        body: 'Client Notes deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

}

angular
    .module('reentry')
    .controller('participantCustomNotesCtrl', participantCustomNotesCtrl);