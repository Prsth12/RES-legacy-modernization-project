/**
 * Reentry Application module
 *
 * Main directives.js file
 * Define directives for used plugin
 *
 *
 * Functions (directives)
 *  - sideNavigation
 *  - iboxTools
 *  - minimalizaSidebar
 *  - vectorMap
 *  - sparkline
 *  - icheck
 *  - ionRangeSlider
 *  - dropZone
 *  - responsiveVideo
 *  - chatSlimScroll
 *  - customValid
 *  - fullScroll
 *  - closeOffCanvas
 *  - clockPicker
 *  - landingScrollspy
 *  - fitHeight
 *  - iboxToolsFullScreen
 *  - slimScroll
 *  - truncate
 *  - touchSpin
 *  - markdownEditor
 *  - resizeable
 *
 */
/*multi select*/
function multiSelect($q) {
    return {
        restrict: 'E',
        require: 'ngModel',
        scope: {
            selectedLabel: "@",
            availableLabel: "@",
            displayAttr: "@",
            available: "=",
            model: "=ngModel"
        },
        template:
        '<div class="col-lg-5">' + '<div class="form-group" >' +
        '<label for="multiSelectSelected">{{ selectedLabel }} ' +
        '({{ model.length }})</label>' +
        '<select  class="multiSelect" ng-model="selected.current" multiple ' +
        ' ng-options="e as e[displayAttr] for e in model">' +
        '</select>' +
        '</div>' +'</div>' +
        '<div class="col-lg-2" align="center" id="box">' +
        '<button class="btn btn-success mover" ng-click="add()" ' +
        'ng-disabled="selected.available.length == 0">' + '<i class="fa fa-arrow-left"></i> '+
        '</button>' +
        '<button class="btn btn-success mover" ng-click="remove()"  ' +
        'ng-disabled="selected.current.length == 0">' + '<i class="fa fa-arrow-right"></i>'+
        '</button>' +
        '</div>' +
        '<div class="col-lg-5">' + '<div class="form-group" >' +
        '<label for="multiSelectAvailable">{{ availableLabel }} ' +
        '({{ available.length }})</label>' +
        '<select id="multiSelectAvailable" class="multiSelect" ng-model="selected.available" multiple ' +
        ' ng-options="e as e[displayAttr] for e in available"></select>' +
        '</div>' +'</div>',
        link: function (scope, elm, attrs,ngModel) {
            console.log("link");
            scope.selected = {
                available: [],
                current: []
            };
            /* Handles cases where scope data hasn't been initialized yet */
            var dataLoading = function (scopeAttr) {
                console.log("dataLoading");
                var loading = $q.defer();
                if (scope[scopeAttr]) {
                    loading.resolve(scope[scopeAttr]);
                } else {
                    scope.$watch(scopeAttr, function (newValue, oldValue) {
                        if (newValue !== undefined)
                            loading.resolve(newValue);
                    });
                }
                return loading.promise;
            };
            /* Filters out items in original that are also in toFilter. Compares by reference. */
            var filterOut = function (original, toFilter) {
                console.log("filterOut");
                var filtered = [];
                angular.forEach(original, function (entity) {
                    var match = false;
                    for (var i = 0; i < toFilter.length; i++) {
                        if (toFilter[i][attrs.displayAttr] == entity[attrs.displayAttr]) {
                            match = true;
                            break;
                        }
                    }
                    if (!match) {
                        filtered.push(entity);
                    }
                });
                //alert(scope.current);
                return filtered;
            };
            scope.refreshAvailable = function () {
                console.log("refreshAvailable");
                scope.available = filterOut(scope.available, scope.model);
                scope.selected.available = [];
                scope.selected.current = [];
            };
            scope.add = function () {
                scope.model = scope.model.concat(scope.selected.available);
                //alert(scope.user.participantList);
                scope.refreshAvailable();
            };
            scope.remove = function () {
                scope.available = scope.available.concat(scope.selected.current);
                scope.model = filterOut(scope.model, scope.selected.current);
                scope.refreshAvailable();
            };
            $q.all([dataLoading("model"), dataLoading("available")]).then(function (results) {
                console.log("q.all");
                scope.refreshAvailable();
            });
        }
    };
};


