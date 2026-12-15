function EventModalCtrl($rootScope, $scope, $modalStack, $http, $filter, toaster, $state, $stateParams, ConfirmOnDelete, ParticipantService) {

    $scope.cevent = {};
    $scope.cevent.startDate = $rootScope.selDate;
    $scope.cevent.endDate = $rootScope.selDate;
    $scope.cevent.startTime = $rootScope.startTime;
    var tempDate = $rootScope.startTime;
    if(tempDate){
        $scope.cevent.endTime = new Date(tempDate.getFullYear(),tempDate.getMonth(), tempDate.getDate(),tempDate.getHours(),tempDate.getMinutes()+30,00);
    }
    $scope.cevent.allDay = false;

    $scope.checkEvntStartDate = function (form, startDate) {
        $scope.eventStartDate = $rootScope.stringToDateConversion(startDate);
        var minEvntStartDate = new Date();
        minEvntStartDate.setMonth(minEvntStartDate.getMonth() - 2);
        if($scope.eventStartDate < minEvntStartDate){
            form.startDate.$setValidity("invalidEvntStartDate", false);
        } else {
            form.startDate.$setValidity("invalidEvntStartDate", true);
        }
    };

    $scope.checkEvntEndDate = function (form, startDate, endDate) {
        $scope.eventStartDate = $rootScope.stringToDateConversion(startDate);
        $scope.eventEndDate = $rootScope.stringToDateConversion(endDate);
        var maxEvntEndDate = new Date($scope.eventStartDate);
        maxEvntEndDate.setMonth(maxEvntEndDate.getMonth() + 6);

        if($scope.eventEndDate < $scope.eventStartDate){
            form.endDate.$setValidity("invalidEndDate", false);
        }else{
            form.endDate.$setValidity("invalidEndDate", true);
        }

        if($scope.eventEndDate > maxEvntEndDate){
            form.endDate.$setValidity("invalidEvntEndDate", false);
        } else {
            form.endDate.$setValidity("invalidEvntEndDate", true);
        }
    };

    $scope.checkEditEvntStartDate = function (form, startDate) {
        $scope.eventStartDate = $rootScope.stringToDateConversion(startDate);
        var minEvntStartDate = new Date();
        minEvntStartDate.setMonth(minEvntStartDate.getMonth() - 2);
        if($scope.eventStartDate < minEvntStartDate){
            form.start.$setValidity("invalidEvntStartDate", false);
        } else {
            form.start.$setValidity("invalidEvntStartDate", true);
        }
    };

    $scope.checkEditEvntEndDate = function (form, startDate, endDate) {
        $scope.eventStartDate = $rootScope.stringToDateConversion(startDate);
        $scope.eventEndDate = $rootScope.stringToDateConversion(endDate);
        var maxEvntEndDate = new Date($scope.eventStartDate);
        maxEvntEndDate.setMonth(maxEvntEndDate.getMonth() + 6);

        if($scope.eventEndDate < $scope.eventStartDate){
            form.end.$setValidity("invalidEndDate", false);
        }else{
            form.end.$setValidity("invalidEndDate", true);
        }

        if($scope.eventEndDate > maxEvntEndDate){
            form.end.$setValidity("invalidEvntEndDate", false);
        } else {
            form.end.$setValidity("invalidEvntEndDate", true);
        }
    };

    $scope.checkEventTime = function (form, startTime, endTime){
        if(endTime == startTime){
            form.endTime.$setValidity("invalidEventTime", true);
        } else {
            if(endTime <= startTime){
                form.endTime.$setValidity("invalidEventTime", false);
            }else{
                form.endTime.$setValidity("invalidEventTime", true);
            }
        }
    };

    $scope.users = [];
    $scope.getAllUsers = function () {
        $http.get('/admin/user').success(function (res) {
            $scope.users = res;
        }, function (err) {
            $scope.users = [];
        });
    };
    $scope.getAllUsers();

    //Get participants
    $scope.participants = [];
    $scope.getParticipants = function () {
        ParticipantService.getParticipants().then(function(res){
            $scope.participants = res.data;
        }, function (err) {
            $scope.participants = [];
        });
    };

    //To get the details of participant
    $scope.prcntsList = [{prcntID: '', prcntEmail: ''}];

    $scope.addNewPrcnt = function() {
        var prcntCntObj = {prcntID: '', prcntEmail: ''};
        $scope.prcntsList.push(prcntCntObj);
    };

    $scope.removePrcnt = function() {
        var lastItem = $scope.prcntsList.length-1;
        $scope.prcntsList.splice(lastItem);
    };

    $scope.nftnData = [{
        nftnNumber: 1,
        nftnFrqncy: 'minutes'
    }];

    $scope.nftnDataMaxLngth = false;
    $scope.addNftnData = function () {
        if($scope.nftnData.length < 3){
            $scope.nftnDataMaxLngth = false;
            $scope.nftnData.push({nftnNumber: 10,nftnFrqncy: 'minutes'});
        } else {
            $scope.nftnDataMaxLngth = true;
        }
    };

    $scope.removeNftnData = function() {
        $scope.nftnDataMaxLngth = false;
        var lastItem = $scope.nftnData.length-1;
        $scope.nftnData.splice(lastItem);
    };

    $scope.resetNftnData = function () {
        $scope.nftnData = [];
    };

    $scope.cevent.weeklyOption = [];
    $scope.cevent.dailyFreq = 1;
    $scope.cevent.monthDay = 1;
    $scope.cevent.monthWeek = '0';
    $scope.cevent.monthWeekDay = 'Monday';
    $scope.eventInfo = {};
    $scope.eventInfo.weeklyOption = [];

    $scope.toggleWeekDay = function toggleWeekDay(form, day) {
        var idx = $scope.cevent.weeklyOption.indexOf(day);
        // Is currently selected
        if (idx > -1) {
            $scope.cevent.weeklyOption.splice(idx, 1);
        }
        // Is newly selected
        else {
            $scope.cevent.weeklyOption.push(day);
        }
        $scope.checkWklyOpt(form);
    };

    $scope.toggleEditEvntWekDay = function toggleEditEvntWekDay(form, day) {
        var idx = $scope.eventInfo.weeklyOption.indexOf(day);
        // Is currently selected
        if (idx > -1) {
            $scope.eventInfo.weeklyOption.splice(idx, 1);
        }
        // Is newly selected
        else {
            $scope.eventInfo.weeklyOption.push(day);
        }
        $scope.checkEditEvntWklyOpt(form);
    };

    $scope.checkWklyOpt = function (form) {
        if($scope.cevent.weeklyOption.length <= 0){
            form.weeklyOption.$setValidity("weeklyOptReq", false);
        } else {
            form.weeklyOption.$setValidity("weeklyOptReq", true);
        }
    };

    $scope.checkEditEvntWklyOpt = function (form) {
        if($scope.eventInfo.weeklyOption.length <= 0){
            form.weeklyOption.$setValidity("weeklyOptReq", false);
        } else {
            form.weeklyOption.$setValidity("weeklyOptReq", true);
        }
    };

    $scope.resetAddEvntReptsSubCtry = function () {
        $scope.cevent.dailyOption = '';
        $scope.cevent.weeklySunday = '';
        $scope.cevent.weeklyMonday = '';
        $scope.cevent.weeklyTuesday = '';
        $scope.cevent.weeklyWednesday = '';
        $scope.cevent.weeklyThursday = '';
        $scope.cevent.weeklyFriday = '';
        $scope.cevent.weeklySaturday = '';
        $scope.cevent.monthlyOption = '';
        $scope.cevent.weeklyOption = [];
        $scope.cevent.dailyFreq = 1;
        $scope.cevent.monthDay = 1;
        $scope.cevent.monthWeek = '0';
        $scope.cevent.monthWeekDay = 'Monday';
    };

    $scope.resetAddEvntRepts = function () {
        if(!$scope.cevent.repeat){
            $scope.cevent.repeatType = '';
            $scope.resetAddEvntReptsSubCtry();
        }
    };

    $scope.resetAddEvntPrivacy = function () {
        $scope.cevent.usersList = [];
        $scope.prcntsList = [{prcntID: '', prcntEmail: ''}];
    };

    $scope.resetEditEvntReptsSubCtry = function () {
        $scope.eventInfo.dailyOption = '';
        $scope.eventInfo.weeklySunday = '';
        $scope.eventInfo.weeklyMonday = '';
        $scope.eventInfo.weeklyTuesday = '';
        $scope.eventInfo.weeklyWednesday = '';
        $scope.eventInfo.weeklyThursday = '';
        $scope.eventInfo.weeklyFriday = '';
        $scope.eventInfo.weeklySaturday = '';
        $scope.eventInfo.monthlyOption = '';
        $scope.eventInfo.weeklyOption = [];
        $scope.eventInfo.dailyFreq = 1;
        $scope.eventInfo.monthDay = 1;
        $scope.eventInfo.monthWeek = '0';
        $scope.eventInfo.monthWeekDay = 'Monday';
    };

    $scope.resetEditEvntRepts = function () {
        if(!$scope.eventInfo.repeat){
            $scope.eventInfo.repeatType = '';
            $scope.resetEditEvntReptsSubCtry();
        }
    };

    $scope.resetEditEvntPrivacy = function () {
        $scope.eventInfo.usersList = [];
        $scope.prcntsList = [{prcntID: '', prcntEmail: ''}];
    };

    $scope.getTimeZone = function() {
        var offset = new Date().getTimezoneOffset(),
            o = Math.abs(offset);
        return ((offset < 0 ? "+" : "-") + o);
    };

    $scope.addEvent = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if($scope.cevent.repeatType == 'Weekly'){
            $scope.checkWklyOpt(form);
        } else {
            form.weeklyOption.$setValidity("weeklyOptReq", true);
        }
        if (form.$valid) {
            if($scope.cevent.repeat){
                var evntEndDate = $rootScope.stringToDateConversion($scope.cevent.endDate);
                var today1 = new Date();
                today1.setDate(today1.getDate()-1);
                if(evntEndDate < today1){
                    $scope.cevent.isNftnEmail = false;
                }
            } else {
                var evntStartDate = $rootScope.stringToDateConversion($scope.cevent.startDate);
                var today1 = new Date();
                today1.setDate(today1.getDate()-1);
                if(evntStartDate < today1){
                    $scope.cevent.isNftnEmail = false;
                }
            }
            $scope.cevent.prcntsContacts = [];
            $scope.cevent.prcntsContacts = angular.copy($scope.prcntsList);
            $scope.cevent.nftnLists = [];
            $scope.cevent.nftnLists = angular.copy($scope.nftnData);
            $scope.cevent.timeOffset = $scope.getTimeZone();
            $http.post('/dashboard/event', $scope.cevent).then(function (resp) {
                $scope.cevent = {};
                $scope.cevent.prcntsContacts = [];
                $scope.$broadcast('show-errors-reset');
                toaster.pop({
                    type: 'success',
                    body: 'Event added successfully!',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.closeModal();
                $state.transitionTo($state.current, $stateParams, {
                    reload: true,
                    inherit: false,
                    notify: true
                });
            }, function (err) {
                $scope.cevent.prcntsContacts = [];
                $scope.cevent.nftnLists = [];
                toaster.pop({
                    type: 'error',
                    body: (err.data && err.data.message)?err.data.message:'Something went wrong!',
                    showCloseButton: true,
                    timeout: 5000
                });
            });
        }
    };

    $scope.setColor = function(color) {
        $scope.cevent.color = color;
        $scope.eventInfo.color = color;
    };

    $scope.getEventInfo = function () {
        $scope.eventInfo = {};
        $scope.eventInfo.weeklyOption = [];
        $scope.prcntsList = [{prcntID: '', prcntEmail: ''}];
        if ($rootScope.viewEvId) {
            $http.get('/dashboard/event/' + $rootScope.viewEvId).then(function (resp) {
                $scope.eventInfo = resp.data;
                $scope.eventInfo.start = $filter('dateFormat')($scope.eventInfo.start);
                $scope.eventInfo.end = $filter('dateFormat')($scope.eventInfo.end);
                $scope.eventInfo.startDate = $filter('dateFormat')($scope.eventInfo.startDate);
                $scope.eventInfo.endDate = $filter('dateFormat')($scope.eventInfo.endDate);
                $scope.eventInfo.repeatCpy = $scope.eventInfo.repeat;
                $scope.eventInfo.monthWeek = $scope.eventInfo.monthWeek?$scope.eventInfo.monthWeek.toString():'0';
                $scope.eventInfo.weeklyOption = $scope.eventInfo.weeklyOption?$scope.eventInfo.weeklyOption:[];
                $scope.eventInfo.participants = $scope.eventInfo.participants?$scope.eventInfo.participants: $scope.prcntsList;
                $scope.prcntsList = angular.copy($scope.eventInfo.participants);
                $scope.required = true;
                $scope.eventInfo.isAutoGenerated = resp.data.isAutoGenerated;
                if($scope.eventInfo.type == 'Initiative' ){
                    $scope.required = false;
                    var startTime = $scope.eventInfo.startTime;
                    var endTime = $scope.eventInfo.endTime;
                    $scope.eventInfo.occrencePttrn = false;
                    $scope.eventInfo.startTime = new Date(startTime.substring(0, 4), startTime.substring(5, 7), startTime.substring(8, 10), startTime.substring(11, 13), startTime.substring(14, 16), 0);
                    $scope.eventInfo.endTime = new Date(endTime.substring(0, 4), endTime.substring(5, 7), endTime.substring(8, 10), endTime.substring(11, 13), endTime.substring(14, 16), 0);
                }else{
                    $scope.eventInfo.startTime = new Date($scope.eventInfo.startTime);
                    $scope.eventInfo.endTime = new Date($scope.eventInfo.endTime);
                }
                if(!$scope.eventInfo.repeat){
                    $scope.eventInfo.enbleReptCntnt = false;
                } else {
                    $scope.eventInfo.enbleReptCntnt = true;
                }
                if($scope.eventInfo.weeklyOption.length>0){
                    var weeklyOpt = $scope.eventInfo.weeklyOption;
                    if(weeklyOpt.indexOf('Sunday') > -1){
                        $scope.eventInfo.weeklySunday = true;
                    }
                    if(weeklyOpt.indexOf('Monday') > -1){
                        $scope.eventInfo.weeklyMonday = true;
                    }
                    if(weeklyOpt.indexOf('Tuesday') > -1){
                        $scope.eventInfo.weeklyTuesday = true;
                    }
                    if(weeklyOpt.indexOf('Wednesday') > -1){
                        $scope.eventInfo.weeklyWednesday = true;
                    }
                    if(weeklyOpt.indexOf('Thursday') > -1){
                        $scope.eventInfo.weeklyThursday = true;
                    }
                    if(weeklyOpt.indexOf('Friday') > -1){
                        $scope.eventInfo.weeklyFriday = true;
                    }
                    if(weeklyOpt.indexOf('Saturday') > -1){
                        $scope.eventInfo.weeklySaturday = true;
                    }
                }
                $scope.nftnData = [];
                $scope.nftnData = angular.copy($scope.eventInfo.nftnLists);
                $scope.eventInfo.usersList = angular.copy($scope.eventInfo.users);
            }, function (err) {
                $scope.closeModal();
                toaster.pop({
                    type: err.data.type || 'error',
                    body: err.data.message || 'Something went wrong!',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.updateEvent = function(form){
        $scope.$broadcast('show-errors-check-validity');
        if($scope.eventInfo.type !== 'todo' && $scope.eventInfo.type !== 'Assignment' && $scope.eventInfo.type !== 'Followup' && $scope.eventInfo.type !== 'Litigation' && $scope.eventInfo.type !== 'Initiative' && $scope.eventInfo.type !== 'Goals'){
            if($scope.eventInfo.repeatType == 'Weekly'){
                $scope.checkEditEvntWklyOpt(form);
            } else {
                form.weeklyOption.$setValidity("weeklyOptReq", true);
            }
        }
        if (form.$valid) {
            if($scope.eventInfo.repeatCpy !== $scope.eventInfo.repeat){
                if($scope.eventInfo.repeat){
                    var evntEndDate = $rootScope.stringToDateConversion($scope.eventInfo.endDate);
                    var today1 = new Date();
                    today1.setDate(today1.getDate()-1);
                    if(evntEndDate < today1){
                        $scope.eventInfo.isNftnEmail = false;
                    }
                } else {
                    var evntStartDate = $rootScope.stringToDateConversion($scope.eventInfo.startDate);
                    var today1 = new Date();
                    today1.setDate(today1.getDate()-1);
                    if(evntStartDate < today1){
                        $scope.eventInfo.isNftnEmail = false;
                    }
                }
            } else {
                if($scope.eventInfo.repeat){
                    if($scope.eventInfo.occrencePttrn || $scope.eventInfo.updateCtry){
                        var evntEndDate = $rootScope.stringToDateConversion($scope.eventInfo.endDate);
                        var today1 = new Date();
                        today1.setDate(today1.getDate()-1);
                        if(evntEndDate < today1){
                            $scope.eventInfo.isNftnEmail = false;
                        }
                    } else {
                        var evntEndDate = $rootScope.stringToDateConversion($scope.eventInfo.end);
                        var today1 = new Date();
                        today1.setDate(today1.getDate()-1);
                        if(evntEndDate < today1){
                            $scope.eventInfo.isNftnEmail = false;
                        }
                    }
                } else {
                    var evntStartDate = $rootScope.stringToDateConversion($scope.eventInfo.startDate);
                    var today1 = new Date();
                    today1.setDate(today1.getDate()-1);
                    if(evntStartDate < today1){
                        $scope.eventInfo.isNftnEmail = false;
                    }
                }
            }
            $scope.eventInfo.prcntsContacts = [];
            $scope.eventInfo.prcntsContacts = angular.copy($scope.prcntsList);
            $scope.eventInfo.nftnLists = [];
            $scope.eventInfo.nftnLists = angular.copy($scope.nftnData);
            $scope.eventInfo.timeOffset = $scope.getTimeZone();
            if($scope.eventInfo.type == 'Initiative'){
                var startT = $scope.eventInfo.startTime.toString();
                var endT = $scope.eventInfo.endTime.toString();
                var eDate = $scope.eventInfo.start ? $scope.eventInfo.start : $scope.eventInfo.end;
                var eventDate = eDate.substring(6,10)+"-"+eDate.substring(0,2)+"-"+eDate.substring(3,5);
                $scope.eventInfo.startTime = moment(eventDate+'T'+startT.substring(16, 18)+':'+startT.substring(19, 21)+':00Z').utcOffset(0);
                $scope.eventInfo.endTime = moment(eventDate+'T'+endT.substring(16, 18)+':'+endT.substring(19, 21)+':00Z').utcOffset(0);
            }
            $http.put('/dashboard/updateevent', $scope.eventInfo).then(function (res) {
                $scope.eventInfo = {};
                $scope.eventInfo.prcntsContacts = [];
                $scope.$broadcast('show-errors-reset');
                toaster.pop({
                    type: 'success',
                    body: 'Event updated successfully!',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.closeModal();
                //refresh cuurent state
                $state.transitionTo($state.current, $stateParams, {
                    reload: true,
                    inherit: false,
                    notify: true
                });
            }, function (err) {
                $scope.eventInfo.prcntsContacts = [];
                $scope.eventInfo.nftnLists = [];
                toaster.pop({
                    type: 'error',
                    body: (err.data && err.data.message)?err.data.message:'Something went wrong!',
                    showCloseButton: true,
                    timeout: 5000
                });
            });
        }
    }

    $scope.deleteEvent = function (groupID, docID, category) {
        if(groupID && docID){
            ConfirmOnDelete.confirm("Are you sure want to delete this event?", function (data) {
                if (data) {
                    $http.delete('/dashboard/delevent/'+ groupID + '/'+ docID + '/'+ encodeURIComponent(category)).then(function (res) {
                        toaster.pop({
                            type: 'success',
                            body: 'Event deleted successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $scope.closeModal();
                        //refresh cuurent state
                        $state.transitionTo($state.current, $stateParams, {
                            reload: true,
                            inherit: false,
                            notify: true
                        });
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: err.data.message || 'Something went wrong.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    })
                }
            });
        }
    }

    $scope.closeModal = function() {
        var top = $modalStack.getTop();
        if (top) {
            $modalStack.dismiss(top.key);
        }
    };

    $scope.range = function(limit){
        var arr = [];
        for(var i = 1; i <= limit; i++){
            arr.push(i);
        }
        return arr;
    }

}

angular
    .module('reentry')
    .controller('EventModalCtrl', EventModalCtrl);