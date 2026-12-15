/**
 *
 * Reentry Application module
 * Main services.js file
 *
 **/


//Functions to handle response and error to application
function handleSuccess(res, err) {
    if(res){
        return res;
    }else {
        return err;
    }
}

/*function handleError(err) {
    return { success: false, err: err.data };
}*/


//Service to get date from DB

function LookupService($http) {

    //Race
    this.addRace = function (race) {
        return $http.post('lookup/race', race).then(handleSuccess);
    }
    this.getAllRaces = function () {
        return $http.get('lookup/race').then(handleSuccess);
    }
    this.getRaceByID = function (id) {
        return $http.get('lookup/race/' + id).then(handleSuccess);
    }
    this.updateRace = function (id,race) {
        return $http.put('lookup/race/' +id,race).then(handleSuccess);
    }
    this.deleteRace = function (id) {
        return $http.delete('lookup/race/' + id).then(handleSuccess);
    }

    //Marital Status
    this.addMaritalStatus = function (mstatus) {
        return $http.post('lookup/maritalstatus', mstatus).then(handleSuccess);
    }
    this.getAllMaritalStatus = function () {
        return $http.get('lookup/maritalstatus').then(handleSuccess);
    }
    this.getMaritalStatusByID = function (id) {
        return $http.get('lookup/maritalstatus/' + id).then(handleSuccess);

    }
    this.updateMaritalStatus = function (id,mstatus) {
        return $http.put('lookup/maritalstatus/' +id,mstatus).then(handleSuccess);
    }
    this.deleteMaritalStatus = function (id) {
        return $http.delete('lookup/maritalstatus/' + id).then(handleSuccess);
    }

    // Immmediate Direct Service
    this.addImmediateDirectService = function (iDService) {
        return $http.post('lookup/iDService', iDService).then(handleSuccess);
    }
    this.getAllImmediateDirectService = function () {
        return $http.get('lookup/iDService').then(handleSuccess);
    }
    this.getImmediateDirectServiceByID = function (id) {
        return $http.get('lookup/iDService/' + id).then(handleSuccess);

    }
    this.updateImmediateDirectService = function (id,iDService) {
        return $http.put('lookup/iDService/' +id,iDService).then(handleSuccess);
    }
    this.deleteImmdiateDirectService = function (id) {
        return $http.delete('lookup/iDService/' + id).then(handleSuccess);
    }
    //Gender
    this.addGender = function (gender) {
        return $http.post('lookup/gender', gender).then(handleSuccess);
    }
    this.getAllGender = function () {
        return $http.get('lookup/gender').then(handleSuccess);
    }
    this.getGenderByID = function (id) {
        return $http.get('lookup/gender/' + id).then(handleSuccess);

    }
    this.updateGender = function (id,gender) {
        return $http.put('lookup/gender/' +id,gender).then(handleSuccess);
    }
    this.deleteGender = function (id) {
        return $http.delete('lookup/gender/' + id).then(handleSuccess);
    }

    //ResidenceType
    this.addResidenceType = function (residencetype) {
        return $http.post('lookup/residencetype', residencetype).then(handleSuccess);
    }
    this.getAllResidenceType = function () {
        return $http.get('lookup/residencetype').then(handleSuccess);
    }
    this.getResidenceTypeByID = function (id) {
        return $http.get('lookup/residencetype/' + id).then(handleSuccess);

    }
    this.updateResidenceType = function (id,residencetype) {
        return $http.put('lookup/residencetype/' +id,residencetype).then(handleSuccess);
    }
    this.deleteResidenceType = function (id) {
        return $http.delete('lookup/residencetype/' + id).then(handleSuccess);
    }

    //Religious
    this.addReligion = function (religion) {
        return $http.post('lookup/religion', religion).then(handleSuccess);
    }
    this.getAllReligion = function () {
        return $http.get('lookup/religion').then(handleSuccess);
    }
    this.getReligionByID = function (id) {
        return $http.get('lookup/religion/' + id).then(handleSuccess);
    }
    this.updateReligion = function (id,religion) {
        return $http.put('lookup/religion/' +id,religion).then(handleSuccess);
    }
    this.deleteReligion= function (id) {
        return $http.delete('lookup/religion/' + id).then(handleSuccess);
    }

    //States
    this.addStates = function (state) {
        return $http.post('lookup/state', state).then(handleSuccess);
    }
    this.getAllStates = function () {
        return $http.get('lookup/state').then(handleSuccess);
    }
    this.getStatesByID = function (id) {
        return $http.get('lookup/state/' + id).then(handleSuccess);

    }
    this.updateStates = function (id,state) {
        return $http.put('lookup/state/' +id,state).then(handleSuccess);
    }
    this.deleteState = function (id) {
        return $http.delete('lookup/state/' + id).then(handleSuccess);
    }

    //Supervisor
    this.addNewSupervisor = function (supervisor) {
        return $http.post('lookup/supervisor', supervisor).then(handleSuccess);
    }
    this.getAllSupervisor = function () {
        return $http.get('lookup/supervisor').then(handleSuccess);
    }
    this.getSupervisorByID = function (id) {
        return $http.get('lookup/supervisor/' + id).then(handleSuccess);
    }
    this.updateSupervisor = function (id,supervisor) {
        return $http.put('lookup/supervisor/' +id,supervisor).then(handleSuccess);
    }
    this.deleteSupervisor = function (id) {
        return $http.delete('lookup/supervisor/' + id).then(handleSuccess);
    }

    //Crime Of Convictions
    this.addCrimeOfConviction = function (crimeofconviction) {
        return $http.post('lookup/crimeofconviction', crimeofconviction).then(handleSuccess);
    }
    this.getAllCrimeOfConviction = function () {
        return $http.get('lookup/crimeofconviction').then(handleSuccess);
    }
    this.getCrimeOfConvictionByID = function (id) {
        return $http.get('lookup/crimeofconviction/' + id).then(handleSuccess);

    }
    this.updateCrimeOfConviction = function (id,crimeofconviction) {
        return $http.put('lookup/crimeofconviction/' +id,crimeofconviction).then(handleSuccess);
    }
    this.deleteCrimeOfConviction = function (id) {
        return $http.delete('lookup/crimeofconviction/' + id).then(handleSuccess);
    }

    //Native Language
    this.addNativeLanguage = function (nativelanguage) {
        return $http.post('lookup/nativelanguage', nativelanguage).then(handleSuccess);
    }
    this.getAllNativeLanguage = function () {
        return $http.get('lookup/nativelanguage').then(handleSuccess);
    }
    this.getNativeLanguageByID = function (id) {
        return $http.get('lookup/nativelanguage/' + id).then(handleSuccess);

    }
    this.updateNativeLanguage = function (id,nativelanguage) {
        return $http.put('lookup/nativelanguage/' +id,nativelanguage).then(handleSuccess);
    }
    this.deleteNativeLanguage = function (id) {
        return $http.delete('lookup/nativelanguage/' + id).then(handleSuccess);
    }

    //Assignment Status
    this.addAssignmentStatus = function (assignmentstatus) {
        return $http.post('lookup/assignmentstatus', assignmentstatus).then(handleSuccess);
    }
    this.getAllAssignmentStatus = function () {
        return $http.get('lookup/assignmentstatus').then(handleSuccess);
    }
    this.getAssignmentStatusByID = function (id) {
        return $http.get('lookup/assignmentstatus/' + id).then(handleSuccess);
    }
    this.updateAssignmentStatus = function (id,assignmentstatus) {
        return $http.put('lookup/assignmentstatus/' +id,assignmentstatus).then(handleSuccess);
    }
    this.deleteAssignmentStatus = function (id) {
        return $http.delete('lookup/assignmentstatus/' + id).then(handleSuccess);

    }

    //Assessment Frequency
    this.addAssessmentFrequency = function (assessmentfrequency) {
        return $http.post('lookup/assessmentfrequency', assessmentfrequency).then(handleSuccess);
    }
    this.getAllAssessmentFrequency = function () {
        return $http.get('lookup/assessmentfrequency').then(handleSuccess);
    }
    this.getAssessmentFrequencyByID = function (id) {
        return $http.get('lookup/assessmentfrequency/' + id).then(handleSuccess);
    }
    this.updateAssessmentFrequency = function (id,assessmentfrequency) {
        return $http.put('lookup/assessmentfrequency/' +id,assessmentfrequency).then(handleSuccess);
    }
    this.deleteAssessmentFrequency = function (id) {
        return $http.delete('lookup/assessmentfrequency/' + id).then(handleSuccess);

    }



    //Users

    this.getAllUsers = function () {
        return $http.get('adminusers').then(handleSuccess);
    }
    /*this.addNewUser = function (user) {
        return $http.post('adminusers', user).then(handleSuccess('Error in add Race'));
    }
    this.getAllUsers = function () {
        return $http.get('adminusers').then(handleSuccess('Error in add Race'));
    }
    this.editUser = function (id) {
        return $http.get('adminusers/' + id).then(handleSuccess('Error in add Race'));

    }
    this.updateUser = function (useredit) {
        console.log(useredit);
        return $http.put('/adminusers', + useredit).then(handleSuccess('Error in add Race'));
    }
    this.deleteUser = function (id) {
        return $http.delete('adminusers/' + id).then(handleSuccess('Error in add Race'));
    }*/

    //Employment Type
    this.addEmploymentType = function (employmenttype) {
        return $http.post('lookup/employmenttype', employmenttype).then(handleSuccess);
    }
    this.getAllEmploymentTypes = function () {
        return $http.get('lookup/employmenttype').then(handleSuccess);
    }
    this.getEmploymentTypeByID = function (id) {
        return $http.get('lookup/employmenttype/' + id).then(handleSuccess);
    }
    this.updateEmploymentType = function (id,employmenttype) {
        return $http.put('lookup/employmenttype/' +id,employmenttype).then(handleSuccess);
    }
    this.deleteEmploymentType = function (id) {
        return $http.delete('lookup/employmenttype/' + id).then(handleSuccess);
    }
    //Job Code
    this.addJobCode = function (jobcode) {
        return $http.post('lookup/jobcode', jobcode).then(handleSuccess);
    }
    this.getAllJobCodes = function () {
        return $http.get('lookup/jobcode').then(handleSuccess);
    }
    this.getJobCodeByID = function (id) {
        return $http.get('lookup/jobcode/' + id).then(handleSuccess);
    }
    this.updateJobCode = function (id,jobcode) {
        return $http.put('lookup/jobcode/' +id,jobcode).then(handleSuccess);
    }
    this.deleteJobCode = function (id) {
        return $http.delete('lookup/jobcode/' + id).then(handleSuccess);
    }
    //Program Name
    this.addProgramName = function (programname) {
        return $http.post('lookup/programname', programname).then(handleSuccess);
    }
    this.getAllProgramNames = function () {
        return $http.get('lookup/programname').then(handleSuccess);
    }
    this.getProgramNameByID = function (id) {
        return $http.get('lookup/programname/' + id).then(handleSuccess);
    }
    this.updateProgramName = function (id,programname) {
        return $http.put('lookup/programname/' +id,programname).then(handleSuccess);
    }
    this.deleteProgramName = function (id) {
        return $http.delete('lookup/programname/' + id).then(handleSuccess);
    }


    //Internal Program Name
    this.addInternalProgramName = function (internalprogramname) {
        return $http.post('/lookup/internalprogramname', internalprogramname).then(handleSuccess);
    }
    this.getAllInternalProgramNames = function () {
        return $http.get('/lookup/internalprogramname').then(handleSuccess);
    }
    this.getInternalProgramNameByID = function (id) {
        return $http.get('/lookup/internalprogramname/' +id).then(handleSuccess);
    }
    this.updateInternalProgramName = function (id,internalprogramname) {
        return $http.put('/lookup/internalprogramname/' +id, internalprogramname).then(handleSuccess);
    }
    this.deleteInternalProgramName = function (id) {
        return $http.delete('/lookup/internalprogramname/' +id).then(handleSuccess);
    }

    //Initiative
    this.addInitiativeLookup = function (initative) {
        return $http.post('/lookup/initiative', initative).then(handleSuccess);
    }
    this.getAllInitiativeLookups = function () {
        return $http.get('/lookup/initiative').then(handleSuccess);
    }
    this.getInitiativeLookupByID = function (id) {
        return $http.get('/lookup/initiative/' +id).then(handleSuccess);
    }
    this.updateInitiativeLookup = function (id,initative) {
        return $http.put('/lookup/initiative/' +id, initative).then(handleSuccess);
    }
    this.deleteInitiativeLookup = function (id) {
        return $http.delete('/lookup/initiative/' +id).then(handleSuccess);
    };

    //Employer
    this.addEmployer = function (employer) {
        return $http.post('lookup/employer', employer).then(handleSuccess);
    }
    this.getAllEmployers = function () {
        return $http.get('lookup/employer').then(handleSuccess);
    }
    this.getEmployerByID = function (id) {
        return $http.get('lookup/employer/' + id).then(handleSuccess);
    }
    this.updateEmployer = function (id,employer) {
        return $http.put('lookup/employer/' +id,employer).then(handleSuccess);
    }
    this.deleteEmployer = function (id) {
        return $http.delete('lookup/employer/' + id).then(handleSuccess);
    }

    //Insurance Carrier
    this.addInsuranceCarrier = function (insurancecarrier) {
        return $http.post('lookup/insurancecarrier', insurancecarrier).then(handleSuccess);
    }
    this.getAllInsuranceCarriers = function () {
        return $http.get('lookup/insurancecarrier').then(handleSuccess);
    }
    this.getInsuranceCarrierByID = function (id) {
        return $http.get('lookup/insurancecarrier/' + id).then(handleSuccess);
    }
    this.updateInsuranceCarrier = function (id,insurancecarrier) {
        return $http.put('lookup/insurancecarrier/' +id,insurancecarrier).then(handleSuccess);
    }
    this.deleteInsuranceCarrier = function (id) {
        return $http.delete('lookup/insurancecarrier/' + id).then(handleSuccess);
    }

    //Goals
    this.addGoal= function (goal) {
        return $http.post('lookup/goal', goal).then(handleSuccess);
    };
    this.getGoals = function () {
        return $http.get('lookup/goals').then(handleSuccess);
    };
    this.getGoalByID = function (id) {
        return $http.get('lookup/goal/' + id).then(handleSuccess);
    };
    this.updateGoal = function (id,goal) {
        return $http.put('lookup/goal/' +id,goal).then(handleSuccess);
    };
    this.deleteGoal = function (id) {
        return $http.delete('lookup/goal/' +id).then(handleSuccess);
    };

    //Grant and Donations Sources
    this.addGDSource = function (gdsource) {
        return $http.post('lookup/gdsources', gdsource).then(handleSuccess);
    };
    this.getGDSources = function () {
        return $http.get('lookup/gdsources').then(handleSuccess);
    };
    this.getGDSourceByID = function (id) {
        return $http.get('lookup/gdsources/' + id).then(handleSuccess);
    };
    this.updateGDSource = function (id,gdsource) {
        return $http.put('lookup/gdsources/' +id,gdsource).then(handleSuccess);
    };
    this.deleteGDSource = function (id) {
        return $http.delete('lookup/gdsources/' +id).then(handleSuccess);
    };

    //Reason for Placement with your Organization
    this.addRFPlacement = function (rfplacement) {
        return $http.post('lookup/rfplacement', rfplacement).then(handleSuccess);
    };
    this.getRFPlacements = function () {
        return $http.get('lookup/rfplacement').then(handleSuccess);
    };
    this.getRFPlacementByID = function (id) {
        return $http.get('lookup/rfplacement/' + id).then(handleSuccess);
    };
    this.updateRFPlacement = function (id,rfplacement) {
        return $http.put('lookup/rfplacement/' +id,rfplacement).then(handleSuccess);
    };
    this.deleteRFPlacement = function (id) {
        return $http.delete('lookup/rfplacement/' +id).then(handleSuccess);
    };

    //Region
    this.addRegion = function (region) {
        return $http.post('lookup/region', region).then(handleSuccess);
    };
    this.getRegions = function () {
        return $http.get('lookup/region').then(handleSuccess);
    };
    this.getUserRegions = function () {
        return $http.get('/users/region').then(handleSuccess);
    };
    this.getRegionByID = function (id) {
        return $http.get('lookup/region/' + id).then(handleSuccess);
    };
    this.updateRegion = function (id,region) {
        return $http.put('lookup/region/' +id,region).then(handleSuccess);
    };
    this.deleteRegion = function (id) {
        return $http.delete('lookup/region/' +id).then(handleSuccess);
    };

    //Referral Sources
    this.addReferralSource = function (referralSource) {
        return $http.post('lookup/referralsource', referralSource).then(handleSuccess);
    };
    this.getReferralSources = function () {
        return $http.get('lookup/referralsource').then(handleSuccess);
    };
    this.getReferralSourcesRegion = function () {
        return $http.get('lookup/referralsourceregion').then(handleSuccess);
    };
    this.getReferralSourceByID = function (id) {
        return $http.get('lookup/referralsource/' + id).then(handleSuccess);
    };
    this.updateReferralSource = function (id,referralSource) {
        return $http.put('lookup/referralsource/' +id,referralSource).then(handleSuccess);
    };
    this.deleteReferralSource = function (id) {
        return $http.delete('lookup/referralsource/' +id).then(handleSuccess);
    };

    //Skills Set
    this.addSkillsSet = function (sset) {
        return $http.post('/lookup/skillsset', sset).then(handleSuccess);
    };
    this.getAllSkillsSet = function () {
        return $http.get('lookup/skillsset').then(handleSuccess);
    };
    this.getSkillsSetByID = function (id) {
        return $http.get('lookup/skillsset/' + id).then(handleSuccess);
    };
    this.updateSkillsSet = function (id, sset) {
        return $http.put('lookup/skillsset/' + id, sset).then(handleSuccess);
    };
    this.deleteSkillsSet = function (id) {
        return $http.delete('lookup/skillsset/' + id).then(handleSuccess);
    };

    this.regionSetup = function (regionID, availableRegion) {
        return $http.put('/admin/region',{regionID: regionID, availableRegion: availableRegion} ).then(handleSuccess);
    }

    //Adhoc Service
    this.addAdhocServiceType = function (serviceType) {
        return $http.post('/lookup/adhocservice', serviceType).then(handleSuccess);
    };
    this.getAllAdhocServiceType = function () {
        return $http.get('lookup/adhocservice').then(handleSuccess);
    };
    this.getAdhocServiceTypeByID = function (id) {
        return $http.get('lookup/adhocservice/' + id).then(handleSuccess);
    };
    this.updateAdhocServiceType = function (id, serviceType) {
        return $http.put('lookup/adhocservice/' + id, serviceType).then(handleSuccess);
    };
    this.deleteAdhocServiceType = function (id) {
        return $http.delete('lookup/adhocservice/' + id).then(handleSuccess);
    };
}