/**
 * pageTitle - Directive for set Page title - mata title
 */
function pageTitle($rootScope, $timeout) {
    return {
        link: function(scope, element) {
            var listener = function(event, toState, toParams, fromState, fromParams) {
                // Default title - load on Dashboard 1
                var title = 'Munission SSP and Case Management System';
                // Create your own title pattern
                // if (toState.data && toState.data.pageTitle) title = 'Reentry | ' + toState.data.pageTitle;
                $timeout(function() {
                    element.text(title);
                });
            };
            $rootScope.$on('$stateChangeStart', listener);
        }
    }
};

/**
 * sideNavigation - Directive for run metsiMenu on sidebar navigation
 */
function sideNavigation($timeout) {
    return {
        restrict: 'A',
        link: function(scope, element) {
            // Call the metsiMenu plugin and plug it to sidebar navigation
            $timeout(function(){
                element.metisMenu();

            });
        }
    };
};

/**
 * responsibleVideo - Directive for responsive video
 */
function responsiveVideo() {
    return {
        restrict: 'A',
        link:  function(scope, element) {
            var figure = element;
            var video = element.children();
            video
                .attr('data-aspectRatio', video.height() / video.width())
                .removeAttr('height')
                .removeAttr('width')

            //We can use $watch on $window.innerWidth also.
            $(window).resize(function() {
                var newWidth = figure.width();
                video
                    .width(newWidth)
                    .height(newWidth * video.attr('data-aspectRatio'));
            }).resize();
        }
    }
}

/**
 * iboxTools - Directive for iBox tools elements in right corner of ibox
 */
function iboxTools($timeout) {
    return {
        restrict: 'A',
        scope: true,
        templateUrl: 'views/common/ibox_tools.html',
        controller: function ($scope, $element) {
            // Function for collapse ibox
            $scope.showhide = function () {
                var ibox = $element.closest('div.ibox');
                var icon = $element.find('i:first');
                var content = ibox.find('div.ibox-content');
                content.slideToggle(200);
                // Toggle icon from up to down
                icon.toggleClass('fa-chevron-up').toggleClass('fa-chevron-down');
                ibox.toggleClass('').toggleClass('border-bottom');
                $timeout(function () {
                    ibox.resize();
                    ibox.find('[id^=map-]').resize();
                }, 50);
            };
                // Function for close ibox
                $scope.closebox = function () {
                    var ibox = $element.closest('div.ibox');
                    ibox.remove();
                }
        }
    };
}

/**
 * iboxTools with full screen - Directive for iBox tools elements in right corner of ibox with full screen option
 */
function iboxToolsFullScreen($timeout) {
    return {
        restrict: 'A',
        scope: true,
        templateUrl: 'views/common/ibox_tools_full_screen.html',
        controller: function ($scope, $element) {
            // Function for collapse ibox
            $scope.showhide = function () {
                var ibox = $element.closest('div.ibox');
                var icon = $element.find('i:first');
                var content = ibox.find('div.ibox-content');
                content.slideToggle(200);
                // Toggle icon from up to down
                icon.toggleClass('fa-chevron-up').toggleClass('fa-chevron-down');
                ibox.toggleClass('').toggleClass('border-bottom');
                $timeout(function () {
                    ibox.resize();
                    ibox.find('[id^=map-]').resize();
                }, 50);
            };
            // Function for close ibox
            $scope.closebox = function () {
                var ibox = $element.closest('div.ibox');
                ibox.remove();
            };
            // Function for full screen
            $scope.fullscreen = function () {
                var ibox = $element.closest('div.ibox');
                var button = $element.find('i.fa-expand');
                $('body').toggleClass('fullscreen-ibox-mode');
                button.toggleClass('fa-expand').toggleClass('fa-compress');
                ibox.toggleClass('fullscreen');
                setTimeout(function() {
                    $(window).trigger('resize');
                }, 100);
            }
        }
    };
}

