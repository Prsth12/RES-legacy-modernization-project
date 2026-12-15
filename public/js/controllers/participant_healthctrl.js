function participantHealthCtrl($state, $stateParams, $scope, $http, DTOptionsBuilder, DTColumnBuilder, DTColumnDefBuilder, toaster, LookupService, ConfirmOnDelete,$window, $filter, $rootScope, Upload) {

    $scope.participantID;

    $scope.drugOfChoiceList = ['Prescription Drugs','Hallucinogens','Cannabinoids','Anabolic Steroids','Opioids and Morphine Derivatives','Depressants',
        'Inhalants','Stimulants'];
    $scope.drugTypes = ['AMP(Amphetamine)','BAR(Barbiturates)','Benzodiazepine','Bupropin','Cocaine','ETG (Alcohol)',
            'K2(K2)','MDMA/XTC(Ecstasy)','Meth','MET/MAMP(Methamphetamine)','MOP(Morphine)','Opiate','Oxycodone',
            'PCP(Phencyclidine)','THC'];  

    function init() {
        $scope.participantID = $stateParams.participantID;
        if (!$scope.participantID) {
            $state.go("participants.view_participants");
        }
    }

    init();

    /* ----------------- Participant Physical Health - Chronic Illness changes - start ---------------------- */

    $scope.chronicIllnesses = [];
    //get all chronic illnessess by participant id
    $scope.getAllChronicIllnessess = function () {
        $http.get('/participants/chronicillnesses/' + $scope.participantID).then(function (res) {
            if (res.data) {
                $scope.participantName = res.data.firstname + ' ' + res.data.lastname;
                $scope.chronicIllnesses = res.data.chronicillnesses;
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
        },function (err) {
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

    //$scope.getAllChronicIllnessess();

    //Clear chronic illness fields -- Start
    $scope.clearReceivingTx=function(rec){
        if (rec === "YES") {
            $scope.chronicillness.typeOfTreatment = '';
            $scope.chronicillness.treatmentFacility = '';
            $scope.chronicillness.location = '';
            $scope.chronicillness.contact = '';
            $scope.chronicillness.treatmentDuration = '';
            $scope.chronicillness.hasPrescribedMedications='';
        }
        else if (rec === "NO") {
            $scope.chronicillness.typeOfTreatment = '';
            $scope.chronicillness.treatmentFacility = '';
            $scope.chronicillness.location = '';
            $scope.chronicillness.contact = '';
            $scope.chronicillness.treatmentDuration = '';
            $scope.chronicillness.hasPrescribedMedications='';
            $scope.ciPrescribedMedications = [];
        }
    };

    $scope.clearCounterMedications=function(med){
        if (med === "YES") {
            $scope.counterMedications = [{type: "",dosage:""}];
        } else{
            $scope.counterMedications = [];
        }
    };

    $scope.counterMedications = [{type: "",dosage:""}];
    $scope.addcounterMedication = function (counterMedication, counterMedicationsForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (counterMedicationsForm.$valid) {
            var len = $scope.counterMedications.length;
            var arrLength = (_.filter($scope.counterMedications, {
                'type': counterMedication.type,
                'dosage': counterMedication.dosage
            })).length;
            var dupFieldCheck = (counterMedication.type || counterMedication.dosage);
            if (!dupFieldCheck) {
                return false;
            } else if (arrLength > 1) {
                alert('Duplicate not allowed');
                var lastItem = $scope.counterMedications.length - 1;
                $scope.counterMedications[lastItem] = ({type: '', dosage: ''});
                return false;
            } else if (len < 10) {
                $scope.counterMedications.push({type: '', dosage: ''});
                return true;
            } else {
                alert('Maximum length reached');
            }
        }
    };

    $scope.removecounterMedications = function () {
        var lastItem = $scope.counterMedications.length - 1;
        $scope.counterMedications.splice(lastItem);
        if ($scope.counterMedications.length - 1 < 0) {
            $scope.counterMedications.push({type: '', dosage: ''});
        }
    }

    $scope.clearPrescribedMedications=function(med){
        if (med === "YES") {
            $scope.ciPrescribedMedications = [{type: "",dosage:""}];
        }
        else if (med === "NO") {
            $scope.ciPrescribedMedications = [];
        }
    };

    $scope.ciPrescribedMedications = [{type: "",dosage:""}];
    $scope.addCIPrescribedMedication = function (chronicillness, prescribedMedicationsForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (prescribedMedicationsForm.$valid) {
            var len = $scope.ciPrescribedMedications.length;
            var arrLength = (_.filter($scope.ciPrescribedMedications, {
                'type': chronicillness.type,
                'dosage': chronicillness.dosage
            })).length;
            var dupFieldCheck = (chronicillness.type || chronicillness.dosage);
            if (!dupFieldCheck) {
                return false;
            } else if (arrLength > 1) {
                alert('Duplicate not allowed');
                var lastItem = $scope.ciPrescribedMedications.length - 1;
                $scope.ciPrescribedMedications[lastItem] = ({type: '', dosage: ''});
                return false;
            } else if (len < 10) {
                $scope.ciPrescribedMedications.push({type: '', dosage: ''});
                return true;
            } else {
                alert('Maximum length reached');
            }
        }
    };

    $scope.removeCIPrescribedMedications = function () {
        var lastItem = $scope.ciPrescribedMedications.length - 1;
        $scope.ciPrescribedMedications.splice(lastItem);
        if ($scope.ciPrescribedMedications.length - 1 < 0) {
            $scope.ciPrescribedMedications.push({type: '', dosage: ''});
        }
    }

    $scope.medicalEquipmentClear=function(section){
        if(section=='physical'){
            $scope.physicaldisability.medicalEquipments = [];
            $scope.physicaldisability.medicalEquipmentsOther='';
            $scope.physicaldisability.medicalEquipmentMobility=false;
            $scope.physicaldisability.medicalEquipmentBrace=false;
            $scope.physicaldisability.medicalEquipmentCommunication=false;
            $scope.physicaldisability.medicalEquipmentProsthetic=false;
            $scope.physicaldisability.medicalEquipmentPhysical=false;
            $scope.physicaldisability.medicalEquipmentOther=false;
        }else if(section=='chronic'){
            $scope.chronicillness.medicalEquipments = [];
            $scope.chronicillness.medicalEquipmentsOther='';
            $scope.chronicillness.medicalEquipmentMobility=false;
            $scope.chronicillness.medicalEquipmentBrace=false;
            $scope.chronicillness.medicalEquipmentCommunication=false;
            $scope.chronicillness.medicalEquipmentProsthetic=false;
            $scope.chronicillness.medicalEquipmentPhysical=false;
            $scope.chronicillness.medicalEquipmentOther=false;
        }
    };

    $scope.clearCIScreening = function () {
        $scope.chronicillness.ciScreening = '';
    };
    //Clear chronic illness fields -- End

    $scope.addOrRemoveChronicMedicalEquipment = function (equipment) {
        var idx = $scope.chronicillness.medicalEquipments.indexOf(equipment);
        if (idx > -1) {
            $scope.chronicillness.medicalEquipments.splice(idx, 1);
            if (equipment == 'Other') {
                $scope.chronicillness.medicalEquipmentsOther = '';
            }
        } else {
            $scope.chronicillness.medicalEquipments.push(equipment);
        }
    };

    $scope.resetparticipantCIForm = function (form) {
        form.illness.$setValidity("chronicillness", true);
        form.treatment.$setValidity("receivingTreatment", true);
        $scope.editCI = false;
        $scope.viewCI = false;
        $scope.chronicillness= {};
        $scope.physicaldisability={};
        $scope.illnesscolor=false;
        $scope.recevTreatcolor=false;
        $scope.physicaldisabilitycolor=false;
        $scope.physreceivingTreatment=false;
        $scope.cifileNamecolor=false;
        $scope.pdfileName=false;
        $scope.$broadcast('show-errors-reset');
    }

    $scope.resetparticipantHealthForm = function (form) {
        $scope.$broadcast('show-errors-reset');

        // Clear urinalysis form fields
        if ($scope.urinalysis) {
            // Use window.setTimeout as an alternative
            window.setTimeout(function () {
                $scope.$apply(function () {
                    // Clear using jQuery as a fallback
                    angular.element('input[name="lincadminName"]').val('').trigger('input');
                    angular.element('input[name="facilityName"]').val('').trigger('input');

                    if (form) {
                        form.$setPristine();
                        form.$setUntouched();
                        form.$submitted = false;
                    }
                });
            });
        } else if (form) {
            window.setTimeout(function () {
                $scope.$apply(function () {
                    form.$setPristine();
                    form.$setUntouched();
                    form.$submitted = false;
                });
            });
        }
    };

    $scope.illnessValidationCheck = function (ill, form, add) {
        if (add) {
            form.illness.$setValidity("chronicillness", false);
            form.treatment.$setValidity("receivingTreatment", false);
            if ($scope.chronicillness.illness) {
                form.illness.$setValidity("chronicillness", true);
                $scope.illnesscolor=false;
            }
            if ($scope.chronicillness.receivingTreatment) {
                form.treatment.$setValidity("receivingTreatment", true);
                $scope.recevTreatcolor=false;
            }

        } else {
            if (ill === 'illness') {
                $scope.illnesscolor=true;
                form.illness.$setValidity("chronicillness", false);
                if ($scope.chronicillness.illness) {
                    form.illness.$setValidity("chronicillness", true);
                    $scope.illnesscolor=false;
                }
            }
             if (ill === 'receivingTreatment') {
                 $scope.recevTreatcolor=true;
                 form.treatment.$setValidity("receivingTreatment", false);
                if ($scope.chronicillness.receivingTreatment) {
                    form.treatment.$setValidity("receivingTreatment", true);
                    $scope.recevTreatcolor=false;
                }
            }
        }

    };

    $scope.chronicillness = {};
    $scope.chronicillness.medicalEquipments = [];
    //add participant chronic illness details
    $scope.addChronicIllness = function (form, referral) {
        $scope.illnesscolor=true;
        $scope.recevTreatcolor=true;
        $scope.$broadcast('show-errors-check-validity');
        $scope.illnessValidationCheck("",form,true);
        if (form.$valid){
            $scope.chronicillness.prescribedMedications= $scope.ciPrescribedMedications;
            $scope.chronicillness.counterMedications= $scope.counterMedications;
            $http.post('/' + $scope.participantID + '/participants/chronicillness', $scope.chronicillness).then(function (data) {
                $scope.CancelCI(form);
                toaster.pop({
                    type: 'success',
                    body: 'Chronic illness added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                if(referral){
                    $state.go("assessments.new_referral");
                } else {
                    $scope.getAllChronicIllnessess();
                }
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.chronicillness.ciPrescribedMedications=[];
                $scope.ciPrescribedMedications = [{type: "",dosage:""}];
                $scope.chronicillness.counterMedications=[];
                $scope.counterMedications = [{type: "",dosage:""}];
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Chronic illness not added to this client',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //clear chronic illness form
    $scope.clearCIValidationError=function (form) {
        form.illness.$setValidity("chronicillness", true);
        form.treatment.$setValidity("receivingTreatment", true);
    }

    //get chronic illness  by chronicIllnessID
    $scope.getChronicIllnessByID = function (id, mode) {
        $scope.illnesscolor=false;
        $scope.recevTreatcolor=false;
        $http.get('/participants/chronicillness/' + id).success(function (response) {
            if (response.message == "ID_NOT_FOUND") {
                $scope.chronicillness = {};
                $scope.editCI = false;
                $scope.viewCI = false;
            } else {
                $scope.chronicillness = response;

                if($scope.chronicillness.prescribedMedications && $scope.chronicillness.prescribedMedications.length > 0) {
                    $scope.ciPrescribedMedications =$scope.chronicillness.prescribedMedications;
                } else {
                    $scope.ciPrescribedMedications=[{type: '', dosage: ''}];
                }
                if($scope.chronicillness.counterMedications && $scope.chronicillness.counterMedications.length > 0) {
                    $scope.counterMedications =$scope.chronicillness.counterMedications;
                } else {
                    $scope.counterMedications=[{type: '', dosage: ''}];
                }
                if($scope.chronicillness.medicalEquipments.indexOf('Mobility Device (cane, walker, wheelchair, grab bars, handicap access)') > -1){
                    $scope.chronicillness.medicalEquipmentMobility=true;
                }
                if($scope.chronicillness.medicalEquipments.indexOf('Brace and Stabilization Device (knee or leg brace, arm brace, back and neck, ankle, etc.)') > -1){
                    $scope.chronicillness.medicalEquipmentBrace=true;
                }
                if($scope.chronicillness.medicalEquipments.indexOf('Communication Device (telecommunication devices, hearing aid, braile)') > -1){
                    $scope.chronicillness.medicalEquipmentCommunication=true;
                }
                if($scope.chronicillness.medicalEquipments.indexOf('Prosthetic Device (dentures, etc.)') > -1){
                    $scope.chronicillness.medicalEquipmentProsthetic=true;
                }
                if($scope.chronicillness.medicalEquipments.indexOf('Physical Health (Oxygen Equipment, Incontinence Supplies, Ostomy/Colostomy bag, etc.)') > -1){
                    $scope.chronicillness.medicalEquipmentPhysical=true;
                }
                if($scope.chronicillness.medicalEquipments.indexOf('Other') > -1){
                    $scope.chronicillness.medicalEquipmentOther=true;
                }
                if(mode == 'view'){
                    $scope.editCI = false;
                    $scope.viewCI = true;
                } else if (mode == 'edit'){
                    $scope.editCI = true;
                    $scope.viewCI = false;
                }
            }
        });
    };

    //cancel chronic illness view or update mode
    $scope.CancelCI = function (form) {
        $scope.viewCI = false;
        $scope.editCI = false;
        $scope.chronicillness = {};
        $scope.chronicillness.ciPrescribedMedications=[];
        $scope.ciPrescribedMedications = [{type: "",dosage:""}];
        form.illness.$setValidity("chronicillness", true);
        form.treatment.$setValidity("receivingTreatment", true);
        $scope.illnesscolor=false;
        $scope.recevTreatcolor=false;
        $scope.$broadcast('show-errors-reset');
    };

    //update a chronic illness of Participant
    $scope.updateChronicIllness = function (form, referral) {
        $scope.$broadcast('show-errors-check-validity');
        $scope.illnessValidationCheck("",form,true);
        if (form.$valid) {
            $scope.chronicillness.prescribedMedications= $scope.ciPrescribedMedications;
            $scope.chronicillness.counterMedications= $scope.counterMedications;
            $http.put('/participants/chronicillness', $scope.chronicillness).then(function (response) {
                toaster.pop({
                    type: 'success',
                    body: 'Chronic illness updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.CancelCI(form);
                if(referral){
                    $state.go("assessments.new_referral");
                } else {
                    $scope.getAllChronicIllnessess();
                }
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.chronicillness.ciPrescribedMedications=[];
                $scope.ciPrescribedMedications= [{type: "",dosage:""}];
                $scope.chronicillness.counterMedications=[];
                $scope.counterMedications= [{type: "",dosage:""}];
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

    //delete a Chronic Illness of Participant
    $scope.deleteChronicIllness = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete chronic illness?", function (data) {
            if(data){
                $http.delete('/participants/chronicillness/' + id).then(function (response) {
                    $scope.getAllChronicIllnessess();
                    toaster.pop({
                        type: 'success',
                        body: 'Chronic illness deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Chronic illness deletion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    //clear participant's Chronic illness documents
    $scope.clearDocError=function (form) {
        form.fileName.$setValidity("uploadCIDoc", true);
        $scope.value=false;
        $scope.ciDoc.fileName="";
        $scope.ciDoc.document="";
    }

    $scope.uploadCIValidation = function (ill,form,add) {
        if (add) {
            form.fileName.$setValidity("uploadCIDoc", false);
            $scope.value=true;
            if ($scope.ciDoc.fileName) {
                form.fileName.$setValidity("uploadCIDoc", true);
                $scope.cifileNamecolor=false;
            }
            if ($scope.ciDoc.document) {
                $scope.value=false;
            }
        } else {
            if (ill === 'fileName') {
                $scope.cifileNamecolor=true;
                form.fileName.$setValidity("uploadCIDoc", false);
                if ($scope.ciDoc.fileName) {
                    form.fileName.$setValidity("uploadCIDoc", true);
                    $scope.cifileNamecolor=false;
                }
            }
            if (ill === 'document') {
                $scope.value=true;
                if ($scope.ciDoc.document) {
                    $scope.value=false;
                }
            }
        }
    }

    //upload participant's Chronic illness documents
    $scope.ciDoc = {};
    $scope.uploadCIDocument = function (form) {
        $scope.cifileNamecolor=true;
        $scope.$broadcast('show-errors-check-validity');
        $scope.uploadCIValidation('',form,true);
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/chronicillness',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.ciDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.ciDoc = {};
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getCIDocs();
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

    //cancel upload Chronic illness document
    $scope.showAttachmentCI = false;
    $scope.cancelCIDocUpload = function(form){
        $scope.ciDoc = {};
        $scope.showAttachmentCI = !$scope.showAttachmentCI;
        $scope.$broadcast('show-errors-reset');
        form.fileName.$setValidity("uploadCIDoc", true);
        $scope.value=false;
        $scope.cifileNamecolor=false;
        $scope.ciDoc.fileName="";
        $scope.ciDoc.document="";
    }

    //used to get participant's Chronic illness documents
    $scope.ciDocs = [];
    $scope.getCIDocs = function () {
        // $scope.showAttachmentCI = true;
        $http.get($rootScope.participantID + '/participants/document/chronicillness').success(function (res) {
            $scope.ciDocs = res;
        });
    }

    //download participant's Chronic illness document by id
    $scope.downloadCIDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's Chronic illness document by id
    $scope.deleteCIDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getCIDocs();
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

    //used to reset chronic illness and physical disability attachment forms
    $scope.resetAttachmentForm = function(){
        $scope.showAttachmentCI = false;
        $scope.showAttachmentPD = false;
        $scope.ciDoc = {};
        $scope.pdDoc = {};
    }
    /* ---------------- Participant Physical Health - Chronic Illness changes - end  ----------------------*/

    /* ----------------- Participant Physical Health - physical disabilities changes - start ---------------------- */

    //get all physical disabilities  by participant id
    $scope.getAllPhysicalDisabilities = function () {
        $http.get('/participants/physicaldisabilities/' + $scope.participantID).success(function (response) {
            $scope.physicaldisabilities = response;
        });
    };
    //$scope.getAllPhysicalDisabilities();

    //Clear populated fields in physical disablities --- Start
    $scope.clearPhyReceivingTx = function (rec) {
        if (rec === "YES") {
            $scope.physicaldisability.typeOfTreatment = '';
            $scope.physicaldisability.treatmentFacility = '';
            $scope.physicaldisability.location = '';
            $scope.physicaldisability.contact = '';
            $scope.physicaldisability.treatmentDuration = '';
            $scope.physicaldisability.hasPrescribedMedications = '';
        }
        else if (rec === "NO") {
            $scope.physicaldisability.typeOfTreatment = '';
            $scope.physicaldisability.treatmentFacility = '';
            $scope.physicaldisability.location = '';
            $scope.physicaldisability.contact = '';
            $scope.physicaldisability.treatmentDuration = '';
            $scope.physicaldisability.hasPrescribedMedications = '';
            $scope.pDPrescribedMedications = [];
        }
    };
    $scope.clearPhyPrescribedMed=function(med){
        if (med === "YES") {
            $scope.pDPrescribedMedications = [{type: "",dosage:""}];
        }
        else if (med === "NO") {
            $scope.pDPrescribedMedications = [];
        }
    };

    $scope.pDPrescribedMedications = [{type:'',dosage:''}];
    $scope.addPDprescribedMedication = function (pDPrescribedMedication,physicaldisabilityForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (physicaldisabilityForm.$valid) {
            var len = $scope.pDPrescribedMedications.length;
            var arrLength = (_.filter($scope.pDPrescribedMedications, {
                'type': pDPrescribedMedication.type,
                'dosage': pDPrescribedMedication.dosage
            })).length;
            var dupFieldCheck = (pDPrescribedMedication.type || pDPrescribedMedication.dosage);
            if (!dupFieldCheck) {
                return false;
            } else if (arrLength > 1) {
                alert('Duplicate not allowed');
                var lastItem = $scope.pDPrescribedMedications.length - 1;
                $scope.pDPrescribedMedications[lastItem] = ({type: '', dosage: ''});
                return false;
            } else if (len < 10) {
                $scope.pDPrescribedMedications.push({type: '', dosage: ''});
                return true;
            } else {
                alert('Maximum length reached');
            }
        }
    };

    $scope.removePDPrescribedMedications = function () {
        var lastItem = $scope.pDPrescribedMedications.length - 1;
        $scope.pDPrescribedMedications.splice(lastItem);
        if ($scope.pDPrescribedMedications.length - 1 < 0) {
            $scope.pDPrescribedMedications.push({type: '', dosage: ''});
        }
    }


    /*$scope.clearPhyAssessment=function(){
        $scope.physicaldisability.assessment = '';
    };*/
    $scope.clearPDScreening = function () {
        $scope.physicaldisability.pdScreening = '';
    };
    //Clear populated fields in physical disablities --- End

    $scope.addOrRemovePhysicalMedicalEquipment=function(equipment){
        var idx = $scope.physicaldisability.medicalEquipments.indexOf(equipment);
        if (idx > -1) {
            $scope.physicaldisability.medicalEquipments.splice(idx, 1);
            if (equipment == 'Other') {
                $scope.physicaldisability.medicalEquipmentsOther = '';
            }
        }
        else {
            $scope.physicaldisability.medicalEquipments.push(equipment);
        }
    };

    // Clear physicaldisability form
    $scope.clearPhyValidationError=function (form) {
        form.physicaldisability.$setValidity("physicaldisabilities", true);
        form.treatment.$setValidity("receivingTreatment", true);
        $scope.editPD=false;
        $scope.viewPD=false;
        $scope.physicaldisabilitycolor=false;
        $scope.physreceivingTreatment=false;
    }

    $scope.illnessPhyValidationCheck = function (ill, form, add) {
        if (add) {
            form.physicaldisability.$setValidity("physicaldisabilities", false);
            form.treatment.$setValidity("receivingTreatment", false);
            if ($scope.physicaldisability.physicaldisability) {
                form.physicaldisability.$setValidity("physicaldisabilities", true);
                $scope.physicaldisabilitycolor=false;
            }
            if ($scope.physicaldisability.receivingTreatment) {
                form.treatment.$setValidity("receivingTreatment", true);
                $scope.physreceivingTreatment=false;
            }
        } else {
            if (ill === 'physicaldisability') {
                $scope.physicaldisabilitycolor=true;
                form.physicaldisability.$setValidity("physicaldisabilities", false);
                if ($scope.physicaldisability.physicaldisability) {
                    form.physicaldisability.$setValidity("physicaldisabilities", true);
                    $scope.physicaldisabilitycolor=false;
                }
            }
            if (ill === 'receivingTreatment') {
                $scope.physreceivingTreatment=true;
                form.treatment.$setValidity("receivingTreatment", false);
                if ($scope.physicaldisability.receivingTreatment) {
                    form.treatment.$setValidity("receivingTreatment", true);
                    $scope.physreceivingTreatment=false;
                }
            }
        }

    }

    $scope.physicaldisability = {};
    $scope.physicaldisability.medicalEquipments=[];
    //add physical disability to participant
    $scope.addPhysicalDisablility = function (form, referral) {
        $scope.physicaldisabilitycolor=true;
        $scope.physreceivingTreatment=true;
        $scope.$broadcast('show-errors-check-validity');
        $scope.illnessPhyValidationCheck('',form,true);
        if (form.$valid) {
            $scope.physicaldisability.prescribedMedications= $scope.pDPrescribedMedications;
            $http.post('/' + $scope.participantID + '/participants/physicaldisability', $scope.physicaldisability).then(function (data) {
                $scope.cancelPD(form);
                toaster.pop({
                    type: 'success',
                    body: 'Physical disability added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                if(referral){
                    $state.go("assessments.new_referral");
                } else {
                    $scope.getAllPhysicalDisabilities();
                }
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.physicaldisability.pDPrescribedMedications=[];
                $scope.pDPrescribedMedications = [{type: "",dosage:""}];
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

    //get chronic illness  by chronicIllnessID
    $scope.getPhysicalDisabilityByID = function (id, mode) {
        $http.get('/participants/physicaldisability/' + id).success(function (response) {
            if (response.message == "ID_NOT_FOUND") {
                $scope.physicaldisability = {};
                $scope.editPD = false;
                $scope.viewPD = false;
            } else {
                $scope.physicaldisability = response;
                if($scope.physicaldisability.prescribedMedications && $scope.physicaldisability.prescribedMedications.length > 0) {
                    $scope.pDPrescribedMedications = $scope.physicaldisability.prescribedMedications;
                } else {
                    $scope.pDPrescribedMedications= [{type: "",dosage:""}];
                }
                if($scope.physicaldisability.medicalEquipments.indexOf('Mobility Device (cane, walker, wheelchair, grab bars, handicap access)') > -1){
                    $scope.physicaldisability.medicalEquipmentMobility=true;
                }
                if($scope.physicaldisability.medicalEquipments.indexOf('Brace and Stabilization Device (knee or leg brace, arm brace, back and neck, ankle, etc.)') > -1){
                    $scope.physicaldisability.medicalEquipmentBrace=true;
                }
                if($scope.physicaldisability.medicalEquipments.indexOf('Communication Device (telecommunication devices, hearing aid, braile)') > -1){
                    $scope.physicaldisability.medicalEquipmentCommunication=true;
                }
                if($scope.physicaldisability.medicalEquipments.indexOf('Prosthetic Device (dentures, etc.)') > -1){
                    $scope.physicaldisability.medicalEquipmentProsthetic=true;
                }
                if($scope.physicaldisability.medicalEquipments.indexOf('Physical Health (Oxygen Equipment, Incontinence Supplies, Ostomy/Colostomy bag, etc.)') > -1){
                    $scope.physicaldisability.medicalEquipmentPhysical=true;
                }
                if($scope.physicaldisability.medicalEquipments.indexOf('Other') > -1){
                    $scope.physicaldisability.medicalEquipmentOther=true;
                }
                if (mode == 'view') {
                    $scope.editPD = false;
                    $scope.viewPD = true;
                } else if (mode == 'edit') {
                    $scope.editPD = true;
                    $scope.viewPD = false;
                }
            }
        });
    };

    //cancel physical disability view or update mode
    $scope.cancelPD = function (form) {
        $scope.physicaldisability = {};
        $scope.editPD = false;
        $scope.viewPD = false;
        $scope.physicaldisability.pDPrescribedMedications=[];
        $scope.pDPrescribedMedications = [{type: "",dosage:""}];
        form.physicaldisability.$setValidity("physicaldisabilities", true);
        form.treatment.$setValidity("receivingTreatment", true);
        $scope.physicaldisabilitycolor=false;
        $scope.physreceivingTreatment=false;
        $scope.$broadcast('show-errors-reset');
    };

    //update a Physical Disability of Participant
    $scope.updatePhysicalDisability = function (form, referral) {
        $scope.$broadcast('show-errors-check-validity');
        $scope.illnessPhyValidationCheck('',form,true);
        if (form.$valid) {
            $scope.physicaldisability.prescribedMedications= $scope.pDPrescribedMedications;
            $http.put('/participants/physicaldisability', $scope.physicaldisability).then(function (response) {
                $scope.cancelPD(form);
                toaster.pop({
                    type: 'success',
                    body: 'Physical disability updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                if(referral){
                    $state.go("assessments.new_referral");
                } else {
                    $scope.getAllPhysicalDisabilities();
                }
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.physicaldisability.pDPrescribedMedications=[];
                $scope.pDPrescribedMedications = [{type: "",dosage:""}];
            }, function(err){
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //delete a Physical Disability of Participant
    $scope.deletePhysicalDisability = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete client physical disability?", function (data) {
            if(data){
                $http.delete('/participants/physicaldisability/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Physical disability deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getAllPhysicalDisabilities();
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Physical disability deletion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

//clear participant's Physical Disability documents
    $scope.clearPhyDocError=function (form) {
        form.fileName.$setValidity("uploadPDDoc", true);
        $scope.check=false;
        $scope.pdDoc.document="";
        $scope.pdDoc.fileName="";
    }

    $scope.uploadPDValidation = function (doc,form,add) {
        if (add) {
            form.fileName.$setValidity("uploadPDDoc", false);
            $scope.check=true;
            if ($scope.pdDoc.fileName) {
                form.fileName.$setValidity("uploadPDDoc", true);
                $scope.pdfileName=false;

            }
            if ($scope.pdDoc.document) {
                $scope.check=false;
            }
        } else {
            if (doc === 'fileName') {
                $scope.pdfileName=true;
                form.fileName.$setValidity("uploadPDDoc", false);
                if ($scope.pdDoc.fileName) {
                    form.fileName.$setValidity("uploadPDDoc", true);
                    $scope.pdfileName=false;
                }
            }
            if (doc === 'document') {
                $scope.check=true;
                if ($scope.pdDoc.document) {
                    $scope.check=false;
                }
            }
        }
    }


    //upload participant's Physical Disability documents
    $scope.pdDoc = {};
    $scope.uploadPDDocument = function (form) {
        $scope.pdfileName=true;
        // $scope.$broadcast('show-errors-check-validity');
        $scope.uploadPDValidation('',form,true);
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/physicaldisability',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.pdDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.pdDoc = {};
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getPDDocs();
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

    //cancel upload Physical Disability document
    $scope.showAttachmentPD = false;
    $scope.cancelPDDocUpload = function(form){
        $scope.pdDoc = {};
        $scope.showAttachmentPD = !$scope.showAttachmentPD;
        $scope.$broadcast('show-errors-reset');
        form.fileName.$setValidity("uploadPDDoc", true);
        $scope.check=false;
        $scope.pdfileName=false;
        $scope.pdDoc.document="";
        $scope.pdDoc.fileName="";
    }

    //used to get participant's physicaldisability documents
    $scope.pdDocs = [];
    $scope.getPDDocs = function () {
        // $scope.showAttachmentPD = true;
        $http.get($rootScope.participantID + '/participants/document/physicaldisability').success(function (res) {
            $scope.pdDocs = res;
        });
    }

    //download participant's physicaldisability document by id
    $scope.downloadPDDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's physicaldisability document by id
    $scope.deletePDDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getPDDocs();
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

    /* ---------------- Participant Physical Health - physical disabilities changes - end  ----------------------*/


    /* ----------------- Participatn Mental Health changes - start ---------------------- */


    $scope.mentalhealths = [];
    //get all Mental Health
    $scope.getAllParticipantMentalHealth = function () {
        $http.get('/participants/mentalhealths/' + $scope.participantID).success(function (res) {
            $scope.participantName = res.firstname+' '+res.lastname;
            $scope.mentalhealths = res.mentalhealths;
        });
        //reset attachment form
        $scope.showAttachmentMH = false;
        $scope.mhDoc = {};
    };

    //Clear populated fields in Menatl health --- Start
    $scope.clearMentalHistory=function(){
        $scope.mentalhealth.mentalHealthHistory = '';
    };
    $scope.clearMentalHosp=function(){
        $scope.mentalhealth.hospitalized = '';
    };
    $scope.clearMentalFamilyHistory=function(){
        $scope.mentalhealth.familyHistory = '';
    };
    $scope.clearMentalReceivingTx=function(rec){
        if (rec === "YES") {
            $scope.mentalhealth.treatmentDuration = '';
            $scope.mentalhealth.typeOfTreatment = '';
            $scope.mentalhealth.treatmentFacility = '';
            $scope.mentalhealth.location = '';
            $scope.mentalhealth.contact = '';
            $scope.mentalhealth.hasPrescribedMedications = '';
        }
        else if (rec === "NO") {
            $scope.mentalhealth.treatmentDuration = '';
            $scope.mentalhealth.typeOfTreatment = '';
            $scope.mentalhealth.treatmentFacility = '';
            $scope.mentalhealth.location = '';
            $scope.mentalhealth.contact = '';
            $scope.mentalhealth.hasPrescribedMedications = '';
            $scope.mhPrescribedMedications = [];
        }
    };
    $scope.clearMentalPrescribedMed=function(med){
        if (med === "YES") {
            $scope.mhPrescribedMedications = [{type: "",dosage:""}];
        }
        else if (med === "NO") {
            $scope.mhPrescribedMedications = [];
        }
    };

    $scope.mhPrescribedMedications = [{type: "",dosage:""}];
    $scope.addMDPrescribedMedication = function (mhPrescribedMedication, mhPrescribedMedicationsForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (mhPrescribedMedicationsForm.$valid) {
            var len = $scope.mhPrescribedMedications.length;
            var arrLength = (_.filter($scope.mhPrescribedMedications, {
                'type': mhPrescribedMedication.type,
                'dosage': mhPrescribedMedication.dosage
            })).length;
            var dupFieldCheck = (mhPrescribedMedication.type || mhPrescribedMedication.dosage);
            if (!dupFieldCheck) {
                return false;
            } else if (arrLength > 1) {
                alert('Duplicate not allowed');
                var lastItem = $scope.mhPrescribedMedications.length - 1;
                $scope.mhPrescribedMedications[lastItem] = ({type: '', dosage: ''});
                return false;
            } else if (len < 10) {
                $scope.mhPrescribedMedications.push({type: '', dosage: ''});
                return true;
            } else {
                alert('Maximum length reached');
            }
        }
    };
    $scope.removeMentalPrescribedMedications = function () {
        var lastItem = $scope.mhPrescribedMedications.length - 1;
        $scope.mhPrescribedMedications.splice(lastItem);
        if ($scope.mhPrescribedMedications.length - 1 < 0) {
            $scope.mhPrescribedMedications.push({type: '', dosage: ''});
        }
    }

    $scope.clearMentalExistDisorder=function(){
        $scope.mentalhealth.coexistingDisorders = '';
    };
    $scope.clearCriminalOffense=function(){
        $scope.mentalhealth.criminalOffense = '';
    };
    $scope.clearMentalScreening=function(){
        $scope.mentalhealth.screening = '';
    };
    $scope.clearmhCounterMedications=function(med){
        if (med === "YES") {
            $scope.mcounterMedications = [{type: "",dosage:""}];
        } else{
            $scope.mcounterMedications = [];
        }
    };

    $scope.mcounterMedications = [{type: "",dosage:""}];
    $scope.addmhcounterMedication = function (counterMedication, counterMedicationsForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (counterMedicationsForm.$valid) {
            var len = $scope.mcounterMedications.length;
            var arrLength = (_.filter($scope.mcounterMedications, {
                'type': counterMedication.type,
                'dosage': counterMedication.dosage
            })).length;
            var dupFieldCheck = (counterMedication.type || counterMedication.dosage);
            if (!dupFieldCheck) {
                return false;
            } else if (arrLength > 1) {
                alert('Duplicate not allowed');
                var lastItem = $scope.mcounterMedications.length - 1;
                $scope.mcounterMedications[lastItem] = ({type: '', dosage: ''});
                return false;
            } else if (len < 10) {
                $scope.mcounterMedications.push({type: '', dosage: ''});
                return true;
            } else {
                alert('Maximum length reached');
            }
        }
    };
    $scope.removemhcounterMedications = function () {
        var lastItem = $scope.mcounterMedications.length - 1;
        $scope.mcounterMedications.splice(lastItem);
        if ($scope.mcounterMedications.length - 1 < 0) {
            $scope.mcounterMedications.push({type: '', dosage: ''});
        }
    }


    $scope.clearSubSuicidalIdeation = function () {
        $scope.mentalhealth.hasPastSuicideAttempts = '';
        $scope.clearSubSuicideAttempts();
    };

    $scope.clearSubSuicideAttempts = function() {
        $scope.mentalhealth.pastSuicideAttemptsCount = '';
        $scope.mentalhealth.lastSuicideAttemptDate = '';
        $scope.mentalhealth.previousAttemptsMethods = '';
        $scope.mentalhealth.isFurtherAssmtNeeded = '';
    };

    $scope.clearSubHomicidalIdeation = function () {
        $scope.mentalhealth.hasCurrentHomicidalIdeation = '';
        $scope.mentalhealth.isFurtherAssmtOrDutyWarnNeeded = '';
    };

    //Clear populated fields in Menatl health --- End

    $scope.mentalhealth = {};
    $scope.addMentalHealth = function (form, referral) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            $scope.mentalhealth.prescribedMedications=$scope.mhPrescribedMedications;
            $scope.mentalhealth.counterMedications=$scope.mcounterMedications;
            $http.post('/' + $scope.participantID + '/participants/mentalhealth', $scope.mentalhealth).then(function (data) {
                toaster.pop({
                    type: 'success',
                    body: 'Client mental health added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.mentalhealth = {};
                $scope.cancelMH();
                if(referral){
                    $state.go("assessments.new_referral");
                } else {
                    $scope.getAllParticipantMentalHealth();
                }
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.mentalhealth.mhPrescribedMedications=[];
                $scope.mhPrescribedMedications = [{type: "",dosage:""}];
                $scope.mentalhealth.mcounterMedications=[];
                $scope.mcounterMedications=[{type: "",dosage:""}];
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //get Mental Health by ID
    $scope.getMentalHealthByID = function (id, mode) {
        $http.get('/participants/mentalhealth/' + id).success(function (response) {
            if (response.message == "ID_NOT_FOUND") {
                $scope.mentalhealth = {};
                $scope.cancelMH();
            } else {
                $scope.mentalhealth = response;
                if($scope.mentalhealth.prescribedMedications && $scope.mentalhealth.prescribedMedications.length > 0) {
                    $scope.mhPrescribedMedications = $scope.mentalhealth.prescribedMedications;
                } else {
                    $scope.mhPrescribedMedications = [{
                        type: '', dosage: ''
                    }];
                }
                if($scope.mentalhealth.counterMedications && $scope.mentalhealth.counterMedications.length > 0) {
                        $scope.mcounterMedications =$scope.mentalhealth.counterMedications;
                } else {
                        $scope.mcounterMedications=[{type: '', dosage: ''}];
                }
                if (mode == 'view') {
                    $scope.editMH = false;
                    $scope.viewMH = true;
                } else if (mode == 'edit') {
                    $scope.editMH = true;
                    $scope.viewMH = false;
                }
                $scope.mentalhealth.lastSuicideAttemptDate = $filter('dateFormat')($scope.mentalhealth.lastSuicideAttemptDate);
                $scope.mentalhealth.lastSelfInflictedInjuryDate = $filter('dateFormat')($scope.mentalhealth.lastSelfInflictedInjuryDate);
            }
        });
    };

    //cancel mental health view or update
    $scope.cancelMH = function () {
        $scope.mentalhealth = {};
        $scope.editMH = false;
        $scope.viewMH = false;
        $scope.mentalhealth.mhPrescribedMedications=[];
        $scope.mhPrescribedMedications = [{type: "",dosage:""}];
        $scope.mentalhealth.mcounterMedications=[];
        $scope.mcounterMedications=[{type: "",dosage:""}];
        $scope.$broadcast('show-errors-reset');
    };

    //update a Mental Health of Participant
    $scope.updateMentalHealth = function (form, referral) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            $scope.mentalhealth.prescribedMedications=$scope.mhPrescribedMedications;
            $scope.mentalhealth.counterMedications=$scope.mcounterMedications;
            $http.put('/participants/mentalhealth', $scope.mentalhealth).then(function (response) {
                $scope.cancelMH();
                toaster.pop({
                    type: 'success',
                    body: 'Client mental health updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                if(referral){
                    $state.go("assessments.new_referral");
                } else {
                    $scope.getAllParticipantMentalHealth();
                }
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.mentalhealth.mhPrescribedMedications=[];
                $scope.mhPrescribedMedications = [{type: "",dosage:""}];
                $scope.mentalhealth.mcounterMedications=[];
                $scope.mcounterMedications=[{type: "",dosage:""}];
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

    //delete a Mental Health of Participant
    $scope.deleteMentalHealth = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete mental health?",function (data) {
            if(data){
                $http.delete('/participants/mentalhealth/' + id).then(function (response) {
                    $scope.getAllParticipantMentalHealth();
                    toaster.pop({
                        type: 'success',
                        body: 'Client mental health deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred Mental health deletion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        })
    };

    $scope.clearMHDocError= function (form) {
        form.fileName.$setValidity("uploadMHDoc", true);
        $scope.mhfileNamecolor=false;
        $scope.mhDocCheck=false;
        $scope.mhDoc.fileName="";
        $scope.mhDoc.document="";
    }

    $scope.uploadMHValidation = function (doc,form,add) {
        if (add) {
            form.fileName.$setValidity("uploadMHDoc", false);
            $scope.mhDocCheck=true;
            if ($scope.mhDoc.fileName) {
                form.fileName.$setValidity("uploadMHDoc", true);
                $scope.mhfileNamecolor=false;

            }
            if ($scope.mhDoc.document) {
                $scope.mhDocCheck=false;
            }
        } else {
            if (doc === 'fileName') {
                $scope.mhfileNamecolor=true;
                form.fileName.$setValidity("uploadMHDoc", false);
                if ($scope.mhDoc.fileName) {
                    form.fileName.$setValidity("uploadMHDoc", true);
                    $scope.mhfileNamecolor=false;
                }
            }
            if (doc === 'document') {
                $scope.mhDocCheck=true;
                if ($scope.mhDoc.document) {
                    $scope.mhDocCheck=false;
                }
            }
        }
    }

    //upload participant's Mental Health documents
    $scope.mhDoc = {};
    $scope.uploadMHDocument = function (form) {
        $scope.mhfileNamecolor=true;
        // $scope.$broadcast('show-errors-check-validity');
        $scope.uploadMHValidation('',form,true)
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/mentalhealth',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.mhDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.mhDoc = {};
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getMHDocs();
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

    //cancel upload Mental Health document
    $scope.showAttachmentMH = false;
    $scope.cancelMHDocUpload = function(form){
        $scope.mhDoc = {};
        $scope.showAttachmentMH = !$scope.showAttachmentMH;
        $scope.$broadcast('show-errors-reset');
        form.fileName.$setValidity("uploadMHDoc", true);
        $scope.mhDocCheck=false;
        $scope.mhfileNamecolor=false;
        $scope.mhDoc.fileName="";
        $scope.mhDoc.document="";
    }

    //used to get participant's Mental Health documents
    $scope.mhDocs = [];
    $scope.getMHDocs = function () {
        // $scope.showAttachmentMH = true;
        $http.get($rootScope.participantID + '/participants/document/mentalhealth').success(function (res) {
            $scope.mhDocs = res;
        });
    }

    //download participant's Mental Health document by id
    $scope.downloadMHDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's Mental Health document by id
    $scope.deleteMHDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getMHDocs();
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

    /* ---------------- Participant Mental Health changes - end  ----------------------*/

    /* ---------------- Participatn Substance Abuse - Start  ----------------------*/

    $scope.substanceabuses = [];
    //get all Substance Abuse
    $scope.getAllParticipantSubstanceAbuse = function () {
        $http.get('/participants/substanceabuses/' + $scope.participantID).success(function (res) {
            $scope.participantName = res.firstname+' '+res.lastname;
            $scope.substanceabuses = res.substanceabuses;
        });
        //reset attachment form
        $scope.showAttachment = false;
        $scope.saDoc = {};
    };

    $scope.substanceabuse={};
    $scope.substanceabuse.previousDependence = [];

    //Clear populated fields of Substance Abuse --- Start
    $scope.clearSubReceivedTx=function(){
        $scope.substanceabuse.receivedTreatmentInfo = '';
    };
    $scope.clearSubFamilyDepend=function(){
        $scope.substanceabuse.familyDependenceInfo = '';
    };
    $scope.clearSubCurrentDepend=function(){
        $scope.substanceabuse.currentDependenceInfo = '';
    };
    $scope.clearSubReceivingTx=function(rec){
        if (rec === "YES") {
            $scope.substanceabuse.treatmentType = '';
            $scope.substanceabuse.treatmentFacility = '';
            $scope.substanceabuse.treatmentLocation = '';
            $scope.substanceabuse.treatmentContact = '';
            $scope.substanceabuse.treatmentDuration = '';
            $scope.substanceabuse.hasPrescribedMedications = '';
        }
        else if (rec === "No") {
            $scope.substanceabuse.treatmentType = '';
            $scope.substanceabuse.treatmentFacility = '';
            $scope.substanceabuse.treatmentLocation = '';
            $scope.substanceabuse.treatmentContact = '';
            $scope.substanceabuse.treatmentDuration = '';
            $scope.substanceabuse.hasPrescribedMedications = '';
            $scope.subabusePrescribedMedications = [];
        }
    };
    $scope.clearSubCriminalHistory=function(){
        $scope.substanceabuse.criminalHistoryInfo = '';
    };
    $scope.clearSAScreening = function () {
        $scope.substanceabuse.saScreening = '';
    };
    $scope.clearDsmvDepdnceCode = function () {
        $scope.substanceabuse.dsmvDepdnceCode = '';
    };
    $scope.clearsubstanceabuseMed=function(med){
        if (med === "YES") {
            $scope.subabusePrescribedMedications = [{type: "",dosage:""}];
        }
        else if (med === "NO") {
            $scope.subabusePrescribedMedications = [];
        }
    };
    //Clear populated fields of Substance Abuse --- End

    $scope.subabusePrescribedMedications = [{type: "",dosage:""}];
    $scope.addSubabusePrescribedMedication = function (PrescribedMedications, form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            var len = $scope.subabusePrescribedMedications.length;
            var arrLength = (_.filter($scope.subabusePrescribedMedications, {
                'type': PrescribedMedications.type,
                'dosage': PrescribedMedications.dosage
            })).length;
            var dupFieldCheck = (PrescribedMedications.type || PrescribedMedications.dosage);
            if (!dupFieldCheck) {
                return false;
            } else if (arrLength > 1) {
                alert('Duplicate not allowed');
                var lastItem = $scope.subabusePrescribedMedications.length - 1;
                $scope.subabusePrescribedMedications[lastItem] = ({type: '', dosage: ''});
                return false;
            } else if (len < 10) {
                $scope.subabusePrescribedMedications.push({type: '', dosage: ''});
                return true;
            } else {
                alert('Maximum length reached');
            }
        }
    };
    $scope.removeSubabusePrescribedMedications = function () {
        var lastItem = $scope.subabusePrescribedMedications.length - 1;
        $scope.subabusePrescribedMedications.splice(lastItem);
        if ($scope.subabusePrescribedMedications.length - 1 < 0) {
            $scope.subabusePrescribedMedications.push({type: '', dosage: ''});
        }
    }

    $scope.addOrRemovePrevDepend = function (val) {
        var index = $scope.substanceabuse.previousDependence.indexOf(val);
        if(index < 0){
            $scope.substanceabuse.previousDependence.push(val);
        }else{
            $scope.substanceabuse.previousDependence.splice(index, 1);
        }
        if($scope.substanceabuse.previousDependence.indexOf('Substance') == -1 && $scope.substanceabuse.previousDependence.indexOf('Alcohol') == -1){
            $scope.substanceabuse.drugOfChoice = [];
            $scope.substanceabuse.frequencyOfUsePerWeek = '';
        } else if($scope.substanceabuse.previousDependence.indexOf('Substance') == -1 ){
            $scope.substanceabuse.drugOfChoice = [];
        }
    };

    $scope.clearSubIsRelapsed = function () {
        $scope.substanceabuse.recentReturnDate = '';
        $scope.substanceabuse.returnReason = '';
    };

    $scope.clearOutpatientTrtmt = function () {
        if($scope.substanceabuse.hasOPTreatment === 'No'){
            $scope.substanceabuse.opAdmissionsCount = '';
            $scope.substanceabuse.opCompletedCount = '';
            $scope.substanceabuse.opProgramsAttended = '';
        }
    };
    $scope.clearInpatientTrtmt = function () {
        if($scope.substanceabuse.hasIPTreatment === 'No'){
            $scope.substanceabuse.ipAdmissionsCount = '';
            $scope.substanceabuse.ipCompletedCount = '';
            $scope.substanceabuse.ipProgramsAttended = '';
        }
    };

    //Function to validate atleast one field is valid
    $scope.isValidSubstanceUse = function () {
        $scope.isAnyOneValid  = false;
        angular.forEach($scope.substanceabuse, function(value, key) {
            if(key === 'previousDependence'){
                if(value.length > 0){
                    $scope.isAnyOneValid = true;
                }
            } else {
                if(value){
                    $scope.isAnyOneValid = true;
                }
            }
        });
        return $scope.isAnyOneValid;
    };

    $scope.addSubstanceAbuse = function (form, referral) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            $scope.substanceabuse.prescribedMedications=$scope.subabusePrescribedMedications;
            $scope.isValidSubstance = $scope.isValidSubstanceUse();
            if($scope.isValidSubstance){
                $http.post('/' + $scope.participantID + '/participants/substanceabuse', $scope.substanceabuse).then(function (data) {
                    $scope.cancelSA();
                    toaster.pop({
                        type: 'success',
                        body: 'Client substance abuse added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    if(referral){
                        $state.go("assessments.new_referral");
                    } else {
                        $scope.getAllParticipantSubstanceAbuse();
                    }
                    $scope.subabusePrescribedMedications=[];
                    $scope.subabusePrescribedMedications = [{type: "",dosage:""}];
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Unable to add substance abuse.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                toaster.pop({
                    type: 'error',
                    body: 'Please fill atleast one field.',
                    showCloseButton: true,
                    timeout: 2000
                });
            }

        }
    };

    //update a substance abuse of Participant
    $scope.updateSubstanceAbuse = function (form, referral) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.substanceabuse.prescribedMedications=$scope.subabusePrescribedMedications;
            $scope.isValidSubstanceEdit = $scope.isValidSubstanceUse();
            if($scope.isValidSubstanceEdit){
                $http.put('/participants/substanceabuse', $scope.substanceabuse).then(function (response) {
                    $scope.cancelSA();
                    toaster.pop({
                        type: 'success',
                        body: 'Client substance abuse updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    if (referral) {
                        $state.go("assessments.new_referral");
                    } else {
                        $scope.getAllParticipantSubstanceAbuse();
                    }
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                toaster.pop({
                    type: 'error',
                    body: 'Please fill atleast one field.',
                    showCloseButton: true,
                    timeout: 2000
                });
            }
        }
    };

    //get Substance Abuse by ID
    $scope.getSubstanceAbuseByID = function (id, mode) {
        $http.get('/participants/substanceabuse/' + id).success(function (response) {
            if(response.message == "ID_NOT_FOUND"){
                $scope.substanceabuse = {};
                $scope.substanceabuse.previousDependence = [];
            }else {
                $scope.substanceabuse = response;
                if($scope.substanceabuse.prescribedMedications && $scope.substanceabuse.prescribedMedications.length > 0) {
                    $scope.subabusePrescribedMedications = $scope.substanceabuse.prescribedMedications;
                } else {
                    $scope.subabusePrescribedMedications = [{
                        type: '', dosage: ''
                    }];
                }
                if (mode == 'view') {
                    $scope.editSA = false;
                    $scope.viewSA = true;
                } else if (mode == 'edit') {
                    $scope.editSA = true;
                    $scope.viewSA = false;
                }
                $scope.substanceabuse.recentReturnDate = $filter('dateFormat')($scope.substanceabuse.recentReturnDate);
                $scope.populatePreviousDependence($scope.substanceabuse.previousDependence);
            }
        });
    };

    $scope.populatePreviousDependence = function (previousDependence) {
        var previousDependence = previousDependence;
        if (previousDependence) {
            if(previousDependence.indexOf('Substance') > -1){
                $scope.substanceabuse.prevDependSub = true;
            }
            if(previousDependence.indexOf('Alcohol') > -1){
                $scope.substanceabuse.prevDependAlc = true;
            }
        }
    };

    //cancel substance abuse view or update
    $scope.cancelSA = function () {
        $scope.substanceabuse = {};
        $scope.substanceabuse.previousDependence = [];
        $scope.editSA = false;
        $scope.viewSA = false;
        $scope.$broadcast('show-errors-reset');
    };

    //Delete Substance Abuse of Participant
    $scope.deleteSubstanceAbuse = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete substance abuse?", function (data) {
            if (data) {
                $http.delete('/participants/substanceabuse/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client substance abuse deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getAllParticipantSubstanceAbuse();
                    $scope.cancelSA();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Substance abuse deletion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        })
    };

    $scope.uploadSAValidation = function (doc,form,add) {
        if (add) {
            form.fileName.$setValidity("uploadSADoc", false);
            $scope.saDocCheck=true;
            if ($scope.saDoc.fileName) {
                form.fileName.$setValidity("uploadSADoc", true);
                $scope.safileNamecolor=false;

            }
            if ($scope.saDoc.document) {
                $scope.saDocCheck=false;
            }
        } else {
            if (doc === 'fileName') {
                $scope.safileNamecolor=true;
                form.fileName.$setValidity("uploadSADoc", false);
                if ($scope.saDoc.fileName) {
                    form.fileName.$setValidity("uploadSADoc", true);
                    $scope.safileNamecolor=false;
                }
            }
            if (doc === 'document') {
                $scope.saDocCheck=true;
                if ($scope.saDoc.document) {
                    $scope.saDocCheck=false;
                }
            }
        }
    }

    $scope.clearSADocError=function (form) {
        form.fileName.$setValidity("uploadSADoc", true);
        $scope.safileNamecolor=false;
        $scope.saDocCheck=false;
    }

    //upload participant's Substance Abuse documents
    $scope.saDoc = {};
    $scope.uploadSADocument = function (form) {
        $scope.safileNamecolor=true;
        // $scope.$broadcast('show-errors-check-validity');
        $scope.uploadSAValidation('',form,true);
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/substanceabuse',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.saDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.saDoc = {};
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getSADocs();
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

    //cancel upload Substance Abuse document
    $scope.showAttachment = false;
    $scope.cancelSADocUpload = function(form){
        $scope.saDoc = {};
        $scope.showAttachment = !$scope.showAttachment;
        $scope.$broadcast('show-errors-reset');
        form.fileName.$setValidity("uploadSADoc", true);
        $scope.saDocCheck=false;
        $scope.safileNamecolor=false;
    }

    //used to get participant's Substance Abuse documents
    $scope.saDocs = [];
    $scope.getSADocs = function () {
        // $scope.showAttachment = true;
        $http.get($rootScope.participantID + '/participants/document/substanceabuse').success(function (res) {
            $scope.saDocs = res;
        });
    }

    //download participant's Substance Abuse document by id
    $scope.downloadSADoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's Substance Abuse document by id
    $scope.deleteSADoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getSADocs();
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


    /* ---------------- Participatn Substance Abuse - End  ----------------------*/

    /* ---------------- Participatn Urinalysis - Start  ----------------------*/
    $scope.rolesAndUsers = [];
    $scope.getAllUsers = function () {
        $http.get('/admin/userroles').success(function (res) {
            $scope.rolesAndUsers = res;
        });
    }
    $scope.getAllUsers();
    $scope.urinalysis = {
        positive:{}
    };

    //get all Non Account Users

    $scope.nonAccountUsers = [];

    $scope.getAllNonAccountUsers = function () {
        $http.get('/admin/nonaccountuser').then(function(res){
            $scope.nonAccountusers=res.data;
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: err.data,
                showCloseButton: true,
                timeout: 2000
            });
        });
    };
    $scope.getAllNonAccountUsers();

    $scope.urinalysis.roleType ="";

    $scope.getroleType = function () {
        if (!_.isEmpty($scope.urinalysis.nonadministratorID)) {
                _.forEach($scope.nonAccountusers, function (user) {
                    if (user._id == $scope.urinalysis.nonadministratorID) {
                        $scope.urinalysis.roleType= user.roleType;
                    }
                })
        } else{
            $scope.urinalysis.roleType ="";
        }
    }

    $scope.getUserRole = function () {
        if (!_.isEmpty($scope.urinalysis.administrator)) {
            _.forEach($scope.rolesAndUsers, function (user) {
                if (user._id == $scope.urinalysis.administrator) {
                    $scope.urinalysis.roleType= user.roles;
                }
            })
        } else{
            $scope.urinalysis.roleType ="";
        }
    }

    //get all Urinalysis
    $scope.getAllParticipantUrinalysis = function () {
        $http.get('/participants/urinalyses/' + $scope.participantID).success(function (res) {
            $scope.urinalyses = res;
        });
        //reset attachment form
        $scope.showAttachmentUR = false;
        $scope.urDoc = {};
    };

    $scope.clearResult=function(){
        $scope.urinalysis.positive={};
    };
    

    
    $scope.getAllParticipantUrinalysis();
    $scope.clearAdministrator = function () {
        delete $scope.urinalysis.administrator;
        delete $scope.urinalysis.nonadministratorID;
        $scope.urinalysis.roleType = "";
    };

    $scope.urinalysisDoc = {};
    $scope.urinalysisID="";
    $scope.deleteDoc = false;

    $scope.changeDocument = function (val) {
        $scope.docChanged = true;
        $scope.rmDocument = false;
    }
    $scope.setDocument = function () {
        $scope.deleteDoc = true;
        $scope.urinalysis.fileName="";
     if ($scope.deleteDoc) {
            $scope.rmDocument = true;
            $scope.clearDocument();
            $scope.urinalysisdocEdit={};
        }
    }
    $scope.removeDocument = function () {
        $scope.docChanged = false;
        $scope.rmDocument = true;
        $scope.urinalysis.document = '';
    };
   $scope.clearDocument=function (){
    if($scope.urinalysisdocEdit){
        Upload.upload({
            url: '/' + $scope.urinalysisID + '/urinalysis/'+$scope.docID+'/'+ $scope.rmDocument,
            method: 'PUT',
            headers: {'Content-Type': 'multipart/form-data'},
            data: $scope.urinalysisdocEdit
        }).then(function (resp) {
            $scope.getAllParticipantUrinalysis();
            $scope.rmDocument = false;
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: err.data.message || 'Unable to delete.',
                showCloseButton: true,
                timeout: 2000
            });
        });
    }
}

    $scope.rmDocument = false;

    $scope.urinalysisdocEdit = {};
    $scope.docID='';
    $scope.urinalysis.document = '';
    $scope.getUrinalysisByID = function (id, mode) {
        $http.get('/participants/urinalysis/' + id).success(function (response) {
            if(response.message == "ID_NOT_FOUND"){
                $scope.urinalysis = {};
            }else {
                
                $scope.urinalysis = response;
                $scope.urinalysisID=response._id;
                if(response.document){
                    $scope.urinalysisdocEdit.doc= response.document;
                    $scope.docID=response.document;
                }
                else{
                    $scope.urinalysisdocEdit.doc='';
                }
                if($scope.urinalysis.nonAccountUser==false){
                    $scope.getUserRole();
                }else{
                    $scope.getroleType();
                }
                $scope.urinalysis.administeredDate = $filter('dateFormat')($scope.urinalysis.administeredDate);
                if ($scope.showFieldsLinc) {
                    $scope.urinalysis.lincLab = $scope.urinalysis.lincLab ? $scope.urinalysis.lincLab : '';
                    if ($scope.urinalysis.drugType) {
                        if ($scope.urinalysis.lincDrugType.indexOf($scope.urinalysis.drugType) == -1) {
                            $scope.urinalysis.lincDrugType.push($scope.urinalysis.drugType);
                        }
                    }
                }                
                if (mode == 'view') {
                    $scope.editUR = false;
                    $scope.viewUR = true;
                } else if (mode == 'edit') {
                    $scope.editUR = true;
                    $scope.viewUR = false;
                }
            }
        });
    };


    $scope.checkLincAccess = function () {  
        $http.get('/education/mandatory').then(function (res) {
           $scope.showFieldsLinc = res.data;
        });
    }

    $scope.checkLincAccess();


    $scope.addUrinalysis = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.urinalysisDoc.doc = $scope.urinalysis.document;
            $scope.urinalysis.document = '';
            $http.post('/' + $scope.participantID + '/participants/urinalysis', $scope.urinalysis).then(function (res,doc) {
                if (res.data.doc._id) {
                     $scope.urinalysisID=res.data.doc._id;
                    $scope.urinalysisDoc.urinalysisID = $scope.participantID;
                        if ($scope.urinalysisDoc.doc) {
                            Upload.upload({
                                url: '/' + $scope.urinalysisID + '/urinalysis/'+$scope.urinalysisDoc.doc+'/' + $scope.rmDocument,
                                method: 'PUT',
                                headers: {'Content-Type': 'multipart/form-data'},
                                data: $scope.urinalysisDoc
                            }).success(function (resp) {
                                $scope.getAllParticipantUrinalysis();
                                $scope.cancelUR(form);
                                $scope.urinalysisDoc = {};
                            });
                        } else {
                            $scope.getAllParticipantUrinalysis();
                            $scope.cancelUR(form);
                            $scope.urinalysisDoc = {};
                        }
                        toaster.pop({
                            type: 'success',
                            body: 'Client urinalysis added successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to add urinalysis.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //update a Urinalysis of Participant
    $scope.updateUrinalysis = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.urinalysisdocEdit.doc = $scope.urinalysis.document;
            if($scope.docChanged) {
                $scope.urinalysis.document = '';
            }
            $scope.urinalysisID=$scope.urinalysis._id;
            $scope.urinalysisDoc.participantID = $scope.participantID;
            $scope.rmDocument=false;
            $http.put('/participants/urinalysis', $scope.urinalysis).then(function (response) {
                if(response) {
                    if($scope.docChanged){
                        Upload.upload({
                            url: '/' + $scope.urinalysisID + '/urinalysis/' + $scope.urinalysisdocEdit.doc + '/' + $scope.rmDocument,
                            method: 'PUT',
                            headers: {'Content-Type': 'multipart/form-data'},
                            data: $scope.urinalysisdocEdit
                        }).then(function (resp) {
                            $scope.getAllParticipantUrinalysis();
                            $scope.cancelUR(form);
                            $scope.urinalysisdocEdit = {};
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Unable to document.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    }
                    else{
                        $scope.rmDocument = false;
                    }
                }
                $scope.cancelUR(form);
                $scope.urinalysisdocEdit={};
                toaster.pop({
                    type: 'success',
                    body: 'Client urinalysis updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                form.$setPristine();
                form.$$parentForm.$setPristine();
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

    //get Urinalysis by ID
    //download participant's Substance Abuse document by id
    $scope.downloadUADoc = function () {
        window.open('/urinalysis/document/' + $scope.urinalysisID)
    }

    //cancel urinalysis view or update
    $scope.cancelUR = function (form) {
        $scope.$broadcast('show-errors-reset');
        $scope.urinalysis = {};
        $scope.urinalysisdocEdit = {};
        $scope.editUR = false;
        $scope.docID='';
        $scope.viewUR = false;
        $scope.docChanged = false;
        $scope.deleteDoc = false;
        form.$setPristine();
        form.$$parentForm.addUrinalysisForm.doc.$setValidity("pattern",true);
    };

    //Delete urinalysis of Participant
    $scope.deleteUrinalysis = function (id) {
        $scope.getUrinalysisByID(id,'');
        ConfirmOnDelete.confirm("Are you sure want to delete urinalysis?", function (data) {
            if (data) {
                if(!_.isEmpty($scope.docID)) {
                    $scope.rmDocument = true;
                // $scope.clearDocument();
                }
                $http.delete('/participants/urinalysis/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client urinalysis deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getAllParticipantUrinalysis();
                    $scope.urinalysis = {};
                    $scope.cancelUR();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during urinalysis deletion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else{
                $scope.urinalysis = {};
                $scope.cancelUR();
            }
        })
    };
    /* ---------------- Participatn Urinalysis - End  ----------------------*/

    /* ---------------- Participatn Linc-Medications - Start  ----------------------*/

    //get all Medications
    
    $scope.getAllParticipantMedications = function () {
        $http.get('/participants/activemedications/' + $scope.participantID)
            .success(function (res) {
                $scope.activeMedications = res;
                $scope.drugsList = res.map(function (med) {
                    return {
                        _id: med._id,
                        drugName: med.drugName,
                        quantity: med.quantity
                    };
                });
            });
    };

    $scope.getAllParticipantMedications();

    

    //add Medications
    $scope.medication = {};
    $scope.addMedication = function (form) {

        // Show validation error messages
        if (form.$name === 'addMedicationsForm') {
            $scope.showAddMedicationForm = true;
        }
        $scope.$broadcast('show-errors-check-validity');
        $scope.isMedicationValid = function () {
            var m = $scope.medication;
            return m && m.drugName && m.dosage &&  (m.quantity !== null && m.quantity !== undefined) && m.frequency;
        };

        if ($scope.isMedicationValid()) {
            if (form.$valid) {
                $http.post('/' + $scope.participantID + '/participants/activemedications', $scope.medication).then(function (res, doc) {
                    if (res) {
                        $scope.getAllParticipantMedications();
                        $scope.cancelAM(form);
                        $scope.medication = {};
                        toaster.pop({
                            type: 'success',
                            body: 'Client Medications added successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Unable to add medications.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Please fill in all medication fields.',
                showCloseButton: true,
                timeout: 2000
            });
        }
    };

    $scope.getMedicationByID = function (id, mode) {
        $http.get('/participants/activemedication/' + id).success(function (response) {
            if(response.message == "ID_NOT_FOUND"){
                $scope.medication = {};
            }else {                
                $scope.medication = response;
                if (mode == 'view') {
                    $scope.editAM = false;
                    $scope.viewAM = true;
                } else if (mode == 'edit') {
                    $scope.editAM = true;
                    $scope.viewAM = false;
                }
            }
        });
    };

        //update a Urinalysis of Participant
    $scope.updateMedication = function (form) {
        // Show validation error messages
        if (form.$name === 'addMedicationsForm') {
            $scope.showAddMedicationForm = true;
        }
        $scope.$broadcast('show-errors-check-validity');
        $scope.isMedicationValid = function () {
            var m = $scope.medication;
            return m && m.drugName && m.dosage &&  (m.quantity !== null && m.quantity !== undefined) && m.frequency;
        };
        
        if ($scope.isMedicationValid()) {
            if (form.$valid) {
                $http.put('/participants/activemedication', $scope.medication).then(function (response) {
                    if (response) {
                        $scope.getAllParticipantMedications();
                        $scope.cancelAM(form);
                        toaster.pop({
                            type: 'success',
                            body: 'Client medication updated successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        form.$setPristine();
                        form.$$parentForm.$setPristine();
                    }
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        } else {
                toaster.pop({
                    type: 'error',
                    body: 'Please fill in all medication fields.',
                    showCloseButton: true,
                    timeout: 2000
                });
            }
        };

        $scope.deleteMedication = function (id) {
            ConfirmOnDelete.confirm("Are you sure want to delete medication?", function (data) {
                if (data) {                    
                    $http.delete('/participants/activemedication/' + id).then(function (response) {
                        toaster.pop({
                            type: 'success',
                            body: 'Client medication deleted successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $scope.getAllParticipantMedications();
                        $scope.cancelAM(form);
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: err.data.message || 'Error occurred during medication deletion.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
                } else{
                    $scope.medication = {};
                    $scope.cancelAM();
                }
            })
        };


        //cancel urinalysis view or update
        $scope.cancelAM = function (form) {
            $scope.$broadcast('show-errors-reset');
            $scope.urinalysis = {};
            $scope.editAM = false;
            $scope.viewAM = false;
            $scope.clearMedication();
            if (form && typeof form.$setPristine === 'function') {
                form.$setPristine();
            }
        };




        $scope.logmedication = {};
        $scope.avilableQty = null;
        $scope.drugNotFound = false;

        $scope.getdrugNames = function () {
            const drugName = $scope.logmedication.drugName;
            $scope.logmedication.quantity = null;
            $scope.avilableQty = null;
            $scope.drugNotFound = false;
            if (drugName) {
                const selected = $scope.drugsList.find(drug => drug.drugName === drugName);
                if (selected) {
                    $scope.logmedication.drugID = selected._id;
                    $scope.avilableQty = Number(selected.quantity);
                    $scope.avilableQty = parseInt($scope.avilableQty, 10) || 0;
                    $scope.drugNotFound = false;
                } else {
                    $scope.avilableQty = null;
                    $scope.drugNotFound = true;
                }
            }
        };

        $scope.clearMedication = function () {
            $scope.medication = {};
            $scope.logmedication = {};
            $scope.avilableQty = null;
            $scope.drugNotFound = false;
            $scope.$broadcast('show-errors-reset');
        };

        $scope.showAddLogMedicationForm = false;
        $scope.showAddMedicationForm = false;

        $scope.logMedicationValidationCheck = function (form) {
            // Control visibility for validation
            if (form.$name === 'addLogMedicationsForm') {
                $scope.showAddLogMedicationForm = true;
                $scope.showAddMedicationForm = false;
            }
            else if (form.$name === 'addMedicationsForm') {
                $scope.showAddMedicationForm = true;
                $scope.showAddLogMedicationForm = false;
            }

            // Broadcast to show validation errors on form fields
            $scope.$broadcast('show-errors-check-validity', form.$name);
        };

    $scope.validateQty = function (form) {

        if (!form || !form.quantity) return;

        const qty = $scope.logmedication.quantity;
        const max = $scope.avilableQty;

        let isValid = true;

        if (qty !== null && qty !== undefined && max !== null && max !== undefined) {
            if (qty > max) {
                isValid = false;
            }
        }

        form.quantity.$setValidity('exceedStock', isValid);
    };

    $scope.addLogIntake = function (form) {
        // Show validation error messages
        if (form.$name === 'addLogMedicationsForm') {
            $scope.showAddLogMedicationForm = true;
        }

        // Broadcast to show validation errors on form fields
        $scope.$broadcast('show-errors-check-validity');

        $scope.isLogMedicationValid = function () {
            var m = $scope.logmedication;

            if (!m || !m.drugName) return false;

            if (m.quantity === null || m.quantity === undefined) return false;

            if (m.quantity < 0) return false;
            // KEY LOGIC
            if ($scope.avilableQty !== null && m.quantity > $scope.avilableQty) {
                return false;
            }

            return true;
        };

        if ($scope.isLogMedicationValid()) {
            if ($scope.avilableQty !== null && $scope.logmedication.quantity > $scope.avilableQty) {
                toaster.pop({
                    type: 'error',
                    body: `Quantity exceeds the available quantity (${$scope.avilableQty}). Unable to add log medications.`,
                    showCloseButton: true,
                    timeout: 2000
                });
                return;
            }

            if (form.$valid) {
                $http.post('/' + $scope.participantID + '/participants/logmedication', $scope.logmedication)
                    .then(function (res) {
                        if (res) {
                            $scope.clearMedication();
                            $scope.getAllLogMedications();
                            $scope.getAllParticipantMedications();
                            toaster.pop({
                                type: 'success',
                                body: 'Client Log Medications added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        }
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: err.data.message || 'Unable to add log medications.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Please fill in all log medication fields.',
                showCloseButton: true,
                timeout: 2000
            });
        }
    };
     
        $scope.search = {};
        $scope.search.services = [];
        $scope.getAllLogMedications = function () {
            $scope.dtOptionsLogMH = DTOptionsBuilder.newOptions()
                .withOption('ajax', {
                    url: '/participants/alllogmedications/' + $scope.participantID,
                    type: 'GET',
                    dataType: "JSON",
                    data: function (d, settings) {
                        d.timeOffset = -new Date().getTimezoneOffset();
                    },
                    beforeSend: function (xhr) {
                        xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                    },
                    error: function (res) {
                    }
                })
                .withOption('search', {
                    smart: false
                })

                .withPaginationType('full_numbers')
                .withButtons([
                    {
                        extend: 'csv', title: 'Log Intake Medications',
                        exportOptions: {
                            columns: [4, 0, 1, 2, 3],
                            modifier: {
                                columns: ':visible'
                            }
                        }
                    },
                    {
                        extend: 'excel', title: 'Log Intake Medications',
                        exportOptions: {
                            columns: [4, 0, 1, 2, 3],
                            modifier: {
                                columns: ':visible'
                            }
                        }
                    }
                ]).withColumnFilter({
                    aoColumns: [{
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }, {
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }, {
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }, {
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }, {
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }, {
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }, {
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }
                ]
                });
            if ($scope.dtInstanceLogMH && typeof $scope.dtInstanceLogMH.reloadData === 'function') {
                $scope.dtInstanceLogMH.reloadData();
            }
        }
        /*$scope.dtColumnDefs = [
            DTColumnDefBuilder.newColumnDef(-1).withOption('class','tdwrap'),
            DTColumnDefBuilder.newColumnDef(-1).notSortable()
        ];*/

        $scope.dtColumnsLogMH = [
            DTColumnBuilder.newColumn('drugName').withTitle('Medication').withOption('defaultContent', ' ').withOption('searchable', true),
            DTColumnBuilder.newColumn('quantity').withTitle('Quantity Taken').withOption('defaultContent', ' ').withOption('searchable', true),
            DTColumnBuilder.newColumn('created').withTitle('Timestamp').withOption('defaultContent', ' ').withOption('searchable', true),
            DTColumnBuilder.newColumn('username').withTitle('User Name').withOption('defaultContent', ' ').withOption('searchable', true),
            //DTColumnBuilder.newColumn('clientID').withTitle('Client ID').notVisible(),
            //DTColumnBuilder.newColumn('clientName').withTitle('Client Name').notVisible(),
            DTColumnBuilder.newColumn('participantName').withTitle('Client Name').notVisible(),
        ];

        $scope.dtInstanceLogMH = {};
        $scope.dtInstanceLogMHCall = function (instance) {
            $scope.dtInstanceLogMH = instance;
        };
        
        $scope.getAllLogMedications();
        /* ---------------- Participatn Linc-Medications - End  ----------------------*/

        $scope.search = {};
        $scope.search.services = [];
        $scope.dtInstanceMH = null;
        $scope.getAllMedicationHistory = function () {
            $scope.dtOptionsMH = DTOptionsBuilder.newOptions()
                .withOption('ajax', {
                    url: '/participants/medications/' + $scope.participantID,
                    type: 'GET',
                    dataType: "JSON",
                    data: function (d, settings) {
                    },
                    beforeSend: function (xhr) {
                        xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                    },
                    error: function (res) {
                    }
                })
                .withOption('search', {
                    smart: false
                })

                .withPaginationType('full_numbers')
                .withButtons([
                    {
                        extend: 'csv', title: 'Medications',
                        exportOptions: {
                        }
                    },
                    {
                        extend: 'excel', title: 'Medications',
                        exportOptions: {}
                    }
                ]).withColumnFilter({
                    aoColumns: [{
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }, {
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }, {
                        type: 'text',
                        bRegex: false,
                        bSmart: false
                    }]
                });
            if ($scope.dtInstanceMH && typeof $scope.dtInstanceMH.reloadData === 'function') {
                $scope.dtInstanceMH.reloadData();
            }
        }
        /*$scope.dtColumnDefs = [
            DTColumnDefBuilder.newColumnDef(-1).withOption('class','tdwrap'),
            DTColumnDefBuilder.newColumnDef(-1).notSortable()
        ];*/

        $scope.dtColumnsMH = [
            DTColumnBuilder.newColumn('typeName').withTitle('Condition').withOption('defaultContent', ' '),
            DTColumnBuilder.newColumn('type').withTitle('Type').withOption('defaultContent', ' '),
            DTColumnBuilder.newColumn('dosage').withTitle('Dosage').withOption('defaultContent', ' '),
        ];

        $scope.dtInstanceMH = {};
        $scope.dtInstanceMHCall = function (instance) {
            $scope.dtInstanceMH = instance;
        };

    }

angular
    .module('reentry')
    .controller('participantHealthCtrl', participantHealthCtrl);