function fileUpload($http) {
    this.uploadFileToUrl = function(file, uploadUrl, reqBody, callback){
        var fd = new FormData();
        fd.append('file', file);
        fd.append('data', reqBody);

        $http.post(uploadUrl, fd, {
            transformRequest: angular.identity,
            headers: {'Content-Type': undefined}
        }).success(function(response){
            callback(true, response);
        }).error(function(error){
            callback(false, error);
        });
    }

}

function accessService ($rootScope){

    var service = {
        authorize: authorize,
        constants: {
            authorised: 0,
            loginRequired: 1,
            notAuthorised: 2
        }
    };

    return service;

    function authorize(loginRequired, requiredPermissions, permissionCheckType) {
        var result = service.constants.authorised,
            user = $rootScope.currentUser && $rootScope.currentUser.user,
            loweredPermissions = [],
            hasPermission = true,
            permission,
            readPermission,
            writePermission;

        permissionCheckType = permissionCheckType || 'atLeastOne';

        if (loginRequired === true && user === undefined) {
            result = service.constants.loginRequired;

        } else if ((loginRequired === true && user != undefined) &&
            (requiredPermissions === undefined || requiredPermissions.length === 0)) {
            result = service.constants.authorised;

        } else if (requiredPermissions) {

            loweredPermissions = [];

            angular.forEach(user.roles, function (permission) {
                loweredPermissions.push(permission.toLowerCase());
            });
            for (var i = 0; i < requiredPermissions.length; i += 1) {
                permission = requiredPermissions[i].toLowerCase();

                if (permissionCheckType === 'combinationRequired') {
                    hasPermission = hasPermission && loweredPermissions.indexOf(permission) > -1;
                    // if all the permissions are required and hasPermission is false there is no point carrying on
                    if (hasPermission === false) {
                        break;
                    }
                } else if (permissionCheckType === 'atLeastOne') {

                    hasPermission = loweredPermissions.indexOf(permission) > -1;

                    if(hasPermission === false){
                        readPermission = permission+'.read';
                        hasPermission = loweredPermissions.indexOf(readPermission) > -1;
                    }

                    if(hasPermission === false){
                        writePermission = permission+'.write';
                        hasPermission = loweredPermissions.indexOf(writePermission) > -1;
                    }

                    // if we only need one of the permissions and we have it there is no point carrying on
                    if (hasPermission) {
                        break;
                    }
                }
            }

            result = hasPermission ?
                service.constants.authorised :
                service.constants.notAuthorised;
        }

        return result;
    }
}