/**
 * minimalizaSidebar - Directive for minimalize sidebar
*/
function minimalizaSidebar($timeout) {
    return {
        restrict: 'A',
        template: '<a class="navbar-minimalize minimalize-styl-2 btn btn-primary " href="" ng-click="minimalize()"><i class="fa fa-bars"></i></a>',
        controller: function ($scope, $element) {
            $scope.minimalize = function () {
                $("body").toggleClass("mini-navbar");
                if (!$('body').hasClass('mini-navbar') || $('body').hasClass('body-small')) {
                    // Hide menu in order to smoothly turn on when maximize menu
                    $('#side-menu').hide();
                    // For smoothly turn on menu
                    setTimeout(
                        function () {
                            $('#side-menu').fadeIn(400);
                        }, 200);
                } else if ($('body').hasClass('fixed-sidebar')){
                    $('#side-menu').hide();
                    setTimeout(
                        function () {
                            $('#side-menu').fadeIn(400);
                        }, 100);
                } else {
                    // Remove all inline style from jquery fadeIn function to reset menu state
                    $('#side-menu').removeAttr('style');
                }
            }
        }
    };
};


function closeOffCanvas() {
    return {
        restrict: 'A',
        template: '<a class="close-canvas-menu" ng-click="closeOffCanvas()"><i class="fa fa-times"></i></a>',
        controller: function ($scope, $element) {
            $scope.closeOffCanvas = function () {
                $("body").toggleClass("mini-navbar");
            }
        }
    };
}

/**
 * vectorMap - Directive for Vector map plugin
 */
function vectorMap() {
    return {
        restrict: 'A',
        scope: {
            myMapData: '=',
        },
        link: function (scope, element, attrs) {
            element.vectorMap({
                map: 'world_mill_en',
                backgroundColor: "transparent",
                regionStyle: {
                    initial: {
                        fill: '#e4e4e4',
                        "fill-opacity": 0.9,
                        stroke: 'none',
                        "stroke-width": 0,
                        "stroke-opacity": 0
                    }
                },
                series: {
                    regions: [
                        {
                            values: scope.myMapData,
                            scale: ["#1ab394", "#22d6b1"],
                            normalizeFunction: 'polynomial'
                        }
                    ]
                },
            });
        }
    }
}


/**
 * sparkline - Directive for Sparkline chart
 */
function sparkline() {
    return {
        restrict: 'A',
        scope: {
            sparkData: '=',
            sparkOptions: '=',
        },
        link: function (scope, element, attrs) {
            scope.$watch(scope.sparkData, function () {
                render();
            });
            scope.$watch(scope.sparkOptions, function(){
                render();
            });
            var render = function () {
                $(element).sparkline(scope.sparkData, scope.sparkOptions);
            };
        }
    }
};

/**
 * icheck - Directive for custom checkbox icheck
 */
function icheck($timeout) {
    return {
        restrict: 'A',
        require: 'ngModel',
        link: function($scope, element, $attrs, ngModel) {
            return $timeout(function() {
                var value;
                value = $attrs['value'];

                $scope.$watch($attrs['ngModel'], function(newValue){
                    $(element).iCheck('update');
                })

                return $(element).iCheck({
                    checkboxClass: 'icheckbox_square-green',
                    radioClass: 'iradio_square-green'

                }).on('ifChanged', function(event) {
                        if ($(element).attr('type') === 'checkbox' && $attrs['ngModel']) {
                            $scope.$apply(function() {
                                return ngModel.$setViewValue(event.target.checked);
                            });
                        }
                        if ($(element).attr('type') === 'radio' && $attrs['ngModel']) {
                            return $scope.$apply(function() {
                                return ngModel.$setViewValue(value);
                            });
                        }
                    });
            });
        }
    };
}

/**
 * ionRangeSlider - Directive for Ion Range Slider
 */
