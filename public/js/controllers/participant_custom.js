function participantCustomCtrl($state, $stateParams, $scope, $http, toaster,ConfirmOnDelete,  $filter, $rootScope, $controller) {

    $scope.participantID;

    function init() {
     $scope.participantID = $stateParams.participantID;
        if (!$scope.participantID) {
            $state.go("participants.view_participants");
        }
    }
    init();

         $scope.message="";
    if ($rootScope.editparticipant == true) {
        $scope.editCustomPage = true;
        $scope.addCustomPage  = false;
        $scope.message="updated";
    } else {
        $scope.editCustomPage = false;
        $scope.addCustomPage  = true;
        $scope.message="saved";
    }

    /*Start Notes Add Details*/
    $scope.editNote = false;
    $scope.viewNote = false;

    $scope.participantNotes=[];

    //get all notes details for participant
    $scope.getNotes = function () {
        $http.get('/participants/custnotes/' + $scope.participantID).then(function (res) {
            if (res.data != null && res.data.message != "ID_NOT_FOUND") {
                $scope.participantName = res.data[0].firstname + " " + res.data[0].lastname;
                if(res.data[0].notes) {
                    $scope.participantNotes = res.data;}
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

    $scope.participantNote = {};

    //add participant Notes
    $scope.addNotes = function (notesForm) {
        $scope.$broadcast('show-errors-check-validity');
        if(notesForm.$valid){
            $http.post('/' + $scope.participantID + '/participants/custnotes', $scope.participantNote).then(function (data) {
                $scope.getNotes();
                $scope.participantNote = {};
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
        }
    };

    //get participant Notes by id
    $scope.getNotesByID = function (id) {
        $http.get('/participants/notes/' + id).then(function (response) {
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
        $http.get('/participants/notes/' + id).then(function (response) {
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
        if (form.$valid) {
            $http.put('/participants/custnotes', $scope.participantNote).then(function (response) {
                $scope.getNotes();
                $scope.participantNote = {};
                $scope.editNote = false;
                toaster.pop({
                    type: 'success',
                    body: 'Client notes updated successfully.',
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
        ConfirmOnDelete.confirm("Are you sure want to delete client notes?", function (data) {
            if(data){
                $http.delete('/participants/custnotes/' + id).then(function (response) {
                    $scope.getNotes();
                    toaster.pop({
                        type: 'success',
                        body: 'Client notes deleted successfully.',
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
    /*End Notes Details*/

    //get Assessment details for participant
    $scope.getCustAssessments = function () {
        $http.get('/participants/customassesments/' + $scope.participantID).then(function (res) {
            if (res.data != null && res.data.message != "ID_NOT_FOUND") {
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.custAssessments= res.data.custAssessments;
                if(!_.isEmpty(res.data.custAssessments)) {
                    $scope.custAssessments.dateOfPreTestScore1 = $filter('dateFormat')(res.data.custAssessments.dateOfPreTestScore1);
                    $scope.custAssessments.dateOfPostTestScore1 = $filter('dateFormat')(res.data.custAssessments.dateOfPostTestScore1);
                    $scope.custAssessments.dateOfPreTestScore2 = $filter('dateFormat')(res.data.custAssessments.dateOfPreTestScore2);
                    $scope.custAssessments.dateOfPostTestScore2 = $filter('dateFormat')(res.data.custAssessments.dateOfPostTestScore2);
                    $scope.custAssessments.dateOfPreTestScore3 = $filter('dateFormat')(res.data.custAssessments.dateOfPreTestScore3);
                    $scope.custAssessments.dateOfPostTestScore3 = $filter('dateFormat')(res.data.custAssessments.dateOfPostTestScore3);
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

    $scope.custAssessments = {};

    $scope.addCustAssessment = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid&&$scope.emptyValueCheck($scope.custAssessments)) {
            $scope.saveAssessments(form);
        }
        else if(!$scope.emptyValueCheck($scope.custAssessments)) {
            toaster.pop({
                type: 'error',
                body: 'Client assessment is empty',
                showCloseButton: true,
                timeout: 2000
            });
        }
    }

    //save Assessments`
    $scope.saveAssessments = function (form) {
        if(form.$dirty) {
            $http.post('/' + $scope.participantID + '/customassesments', $scope.custAssessments).then(function (data) {
                $scope.custAssessments = {};
                    toaster.pop({
                        type: 'success',
                        body: 'Client assessment'+" " + $scope.message+" " +'successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                $scope.getCustAssessments();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to add client assessment',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //Empty value check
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
    };

    // Start of CBI Program Participant section
    $scope.getParticipantCBIPrograms = function () {
        $http.get('/participants/cbiprograms/' + $scope.participantID).then(function (res) {
            if (res.data && Array.isArray(res.data.custCBIPrograms)) {
                 $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.partCbiPrograms = res.data.custCBIPrograms.map(function (program) {
                    return {
                        _id: program._id,
                        groupparticipationdate: program.groupparticipationdate,
                        participationnotes: program.participationnotes,
                        checkin: program.checkin,
                        checkout: program.checkout
                    };
                });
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
    }

    $scope.cbiProgram = {};

    $scope.addcbiProgram = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid&&$scope.emptyValueCheck($scope.cbiProgram)) {
            $scope.savecbiProgram(form);
        }
        else if(!$scope.emptyValueCheck($scope.cbiProgram)) {
            toaster.pop({
                type: 'error',
                body: 'Client CBI Program Participant is empty',
                showCloseButton: true,
                timeout: 2000
            });
        }
    }

    $scope.savecbiProgram = function (form) {
        if(form.$dirty) {
            $http.post('/' + $scope.participantID + '/cbiprogram', $scope.cbiProgram).then(function (data) {
                $scope.cbiProgram = {};
                    toaster.pop({
                        type: 'success',
                        body: 'Client CBI Program Participant'+" " + $scope.message+" " +'successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                $scope.getParticipantCBIPrograms();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to add client CBI Program Participant',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.getcbiProgramByID = function (id) {        
        $http.get('/participants/cbiprogram/' + id).success(function (response) {
            if (response.message != "ID_NOT_FOUND") {                
                if (response.custCBIPrograms && response.custCBIPrograms.length > 0) {
                    $scope.cbiProgram = response.custCBIPrograms[0];
                    $scope.cbiProgram.groupparticipationdate = $filter('dateFormat')($scope.cbiProgram.groupparticipationdate);
                    $scope.cbiProgram.participationnotes = $scope.cbiProgram.participationnotes;
                    $scope.cbiProgram.checkin = $scope.cbiProgram.checkin;
                    $scope.cbiProgram.checkout = $scope.cbiProgram.checkout;
                }
                $scope.editCBI = true;
                $scope.viewCBI = false;
                //form.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }
        });
    };

    $scope.updatecbiProgram = function (form, cbiProgram) {
        $scope.$broadcast('show-errors-check-validity');
        if(!$scope.emptyValueCheck($scope.cbiProgram)){
            toaster.pop({
                type: 'error',
                body: 'Client CBI Program Participant is empty',
                showCloseButton: true,
                timeout: 2000
            });
            return;
        }
        if (form.$valid) {
            $http.put('/participants/cbiprogram', $scope.cbiProgram)
                .then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client CBI Program Participant updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.editCBI = false;
                    $scope.cbiProgram = {};                    
                    form.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                    $scope.getParticipantCBIPrograms();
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

    $scope.prereleasecontactsview=[];
    $scope.viewcbiProgram = function(id){
        $scope.cbiProgram = {};
        $http.get('/participants/cbiprogram/'+id).then(function (res){
            if (res.message != "ID_NOT_FOUND") {                
                if (res.data.custCBIPrograms && res.data.custCBIPrograms.length > 0) {
                    $scope.cbiProgram = res.data.custCBIPrograms[0];
                    $scope.cbiProgram.groupparticipationdate = $filter('dateFormat')($scope.cbiProgram.groupparticipationdate);
                    $scope.cbiProgram.participationnotes = $scope.cbiProgram.participationnotes;
                    $scope.cbiProgram.checkin = $scope.cbiProgram.checkin;
                    $scope.cbiProgram.checkout = $scope.cbiProgram.checkout;
                }
                $scope.editCBI = false;
                $scope.viewCBI = true;
            }
        });
    }

    $scope.deletecbiProgram = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete CBI Program Participant?", function (data) {
            if(data){
                $http.delete('/participants/cbiprogram/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'CBI Program Participant deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getParticipantCBIPrograms();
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

    $scope.cancelcbiProgram = function (form) {
        $scope.editCBI = false;
        $scope.viewCBI = false;
        $scope.cbiProgram = {};
        form.$setPristine();
        $scope.$broadcast('show-errors-reset');
    };

    // End of CBI Program Participant section

    // Start of LITE Youth Parent section

    //get LITE youth parent details for participant
    $scope.getLiteYouthParent = function () {
        $http.get('/participants/liteyouthparent/' + $scope.participantID).then(function (res) {
            if (res.data != null && res.data.message != "ID_NOT_FOUND") {
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.liteyouthparent= res.data.custLiteYouth;                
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

    $scope.liteyouthparent = {};

    $scope.addLiteYouthParent = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid&&$scope.emptyValueCheck($scope.liteyouthparent)) {
            $scope.saveLiteYouthParent(form);
        }
        else if(!$scope.emptyValueCheck($scope.liteyouthparent)) {
            toaster.pop({
                type: 'error',
                body: 'Client LITE Youth Parent is empty',
                showCloseButton: true,
                timeout: 2000
            });
        }
    }

    //save Lite Youth Parent`
    $scope.saveLiteYouthParent = function (form) {
        if(form.$dirty) {
            $http.post('/' + $scope.participantID + '/liteyouthparent', $scope.liteyouthparent).then(function (data) {
                $scope.liteyouthparent = {};
                    toaster.pop({
                        type: 'success',
                        body: 'Client LITE Youth Parent '+" " + $scope.message+" " +'successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                $scope.getLiteYouthParent();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to add client LITE Youth Parent',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.$watch('liteyouthparent.extracurricular', function (newValue) {
        if (newValue == 'No') {
            $scope.liteyouthparent.extracurricularother = '';
        }
    });

    $scope.$watch('liteyouthparent.postsecondary', function (newValue) {
        if (newValue == 'No') {
            $scope.liteyouthparent.postsecondaryother = '';
        }
    });

    $scope.$watch('liteyouthparent.mentalhealthcheckins', function (newValue) {
        if (newValue == 'No') {
            $scope.liteyouthparent.mentalhealthfreq = '';
        }
    });

    $scope.$watch('liteyouthparent.academictutoring', function (newValue) {
        if (newValue == 'No') {
            $scope.liteyouthparent.academichour = '';
        }
    });

    // End of LITE Youth Parent section
            

    //followup

    //get Followup details of participant
    $scope.getFollowup = function () {
        $http.get('/participants/custfollowup/' + $scope.participantID).then(function (res) {
            if (res.data != null && res.data.message != "ID_NOT_FOUND") {
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.custFollowup= res.data.custFollowup;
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

    $scope.custFollowup = {};
     $scope.secondand4thQuarter= false;
     $scope.viewSecondand4thQuarter= false;

    $scope.addFollowup = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid&&$scope.emptyValueCheck($scope.custFollowup)) {
            $scope.saveFollowup(form);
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

    $scope.checkFollowupQ2andQ4 =function () {
        if (!_.isEmpty($scope.custFollowup.employedIn2ndQ) && !_.isEmpty($scope.custFollowup.typeOfEmployment2ndQ) && (!_.isEmpty($scope.custFollowup.totalWages2ndQ)||_.isNumber($scope.custFollowup.totalWages2ndQ)) &&
            !_.isEmpty($scope.custFollowup.employedIn4thQ) && !_.isEmpty($scope.custFollowup.typeOfEmployment4thQ) && (!_.isEmpty($scope.custFollowup.totalWages4thQ)||_.isNumber($scope.custFollowup.totalWages4thQ))) {
            $scope.secondand4thQuarter = true;
            $scope.viewSecondand4thQuarter = false;
        } else {
            $scope.secondand4thQuarter = false;
            $scope.viewSecondand4thQuarter = true;
            $scope.custFollowup.retentionWith2nd4thQ = "";
        }
    }
    $scope.checkFollowupQ2andQ4();
    //save Followup
    $scope.saveFollowup = function (form) {
        $scope.checkFollowupQ2andQ4();
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid&&form.$dirty) {
                $http.post('/' + $scope.participantID + '/custFollowup', $scope.custFollowup).then(function (data) {
                    $scope.custFollowup = {};
                    toaster.pop({
                        type: 'success',
                        body: 'Client followup '+" " + $scope.message+" " +' successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getFollowup();
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Unable to add client followup',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
        }
    };
    //End Details Followup

    //Start Outcome Exit
    //get Outcome Exit details of participant
    $scope.getOutcomeExit = function () {
        $http.get('participants/custoutcomeexit/' + $scope.participantID).then(function (res) {
            if (res.data != null && res.data.message != "ID_NOT_FOUND") {
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.custOutcomeExit= res.data.custOutcomeExit;
                if(!_.isEmpty(res.data.custOutcomeExit)){
                    $scope.changeProgramExit();
                    $scope.custOutcomeExit.dateofArrested = $filter('dateFormat')(res.data.custOutcomeExit.dateofArrested);
                    $scope.custOutcomeExit.dateofreIncarcerated = $filter('dateFormat')(res.data.custOutcomeExit.dateofreIncarcerated);
                    $scope.custOutcomeExit.dateOfChargesDropped = $filter('dateFormat')(res.data.custOutcomeExit.dateOfChargesDropped);
                    $scope.custOutcomeExit.dateOfProgramExit = $filter('dateFormat')(res.data.custOutcomeExit.dateOfProgramExit);
                    $scope.custOutcomeExit.dateofcrimeAfterEnrollment = $filter('dateFormat')(res.data.custOutcomeExit.dateofcrimeAfterEnrollment);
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

    $scope.custOutcomeExit = {};

    $scope.programExit=true;
    $scope.viewOtherReason=false;

    $scope.changeProgramExit=function (){
        if(!_.isEmpty($scope.custOutcomeExit.dateOfProgramExit)){
            $scope.programExit=false;
            $scope.viewOtherReason=true;
        }
       else {
            $scope.programExit=true;
            $scope.viewOtherReason=false;
            $scope.custOutcomeExit.otherReasonOfExit="";
        }
    }

    $scope.addOutcomeExit= function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid&&$scope.emptyValueCheck($scope.custOutcomeExit)) {
            $scope.saveOutcomeExit(form);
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
    $scope.saveOutcomeExit = function (form) {
        if(form.$dirty) {
            $http.post('/' + $scope.participantID + '/custoutcomeexit', $scope.custOutcomeExit).then(function (data) {
                $scope.custOutcomeExit = {};
                toaster.pop({
                    type: 'success',
                    body: 'Client outcome'+" " + $scope.message+" " +'successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getOutcomeExit();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to add client outcome',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

     //End Outcome Exit

    /*start Employee education credentials*/

    //get Employee Education Credential details for participant
    $scope.getEmpEduCredentials = function () {
        $http.get('/participants/custEmpEduCredential/' + $scope.participantID).then(function (res) {
            if (res.data != null && res.data.message != "ID_NOT_FOUND") {
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.custEmpEduCredentials= res.data.custEmpEduCredential;
                if(!_.isEmpty(res.data.custEmpEduCredential)) {
                    $scope.custEmpEduCredentials.empInitDate = $filter('dateFormat')(res.data.custEmpEduCredential.empInitDate);
                    $scope.custEmpEduCredentials.empCurrntInitDate = $filter('dateFormat')(res.data.custEmpEduCredential.empCurrntInitDate);
                    $scope.custEmpEduCredentials.eduDateAttainedCredential1 = $filter('dateFormat')(res.data.custEmpEduCredential.eduDateAttainedCredential1);
                    $scope.custEmpEduCredentials.eduDateAttainedCredential2 = $filter('dateFormat')(res.data.custEmpEduCredential.eduDateAttainedCredential2);
                    $scope.custEmpEduCredentials.eduDateAttainedCredential3 = $filter('dateFormat')(res.data.custEmpEduCredential.eduDateAttainedCredential3);
                    $scope.custEmpEduCredentials.eduDateofEFL = $filter('dateFormat')(res.data.custEmpEduCredential.eduDateofEFL);
                    $scope.custEmpEduCredentials.eduDateofPostsecondary = $filter('dateFormat')(res.data.custEmpEduCredential.eduDateofPostsecondary);
                    $scope.custEmpEduCredentials.eduDateofSecondary = $filter('dateFormat')(res.data.custEmpEduCredential.eduDateofSecondary);
                    $scope.custEmpEduCredentials.eduDateofTraining = $filter('dateFormat')(res.data.custEmpEduCredential.eduDateofTraining);
                    $scope.custEmpEduCredentials.eduDateofSkills = $filter('dateFormat')(res.data.custEmpEduCredential.eduDateofSkills);
                    $scope.custEmpEduCredentials.eduDateofPostExit = $filter('dateFormat')(res.data.custEmpEduCredential.eduDateofPostExit);
                    $scope.custEmpEduCredentials.eduDateofPrgrmCompleted = $filter('dateFormat')(res.data.custEmpEduCredential.eduDateofPrgrmCompleted);
                    $scope.custEmpEduCredentials.eduDateofGraduate = $filter('dateFormat')(res.data.custEmpEduCredential.eduDateofGraduate);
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

    $scope.custEmpEduCredentials = {};

    $scope.addEmpEduCredentials = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid&&$scope.emptyValueCheck($scope.custEmpEduCredentials)) {
            $scope.saveEmpEduCredentials(form);
        }
        else if(!$scope.emptyValueCheck($scope.custEmpEduCredentials)) {
            toaster.pop({
                type: 'error',
                body: 'Client credentials is empty',
                showCloseButton: true,
                timeout: 2000
            });
        }
    }

    //save Employee Education Credential
    $scope.saveEmpEduCredentials = function (form) {
        if(form.$dirty) {
            $http.post('/' + $scope.participantID + '/custEmpEduCredential', $scope.custEmpEduCredentials).then(function (data) {
                $scope.custAssessments = {};
                toaster.pop({
                    type: 'success',
                    body: 'Client credential' +" " + $scope.message+" " +'successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getEmpEduCredentials();
                // partAssessmentsForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to add client credential',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };
    /*end Employee education credentials*/

    /*start Training Service*/

    //get Employee Education Credential details for participant
    $scope.getTrainingService = function () {
        $http.get('/participants/custrainingservice/' + $scope.participantID).then(function (res) {
            if (res.data != null && res.data.message != "ID_NOT_FOUND") {
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.custTrainingService= res.data.custTrainingService;
                if (!_.isEmpty(res.data.custTrainingService)) {
                    if($scope.custTrainingService.receivedTraining1=='Yes'){
                        $scope.training1=false;
                    }
                    else {
                        $scope.training1=true;
                    }
                    if (!_.isEmpty($scope.custTrainingService.trainingCompleted1)) {
                        $scope.trainingCompleted1 = false;
                    } else {
                        $scope.trainingCompleted1 = true;
                    }
                    if (!_.isEmpty($scope.custTrainingService.trainingCompleted2)) {
                        $scope.trainingCompleted2 = false;
                    } else {
                        $scope.trainingCompleted2 = true;
                    }
                    if (!_.isEmpty($scope.custTrainingService.trainingCompleted3)) {
                        $scope.trainingCompleted3 = false;
                    } else {
                        $scope.trainingCompleted3 = true;
                    }
                    $scope.dateEntered2Change();
                    $scope.dateEntered3Change();
                    $scope.custTrainingService.dateOfEnteredtTng1 = $filter('dateFormat')(res.data.custTrainingService.dateOfEnteredtTng1);
                    $scope.custTrainingService.dateOfCompleted1 = $filter('dateFormat')(res.data.custTrainingService.dateOfCompleted1);
                    $scope.custTrainingService.dateOfEnteredtTng2 = $filter('dateFormat')(res.data.custTrainingService.dateOfEnteredtTng2);
                    $scope.custTrainingService.dateOfCompleted2 = $filter('dateFormat')(res.data.custTrainingService.dateOfCompleted2);
                    $scope.custTrainingService.dateOfEnteredtTng3 = $filter('dateFormat')(res.data.custTrainingService.dateOfEnteredtTng3);
                    $scope.custTrainingService.dateOfCompleted3 = $filter('dateFormat')(res.data.custTrainingService.dateOfCompleted3);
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

    $scope.custTrainingService = {};

    $scope.allTrainingDisabled=function () {
        $scope.training1 = true;
        $scope.trainingCompleted1 = true;
        $scope.trainingCompleted2 = true;
        $scope.trainingCompleted3 = true;
        $scope.training2 = false;
        $scope.training3 = false;
        $scope.typeTraining2 = true;
        $scope.typeTraining3 = true;
    }
    $scope.allTrainingDisabled();
    $scope.changeTraining1 = function () {
        if (_.isEmpty($scope.custTrainingService.trainingCompleted1)) {
            $scope.custTrainingService.dateOfCompleted1="";
        }
        else{
            $scope.trainingCompleted1 = false;
        }
    }
    $scope.changeTraining2 = function () {
        if (_.isEmpty($scope.custTrainingService.trainingCompleted2)) {
            $scope.custTrainingService.dateOfCompleted2="";
        }
        else{
            $scope.trainingCompleted2 = false;
        }
    }
    $scope.changeTraining3 = function () {
        if (_.isEmpty($scope.custTrainingService.trainingCompleted3)) {
            $scope.custTrainingService.dateOfCompleted3="";
        }
        else{
            $scope.trainingCompleted3 = false;
        }
    }

    $scope.receivedTrainingChange = function () {
        if (_.isEmpty($scope.custTrainingService.receivedTraining1)||$scope.custTrainingService.receivedTraining1=='No') {
            $scope.custTrainingService.dateOfEnteredtTng1 = "";
            $scope.custTrainingService.typeofTraining1 = "";
            $scope.training1 = true;
        }
        else {
            $scope.training1 = false;
        }
    }

    $scope.dateEntered2Change = function () {
        if (!_.isEmpty($scope.custTrainingService.dateOfEnteredtTng2)) {
            $scope.training2 = true;
            $scope.typeTraining2=false;
        } else {
            $scope.custTrainingService.typeofTraining2="";
            $scope.training2 = false;
            $scope.typeTraining2=true;
        }
    }
    $scope.typeofTrainingChange2 = function () {
        if (!_.isEmpty($scope.custTrainingService.dateOfEnteredtTng2)|| _.isEmpty($scope.custTrainingService.typeofTraining2)) {
            $scope.training2 = true;
            $scope.typeTraining2=false;
        }
    }

    $scope.dateEntered3Change = function () {
        if (!_.isEmpty($scope.custTrainingService.dateOfEnteredtTng3)) {
            $scope.training3 = true;
            $scope.typeTraining3=false;
        } else {
            $scope.custTrainingService.typeofTraining3="";
            $scope.typeTraining3=true;
            $scope.training3 = false;
        }
    }
    $scope.typeofTrainingChange3 = function () {
        if (!_.isEmpty($scope.custTrainingService.dateOfEnteredtTng3)&& _.isEmpty($scope.custTrainingService.typeofTraining3)) {
            $scope.training3 = true;
            $scope.typeTraining3=false;
        }
    }

    $scope.addTrainingService = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid&&$scope.emptyValueCheck($scope.custTrainingService)) {
            $scope.saveTrainingService(form);
        }
        else if(!$scope.emptyValueCheck($scope.custTrainingService)) {
            toaster.pop({
                type: 'error',
                body: 'Client trainining service is empty',
                showCloseButton: true,
                timeout: 2000
            });
        }
    }

    //save Training Service
    $scope.saveTrainingService = function (form) {
        if(form.$dirty) {
            $http.post('/' + $scope.participantID + '/custrainingservice', $scope.custTrainingService).then(function (data) {
                $scope.custTrainingService = {};
                toaster.pop({
                    type: 'success',
                    body: 'Client training service' +" " + $scope.message+" " + 'successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getTrainingService();
               form.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to add client credential',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

   /*end Training Service*/


    /*start Core Service*/

    //get Core Service of participant
    $scope.getCoreService = function () {
        $http.get('/participants/custcoreservice/' + $scope.participantID).then(function (res) {
            if (res.data != null && res.data.message != "ID_NOT_FOUND") {
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.custCoreService= res.data.custCoreService;
                if(!_.isEmpty(res.data.custCoreService)) {
                    if ($scope.custCoreService.corePSEInstitution == 'Yes') {
                        $scope.dateEnrolled = false;
                    }
                    else{
                        $scope.dateEnrolled = true;
                    }
                    $scope.custCoreService.coreDateOfStaffAssist = $filter('dateFormat')(res.data.custCoreService.coreDateOfStaffAssist);
                    $scope.custCoreService.coreDateOfSelfService = $filter('dateFormat')(res.data.custCoreService.coreDateOfSelfService);
                    $scope.custCoreService.coreDateOfFirstStaffAssist = $filter('dateFormat')(res.data.custCoreService.coreDateOfFirstStaffAssist);
                    $scope.custCoreService.coreDateOfRecentCareerService = $filter('dateFormat')(res.data.custCoreService.coreDateOfRecentCareerService);
                    $scope.custCoreService.coreDateOfGuidanceService = $filter('dateFormat')(res.data.custCoreService.coreDateOfGuidanceService);
                    $scope.custCoreService.coreDateOfJobSearchActivities = $filter('dateFormat')(res.data.custCoreService.coreDateOfJobSearchActivities);
                    $scope.custCoreService.coreDateOfReferedEmployment = $filter('dateFormat')(res.data.custCoreService.coreDateOfReferedEmployment);
                    $scope.custCoreService.coreDateOfReceivedCareerService = $filter('dateFormat')(res.data.custCoreService.coreDateOfReceivedCareerService);
                    $scope.custCoreService.coreDateOfIndividualizedCareerService = $filter('dateFormat')(res.data.custCoreService.coreDateOfIndividualizedCareerService);
                    $scope.custCoreService.coreDsteOfReceivedIndividualizedCareerService = $filter('dateFormat')(res.data.custCoreService.coreDsteOfReceivedIndividualizedCareerService);
                    $scope.custCoreService.coreDateOfPreVocationalActivities = $filter('dateFormat')(res.data.custCoreService.coreDateOfPreVocationalActivities);
                    $scope.custCoreService.coreDateOfSecondaryDegree = $filter('dateFormat')(res.data.custCoreService.coreDateOfSecondaryDegree);
                    $scope.custCoreService.coreDateOfProgramEntry = $filter('dateFormat')(res.data.custCoreService.coreDateOfProgramEntry);
                    $scope.custCoreService.coreDateOfAchievementServices = $filter('dateFormat')(res.data.custCoreService.coreDateOfAchievementServices);
                    $scope.custCoreService.coreDateOfSupportiveServices = $filter('dateFormat')(res.data.custCoreService.coreDateOfSupportiveServices);
                    $scope.custCoreService.coreDateOfCounselingServices = $filter('dateFormat')(res.data.custCoreService.coreDateOfCounselingServices);
                    $scope.custCoreService.mentoringReceivedAdultMentoring = $filter('dateFormat')(res.data.custCoreService.mentoringReceivedAdultMentoring);
                    $scope.custCoreService.dateOfPostsecondary = $filter('dateFormat')(res.data.custCoreService.dateOfPostsecondary);
                    $scope.custCoreService.coreDateOfCommunityServices = $filter('dateFormat')(res.data.custCoreService.coreDateOfCommunityServices);
                    $scope.additionalMentoringServices = [];
                    _.forEach($scope.custCoreService.mentoringAdditionalMentoringServices, function (additionalDates) {
                        additionalDates = $filter('dateFormat')(additionalDates);
                        $scope.additionalMentoringServices.push(additionalDates);
                    })
                    if($scope.additionalMentoringServices.length==0) {
                        $scope.additionalMentoringServices = ['']
                    }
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

    $scope.custCoreService = {};
    $scope.dateEnrolled = true;

    $scope.additionalMentoringServices = [''];
    $scope.setFormValue = false;

    $scope.addadditionalMentoringDate = function () {
        $scope.setFormValue = true;
        if($scope.additionalMentoringServices[$scope.additionalMentoringServices.length-1]){
            if ($scope.additionalMentoringServices.length < 6) {
                $scope.additionalMentoringServices.push('');
            } else {
                alert('Allowed 6 dates only');
            }
        } else{
            alert('Empty not allowed');
        }
    };

    $scope.removeadditionalMentoringDate = function() {
        $scope.setFormValue = true;
            var lastItem = $scope.additionalMentoringServices.length - 1;
            $scope.additionalMentoringServices.splice(lastItem);
            if($scope.additionalMentoringServices.length-1 < 0){
            $scope.additionalMentoringServices.push('');
        }
    };

    $scope.changePSEDegree = function () {
        if ($scope.custCoreService.corePSEInstitution == 'Yes') {
            $scope.dateEnrolled = false;
            $scope.custCoreService.coreDateOfSecondaryDegree="";
        } else {
            $scope.dateEnrolled = true;
            $scope.custCoreService.coreDateOfSecondaryDegree="";
        }
    }
    $scope.addMentoringDate = function () {
            $scope.custCoreService.mentoringAdditionalMentoringServices = [];
        _.forEach($scope.additionalMentoringServices, function (additionalDates) {
            if (additionalDates) {
                $scope.custCoreService.mentoringAdditionalMentoringServices.push(additionalDates);
            }
        });
    }

    $scope.addCoreService= function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(_.isEmpty($scope.custCoreService)){
            $scope.custCoreService = {};
        }
        if(!$scope.additionalMentoringServices == ['']){
            $scope.addMentoringDate();
        }
        if (form.$valid&&$scope.emptyValueCheck($scope.custCoreService)) {
            $scope.saveCoreService(form);
        }
        else if(!$scope.emptyValueCheck($scope.custCoreService)) {
            toaster.pop({
                type: 'error',
                body: 'Client core service is empty',
                showCloseButton: true,
                timeout: 2000
            });
        }
    }

    $scope.saveCoreService = function (form) {
        if(form.$dirty || $scope.setFormValue ) {
            if(_.isEmpty($scope.custCoreService)){
                $scope.custCoreService = {};
            }
            if(!$scope.additionalMentoringServices == ['']){
                $scope.addMentoringDate();
            }
            $http.post('/' + $scope.participantID + '/custcoreservice', $scope.custCoreService).then(function (data) {
                $scope.custCoreService.mentoringAdditionalMentoringServices = [];
                $scope.additionalMentoringServices = [''];
                $scope.custCoreService = {};
                $scope.setFormValue = false;
                toaster.pop({
                    type: 'success',
                    body: 'Client core service'+" " + $scope.message+" " +'successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getCoreService();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to add client core service',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    /*end Core Service*/

    /*start Core Service*/

    //get WIOA criminal Justice

    $scope.custCriminalJusctice = {};
    $scope.apprenticeshipProgram = ['None', 'IRAP', 'Other', 'RAP'];
    $scope.custCriminalJusctice.wioaApprenticeshipProgram = [];

    $scope.getWIOACriminalJusctice = function () {
        $http.get('/participants/custcriminaljustice/' + $scope.participantID).then(function (res) {
            if (res.data != null && res.data.message != "ID_NOT_FOUND") {
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                if(res.data.custWIOACriminalJustice){
                    $scope.custCriminalJusctice= res.data.custWIOACriminalJustice;
                    $scope.custCriminalJusctice.criminalJusDateOfReleased = $filter('dateFormat')(res.data.custWIOACriminalJustice.criminalJusDateOfReleased);
                    $scope.custCriminalJusctice.criminalJusDateOfAnticipated = $filter('dateFormat')(res.data.custWIOACriminalJustice.criminalJusDateOfAnticipated);
                    $scope.custCriminalJusctice.criminalDateOfCorrectionalFacility = $filter('dateFormat')(res.data.custWIOACriminalJustice.criminalDateOfCorrectionalFacility);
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

    $scope.addWIOACriminalJusctice= function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid&&$scope.emptyValueCheck($scope.custCriminalJusctice)) {
            $scope.saveWIOACriminalJusctice(form);
        }
        else if(!$scope.emptyValueCheck($scope.custCriminalJusctice)) {
            toaster.pop({
                type: 'error',
                body: 'Client WIOA criminal justice is empty',
                showCloseButton: true,
                timeout: 2000
            });
        }
    }

    $scope.saveWIOACriminalJusctice = function (form) {
        if(form.$dirty) {
            $http.post('/' + $scope.participantID + '/custcriminaljustice', $scope.custCriminalJusctice).then(function (data) {
                $scope.custCriminalJusctice = {};
                toaster.pop({
                    type: 'success',
                    body: 'Client WIOA criminal justice'+" " + $scope.message+" " +'successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getWIOACriminalJusctice();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to add client WIOA criminal justice',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    /*end WIOA criminal Justice*/

    /*start Employee Education Public Assisstance*/

    $scope.getEmpEduPublicAssistance = function () {
        $http.get('/participants/custempedupublicassist/' + $scope.participantID).then(function (res) {
            if (res.data != null && res.data.message != "ID_NOT_FOUND") {
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.custEmpEduPublicAssistance= res.data.custEmpEduPublicAssistance;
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

    $scope.custEmpEduPublicAssistance = {};

    $scope.addEmpEduPublicAssistance= function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid&&$scope.emptyValueCheck($scope.custEmpEduPublicAssistance)) {
            $scope.saveEmpEduPublicAssistance(form);
        }
        else if(!$scope.emptyValueCheck($scope.custEmpEduPublicAssistance)) {
            toaster.pop({
                type: 'error',
                body: 'Client employee education public assistance is empty',
                showCloseButton: true,
                timeout: 2000
            });
        }
    }

    $scope.saveEmpEduPublicAssistance = function (form) {
        if(form.$dirty) {
            $http.post('/' + $scope.participantID + '/custempedupublicassist', $scope.custEmpEduPublicAssistance).then(function (data) {
                $scope.custEmpEduPublicAssistance = {};
                toaster.pop({
                    type: 'success',
                    body: 'Client employee education public assistance' +" " + $scope.message+" " + 'successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getEmpEduPublicAssistance();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to add client employee education public assisstance',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    /*end Employee Education Public Assisstance*/


    /*start New Demographic Information*/

    $scope.users = [];
    $scope.getAllUsers = function () {
        $http.get('/admin/user').success(function (res) {
            $scope.users = res;
        });
    }
    $scope.disableDemoDOL=function () {
        $scope.categorydisability = true;
        $scope.DOLGrant = true;
    }
    $scope.disableDemoDOL();

    $scope.disabilityChange = function () {
        if ($scope.custDemographic.demoDisability == 'Yes') {
            $scope.categorydisability = false;
        } else {
            $scope.categorydisability = true;
            $scope.custDemographic.demoIfYesofDisability="";
        }
    }


    $scope.changeHomelessVets = function () {
        if ($scope.custDemographic.demoHomelessVets == 'Yes') {
            $scope.DOLGrant = false;
        } else {
            $scope.DOLGrant = true;
            $scope.custDemographic.demoIfYesDOLGrant="";
        }
    }

    $scope.getNewDemographic = function () {
        $http.get('/participants/custnewdemographic/' + $scope.participantID).then(function (res) {
            if (res.data != null && res.data.message != "ID_NOT_FOUND") {
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.custDemographic= res.data.custDemographic;
                if(res.data.custDemographic) {
                    if ($scope.custDemographic.demoDisability == 'Yes') {
                        $scope.categorydisability = false;
                    }
                    else{
                        $scope.categorydisability = true;
                    }
                    if ($scope.custDemographic.demoHomelessVets == 'Yes') {
                        $scope.DOLGrant = false;
                    } else {
                        $scope.DOLGrant = true;
                    }
                    $scope.custDemographic.demoDateofDataEntry = $filter('dateFormat')(res.data.custDemographic.demoDateofDataEntry);
                    $scope.custDemographic.demoDateOfEntry = $filter('dateFormat')(res.data.custDemographic.demoDateOfEntry);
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

    $scope.custDemographic = {};

    $scope.addNewDemographic= function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid&&$scope.emptyValueCheck($scope.custDemographic)) {
            $scope.saveNewDemographic(form);
        }
        else if(!$scope.emptyValueCheck($scope.custDemographic)) {
            toaster.pop({
                type: 'error',
                body: 'Client demographic information is empty',
                showCloseButton: true,
                timeout: 2000
            });
        }
    }

    $scope.saveNewDemographic = function (form) {
        if(form.$dirty) {
            $http.post('/' + $scope.participantID + '/custnewdemographic', $scope.custDemographic).then(function (data) {
                $scope.custDemographic = {};
                toaster.pop({
                    type: 'success',
                    body: 'Client demographic information'+" " + $scope.message+" " + 'successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getNewDemographic();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to add client demographic information',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    /*end New Demographic Information*/

    //next page
    $scope.savePage = function (pages,form,type) {
        $scope.pageName = {};
            switch (type) {
                case 'cbiProgram':
                    $scope.pageName = $scope.cbiProgram;
                    break;
                case 'liteyouthparent':
                    $scope.pageName = $scope.liteyouthparent;
                    break;
                case 'custAssessment':
                    $scope.pageName = $scope.custAssessments;
                    break;
                case 'custFollowup':
                    $scope.pageName = $scope.custFollowup;
                    break;
                case 'custOutCome':
                    $scope.pageName = $scope.custOutcomeExit;
                    break;
                case 'custEmpEduCredential':
                    $scope.pageName = $scope.custEmpEduCredentials;
                    break;
                case 'custTrainingService':
                    $scope.pageName = $scope.custTrainingService;
                    break;
                case 'custCoreService':
                    $scope.pageName = $scope.custCoreService;
                    break;
                case 'custCriminalJustice':
                    $scope.pageName = $scope.custCriminalJusctice;
                    break;
                case 'custEmpEduPublicAssistance':
                    $scope.pageName = $scope.custEmpEduPublicAssistance;
                    break;
                case 'custDemographic':
                    $scope.pageName = $scope.custDemographic;
                    break;

                default:
                    break;
            }
            if ($scope.emptyValueCheck($scope.pageName) == false) {
                if (type == 'cbiProgram') {
                    $scope.cbiProgram = {};
                }
                if (type == 'liteyouthparent') {
                    $scope.liteyouthparent = {};
                }
                if (type == 'custAssessment') {
                    $scope.custAssessments = {};
                }
                if (type == 'custFollowup') {
                    $scope.custFollowup = {};
                }
                if (type == 'custOutCome') {
                    $scope.custOutcomeExit = {};
                }
                if (type == 'custEmpEduCredential') {
                    $scope.custEmpEduCredentials = {};
                }
                if (type == 'custTrainingService') {
                    $scope.custTrainingService = {};
                }
                if (type == 'custCoreService') {
                    $scope.custCoreService = {};
                }
                if (type == 'custCriminalJustice') {
                    $scope.custCriminalJusctice = {};
                }
                if (type == 'custEmpEduPublicAssistance') {
                    $scope.custEmpEduPublicAssistance = {};
                }
                if (type == 'custDemographic') {
                    $scope.custDemographic = {};
                }
            }
            $scope.$broadcast('show-errors-check-validity');
            if (form.$valid) {
                /*if (type == 'cbiProgram') {
                    $scope.savecbiProgram(form);
                }*/
                if (type == 'liteyouthparent') {
                    $scope.saveLiteYouthParent(form);
                }
                if (type == 'custAssessment') {
                    $scope.saveAssessments(form);
                }
                if (type == 'custFollowup') {
                    $scope.saveFollowup(form);
                }
                if (type == 'custOutCome') {
                    $scope.saveOutcomeExit(form);
                }
                if (type == 'custEmpEduCredential') {
                    $scope.saveEmpEduCredentials(form);
                }
                if (type == 'custTrainingService') {
                    $scope.saveTrainingService(form);
                }
                if (type == 'custCoreService') {
                    $scope.saveCoreService(form);
                }
                if (type == 'custCriminalJustice') {
                    $scope.saveWIOACriminalJusctice(form);
                }
                if (type == 'custEmpEduPublicAssistance') {
                    $scope.saveEmpEduPublicAssistance(form);
                }
                if (type == 'custDemographic') {
                    $scope.saveNewDemographic(form);
                }
                $scope.nextPage(pages);
            }
    }
}

angular
    .module('reentry')
    .controller('participantCustomCtrl', participantCustomCtrl);