function dialogModal($modal){

    return function (message, title, okButton, cancelButton) {
        // setup default values for buttons
        // if a button value is set to false, then that button won't be included
        okButton = okButton===false ? false : (okButton || 'Confirm');
        cancelButton = cancelButton===false ? false : (cancelButton || 'Cancel');

        // setup the Controller to watch the click
        var ModalInstanceCtrl = function ($scope, $modalInstance, settings) {
            // add settings to scope
            angular.extend($scope, settings);
            // ok button clicked
            $scope.ok = function () {
                $modalInstance.close(true);
            };
            // cancel button clicked
            $scope.cancel = function () {
                $modalInstance.dismiss('cancel');
            };
        };

        // open modal and return the instance (which will resolve the promise on ok/cancel clicks)
        var modalInstance = $modal.open({
            template: '<div class="dialog-modal"> \
                  <div class="modal-body"><h3>{{modalBody}}</h3></div> \
                  <div class="modal-footer"> \
                      <button class="btn btn-primary" ng-click="ok()" ng-show="okButton">{{okButton}}</button> \
                      <button class="btn btn-warning" ng-click="cancel()" ng-show="cancelButton">{{cancelButton}}</button> \
                  </div> \
              </div>',
            controller: ModalInstanceCtrl,
            windowClass: "animated fadeIn",
            resolve: {
                settings: function() {
                    return {
                        modalBody: message,
                        okButton: okButton,
                        cancelButton: cancelButton
                    };
                }
            }
        });
        // return the modal instance
        return modalInstance;
    }
}