function ionRangeSlider() {
    return {
        restrict: 'A',
        scope: {
            rangeOptions: '='
        },
        link: function (scope, elem, attrs) {
            elem.ionRangeSlider(scope.rangeOptions);
        }
    }
}

/**
 * dropZone - Directive for Drag and drop zone file upload plugin
 */
function dropZone() {
    return function(scope, element, attrs) {
        element.dropzone({
            url: "/upload",
            maxFilesize: 100,
            paramName: "uploadfile",
            maxThumbnailFilesize: 5,
            init: function() {
                scope.files = [];
                scope.files.push({file: 'added'});
                this.on('success', function(file, json) {
                });
                this.on('addedfile', function(file) {
                    scope.$apply(function(){
                        alert(file);
                        scope.files.push({file: 'added'});
                    });
                });
                this.on('drop', function(file) {
                    alert('file');
                });
            }
        });
    }
}

/**
 * chatSlimScroll - Directive for slim scroll for small chat
 */
function chatSlimScroll($timeout) {
    return {
        restrict: 'A',
        link: function(scope, element) {
            $timeout(function(){
                element.slimscroll({
                    height: '234px',
                    railOpacity: 0.4
                });

            });
        }
    };
}

/**
 * customValid - Directive for custom validation example
 */
function customValid(){
    return {
        require: 'ngModel',
        link: function(scope, ele, attrs, c) {
            scope.$watch(attrs.ngModel, function() {

                // You can call a $http method here
                // Or create custom validation

                var validText = "Reentry";

                if(scope.extras == validText) {
                    c.$setValidity('cvalid', true);
                } else {
                    c.$setValidity('cvalid', false);
                }

            });
        }
    }
}


/**
 * fullScroll - Directive for slimScroll with 100%
 */
function fullScroll($timeout){
    return {
        restrict: 'A',
        link: function(scope, element) {
            $timeout(function(){
                element.slimscroll({
                    height: '100%',
                    railOpacity: 0.9
                });

            });
        }
    };
}

/**
 * slimScroll - Directive for slimScroll with custom height
 */
function slimScroll($timeout){
    return {
        restrict: 'A',
        scope: {
            boxHeight: '@'
        },
        link: function(scope, element) {
            $timeout(function(){
                element.slimscroll({
                    height: scope.boxHeight,
                    railOpacity: 0.9
                });

            });
        }
    };
}

/**
 * clockPicker - Directive for clock picker plugin
 */
function clockPicker() {
    return {
        restrict: 'A',
        link: function(scope, element) {
                element.clockpicker();
        }
    };
};


/**
 * landingScrollspy - Directive for scrollspy in landing page
 */
function landingScrollspy(){
    return {
        restrict: 'A',
        link: function (scope, element, attrs) {
            element.scrollspy({
                target: '.navbar-fixed-top',
                offset: 80
            });
        }
    }
}

/**
 * fitHeight - Directive for set height fit to window height
 */
function fitHeight(){
    return {
        restrict: 'A',
        link: function(scope, element) {
            element.css("height", $(window).height() + "px");
            element.css("min-height", $(window).height() + "px");
        }
    };
}

/**
 * truncate - Directive for truncate string
 */
function truncate($timeout){
    return {
        restrict: 'A',
        scope: {
            truncateOptions: '='
        },
        link: function(scope, element) {
            $timeout(function(){
                element.dotdotdot(scope.truncateOptions);

            });
        }
    };
}


/**
 * touchSpin - Directive for Bootstrap TouchSpin
 */
function touchSpin() {
    return {
        restrict: 'A',
        scope: {
            spinOptions: '='
        },
        link: function (scope, element, attrs) {
            scope.$watch(scope.spinOptions, function(){
                render();
            });
            var render = function () {
                $(element).TouchSpin(scope.spinOptions);
            };
        }
    }
};

/**
 * markdownEditor - Directive for Bootstrap Markdown
 */
