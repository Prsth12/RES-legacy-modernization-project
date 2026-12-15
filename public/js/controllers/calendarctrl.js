function CalendarCtrl($rootScope, $scope, $http, toaster, ConfirmOnDelete, $modal,$modalStack,$filter, $state, $stateParams, uiCalendarConfig) {

    $scope.events = [];
    $scope.eventSources = [$scope.events];
    $scope.changesApply = false;
    $scope.eventSource = [];

    $scope.changeState = function(calendarType){
        $scope.events = [];
        $scope.getEvents(calendarType);
    };

    $scope.getServiceInitiative = function (serviceType) {
        $scope.initiative = {};
          if(serviceType) {
              $scope.initiative.programname = serviceType;
              $scope.getServiceInitiativeEvents($scope.initiative);
            $http.get('/dashboard/program/' + serviceType).then(function (res) {
                $scope.initiativelookups = res.data[0].initiative;
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'something went wrong!',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }else {
              // $scope.initiative = {};
              $scope.changesApply = false;
              $scope.getEvents('program');
          }
    };
    $scope.initiative = {};
    $scope.getServiceInitiativeEvents  = function (initiative) {
        $scope.changesApply = false;
        $scope.events = [];
            uiCalendarConfig.calendars["myCalendar1"].fullCalendar('removeEvents');
        $http.get('/dashboard/service/initiative/event/'+JSON.stringify(initiative)).then(function (res) {
            $scope.changesApply = true;
            if(res && res.data.length){
                angular.forEach(res.data[0].todo, function(event){
                    if(event.type == 'Initiative'){
                        $scope.events.push(event);
                    }
                });
            }
                uiCalendarConfig.calendars["myCalendar1"].fullCalendar('addEventSource', $scope.events);
            // console.log("$scope.events",$scope.events)
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: 'something went wrong!',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };
    $scope.getEvents = function (calendarType) {
        $('#loading').show();
        $scope.calendarType = calendarType;
        $scope.initiative = {};
        $scope.programSearch = false;
           // value = 0;
        if(calendarType == 'program'){
            $scope.calendarType = 'program';
            $scope.programSearch = true;
               uiCalendarConfig.calendars["myCalendar1"].fullCalendar('removeEvents');
            $http.get('/dashboard/service/event').then(function (res) {
                if(!_.isEmpty(res.data) && res.data[0].programnames){
                    $scope.allprograms = res.data[0].programnames;
                }else{
                    $scope.allprograms = [];
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'something went wrong!',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
        $scope.changesApply = false;
        var firstDay = moment(new Date()).add(value, 'M').startOf("month").format();
        var lastDay = moment(new Date()).add(value, 'M').endOf("month").format();
        firstDay = moment(firstDay).add(value, 'week').startOf("week").format();
        lastDay = moment(firstDay, "YYYY-MM-DD").add(41, 'days').endOf("day").format();
        $http.get('/dashboard/events/'+encodeURIComponent(JSON.stringify({
            cType: calendarType,
            firstDay: firstDay,
            lastDay: lastDay
        }))).then(function (resp) {
            $scope.events = [];
            $('#loading').hide();
            $scope.changesApply = true;
            angular.forEach(resp.data.events, function(event){
                if(event.type != 'Initiative' || event.type != 'OneTimeEvent'){
                    var startHours = new Date(event.startTime).getHours();
                    var startMins = new Date(event.startTime).getMinutes();
                    var endHours = new Date(event.endTime).getHours();
                    var endMins = new Date(event.endTime).getMinutes();
                    event.start = new Date(event.start);
                    event.start = new Date(event.start.getFullYear(), event.start.getMonth(), event.start.getDate(), startHours, startMins);
                    event.end = new Date(event.end);
                    event.end = new Date(event.end.getFullYear(), event.end.getMonth(), event.end.getDate(), endHours, endMins);
                    if(event.allDay){
                        event.start = moment(event.start).startOf("day").utcOffset(0).toDate();
                        event.end = moment(event.end).add(1, 'day').endOf("day").utcOffset(0).toDate();
                    }
                }
                $scope.events.push(event);
            });
            $scope.eventSource = $scope.events;
            $scope.eventSources = [$scope.events];
            if(uiCalendarConfig.calendars["myCalendar1"]){
                uiCalendarConfig.calendars["myCalendar1"].fullCalendar('removeEvents');
                uiCalendarConfig.calendars["myCalendar1"].fullCalendar('addEventSource', $scope.events);
            }
        }, function (err) {
            $('#loading').hide();
            toaster.pop({
                type: 'error',
                body: 'something went wrong!',
                showCloseButton: true,
                timeout: 2000
            });
        });
        $scope.eventsType = calendarType;
    };
    $scope.calendarType = 'general';
    $scope.getEvents($scope.calendarType);

    $scope.addEventModal = function () {
        var modalInstance = $modal.open({
            templateUrl: 'views/modal_addevent.html',
            backdrop: true,
            windowClass: "animated fadeIn modal-signup",
            controller:'EventModalCtrl',
            size: 'lg',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/eventmodalctrl.js']
                        },
                        {
                            name: 'ui.select',
                            files: ['js/plugins/ui-select/select.min.js', 'css/plugins/ui-select/select.min.css']
                        }
                    ]);
                }
            }
        });
    };

    $scope.viewEventModal = function () {
        var modalInstance = $modal.open({
            templateUrl: 'views/modal_viewevent.html',
            backdrop: true,
            windowClass: "animated fadeIn modal-signup",
            controller:'EventModalCtrl',
            size: 'lg',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/eventmodalctrl.js']
                        },
                        {
                            name: 'ui.select',
                            files: ['js/plugins/ui-select/select.min.js', 'css/plugins/ui-select/select.min.css']
                        },
                        {
                            serie: true,
                            files: ['js/plugins/moment/moment.min.js', 'js/plugins/daterangepicker/daterangepicker.js', 'css/plugins/daterangepicker/daterangepicker-bs3.css']
                        }
                    ]);
                }
            }
        });
    };

    $scope.getTimeZone = function() {
        var offset = new Date().getTimezoneOffset(),
            o = Math.abs(offset);
        return ((offset < 0 ? "+" : "-") + o);
    };

    $scope.getDates = function(value, callback) {
        $('#loading').show();
        $scope.changesApply = false;
        var firstDay = '',
            lastDay = '',
            type =  document.getElementsByClassName("fc-state-active")[0].innerText;
        if(type == 'month'){
            firstDay = moment(new Date()).add(value, 'M').startOf("month").format();
            lastDay = moment(new Date()).add(value, 'M').endOf("month").format();
            firstDay = moment(firstDay).add(0, 'week').startOf("week").format();
            lastDay = moment(firstDay, "YYYY-MM-DD").add(41, 'days').format();
        }else if(type == 'week'){
            firstDay = moment(new Date()).add(value, 'week').startOf("week").format();
            lastDay = moment(new Date()).add(value, 'week').endOf("week").format();
        }else{
            firstDay = moment(new Date()).add(value, 'day').startOf("day").utcOffset(0).toDate();
            lastDay = moment(new Date()).add(value, 'day').endOf("day").utcOffset(0).toDate();
        }
        $http.get('/dashboard/events/'+encodeURIComponent(JSON.stringify({
            cType: $scope.calendarType,
            firstDay: firstDay,
            lastDay: lastDay
        }))).then(function (resp) {
            $scope.events = [];
            $('#loading').hide();
            $scope.changesApply = true;
            angular.forEach(resp.data.events, function(event){
                if(event.type != 'Initiative' || event.type != 'OneTimeEvent'){
                    var startHours = new Date(event.startTime).getHours();
                    var startMins = new Date(event.startTime).getMinutes();
                    var endHours = new Date(event.endTime).getHours();
                    var endMins = new Date(event.endTime).getMinutes();
                    event.start = new Date(event.start);
                    event.start = new Date(event.start.getFullYear(), event.start.getMonth(), event.start.getDate(), startHours, startMins);
                    event.end = new Date(event.end);
                    event.end = new Date(event.end.getFullYear(), event.end.getMonth(), event.end.getDate(), endHours, endMins);
                    if(event.allDay){
                        event.start = moment(event.start).startOf("day").utcOffset(0).toDate();
                        event.end = moment(event.end).add(1, 'day').endOf("day").utcOffset(0).toDate();
                    }
                }
                $scope.events.push(event);
            });
            callback('success');
        }, function (err) {
            $('#loading').hide();
            toaster.pop({
                type: 'error',
                body: 'something went wrong!',
                showCloseButton: true,
                timeout: 2000
            });
            callback('failed');
        });
    };
    var value = 0;
    $scope.uiConfig = {
        calendar: {
            height: 550,
            editable: true,
            viewRender: function(view, element) {
                if(view.name == 'month'){
                    $('.fc-month1-button').siblings().removeClass('fc-state-active');
                    $('.fc-month1-button').addClass('fc-state-active');
                }
            },
            customButtons: {
                prev: {
                    text: '<',
                    click: function (elm) {
                        $scope.initiative = {};
                        value--;
                        $scope.getDates(value, function (result) {
                            uiCalendarConfig.calendars["myCalendar1"].fullCalendar('prev');
                            uiCalendarConfig.calendars["myCalendar1"].fullCalendar('removeEvents');
                            uiCalendarConfig.calendars["myCalendar1"].fullCalendar('addEventSource', $scope.events);
                        });
                    }
                },
                next: {
                    text: '>',
                    click: function () {
                        $scope.initiative = {};
                        value++;
                        $scope.getDates(value, function (result) {
                            uiCalendarConfig.calendars["myCalendar1"].fullCalendar('next');
                            uiCalendarConfig.calendars["myCalendar1"].fullCalendar('removeEvents');
                            uiCalendarConfig.calendars["myCalendar1"].fullCalendar('addEventSource', $scope.events);
                        });
                    }
                },
                month1: {
                    text: 'month',
                    click: function () {
                        value = 0;
                        $('.fc-month1-button').siblings().removeClass('fc-state-active');
                        $('.fc-month1-button').addClass('fc-state-active');
                        uiCalendarConfig.calendars["myCalendar1"].fullCalendar('removeEvents');
                        uiCalendarConfig.calendars["myCalendar1"].fullCalendar('addEventSource', $scope.eventSource);
                        uiCalendarConfig.calendars["myCalendar1"].fullCalendar('changeView', 'month');
                        uiCalendarConfig.calendars["myCalendar1"].fullCalendar('gotoDate', new Date());
                    }
                },
                agendWeek: {
                    text: 'week',
                    click: function () {
                        value = 0;
                        $('.fc-agendWeek-button').siblings().removeClass('fc-state-active');
                        $('.fc-agendWeek-button').addClass('fc-state-active');
                        uiCalendarConfig.calendars["myCalendar1"].fullCalendar('removeEvents');
                        uiCalendarConfig.calendars["myCalendar1"].fullCalendar('addEventSource', $scope.eventSource);
                        uiCalendarConfig.calendars["myCalendar1"].fullCalendar('changeView', 'agendaWeek');
                        uiCalendarConfig.calendars["myCalendar1"].fullCalendar('gotoDate', new Date());
                    }
                },
                agendDay: {
                    text: 'day',
                    click: function () {
                        value = 0;
                        $('.fc-agendDay-button').siblings().removeClass('fc-state-active');
                        $('.fc-agendDay-button').addClass('fc-state-active');
                        uiCalendarConfig.calendars["myCalendar1"].fullCalendar('removeEvents');
                        uiCalendarConfig.calendars["myCalendar1"].fullCalendar('addEventSource', $scope.eventSource);
                        uiCalendarConfig.calendars["myCalendar1"].fullCalendar('changeView', 'agendaDay');
                        uiCalendarConfig.calendars["myCalendar1"].fullCalendar('gotoDate', new Date());
                    }
                }
            },
            header: {
                left: 'prev,next',
                center: 'title',
                right: 'month1,agendWeek,agendDay'
            },

            dayClick: function (date, jsEvent, view) {
                /*$rootScope.eventDate = date;*/
                var tempDate = new Date();
                tempDate.setMonth(tempDate.getMonth() - 2);
                if(date.toDate() > tempDate){
                    $rootScope.selDate = $filter('dateFormat')(date.format());
                    $rootScope.startTime = date.toDate();
                    $scope.addEventModal();
                } else {
                    toaster.pop({
                        type: 'warning',
                        body: 'Event date not allowed before 2 months of current date',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
            },

            eventClick: function (info) {
                $rootScope.viewEvId = info.id;
                $scope.viewEventModal();
            },

            eventDrop: function (event, dayDelta, minuteDelta, allDay, revertFunc, jsEvent, ui, view) {
                var startDate = event.start.toDate().getMonth() + 1+'-'+event.start.toDate().getDate()+'-'+event.start.toDate().getFullYear();
                var endDate = event.end.toDate().getMonth() + 1+'-'+event.end.toDate().getDate()+'-'+event.end.toDate().getFullYear();
                $scope.tempEventObj = {
                    id: event.id,
                    groupDateID: event.groupDateID,
                    start: startDate,
                    end: endDate,
                    startTime: event.startTime,
                    endTime: event.endTime,
                    evntType: "evntDrop"
                };
                if(event.type !== 'Followup' && event.type !== 'Assignment' && event.type !== 'Litigation'&& event.type !== 'Goals'){
                    var evntEndDate = event.end.toDate();
                    var today1 = new Date();
                    today1.setDate(today1.getDate()-1);
                    if(evntEndDate < today1){
                        var isNftnEmail = false;
                    } else {
                        isNftnEmail = event.isNftnEmail;
                    }
                    var timeOffset_loc = $scope.getTimeZone();
                    $scope.tempEventObj.nftnLists = event.nftnLists;
                    $scope.tempEventObj.isNftnEmail = isNftnEmail;
                    $scope.tempEventObj.timeOffset = timeOffset_loc;
                }

                $http.put('/dashboard/event', $scope.tempEventObj).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Event updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    /*jsEvent.preventDefault();*/
                    $state.transitionTo($state.current, $stateParams, {
                        reload: true,
                        inherit: false,
                        notify: true
                    });
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    if(err.data.message === 'Cannot change long event date/time. please delete and recreate new event'){
                        $rootScope.viewEvId = event.id;
                        $scope.viewEventModal();
                    }
                });
            },

            eventResize: function (event, dayDelta, minuteDelta, revertFunc, jsEvent, ui, view) {
                var startDate = event.start.toDate().getMonth() + 1+'-'+event.start.toDate().getDate()+'-'+event.start.toDate().getFullYear();
                var endDate = event.end.toDate().getMonth() + 1+'-'+event.end.toDate().getDate()+'-'+event.end.toDate().getFullYear();
                $scope.tempEventObj = {
                    id: event.id,
                    groupDateID: event.groupDateID,
                    start: startDate,
                    end: endDate,
                    startTime: event.startTime,
                    endTime: event.endTime,
                    evntType: "evntResize"
                };
                if(event.type !== 'Followup' && event.type !== 'Assignment' && event.type != 'Litigation'&& event.type != 'Goals'){
                    var timeOffset_loc = $scope.getTimeZone();
                    $scope.tempEventObj.nftnLists = event.nftnLists;
                    $scope.tempEventObj.timeOffset = timeOffset_loc;
                }
                $http.put('/dashboard/event', $scope.tempEventObj).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Event updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    /*jsEvent.preventDefault();*/
                    $state.transitionTo($state.current, $stateParams, {
                        reload: true,
                        inherit: false,
                        notify: true
                    });
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    if(err.data.message === 'Cannot change long event date/time. please delete and recreate new event'){
                        $rootScope.viewEvId = event.id;
                        $scope.viewEventModal();
                    }
                });
            }
        }
    };
}

angular
    .module('reentry')
    .controller('CalendarCtrl', CalendarCtrl);