function ConfirmOnDelete ($modal){

    this.confirm = confirm;

    function confirm(message, callback) {
        var okButton = 'Confirm';
        var cancelButton = 'Cancel';

        var ModalInstanceCtrl = function ($scope, $modalInstance, settings) {
            angular.extend($scope, settings);
            // ok button clicked
            $scope.ok = function () {
                $modalInstance.close(true);
                callback(true);
            };
            // cancel button clicked
            $scope.cancel = function () {
                $modalInstance.dismiss('cancel');
                callback(false);
            };
        };

        // open modal and return the instance (which will resolve the promise on ok/cancel clicks)
        var modalInstance = $modal.open({
            template: '<div class="dialog-modal"> \
                  <div class="modal-body"><h3>{{modalBody}}</h3></div> \
                  <div class="modal-footer"> \
                      <button class="btn btn-primary" ng-click="ok()" ng-show="okButton">{{okButton}}</button> \
                      <button class="btn btn-warning" ng-click="cancel()" ng-show="cancelButton">{{cancelButton}}</button> \
                  </div> \
              </div>',
            controller: ModalInstanceCtrl,
            windowClass: "animated fadeIn",
            resolve: {
                settings: function() {
                    return {
                        modalBody: message,
                        okButton: okButton,
                        cancelButton: cancelButton
                    };
                }
            }
        });

        return modalInstance;
    }
}