function markdownEditor() {
    return {
        restrict: "A",
        require:  'ngModel',
        link:     function (scope, element, attrs, ngModel) {
            $(element).markdown({
                savable:false,
                onChange: function(e){
                    ngModel.$setViewValue(e.getContent());
                }
            });
        }
    }
};

function reentrydatepicker() {
    return {
        restrict: 'A',
        require: 'ngModel',
        scope:{
            miniDate : "=",
            maxiDate : "="
        },
        link: function (scope, element, attrs, ngModel) {
            element.datepicker({
                dateFormat: 'mm-dd-yy',
                yearRange: "1900:2040",
                changeMonth: true,
                changeYear: true,
                showWeek: true,
                minDate : new Date(scope.miniDate),
                maxDate : new Date(scope.maxiDate),
                onSelect: function (date) {
                    ngModel.$setViewValue(date);
                   /* scope.sample();*/
                    scope.$apply();
                }
            });
        }
    };
};
function reentrycurrentdatepicker() {
    return {
        restrict: 'A',
        require: 'ngModel',

        link: function (scope, element, attrs, ngModel) {
            element.datepicker({
                dateFormat: 'mm-dd-yy',
                yearRange: "1900: +3",
                changeMonth: true,
                changeYear: true,
                showWeek: true,
                onSelect: function (date) {
                    ngModel.$setViewValue(date);
                    scope.$apply();
                }
            });
        }
    };
};

/*ValidationDirective*/
function showErrors($timeout) {
    return {
        restrict: 'A',
        require: '^form',
        link: function (scope, el, attrs, formCtrl) {
            var inputEl = el[0].querySelector("[name]");
            var inputNgEl = angular.element(inputEl);
            var inputName = inputNgEl.attr('name');
            var blurred = false;
            inputNgEl.bind('blur', function () {
                blurred = true;
                el.toggleClass('has-error', formCtrl[inputName].$invalid);
            });
            scope.$watch(function () {
                return formCtrl[inputName].$invalid
            }, function (invalid) {
                if (!blurred && invalid) {
                    return
                }
                el.toggleClass('has-error', invalid);
            });
            scope.$on('show-errors-check-validity', function () {
                el.toggleClass('has-error', formCtrl[inputName].$invalid);
            });
            scope.$on('show-errors-reset', function() {
                $timeout(function() {
                    el.removeClass('has-error');
                }, 0, false);
            });
        }
    }
};

function fileModel($parse) {
    return {
        restrict: 'A',
        link: function(scope, element, attrs) {
            var model = $parse(attrs.fileModel);
            var modelSetter = model.assign;

            element.bind('change', function(){
                scope.$apply(function(){
                    modelSetter(scope, element[0].files[0]);
                });
            });
        }
    };
}

function access(accessService) {
    return {
        restrict: 'A',
        link: function($scope, $element, $attrs) {
            var makeVisible = function () {
                $element.removeClass('hidden');
            };

            var makeHidden = function () {
                $element.addClass('hidden');
            };

            var determineVisibility = function (resetFirst) {
                var result;

                if (resetFirst) {
                    makeVisible();
                }

                result = accessService.authorize(true, roles, $attrs.accessPermissionType);

                if (result === accessService.constants.authorised) {
                    makeVisible();
                } else {
                    makeHidden();
                }
            };

            var roles = $attrs.access.split(',');

            if (roles.length > 0) {
                determineVisibility(true);
            }
        }
    };
}

