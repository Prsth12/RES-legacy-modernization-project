function participantCriminalJusticeCtrl($state, $stateParams, $scope, $http, $filter, toaster, ConfirmOnDelete, $rootScope,Upload, $controller){

    $controller('documentCtrl', {$scope: $scope});
    $scope.participantID;
    $scope.users = [];
    function init() {
        $scope.participantID = $stateParams.participantID;
        $scope.viewCjh = false;
        $scope.editCjh = false;
        $scope.addCjh = true;
        if (!$scope.participantID) {
            $state.go("participants.view_participants");
        }
        $http.get('/admin/rolesandusers').then(function (res) {
            $scope.users = res.data;
        }, function(err){
            toaster.pop({
                type: 'error',
                body: 'Unable to load users, Please refresh and try again!',
                showCloseButton: true,
                timeout: 2000
            });
        });
    }

    init();

    //get all criminal justice details for participant
    $scope.criminalJusticeHistory = [];
    $scope.getParticipantCriminalJustice = function () {
        $http.get('/participants/criminaljustices/' + $scope.participantID).then(function (res) {
            if (res.data) {
                $scope.firstname = res.data.firstname;
                $scope.lastname = res.data.lastname;
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.criminalJusticeHistory = res.data.criminaljusticehistory;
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
        },function (err){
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

    $scope.criminaljustice={};
    $scope.criminaljustice.addstatus=[];
    $scope.addOrRemoveaddStatus = function (accesskey) {
        var index = $scope.criminaljustice.addstatus.indexOf(accesskey);
        if(index < 0){
            $scope.criminaljustice.addstatus.push(accesskey);
        }else{
            $scope.criminaljustice.addstatus.splice(index, 1);
        }
    };

    $scope.clearSexOffender = function () {
        $scope.criminaljustice.sexOffenderInfo = null;
    };

    $scope.clearCrimeTypeOptions=function(){
        $scope.criminaljustice.againstPersons='';
        $scope.criminaljustice.violent='';
        $scope.criminaljustice.nonviolent='';
        $scope.criminaljustice.againstProperty='';
        $scope.criminaljustice.inchoateCrime='';
        $scope.criminaljustice.statutoryCrime='';
    };

    $scope.clearViolentOptions=function(){
        $scope.criminaljustice.violent='';
        $scope.criminaljustice.nonviolent='';
    };
    $scope.clearSentence=function(){
        $scope.criminaljustice.sentence='';
        $scope.criminaljustice.courtDates = [];
        $scope.courtDates = [''];
        $scope.clearSentenceDetails();
    };
    $scope.clearSentenceDetails=function(){
        $scope.criminaljustice.assignedFacility='';
        $scope.criminaljustice.facilityduration='';
        $scope.criminaljustice.incarcerationdate='';
        $scope.criminaljustice.esmtReleaseDate='';
        $scope.criminaljustice.probationOfficer={};
        $scope.criminaljustice.supervision ='';
        $scope.criminaljustice.supervisionlevel = '';
        $scope.criminaljustice.probationduration='';
        $scope.criminaljustice.probationdate='';
        $scope.criminaljustice.endOfPrbOrPrlDate='';
        $scope.criminaljustice.specificConditions='';
        $scope.criminaljustice.defermentPeriod='';
        $scope.criminaljustice.programDetails='';
    };

    $scope.clearcddate=function(){
        $scope.criminaljustice.cddate='';
        $scope.crimevalidation = false;
        $scope.clearSentence();
    }

    $scope.courtDates = [''];

    $scope.addCourtDate = function() {
        var newItemNo = $scope.courtDates.length+1;
        $scope.courtDates.push('');
    };

    $scope.removeCourtDate = function() {
        var lastItem = $scope.courtDates.length-1;
        $scope.courtDates.splice(lastItem);
    };

    $scope.clearSupervisionLevel = function () {
        $scope.criminaljustice.supervisionlevel = '';
    };

    $scope.clearSupervisionLevelEdit = function () {
        $scope.criminaljusticeedit.supervisionlevel = '';
    };

    $scope.addCriminalJusticeHistory = function (form, prntCriJusForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.criminaljustice.courtDates = $scope.courtDates;
            $http.post('/' + $scope.participantID + '/participants/criminaljustice', $scope.criminaljustice).then(function (data) {
                $scope.criminaljustice = {};
                $scope.criminaljustice.addstatus = [];
                $scope.criminaljustice.courtDates = [];
                $scope.courtDates = [''];
                toaster.pop({
                    type: 'success',
                    body: 'Client Criminal Justice History added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.$broadcast('show-errors-reset');
                prntCriJusForm.$setPristine();
                $scope.getParticipantCriminalJustice();
            },function(err){
                toaster.pop({
                    type: 'error',
                    body: err.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    // edit Criminal Justice History detials
    $scope.getCriminalJusticeByID = function (id) {
        $scope.criminaljusticeedit={};
        $http.get('/participants/criminaljustice/' + id).success(function (response) {
            if(response.message != "ID_NOT_FOUND") {
                $scope.editCjh = true;
                $scope.participantName=response.firstname+" "+response.lastname;
                $scope.criminaljustice = response.criminaljusticehistory[0];
                $scope.criminaljustice.offensedate = $filter('dateFormat')($scope.criminaljustice.offensedate);
                $scope.criminaljustice.cddate = $filter('dateFormat')($scope.criminaljustice.cddate);
                $scope.criminaljustice.incarcerationdate = $filter('dateFormat')($scope.criminaljustice.incarcerationdate);
                $scope.criminaljustice.esmtReleaseDate = $filter('dateFormat')($scope.criminaljustice.esmtReleaseDate);
                $scope.criminaljustice.probationdate = $filter('dateFormat')($scope.criminaljustice.probationdate);
                $scope.criminaljustice.endOfPrbOrPrlDate = $filter('dateFormat')($scope.criminaljustice.endOfPrbOrPrlDate);
                if($scope.criminaljustice.probationOfficer && $scope.criminaljustice.probationOfficer.userID && $scope.criminaljustice.probationOfficer.roleID) {
                    $scope.criminaljustice.probationOfficer = {"_id":response._id,"lastName":$scope.criminaljustice.probationOfficer.userID.lastName,"firstName":$scope.criminaljustice.probationOfficer.userID.firstName,"userID":$scope.criminaljustice.probationOfficer.userID._id,"role":$scope.criminaljustice.probationOfficer.roleID.roleName,"roleID":$scope.criminaljustice.probationOfficer.roleID._id};
                }
                var addstatus = $scope.criminaljustice.addstatus;

                if (addstatus) {
                    if(addstatus.indexOf('Habitual') > -1){
                        $scope.criminaljustice.habitual = true;
                    }
                    if(addstatus.indexOf('Juvenile') > -1){
                        $scope.criminaljustice.juvenile = true;
                    }
                    if(addstatus.indexOf('Sex Offender') > -1){
                        $scope.criminaljustice.sexOffender = true;
                    }
                    if(addstatus.indexOf('Drug Offender') > -1){
                        $scope.criminaljustice.drugOffender = true;
                    }
                }
                if(_.isEmpty($scope.criminaljustice.courtDates)){
                    $scope.courtDates = [];
                }else{
                    $scope.courtDates = [];
                    _.forEach($scope.criminaljustice.courtDates, function (courtDate) {
                        courtDate = $filter('dateFormat')(courtDate);
                        $scope.courtDates.push(courtDate);
                    })
                }
            }
        });
    };

    $scope.viewCriminalJusticeHistory = function (id) {
        $http.get('/participants/criminaljustice/' + id).success(function (response) {
            if(response.message != "ID_NOT_FOUND") {
                $scope.participantName=response.firstname+" "+response.lastname;
                $scope.criminaljusticeview = response.criminaljusticehistory[0];
                $scope.criminaljusticeview.offensedate = $filter('dateFormat')($scope.criminaljusticeview.offensedate);
                $scope.criminaljusticeview.cddate = $filter('dateFormat')($scope.criminaljusticeview.cddate);
                $scope.criminaljusticeview.incarcerationdate = $filter('dateFormat')($scope.criminaljusticeview.incarcerationdate);
                $scope.criminaljusticeview.esmtReleaseDate = $filter('dateFormat')($scope.criminaljusticeview.esmtReleaseDate);
                $scope.criminaljusticeview.probationdate = $filter('dateFormat')($scope.criminaljusticeview.probationdate);
                $scope.criminaljusticeview.endOfPrbOrPrlDate = $filter('dateFormat')($scope.criminaljusticeview.endOfPrbOrPrlDate);
                if(_.isEmpty($scope.criminaljusticeview.courtDates)){
                    $scope.courtDates = [];
                }else{
                    $scope.courtDates = [];
                    _.forEach($scope.criminaljusticeview.courtDates, function (courtDate) {
                        courtDate = $filter('dateFormat')(courtDate);
                        $scope.courtDates.push(courtDate);
                    })
                }
                $scope.viewCjh = true;
                $scope.addCjh = false;
            }
        });
    };

    $scope.updateCriminalJusticeHistory = function (form, prntCriJusForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.criminaljustice.courtDates = $scope.courtDates;
            $http.put('/participants/criminaljustice', $scope.criminaljustice).then(function (response) {
                toaster.pop({
                    type: 'success',
                    body: 'Client Criminal Justice History updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });

                $scope.criminaljustice = {};
                $scope.criminaljustice.addstatus = [];
                $scope.courtDates = [''];
                $scope.editCjh = false;
                prntCriJusForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getParticipantCriminalJustice();
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //cancel criminal justice update
    $scope.cancelUpdate = function(form){
        $scope.criminaljustice = {};
        $scope.editCjh = false;
        form.$setPristine();
        $scope.$broadcast('show-errors-reset');
    }

    //cancel criminal justice view
    $scope.cancelView = function(){
        $scope.viewCjh = false;
        $scope.editCjh = false;
        $scope.addCjh = true;
    }

    // delete participant's Criminal Justice History
    $scope.deleteCriminalJusticeHistory = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete client criminal justice history?", function (data) {
            if(data){
                $http.delete('/participants/criminaljustice/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client Criminal Justice History deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getParticipantCriminalJustice();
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

    //upload participant's CJH documents
    $scope.cjhDoc = {};
    $scope.uploadCjhDocument = function (form, prntCriJusForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/criminaljustice',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.cjhDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.cjhDoc = {};
                prntCriJusForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getCjhDocs();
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

    //cancel upload CJH document
    $scope.showAttachment = false;
    $scope.cancelCjhDocUpload = function(){
        $scope.cjhDoc = {};
        $scope.showAttachment = !$scope.showAttachment;
        $scope.$broadcast('show-errors-reset');
    }

    //used to get participant's CJH documents
    $scope.cjhDocs = [];
    $scope.getCjhDocs = function () {
        // $scope.showAttachment = true;
        $http.get($rootScope.participantID + '/participants/document/criminaljustice').success(function (res) {
            $scope.cjhDocs = res;
        });
    }

    //download participant's CJH document by id
    $scope.downloadCjhDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's CJH document by id
    $scope.deleteCjhDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getCjhDocs();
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
    }
}

angular
    .module('reentry')
    .controller('participantCriminalJusticeCtrl', participantCriminalJusticeCtrl);