function ConfirmOnAccept ($modal){

    this.confirm = confirm;

    function confirm(message, callback) {
        var okButton = 'Accept';
        var cancelButton = 'Decline';

        var ModalInstanceCtrl = function ($scope, $modalInstance, settings) {
            angular.extend($scope, settings);
            // ok button clicked
            $scope.ok = function () {
                $modalInstance.close(true);
                callback(true);
            };
            // cancel button clicked
            $scope.cancel = function () {
                $modalInstance.dismiss('cancel');
                callback(false);
            };
        };

        // open modal and return the instance (which will resolve the promise on ok/cancel clicks)
        var modalInstance = $modal.open({
            template: '<div class="dialog-modal"> \
                  <div class="modal-body"><h3>{{modalBody}}</h3></div> \
                  <div class="modal-footer"> \
                      <button class="btn btn-primary" ng-click="ok()" ng-show="okButton">{{okButton}}</button> \
                      <button class="btn btn-warning" ng-click="cancel()" ng-show="cancelButton">{{cancelButton}}</button> \
                  </div> \
              </div>',
            controller: ModalInstanceCtrl,
            windowClass: "animated fadeIn",
            resolve: {
                settings: function() {
                    return {
                        modalBody: message,
                        okButton: okButton,
                        cancelButton: cancelButton
                    };
                }
            }
        });

        return modalInstance;
    }
}

function ConfirmOnDefault ($modal){

    this.confirm = confirm;

    function confirm(message, callback) {
        var okButton = 'Accept';
        var cancelButton = 'Decline';

        var ModalInstanceCtrl = function ($scope, $modalInstance, settings) {
            angular.extend($scope, settings);
            // ok button clicked
            $scope.ok = function () {
                $modalInstance.close(true);
                callback(true);
            };
            // cancel button clicked
            $scope.cancel = function () {
                $modalInstance.dismiss('cancel');
                callback(false);
            };
        };

        // open modal and return the instance (which will resolve the promise on ok/cancel clicks)
        var modalInstance = $modal.open({
            template: '<div class="dialog-modal"> \
                  <div class="modal-body"><h3>{{modalBody}}</h3>\
                  <span>&#8226; All future transactions and subscriptions will be charged to this card.</span><br>\
                  <span>&#8226; Any balances due on your account will be charged to this card upon completion of set-up of your default payment method.</span>\
                  </div> \
                  <div class="modal-footer"> \
                      <button class="btn btn-primary" ng-click="ok()" ng-show="okButton">{{okButton}}</button> \
                      <button class="btn btn-warning" ng-click="cancel()" ng-show="cancelButton">{{cancelButton}}</button> \
                  </div> \
              </div>',
            controller: ModalInstanceCtrl,
            windowClass: "animated fadeIn",
            resolve: {
                settings: function() {
                    return {
                        modalBody: message,
                        okButton: okButton,
                        cancelButton: cancelButton
                    };
                }
            }
        });

        return modalInstance;
    }
}