function confirmOnExit($rootScope) {
    return {
        require: '^form',
        link: function ($scope, elem, attrs, form) {

            window.onbeforeunload = function () {
                if (form.$dirty) {
                    return "Changes you made may not be saved. Continue?";
                }
            };

            $scope.$on('$stateChangeStart', function (e, toState, toParams, fromState, fromParams) {

                if (toState.name != 'landing') {
                    if (!form.$valid) {
                        if (form.$dirty) {
                            if (!confirm("Changes you made may not be saved. Continue?")) {
                                e.preventDefault();
                            }else{
                                // if toState is not to participant module then clear selected participant
                                var isPM = toState.name.split('.')[0] == 'participants' ? true : false;
                                if (!isPM) {
                                    $rootScope.participantID = false;
                                }
                            }
                        } else{
                            var isPM = toState.name.split('.')[0] == 'participants' ? true : false;
                            if (!isPM) {
                                $rootScope.participantID = false;
                            }
                        }
                    } else {
                        if (form.$dirty) {
                            if(!form.$submitted) {
                                if (!confirm("Changes you made may not be saved. Continue?")) {
                                    e.preventDefault();
                                }else{
                                    // if toState is not to participant module then clear selected participant
                                    var isPM = toState.name.split('.')[0] == 'participants' ? true : false;
                                    if (!isPM) {
                                        $rootScope.participantID = false;
                                    }
                                }
                            }
                        }else{
                            var isPM = toState.name.split('.')[0] == 'participants' ? true : false;
                            if (!isPM) {
                                $rootScope.participantID = false;
                            }
                        }
                    }
                }
            });
        }
    };
}

/*function formatSsn() {
    return {
        restrict: 'A',
        require: 'ngModel',
        link: function(scope, el, atts, ngModel) {

            /!* called when model is changed from the input element *!/
            ngModel.$parsers.unshift(function(viewValue) {

                var numbers = viewValue.replace(/\D/g, ''),
                    char = {3:'-',5:'-'};
                numbers = numbers.slice(0, 9);
                viewValue = '';

                for (var i = 0; i < numbers.length; i++) {
                    viewValue += (char[i]||'') + numbers[i];
                }

                // set the input to formatted value
                el.val(viewValue);
                return viewValue;
            });

            /!* called when model is changed outside of the input element *!/
            ngModel.$formatters.push(function(modelValue) {
                return modelValue;
            });

            /!* called when the model changes, if validation fails the model value won't be assigned *!/
            /!*ngModel.$validators.phone = function(modelValue, viewValue) {
                if (modelValue) {
                    return modelValue.match(/\d/g).length === 9 ;

                } else {
                    return false;

                }
            }*!/

        }
    }
};

function formatZip() {
    return {
        restrict: 'A',
        require: 'ngModel',
        link: function(scope, el, atts, ngModel) {
            ngModel.$parsers.unshift(function(viewValue) {

                var numbers = viewValue.replace(/\D/g, ''),
                    char = {5:'-'};
                numbers = numbers.slice(0, 9);
                viewValue = '';

                for (var i = 0; i < numbers.length; i++) {
                    viewValue += (char[i]||'') + numbers[i];
                }

                el.val(viewValue);
                return viewValue;
            });

            ngModel.$formatters.push(function(modelValue) {
                return modelValue;
            });
        }
    }
};

function formatPhone() {
    return {
        restrict: 'A',
        require: 'ngModel',
        link: function(scope, el, atts, ngModel) {
            ngModel.$parsers.unshift(function(viewValue) {

                var numbers = viewValue.replace(/\D/g, ''),
                    char = {3:'-',6:'-'};
                numbers = numbers.slice(0, 10);
                viewValue = '';

                for (var i = 0; i < numbers.length; i++) {
                    viewValue += (char[i]||'') + numbers[i];
                }

                el.val(viewValue);
                return viewValue;
            });

            ngModel.$formatters.push(function(modelValue) {
                return modelValue;
            });
        }
    }
};*/
/*function fileread() {
    return {
        scope: {
            fileread: "="
        },
        link: function(scope, element, attributes) {
            element.bind("change", function(changeEvent) {
                var reader = new FileReader();
                reader.onload = function(loadEvent) {
                    scope.$apply(function() {
                        scope.fileread = loadEvent.target.result;
                    });
                }
                reader.readAsDataURL(changeEvent.target.files[0]);
            });
        }
    }
};*/
function select2($timeout, $parse) {
    return {
        restrict: 'AC',
        require: 'ngModel',
        link: function(scope, element, attrs) {
            //console.log(attrs);
            $timeout(function() {
                element.select2();
                element.select2Initialized = true;
            });

            var refreshSelect = function() {
                if (!element.select2Initialized) return;
                $timeout(function() {
                    element.trigger('change');
                });
            };

            var recreateSelect = function () {
                if (!element.select2Initialized) return;
                $timeout(function() {
                    element.select2('destroy');
                    element.select2();
                });
            };

            scope.$watch(attrs.ngModel, refreshSelect);

            if (attrs.ngOptions) {
                var list = attrs.ngOptions.match(/ in ([^ ]*)/)[1];
                // watch for option list change
                scope.$watch(list, recreateSelect);
            }

            if (attrs.ngDisabled) {
                scope.$watch(attrs.ngDisabled, refreshSelect);
            }
        }
    };
}
function compareTo() {
    return {
        require: "ngModel",
        scope: {
            otherModelValue: "=compareTo"
        },
        link: function(scope, element, attributes, ngModel) {

            ngModel.$validators.compareTo = function(modelValue) {
                return modelValue === scope.otherModelValue;
            };
            scope.$watch("otherModelValue", function() {
                ngModel.$validate();
            });
        }
    };
};

