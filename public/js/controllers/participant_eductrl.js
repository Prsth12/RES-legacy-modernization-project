function participantEducationCtrl($state, $stateParams, $scope, $http, toaster, LookupService, ConfirmOnDelete, $filter, $rootScope, Upload, $controller) {

    $controller('documentCtrl', {$scope: $scope});

    $scope.participantID;

    function init() {
        $scope.participantID = $stateParams.participantID;
        $scope.editEdu = false;
        if (!$scope.participantID) {
            $state.go("participants.view_participants");
        }
    }

    init();

    //lookup values
    $scope.states = [];

    LookupService.getAllStates().then(function (res) {
        $scope.states = res.data;
    });


    $scope.clearOtherCert=function(){
        $scope.education.diplomaOrCertificationOthers='';
    }

    $scope.educations = [];
    //get all education details for participant
    $scope.getParticipantEducations = function () {
        $http.get('/participants/educations/' + $scope.participantID).then(function (res) {
            if (res.data != null && res.data.message != "ID_NOT_FOUND") {
                $scope.firstname = res.data.firstname;
                $scope.lastname = res.data.lastname;
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.educations = res.data.educations;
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
    $scope.getParticipantEducations();

    $scope.getMandatoryEducType = function () {
        $http.get('/education/mandatory').then(function (res) {
            $scope.showMandatoryLinc = res.data;
        })
    }

    $scope.getMandatoryEducType();


    $scope.education = {};
    //add participant education details
    $scope.addEducation = function (addEducationForm, prntEduForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (addEducationForm.$valid && $scope.emptyValueCheck($scope.education)) {
            var arrCourse = [];
            _.forEach($scope.gedCertifications, function(course){
                if(!_.isEmpty(course.status)  || !_.isEmpty(course.course) || !_.isEmpty(course.finalGpa) || !_.isEmpty(course.courseComponentGpa)){
                    arrCourse.push(course)
                }
            })
            $scope.education.gedCertifications = arrCourse;
            $http.post('/' + $scope.participantID + '/participants/education', $scope.education).then(function (data) {
                $scope.getParticipantEducations();
                $scope.education = {};
                toaster.pop({
                    type: 'success',
                    body: 'Client education added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                prntEduForm.$setPristine();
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
    //Adding GEDS
    $scope.gedCertifications = [{status: '', course: '', finalGpa: '', courseComponentGpa: ''}];
    $scope.addNewGed = function (GED, innerForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (innerForm.$valid) {
            var len = $scope.gedCertifications.length;
            var emptyCheck = (GED.status || GED.course || GED.finalGpa || GED.courseComponentGpa)
            if (!emptyCheck) {
                toaster.pop({
                    type: 'error',
                    body: 'Empty GED Certification not allowed.',
                    showCloseButton: true,
                    timeout: 2000
                });
            } else if (len < 4 ) {
                if(len == 1){
                    $scope.gedCertifications.push({status: '', course: '', finalGpa: '', courseComponentGpa: ''});
                }else{
                    var emptyRow = true;
                    _.forEach($scope.gedCertifications, function(course){
                        if(_.isEmpty(course.status)  && _.isEmpty(course.course) && _.isEmpty(course.finalGpa) && _.isEmpty(course.courseComponentGpa)){
                            emptyRow = false;
                        }
                    })
                    if(emptyRow){
                        $scope.gedCertifications.push({status: '', course: '', finalGpa: '', courseComponentGpa: ''});
                    }else{
                        toaster.pop({
                            type: 'error',
                            body: 'Empty GED Certification not allowed.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                }
            }else if(len == 4){
                toaster.pop({
                    type: 'warning',
                    body: 'Only 4 certifications are allowed.',
                    showCloseButton: true,
                    timeout: 2000
                });
            }
        }
    };
    $scope.checkdubGEDCourse = function (course, index) {
        var arrLength = 0;
        _.filter($scope.gedCertifications, function (obj) {
            if (course == obj.course && course != '') {
                arrLength++;
            }
        })
        if(arrLength > 1){
            $scope.gedCertifications[index].course = '';
            toaster.pop({
                type: 'warning',
                body: "Duplicate Course Components is not allowed",
                showCloseButton: true,
                timeout: 2000
            });
        }
    }
    //remove GEDS
    $scope.removeGeds = function (index) {
        $scope.gedCertifications.splice(index, 1);
        if (_.isEmpty($scope.gedCertifications)) {
            $scope.gedCertifications = [{status: '', course: '', finalGpa: '', courseComponentGpa: ''}];
        }
    };
    //Clear GEDS fields
    $scope.clearGEDS = function (opt) {
        if(opt === "GED") {
            $scope.gedCertifications = [{status: '', course: '', finalGpa: '', courseComponentGpa: ''}];
        }else{
            $scope.gedCertifications = [];
        }
    };
    // Empty value check
    $scope.emptyValueCheck = function (input) {
        var result = false;
        _.forEach(input, function (value, key) {
            if (key != 'updatedBy' && key != 'updated' && key != 'createdBy' && key != 'created' && key != '_id') {
                if (!_.isEmpty(value)) {
                    result = true;
                    return false;
                }
            }
        });
        return result;
    }
    //get participant education by id
    $scope.getEducationByID = function (id) {
        $http.get('/participants/education/' + id).success(function (response) {
            if(response.message != "ID_NOT_FOUND") {
                $scope.education = response.educations[0];
                $scope.gedCertifications = $scope.education.gedCertifications.length ? $scope.education.gedCertifications :[{status: '', course: '', finalGpa: '', courseComponentGpa: ''}];
                $scope.education.startDate = $filter('dateFormat')($scope.education.startDate);
                $scope.education.endDate = $filter('dateFormat')($scope.education.endDate);
                $scope.editEdu = true;
            }
        });
    };

    //cancel education update
    $scope.cancelUpdate = function (form) {
        $scope.editEdu = false;
        $scope.education = {};
        form.$setPristine();
        $scope.$broadcast('show-errors-reset');
    };

    //update participant education
    $scope.updateEducation = function (form, prntEduForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid && $scope.emptyValueCheck($scope.education)) {
            var arrCourse = [];
            _.forEach($scope.gedCertifications, function(course){
                if(!_.isEmpty(course.status)  || !_.isEmpty(course.course) || !_.isEmpty(course.finalGpa) || !_.isEmpty(course.courseComponentGpa)){
                    arrCourse.push(course)
                }
            })
            $scope.education.gedCertifications = arrCourse;
            $http.put('/participants/education', $scope.education).then(function (response) {
                $scope.getParticipantEducations();
                $scope.education = {};
                $scope.editEdu = false;
                toaster.pop({
                    type: 'success',
                    body: 'Client education updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                prntEduForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        } else if (form.$invalid) {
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

    //delete participant education details
    $scope.deleteEducation = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete client education?", function (data) {
            if(data){
                $http.delete('/participants/education/' + id).then(function (response) {
                    $scope.getParticipantEducations();
                    toaster.pop({
                        type: 'success',
                        body: 'Client education deleted successfully.',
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

    //upload participant's Education documents
    $scope.eduDoc = {};
    $scope.uploadEduDocument = function (form, prntEduForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/education',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.eduDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.eduDoc = {};
                prntEduForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getEduDocs();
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

    //cancel upload education document
    $scope.showAttachment = false;
    $scope.cancelEduDocUpload = function(){
        $scope.eduDoc = {};
        $scope.showAttachment = !$scope.showAttachment;
        $scope.$broadcast('show-errors-reset');
    }

    //used to get participant's education documents
    $scope.eduDocs = [];
    $scope.getEduDocs = function () {
        // $scope.showAttachment = true;
        $http.get($rootScope.participantID + '/participants/document/education').success(function (res) {
            $scope.eduDocs = res;
        });
    }

    //download participant's education document by id
    $scope.downloadEduDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's education document by id
    $scope.deleteEduDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getEduDocs();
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
    .controller('participantEducationCtrl', participantEducationCtrl);