function ConfirmOnYNDefault ($modal){

    this.confirm = confirm;

    function confirm(message, callback) {
        var okButton = 'Yes';
        var cancelButton = 'No';

        var ModalInstanceCtrl = function ($scope, $modalInstance, settings) {
            angular.extend($scope, settings);
            // ok button clicked
            $scope.ok = function () {
                $modalInstance.close(true);
                callback(true);
            };
            // cancel button clicked
            $scope.cancel = function () {
                $modalInstance.dismiss('cancel');
                callback(false);
            };
        };

        // open modal and return the instance (which will resolve the promise on ok/cancel clicks)
        var modalInstance = $modal.open({
            template: '<div class="dialog-modal"> \
                  <div class="modal-body"><h3>{{modalBody}}</h3></div> \
                  <div class="modal-footer"> \
                      <button class="btn btn-primary" ng-click="ok()" ng-show="okButton">{{okButton}}</button> \
                      <button class="btn btn-warning" ng-click="cancel()" ng-show="cancelButton">{{cancelButton}}</button> \
                  </div> \
              </div>',
            controller: ModalInstanceCtrl,
            windowClass: "animated fadeIn",
            resolve: {
                settings: function() {
                    return {
                        modalBody: message,
                        okButton: okButton,
                        cancelButton: cancelButton
                    };
                }
            }
        });

        return modalInstance;
    }
}

function ParticipantService($http) {

    //Participants
    this.getParticipants = function () {
        return $http.get('/participants').then(handleSuccess);
    }

    this.ParticipantsWithAssessmentRecords = function () {
        return $http.get('/participants/assessments').then(handleSuccess);
    }

    this.getActiveParticipants = function () {
        return $http.get('/participants_active').then(handleSuccess);
    }

    this.getActiveServiceParticipants = function () {
        return $http.get('/participants_active_serviceregion').then(handleSuccess);
    }

    this.viewParticipants = function () {
        return $http.get('/participants').then(handleSuccess);
    }
    this.getAttendanceParticipants = function () {
        return $http.get('/attendances/participants').then(handleSuccess);
    }
}

function CookieService($cookieStore, $browser){
    this.setValue = function (key, value) {
        $browser.cookies(key, angular.toJson(value));
        $cookieStore.put(key, value);
    }

    this.getValue = function (key) {
        return $cookieStore.get(key);
    }

    this.getFreshValue = function (key) {
        var value = $browser.cookies()[key];
        try {
            return value ? angular.fromJson(value) : value;
        } catch (err) {
            return value;
        }
    }

    this.removeValue = function (key) {
        $browser.cookies(key, undefined);
        return $cookieStore.remove(key);
    }

}

function AuthStateService($rootScope, CookieService, Idle, $window) {
    var pendingToken,
        EXPECTED_USER_KEY = 'REENTRY_EXPECTED_USER_ID',
        SESSION_CHANGED_KEY = 'REENTRY_SESSION_CHANGED',
        memorySessionValues = {},
        sessionStorage = (function () {
            try {
                return $window.sessionStorage;
            } catch (err) {
                return null;
            }
        }()),
        readSessionValue = function (key) {
            try {
                if (sessionStorage) {
                    var storedValue = sessionStorage.getItem(key);
                    if (storedValue !== null) {
                        return storedValue;
                    }
                }
            } catch (err) {
                // Fall through to the in-memory value.
            }
            return memorySessionValues[key] || null;
        },
        writeSessionValue = function (key, value) {
            memorySessionValues[key] = value;
            try {
                if (sessionStorage) {
                    sessionStorage.setItem(key, value);
                }
            } catch (err) {
                // Authentication still falls back to in-memory state when
                // sessionStorage is unavailable.
            }
        },
        removeSessionValue = function (key) {
            delete memorySessionValues[key];
            try {
                if (sessionStorage) {
                    sessionStorage.removeItem(key);
                }
            } catch (err) {
                // See writeSessionValue fallback above.
            }
        },
        clearMemory = function () {
            pendingToken = undefined;
            $rootScope.currentUser = undefined;
            $rootScope.user = undefined;
            $rootScope.client = undefined;
            $rootScope.clientlogo = undefined;
            $rootScope.clientDetails = undefined;
            $rootScope.participantID = false;
            $rootScope.notificationFlag = false;
            $rootScope.caseplanID = undefined;
            $rootScope.viewEvId = undefined;
            $rootScope.editparticipant = undefined;
            $rootScope.viewparticipant = undefined;
            $rootScope.photo = undefined;
            $rootScope.selDate = undefined;
            $rootScope.startTime = undefined;
            $rootScope.activeTab = undefined;
            Idle.unwatch();
        },
        markSessionChanged = function () {
            writeSessionValue(SESSION_CHANGED_KEY, '1');
            clearMemory();
        };

    this.clearMemory = clearMemory;

    this.resetForLogin = function () {
        CookieService.removeValue('USER_TOKEN');
        removeSessionValue(EXPECTED_USER_KEY);
        removeSessionValue(SESSION_CHANGED_KEY);
        clearMemory();
    };

    this.clear = this.resetForLogin;

    this.invalidate = function () {
        CookieService.removeValue('USER_TOKEN');
        markSessionChanged();
    };

    this.endLocalSession = function (token) {
        var currentCookieToken = CookieService.getFreshValue('USER_TOKEN');

        // A newer login in another tab owns a different shared cookie. Keep
        // that cookie intact, but never display its identity in this tab.
        if (!currentCookieToken || currentCookieToken === token) {
            CookieService.removeValue('USER_TOKEN');
        }
        markSessionChanged();
    };

    this.blockSessionChange = markSessionChanged;

    this.isSessionChanged = function () {
        return readSessionValue(SESSION_CHANGED_KEY) === '1';
    };

    this.matchesExpectedIdentity = function (userID) {
        var expectedUserID = readSessionValue(EXPECTED_USER_KEY);
        return Boolean(userID && (!expectedUserID || expectedUserID === userID.toString()));
    };

    this.begin = function (token) {
        if (this.isSessionChanged()) {
            return false;
        }
        clearMemory();
        pendingToken = token;
        $rootScope.currentUser = {token: token};
        return true;
    };

    this.set = function (currentUser, allowIdentityChange, authenticationReady) {
        var userID = currentUser && currentUser.user && currentUser.user._id;

        if (!currentUser || !currentUser.token || !userID ||
            (!allowIdentityChange && !this.matchesExpectedIdentity(userID))) {
            markSessionChanged();
            return false;
        }

        clearMemory();
        currentUser.authenticationReady = Boolean(authenticationReady);
        CookieService.setValue('USER_TOKEN', currentUser.token);
        $rootScope.currentUser = currentUser;
        $rootScope.user = currentUser.user;
        $rootScope.client = currentUser.user && currentUser.user.client && currentUser.user.client.clientID;
        writeSessionValue(EXPECTED_USER_KEY, userID.toString());
        removeSessionValue(SESSION_CHANGED_KEY);
        if (!currentUser.authenticationReady) {
            pendingToken = currentUser.token;
        }
        Idle.watch();
        return true;
    };

    this.markReady = function (token) {
        if (!this.isCurrentToken(token) || !$rootScope.currentUser.user) {
            return false;
        }
        $rootScope.currentUser.authenticationReady = true;
        pendingToken = undefined;
        return true;
    };

    this.isCurrentToken = function (token) {
        return Boolean(token && $rootScope.currentUser && $rootScope.currentUser.token === token &&
            CookieService.getFreshValue('USER_TOKEN') === token);
    };

    this.isHydrating = function (token) {
        return pendingToken === token;
    };

    this.handleUnauthorized = function (requestToken) {
        var currentCookieToken = CookieService.getFreshValue('USER_TOKEN');

        if (this.isSessionChanged()) {
            return 'ignore';
        }

        if (currentCookieToken && requestToken !== currentCookieToken) {
            // The response belongs to an older request. If this tab already
            // uses (or is hydrating) the newer token, leave it untouched.
            if (($rootScope.currentUser && $rootScope.currentUser.token === currentCookieToken) ||
                pendingToken === currentCookieToken) {
                return 'ignore';
            }

            markSessionChanged();
            return 'sessionChanged';
        }

        this.invalidate();
        return 'invalid';
    };
}