function confirmationNeeded(dialogModal) {
    return {
        priority: 1,
        terminal: true,
        link: function (scope, element, attr) {
            var msg = attr.confirmationNeeded || "Are you sure?";
            var clickAction = attr.ngClick;
            element.bind('click', function () {
                dialogModal(msg).result.then(function() {
                    scope.$eval(clickAction);
                });
            });
        }
    }
};

function uiSelectRequired() {
    return {
        require: 'ngModel',
        link: function (scope, elm, attrs, ctrl) {
            ctrl.$validators.uiSelectRequired = function (modelValue, viewValue) {
                var determineVal;
                if (angular.isArray(modelValue)) {
                    determineVal = modelValue;
                } else if (angular.isArray(viewValue)) {
                    determineVal = viewValue;
                } else {
                    return false;
                }
                return determineVal.length > 0;
            };
        }
    }
};

/**
 *
 * Pass all functions into module
 */
angular
    .module('reentry')
    .directive('pageTitle', pageTitle)
    .directive('sideNavigation', sideNavigation)
    .directive('iboxTools', iboxTools)
    .directive('minimalizaSidebar', minimalizaSidebar)
    .directive('vectorMap', vectorMap)
    .directive('sparkline', sparkline)
    .directive('icheck', icheck)
    .directive('ionRangeSlider', ionRangeSlider)
    .directive('dropZone', dropZone)
    .directive('responsiveVideo', responsiveVideo)
    .directive('chatSlimScroll', chatSlimScroll)
    .directive('customValid', customValid)
    .directive('fullScroll', fullScroll)
    .directive('closeOffCanvas', closeOffCanvas)
    .directive('clockPicker', clockPicker)
    .directive('landingScrollspy', landingScrollspy)
    .directive('fitHeight', fitHeight)
    .directive('iboxToolsFullScreen', iboxToolsFullScreen)
    .directive('slimScroll', slimScroll)
    .directive('truncate', truncate)
    .directive('touchSpin', touchSpin)
    .directive('markdownEditor', markdownEditor)
    .directive('multiSelect', multiSelect)
    .directive('showErrors', showErrors)
    .directive('reentrydatepicker', reentrydatepicker)
    .directive('fileModel', fileModel)
    .directive('access', access)
    .directive('reentrycurrentdatepicker', reentrycurrentdatepicker)
    .directive('select2', select2)
    .directive('confirmOnExit', confirmOnExit)
    .directive("compareTo", compareTo)
    .directive("confirmationNeeded", confirmationNeeded)
    .directive("uiSelectRequired", uiSelectRequired)
;
    /*.directive('fileread', fileread)*/
   /* .directive('formatSsn',formatSsn)
    .directive('formatZip',formatZip)
    .directive('formatPhone',formatPhone)*/

