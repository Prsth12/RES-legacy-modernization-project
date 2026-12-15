function participantAddressCtrl($rootScope, $state, $stateParams, $scope, $http, toaster, LookupService, ConfirmOnDelete, $filter, Upload, $window, $controller) {

    $controller('documentCtrl', {$scope: $scope});

    //lookup values
    $scope.states = [];

    LookupService.getAllStates().then(function (res) {
        $scope.states = res.data;
    });

    $scope.residencetypes = [];
    LookupService.getAllResidenceType().then(function (res) {
        $scope.residencetypes = res.data;
    });

    $scope.regions = [];
    LookupService.getRegions().then(function(res){
        $scope.regions = res.data;
    });

    $scope.participantID;

    function init() {
        $scope.participantID = $stateParams.participantID;
        $scope.viewAddr = false;
        $scope.editAddr = false;
        $scope.addAddr = true;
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

    $scope.addresses = [];

    //get residential information by participant id
    $scope.getParticipantAddresses = function () {
        $http.get('/participants/address/' + $scope.participantID).then(function (response) {
            if (response.data != null && response.data.message != "ID_NOT_FOUND" ) {
                $scope.firstname = response.data.firstname;
                $scope.lastname = response.data.lastname;
                $scope.participantName = response.data.firstname + " " + response.data.lastname;
                /*$scope.addresses = response.data.addresses;*/
                if(!_.isEmpty(response.data.addresses)){
                    $scope.addresses = [];
                    angular.forEach(response.data.addresses, function (rs) {
                        $scope.tempAddrObj = {
                            _id: rs._id,
                            address1: rs.address1,
                            city: rs.city,
                            state: rs.state?rs.state.stateDesc:"",
                            zip: rs.zip,
                            email: rs.email
                        };
                        $scope.pPhone = -1;
                        $scope.sPhone = -1;
                        angular.forEach(rs.phone, function (rsPhone, $index) {
                            /*$scope.pPhone = -1;
                            $scope.sPhone = -1;*/
                            if(rsPhone.phoneType == 'Primary'){
                                $scope.pPhone = $index;
                            } else if(rsPhone.phoneType == 'Secondary'){
                                if($index == 0){
                                    $scope.sPhone = $index;
                                }
                            }
                        });
                        if(rs.phone && rs.phone.length > 0){
                            if($scope.pPhone > -1){
                                $scope.tempAddrObj.phone = {
                                    phoneNum: rs.phone[$scope.pPhone].phoneNum,
                                    phoneType: rs.phone[$scope.pPhone].phoneType
                                };
                            } else if((($scope.sPhone== 0) && (rs.phone.length === 1))||($scope.sPhone!==0)){
                                $scope.tempAddrObj.phone = {
                                    phoneNum: rs.phone[0].phoneNum,
                                    phoneType: rs.phone[0].phoneType
                                };
                            } else {
                                $scope.tempAddrObj.phone = {
                                    phoneNum: rs.phone[1].phoneNum,
                                    phoneType: rs.phone[1].phoneType
                                };
                            }
                        }
                        $scope.addresses.push($scope.tempAddrObj);
                    });
                } else {
                    $scope.addresses = [];
                }
            }else{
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

    $scope.getParticipantAddresses();

    //if residential type = Transitional Home show supplier info
    $scope.restidenceDescription = '';
    $scope.residencetypeCheck = function (rid) {
        if(rid){
            _.find($scope.residencetypes, function (stat) {
                if (stat._id == rid) {
                    /* $scope.address.currentSupplier = '';
                     $scope.address.residenceSupplier = '';
                     $scope.address.monthlyRent = '';*/
                    $scope.restidenceDescription = stat.residenceTypeDesc;
                }
            })
        }
    }

    $scope.residenceSupplier = [];

    //get supplier by housing assistance service
    $scope.getResidenceSupplier = function () {
        $http.get('/supplier/services/housingAssistance').then(function (res) {
            /* $scope.address.residenceSupplier = '';*/
            $scope.residenceSupplier = res.data;
        }, function (err) {
            toaster.pop({
                type: 'warning',
                body: err.data.message,
                showCloseButton: true,
                timeout: 2000
            });
        });
    }

    $scope.address = {};

    //add participant's residentail information
    $scope.addAddress = function (addAddressesForm, prntAddrForm) {
        $scope.$broadcast('show-errors-check-validity');
        $scope.address.phone = [];
        $scope.address.phone = $scope.phoneNums;
        if (addAddressesForm.$valid && $scope.emptyValueCheck($scope.address)) {
            //$scope.address.phone = $scope.phoneNums;
            $http.post('/' + $scope.participantID + '/participants/addresses', $scope.address).then(function (data) {
                $scope.address = {};
                $scope.address.phone = [];
                $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
                $scope.restidenceDescription = '';
                toaster.pop({
                    type: 'success',
                    body: 'Client address added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getParticipantAddresses();
                prntAddrForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to add client address details',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
        else if (addAddressesForm.$invalid) {
            toaster.pop({
                type: 'error',
                body: 'Client address is invalid',
                showCloseButton: true,
                timeout: 2000
            });
        }
        else {
            toaster.pop({
                type: 'error',
                body: 'Client address is empty',
                showCloseButton: true,
                timeout: 2000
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
                        if (key2 != 'phoneType' && key2 != '_id' && key2 != '$$hashKey') {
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

    //get Address by addressID
    $scope.getAddressByID = function (id) {
        $http.get('/participants/addresses/' + id).success(function (response) {
            if (response.message != "ID_NOT_FOUND") {
                $scope.participantName = response.firstname + " " + response.lastname;
                $scope.address = response.addresses[0];
                $scope.residencetypeCheck($scope.address.residencetype);
                $scope.getResidenceSupplier();
                $scope.address.moveIn = $filter('dateFormat')($scope.address.moveIn);
                $scope.address.moveOut = $filter('dateFormat')($scope.address.moveOut);
                $scope.editAddr = true;
                //$scope.phoneNums = $scope.address.phone;
                $scope.phoneNums = ($scope.address.phone.length > 0) ? $scope.address.phone : [{
                    phoneNum: '',
                    phoneType: ''
                }];
            }
        });
    };

    $scope.addressview=[];
    //view participant address details
    $scope.viewAddress = function(id){
        $http.get('/participants/address/' + id).success(function (response) {
            if(response.message != "ID_NOT_FOUND") {
                $scope.participantName=response.firstname+" "+response.lastname;
                $scope.addressview = response.addresses;
                $scope.viewAddr = true;
                $scope.editAddr = false;
                $scope.addAddr = false;
            }
        });
    };

    //cancel address update
    $scope.cancelUpdate = function (form) {
        $scope.editAddr = false;
        $scope.address = {};
        $scope.restidenceDescription = '';
        $scope.address.phone = [];
        $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
        form.$setPristine();
        $scope.$broadcast('show-errors-reset');
    };

    //cancel address view
    $scope.cancelView = function () {
        $scope.editAddr = false;
        $scope.viewAddr = false;
        $scope.addAddr = true;
        $scope.address = {};
        $scope.restidenceDescription = '';
        $scope.address.phone = [];
        $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
    };

    //update participant's address id
    $scope.updateAddress = function (form, prntAddrForm) {
        $scope.$broadcast('show-errors-check-validity');
        $scope.address.phone = [];
        $scope.address.phone = $scope.phoneNums;
        if (form.$valid && $scope.emptyValueCheck($scope.address)) {
            $http.put('/participants/addresses', $scope.address).then(function (response) {
                $scope.address = {};
                $scope.address.phone = [];
                $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
                $scope.restidenceDescription = '';
                $scope.getParticipantAddresses();
                $scope.editAddr = false;
                toaster.pop({
                    type: 'success',
                    body: 'Client address updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                prntAddrForm.$setPristine();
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
                body: 'Client address is invalid',
                showCloseButton: true,
                timeout: 2000
            });

        } else {
            toaster.pop({
                type: 'error',
                body: 'Client address is empty',
                showCloseButton: true,
                timeout: 2000
            });
        }
    };

    //delete participant address by address id
    $scope.deleteAddress = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete client address?", function (data) {
            if (data) {
                $http.delete('/participants/addresses/' + id).then(function (response) {
                    $scope.getParticipantAddresses();
                    toaster.pop({
                        type: 'success',
                        body: 'Client address deleted successfully.',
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

    //upload participant's address documents
    $scope.addressDoc = {};
    $scope.uploadAddressDocument = function (form, prntAddrForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/residential',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.addressDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.addressDoc = {};
                prntAddrForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getAddrDocs();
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

    //cancel upload address document
    $scope.showAttachment = false;
    $scope.cancelAddrDocUpload = function(){
        $scope.addressDoc = {};
        $scope.showAttachment = !$scope.showAttachment;
        $scope.$broadcast('show-errors-reset');
    }

    //used to get participant's address documents
    $scope.addrDocs = [];
    $scope.getAddrDocs = function () {
        // $scope.showAttachment = true;
        $http.get($rootScope.participantID + '/participants/document/residential').success(function (res) {
            $scope.addrDocs = res;
        });
    }

    //download participant's address document by id
    $scope.downloadAddrDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's address document by id
    $scope.deleteAddrDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getAddrDocs();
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
    .controller('participantAddressCtrl', participantAddressCtrl);