function verificationService($http) {
    this.checkValidPhone = function (phone) {
        return $http.post('/users/phone',{phone: phone}).then(handleSuccess);
    }
}

function AssessmentService($http) {
    this.addAssessment = function (prcntID, questions, status, cond) {
        return $http.post('/' + prcntID + '/participants/assessment', {questions : questions,
            status:status, hasPrevCurrent: cond}).then(handleSuccess);
    };

    this.addAssessmentLink = function (questions, status, cond, token) {
        return $http.post('/participants/assessment/sendmaillink/callback/'+token, {questions : questions,
            status:status, hasPrevCurrent: cond}).then(handleSuccess);
    }

}

function ExportService($http) {
    this.exportDataService = function (url, params) {
        return $http.get(url + true + '/' + params).then(function (res) {
            return res;
        }, function (err) {
            return err;
        })
    };

    this.exportOptService = function (title, pageSize, pageOrientation, format, res) {
        switch (format) {
            case 'PDF':
                var exportDataTemp = [];
                var exportData = [];
                angular.forEach(res.data.header, function (field, key) {
                    exportDataTemp.push({text: field, fillColor: 'grey', color: 'white', bold: true});
                });
                exportData.push(exportDataTemp);
                angular.forEach(res.data.data, function (dataObj) {
                    exportDataTemp = [];
                    angular.forEach(res.data.header, function (field, key) {
                        exportDataTemp.push(dataObj[key] ? dataObj[key].toString() : "");
                    });
                    exportData.push(exportDataTemp);
                });
                var pdfContentsDefinition = {
                    defaultStyle: {
                        fontSize: 11
                    },
                    // a string or { width: number, height: number }
                    pageSize: pageSize,
                    // by default we use portrait, you can change it to landscape if you wish
                    pageOrientation: pageOrientation,
                    header: {text: '\n' + title + '\n\n', alignment: 'center', fontSize: 14, bold: true},
                    footer: {text: "www.reentrysoftware.com", alignment: 'center'},
                    content: []
                };
                pdfContentsDefinition.content.push({
                    table: {
                        dontBreakRows: true,
                        headerRows: 1,
                        body: exportData
                    },
                    headlineLevel: 1
                });
                return pdfMake.createPdf(pdfContentsDefinition).download(title + '.pdf');
                break;
            case 'CSV':
                var exportDataTemp = [];
                var exportData = '';
                angular.forEach(res.data.header, function (field, key) {
                    exportDataTemp.push(field);
                });
                angular.forEach(res.data.data, function (dataObj) {
                    //exportDataTemp = [];
                    angular.forEach(res.data.header, function (field, key) {
                        if (_.isArray(dataObj[key])) {
                            var output = dataObj[key].join(', ');
                            exportData += "\"" + output + "\",";
                        } else {
                            if(_.isString(dataObj[key])){
                                dataObj[key] = dataObj[key].replace(/"/g, '""');
                            }
                            exportData += (dataObj[key] ? "\"" +dataObj[key] + "\"," : ",");
                        }
                    });
                    exportData += '\n';
                });
                var blob = new Blob([(exportDataTemp + '\n' + exportData)], {
                    type: "application/csv;charset=utf-8"
                });
                return saveAs(blob, [title + ".csv"]);
                break;
            case 'Excel':
                var exportDataTemp = [];
                var exportData = [];
                angular.forEach(res.data.header, function (field, key) {
                    exportDataTemp.push(field);
                });
                exportData.push(exportDataTemp);
                angular.forEach(res.data.data, function (dataObj) {
                    exportDataTemp = [];
                    angular.forEach(res.data.header, function (field, key) {
                        exportDataTemp.push(dataObj[key] ? dataObj[key].toString() : "");
                    });
                    exportData.push(exportDataTemp);
                });

            function datenum(v, date1904) {
                if (date1904) v += 1462;
                var epoch = Date.parse(v);
                return (epoch - new Date(Date.UTC(1899, 11, 30))) / (24 * 60 * 60 * 1000);
            };

            function getSheet(data, opts) {
                var ws = {};
                var range = {s: {c: 10000000, r: 10000000}, e: {c: 0, r: 0}};
                for (var R = 0; R != data.length; ++R) {
                    for (var C = 0; C != data[R].length; ++C) {
                        if (range.s.r > R) range.s.r = R;
                        if (range.s.c > C) range.s.c = C;
                        if (range.e.r < R) range.e.r = R;
                        if (range.e.c < C) range.e.c = C;
                        var cell = {v: data[R][C]};
                        if (cell.v == null) continue;
                        var cell_ref = XLSX.utils.encode_cell({c: C, r: R});

                        if (typeof cell.v === 'number') cell.t = 'n';
                        else if (typeof cell.v === 'boolean') cell.t = 'b';
                        //For date fields change the date datatype in excel export
                        /*else if (cell.v instanceof Date || cell.v.match(/^[0-9]{2}-[0-9]{2}-[0-9]{4}$/)) {
                            cell.t = 'n';
                            cell.z = XLSX.SSF._table[14];
                            cell.v = datenum(cell.v);
                        }*/
                        //Above code commentted due to print date as string in excel
                        else cell.t = 's';

                        ws[cell_ref] = cell;
                    }
                }
                if (range.s.c < 10000000) ws['!ref'] = XLSX.utils.encode_range(range);
                return ws;
            };

            function Workbook() {
                if (!(this instanceof Workbook)) return new Workbook();
                this.SheetNames = [];
                this.Sheets = {};
            }

                var wb = new Workbook(), ws = getSheet(exportData);
                /* add worksheet to workbook */
                wb.SheetNames.push(title);
                wb.Sheets[title] = ws;
                var wbout = XLSX.write(wb, {bookType: 'xlsx', bookSST: true, type: 'binary'});

            function s2ab(s) {
                var buf = new ArrayBuffer(s.length);
                var view = new Uint8Array(buf);
                for (var i = 0; i != s.length; ++i) view[i] = s.charCodeAt(i) & 0xFF;
                return buf;
            }

                return saveAs(new Blob([s2ab(wbout)], {type: "application/octet-stream"}), title + '.xlsx');
                break;
            default:
                alert('Format not available');
        }
    }
}

//To check the region conflict
function ConfirmOnRegionChange ($http, ConfirmOnDelete){
    this.changeRegionAlert = changeRegionAlert;

    function changeRegionAlert(message, module, docID, regionID, callback) {
        $http.get('/participants/regionavail/' + docID + '/' + regionID).then(function (res) {
            if (res.data.assignmentHistory == false) {
                callback(res.data);
            } else if(res.data.assignmentHistory){
                ConfirmOnDelete.confirm(message, function (data) {
                    if(data){
                        callback(res.data);
                    }
                })
            } else {
                alert('Not available to update');
            }
        });
    }
}

function dashboardConfigService($http) {
    this.getdashboardConfig = function (plan, roles) {
        //User selected widgets
        var list = [];
        return $http.get('dashboard/settings/'+plan).then(function(res){
            _.forEach(res.data.countWidgets, function(data){
                if(roles.indexOf(data.role) > -1 || roles.indexOf(data.role+'.read') > -1 || roles.indexOf(data.role+'.write') > -1){
                    list.push(data.text);
                }
            })
        return list;
        });
    }
}

function updateArchiveAssessmentService($http) {
    this.updateArchive = function (assessment) {
        return $http.put('/participants/archive/assessment', assessment).then(handleSuccess);
    }
}
/**
 *
 * Pass all functions into module
 *
 */
angular.module('reentry')
		.service('LookupService', LookupService)
        .service('fileUpload', fileUpload)
        .service('accessService', accessService)
        .service('dialogModal',dialogModal)
        .service('ConfirmOnDelete',ConfirmOnDelete)
        .service('ConfirmOnAccept',ConfirmOnAccept)
        .service('ConfirmOnDefault',ConfirmOnDefault)
        .service('ConfirmOnYNDefault',ConfirmOnYNDefault)
        .service('ParticipantService',ParticipantService)
        .service('CookieService',CookieService)
        .service('AuthStateService',AuthStateService)
        .service('AssessmentService',AssessmentService)
        .service('ExportService',ExportService)
        .service('ConfirmOnRegionChange',ConfirmOnRegionChange)
        .service('verificationService',verificationService)
        .service('dashboardConfigService',dashboardConfigService)
        .service('updateArchiveAssessmentService',updateArchiveAssessmentService);
