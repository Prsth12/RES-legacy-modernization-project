function participantEmploymentCtrl($state, $stateParams, $scope, $http, toaster, LookupService, ConfirmOnDelete, $filter, $rootScope,Upload) {

    $scope.participantID;

    function init() {
        $scope.participantID = $stateParams.participantID;
        $scope.viewEmp = false;
        $scope.editEmp = false;
        $scope.addEmp = true;
        if (!$scope.participantID) {
            $state.go("participants.view_participants");
        }
    }

    init();

    $scope.phoneNums = [{phone: '', type: ''}];
    $scope.addNewPhoneNum = function(phoneForm) {
        $scope.$broadcast('show-errors-check-validity');
        if(phoneForm.$valid){
            if($scope.phoneNums.length < 10){
                if($scope.phoneNums[$scope.phoneNums.length -1].phone){
                    if($scope.phoneNumSetting()){
                        $scope.phoneNums.push({phone: '', type: ''})
                    }
                } else {
                    alert('Empty phone number not allowed');
                }
            } else {
                alert('Only 10 phone numbers are allowed');
            }
        } else {
            console.log('Please select correct phone num');
        }
    };

    $scope.removePhoneNum = function() {
        var lastItem = $scope.phoneNums.length-1;
        $scope.phoneNums.splice(lastItem);
        if($scope.phoneNums.length-1 < 0){
            $scope.phoneNums.push({phone: '', type: ''});
        }
    };

    $scope.phoneNumSetting = function () {
        $scope.pPhoneCount = 0;
        $scope.sPhoneCount = 0;
        angular.forEach($scope.phoneNums, function (phone) {
            if(phone.type){
                if(phone.type == 'primary'){
                    $scope.pPhoneCount += 1;
                } else{
                    $scope.sPhoneCount += 1;
                }
            }
            if(($scope.pPhoneCount >= 2) || ($scope.sPhoneCount >= 2)){
                return false;
            }
        });
        if(($scope.pPhoneCount >= 2) || ($scope.sPhoneCount >= 2)){
            $scope.phoneNums[$scope.phoneNums.length -1].type = '';
            alert('Only 1 primary and Secondary phone numbers are allowed');
        } else {
            return true;
        }
    };

    //lookup values
    $scope.states = [];
    LookupService.getAllStates().then(function (res) {
        $scope.states = res.data;
    });

    $scope.employmenttypes = [];
    LookupService.getAllEmploymentTypes().then(function (res) {
        $scope.employmenttypes = res.data;
    });

    $scope.employers = [];
    LookupService.getAllEmployers().then(function (res) {
        $scope.employers = res.data;
    });

    $scope.jobcodes = [];
    LookupService.getAllJobCodes().then(function (res) {
        $scope.jobcodes = res.data;
    });

    $scope.clearNewJob = function () {
        $scope.employment.newjob = {};
    };

    $scope.employments = [];
    //get all employment details for participant
    $scope.getParticipantEmployments = function () {
        $http.get('/participants/employments/' + $scope.participantID).then(function (res) {
            if (res.data != null && res.data.message != "ID_NOT_FOUND") {
                $scope.firstname = res.data.firstname;
                $scope.lastname = res.data.lastname;
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.employments = res.data.employments;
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
    $scope.getParticipantEmployments();

    $scope.clearTermination=function(){
        $scope.employment.termination = '';
        $scope.employment.leavingreason = '';
    };

    $scope.calcEmpDuration = function(start, end){
        var end = new Date(end);
        var start = new Date(start);
        if(end >= start) {
            var year = end.getFullYear();
            var month = end.getMonth() + 1;
            var day = end.getDate();
            var yy = start.getFullYear();
            var mm = start.getMonth() + 1;
            var dd = start.getDate();
            var years, months;
            // months
            months = month - mm;
            if (day < dd) {
                months = months - 1;
            }
            // years
            years = year - yy;
            if (month * 100 + day < mm * 100 + dd) {
                years = years - 1;
                months = months + 12;
            }
            var duration = years+" Year(s) "+months+" month(s)";
            $scope.employment.empDuration = duration;
        } else {
            $scope.employment.empDuration = '';
        }
    };

    $scope.getMandatoryEmpType = function () {
        $http.get('/education/mandatory').then(function (res) {
            $scope.showMandatoryLinc = res.data;
        })
    }

    $scope.getMandatoryEmpType();

    $scope.employment = {};
    $scope.employment.newjob = {};
    $scope.employment.empDuration = '';
    //add participant employment details
    $scope.addEmployment = function (form, prntEmpForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            if ($scope.employment.isEmployed == 'Yes') {
                $scope.employment.termination = '';
                $scope.employment.leavingreason = '';
            }
            $http.post('/' + $scope.participantID + '/participants/employments', $scope.employment).then(function (data) {
                $scope.employment = {};
                $scope.employment.newjob = {};
                $scope.getParticipantEmployments();
                toaster.pop({
                    type: 'success',
                    body: 'Client employment added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                prntEmpForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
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

    //get Employment by EmploymentID
    $scope.getEmploymentByID = function (id) {
        $http.get('/participants/employment/' + id).success(function (response) {
            if(response.message != "ID_NOT_FOUND") {
                $scope.employment = response.employments[0];
                $scope.employment.startdate = $filter('dateFormat')($scope.employment.startdate);
                $scope.employment.enddate = $filter('dateFormat')($scope.employment.enddate);
                if((!$scope.employment.empDuration) || ($scope.employment.empDuration == '')){
                    $scope.calcEmpDuration($scope.employment.startdate,$scope.employment.enddate);
                }
                $scope.editEmp = true;
            }
        });
    };

    //cancel employment update
    $scope.cancelUpdate = function(form){
        $scope.employment = {};
        $scope.employment.newjob = {};
        $scope.editEmp = false;
        form.$setPristine();
        $scope.$broadcast('show-errors-reset');
    };

    //cancel employment view
    $scope.cancelView = function(){
        $scope.viewEmp = false;
        $scope.editEmp = false;
        $scope.addEmp = true;
    }

    $scope.employmentview = {};
    $scope.viewEmployment = function (id) {
        $http.get('/participants/employment/info/' + id).success(function (response) {
            if(response.message != "ID_NOT_FOUND") {
                $scope.employmentview = response.employments[0];
                $scope.employmentview.startdate = $filter('dateFormat')($scope.employmentview.startdate);
                $scope.employmentview.enddate = $filter('dateFormat')($scope.employmentview.enddate);

                $scope.viewEmp = true;
                $scope.editEmp = false;
                $scope.addEmp = false;
            }
        });
    };

    $scope.updateEmployment = function (form, prntEmpForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $http.put('/participants/employment', $scope.employment).then(function (response) {
                $scope.employment = {};
                $scope.employment.newjob = {};
                $scope.editEmp = false;
                $scope.getParticipantEmployments();
                toaster.pop({
                    type: 'success',
                    body: 'Client employment updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                prntEmpForm.$setPristine();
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

    //delete participant employment
    $scope.deleteEmployment = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete client employment?", function (data) {
            if (data) {
                $http.delete('/participants/employment/' + id)
                    .then(function (response) {
                        $scope.getParticipantEmployments();
                        toaster.pop({
                            type: 'success',
                            body: 'Client employment deleted successfully.',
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

    //upload participant's employment documents
    $scope.employmentDoc = {};
    $scope.uploadEmpDocument = function (form, prntEmpForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/employment',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.employmentDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.employmentDoc = {};
                prntEmpForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getEmpDocs();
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

    //cancel upload employment document
    $scope.showAttachment = false;
    $scope.cancelEmpDocUpload = function(){
        $scope.employmentDoc = {};
        $scope.showAttachment = !$scope.showAttachment;
        $scope.$broadcast('show-errors-reset');
    }

    //used to get participant's employment documents
    $scope.empDocs = [];
    $scope.getEmpDocs = function () {
        // $scope.showAttachment = true;
        $http.get($rootScope.participantID + '/participants/document/employment').success(function (res) {
            $scope.empDocs = res;
        });
    }

    $scope.downloadEmpDoc=function(docId){
        window.open('/participants/document/'+docId);
    }

    //delete participant's employment document by id
    $scope.deleteEmpDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getEmpDocs();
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
    .controller('participantEmploymentCtrl', participantEmploymentCtrl);