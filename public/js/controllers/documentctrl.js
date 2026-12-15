function documentCtrl($scope, $http, $window, toaster){
    //view participant's document by id
    $scope.viewDoc = function (id) {
        $http.get('/participants/document/generateview/'+id).then(function(res){
            var popup_window = $window.open(res.data.path);
            if (popup_window === null || typeof(popup_window) === 'undefined') {
                toaster.pop({
                    type: 'error',
                    body: 'Pop-up Blocker is enabled! Please add this site to your exception list.',
                    showCloseButton: true,
                    timeout: 5000
                });
            }
        },function(err){
            toaster.pop({
                type: 'error',
                body: err.data.message,
                showCloseButton: true,
                timeout: 5000
            });
        });
    };
}

angular
    .module('reentry')
    .controller('documentCtrl', documentCtrl);