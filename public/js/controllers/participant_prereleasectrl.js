function participantPreReleaseCtrl($state, $stateParams, $scope, $http, $filter, toaster, ConfirmOnDelete, LookupService, $rootScope,Upload, $controller) {

    $controller('documentCtrl', {$scope: $scope});
    $scope.participantID;
    function init() {
        $scope.participantID = $stateParams.participantID;
        $scope.viewPreRelease = false;
        $scope.editPreRelease = false;
        $scope.addPreRelease = true;
        if (!$scope.participantID) {
            $state.go("participants.view_participants");
        }
    }

    init();


    //Phone numbers
    $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
    $scope.addNewPhoneNum = function(phoneForm) {
        $scope.$broadcast('show-errors-check-validity');
        if(phoneForm.$valid){
            if($scope.phoneNums.length < 10){
                if($scope.phoneNums[$scope.phoneNums.length -1].phoneNum){
                    if($scope.phoneNumSetting(-1)){
                        $scope.phoneNums.push({phoneNum: '', phoneType: ''})
                    }
                } else {
                    alert('Empty phone number not allowed');
                }
            } else {
                alert('Only 10 phone numbers are allowed');
            }
        } else {
            alert('Invalid data not allowed');
        }
    };
    $scope.removePhoneNum = function() {
        var lastItem = $scope.phoneNums.length-1;
        $scope.phoneNums.splice(lastItem);
        if($scope.phoneNums.length-1 < 0){
            $scope.phoneNums.push({phoneNum: '', phoneType: ''});
        }
    };
    $scope.phoneNumSetting = function (index) {
        $scope.pPhoneCount = 0;
        $scope.sPhoneCount = 0;
        angular.forEach($scope.phoneNums, function (phone) {
            if(phone.phoneType){
                if(phone.phoneType == 'Primary'){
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
            if(index > -1){
                $scope.phoneNums[index].phoneType = '';
            }
            alert('Only 1 primary and Secondary phone numbers are allowed');
        } else {
            return true;
        }
    };

    $scope.state=[];
    LookupService.getAllStates().then(function (res) {
        $scope.state = res.data;
    });

    //get all pre-release contacts for participant
    $scope.prereleasecontacts = [];
    $scope.getParticipantPreReleaseContacts = function () {
        $http.get('/participants/prereleasecontacts/' + $scope.participantID).then(function (res) {
            if (res.data) {
                $scope.firstname = res.data.firstname;
                $scope.lastname = res.data.lastname;
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                //$scope.prereleasecontacts = res.data.prereleasecontacts;
                if (res.data.prereleasecontacts) {
                    $scope.prereleasecontacts = [];
                    angular.forEach(res.data.prereleasecontacts, function (rs) {
                        $scope.tempPRObj = {
                            _id: rs._id,
                            contactname: rs.contactname,
                            city: rs.city,
                            state: rs.state,
                            zip: rs.zip,
                            relationship: rs.relationship,
                            releaseDate: rs.releaseDate
                        };
                        $scope.pPhone = -1;
                        $scope.sPhone = -1;
                        angular.forEach(rs.phone, function (rsPhone, $index) {
                            /*$scope.pPhone = -1;
                            $scope.sPhone = -1;*/
                            if (rsPhone.phoneType == 'Primary') {
                                $scope.pPhone = $index;
                            } else if (rsPhone.phoneType == 'Secondary') {
                                if ($index == 0) {
                                    $scope.sPhone = $index;
                                }
                            }
                        });

                        if (rs.phone && rs.phone.length > 0) {
                            if ($scope.pPhone > -1) {
                                $scope.tempPRObj.phone = {
                                    phoneNum: rs.phone[$scope.pPhone].phoneNum,
                                    phoneType: rs.phone[$scope.pPhone].phoneType
                                };
                            } else if ((($scope.sPhone == 0) && (rs.phone.length === 1)) || ($scope.sPhone !== 0)) {
                                $scope.tempPRObj.phone = {
                                    phoneNum: rs.phone[0].phoneNum,
                                    phoneType: rs.phone[0].phoneType
                                };
                            } else {
                                $scope.tempPRObj.phone = {
                                    phoneNum: rs.phone[1].phoneNum,
                                    phoneType: rs.phone[1].phoneType
                                };
                            }
                        }
                        $scope.prereleasecontacts.push($scope.tempPRObj);
                    });
                }
            } else {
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

    $scope.prereleasecontactsview=[];
    $scope.viewPrereleaseContacts = function(id){
        $http.get('/participants/prereleasecontacts/'+id).then(function (res){
            $scope.prereleasecontactsview=res.data;
            $scope.viewPreRelease = true;
            $scope.addPreRelease = false;
        });
    }

    //Add a new Prerelease Contact details
    $scope.addPrereleaseContact = function (form, prntPreCntForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.prereleasecontact.phone = $scope.phoneNums;
            $http.post('/' + $scope.participantID + '/participants/prereleasecontact', $scope.prereleasecontact).then(function (data) {
                $scope.prereleasecontact = {};
                $scope.prereleasecontact.phone = [];
                $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
                toaster.pop({
                    type: 'success',
                    body: 'Client Pre-Release Home Plan added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.$broadcast('show-errors-reset');
                prntPreCntForm.$setPristine();
                $scope.getParticipantPreReleaseContacts ();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    $scope.resetPrereleaseContactForm = function () {
        $scope.prereleasecontact = {};
    }


    // edit participant's prerelease contact detials
    $scope.getcbiProgramByID = function (id) {
        $http.get('/participants/cbiprogram/' + id).success(function (response) {
            if(response.message != "ID_NOT_FOUND") {
                $scope.participantName=response.firstname+" "+response.lastname;
                $scope.prereleasecontact = response.prereleasecontacts[0];
                //$scope.prereleasecontact._id=response._id;
                $scope.prereleasecontact.releaseDate = $filter('dateFormat')($scope.prereleasecontact.releaseDate);
                $scope.editPreRelease = true;
                //$scope.phoneNums = $scope.prereleasecontact.phone;
                $scope.phoneNums = ($scope.prereleasecontact.phone.length > 0) ? $scope.prereleasecontact.phone : [{
                    phoneNum: '',
                    phoneType: ''
                }];
            }
        });
    };

    // updata participant's prerelease contact detials
    $scope.updatePrereleaseContact = function (form, prntPreCntForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.prereleasecontact.phone = $scope.phoneNums;
            $http.put('/participants/prereleasecontact', $scope.prereleasecontact)
                .then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client Pre-Release Home Plan updated successfully.',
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
    };

    //cancel criminal justice update
    $scope.cancelUpdate = function(form){
        $scope.prereleasecontact = {};
        $scope.prereleasecontact.phone = [];
        $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
        $scope.editPreRelease = false;
        form.$setPristine();
        $scope.$broadcast('show-errors-reset');
    }

    //cancel criminal justice view
    $scope.cancelView = function(){
        $scope.viewPreRelease = false;
        $scope.editPreRelease = false;
        $scope.addPreRelease = true;
    }

    // delete participant's prerelease contact detials
    $scope.deletePrereleaseContact = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete client prerelease contact?", function (data) {
            if(data){
                $http.delete('/participants/prereleasecontact/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client Pre-Release Home Plan deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getParticipantPreReleaseContacts();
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

    //upload participant's Pre-Release documents
    $scope.prDoc = {};
    $scope.uploadPrDocument = function (form, prntPreCntForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/prerelease',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.prDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.prDoc = {};
                prntPreCntForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getPrDocs();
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

    //cancel upload Pre-Release document
    $scope.showAttachment = false;
    $scope.cancelPrDocUpload = function(){
        $scope.prDoc = {};
        $scope.showAttachment = !$scope.showAttachment;
        $scope.$broadcast('show-errors-reset');
    }

    //used to get participant's Pre-Release documents
    $scope.prDocs = [];
    $scope.getPrDocs = function () {
        // $scope.showAttachment = true;
        $http.get($rootScope.participantID + '/participants/document/prerelease').success(function (res) {
            $scope.prDocs = res;
        });
    }

    //download participant's Pre-Release document by id
    $scope.downloadPrDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's Pre-Release document by id
    $scope.deletePrDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getPrDocs();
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

    $scope.getMandatoryEducType = function () {
        $http.get('/education/mandatory').then(function (res) {
            $scope.showMandatoryLinc = res.data;
        })
    }

    $scope.getMandatoryEducType();


}

angular
    .module('reentry')
    .controller('participantPreReleaseCtrl', participantPreReleaseCtrl);