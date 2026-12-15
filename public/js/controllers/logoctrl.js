function userLogoCtrl($rootScope, $http) {

    $http.get('/users/photo/' + $rootScope.currentUser.user._id).then(function (resp) {
        $rootScope.currentUser.pic = resp.data.photo;
    }, function (err) {

    });

}

angular
    .module('reentry')
    .controller('userLogoCtrl', userLogoCtrl);