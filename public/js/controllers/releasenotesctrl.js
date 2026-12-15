function releasenotesCtrl($rootScope, $state, $scope, $compile, DTOptionsBuilder, DTColumnDefBuilder, DTColumnBuilder, $http, $filter) {

     $scope.dtOptionsRN = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/true/releasenotes',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error: function (res) {

            }
        })
        .withOption('createdRow', function (row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withOption('search', {
            smart: false
        })
        .withColumnFilter({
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
        })
        .withOption('order', [0, 'desc']);
    $scope.dtColumnDefs = [
        DTColumnDefBuilder.newColumnDef(-1).withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];
    $scope.dtColumnsRN = [
        DTColumnBuilder.newColumn(null).withTitle('Release Date').renderWith(function (data) {
            return $filter('dateFormat')(data.dateCompleted);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Release Name').renderWith(function (data) {
            return data.name
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Description').renderWith(function (data) {
            return data.noteDescription
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function (data) {
            return "<button type='button' class='btn btn-default btn-circle'  onclick='angular.element(this).scope().viewReleaseNotes(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-eye-open'></i></button>";
        })
    ];

    $scope.dtInstanceRN = {};
    $scope.dtInstanceRNCall = function (instance) {
        $scope.dtInstanceRN = instance;
    };

    $scope.releasenotesview = {};
    $scope.viewReleaseNotes = function (id) {
        $http.get('/releasenotes/' + id).success(function (response) {
            $scope.releasenotesview = response;
            $state.go("releasenotes.view_releasenote");
        });
    };


}

angular
    .module('reentry')
    .controller('releasenotesCtrl', releasenotesCtrl);