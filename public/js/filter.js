angular
    .module('reentry').filter('getById', function() {
    return function(input, id) {
        var i=0, len=input.length;
        for (; i<len; i++) {
            if (+input[i].id == +id) {
                return input[i];
            }
        }
        return null;
    }
}).filter('planPrice', function() {
    return function(input, id) {
        if(input){
            var i=0, len=input.length;
            for (; i<len; i++) {
                if (input[i]._id === id) {
                    return input[i].price;
                }
            }
        }
        return null;
    }
}).filter('propsFilter', function() {
    return function(items, props) {
        var out = [];

        if (angular.isArray(items)) {
            var keys = Object.keys(props);

            items.forEach(function(item) {
                var itemMatches = false;

                for (var i = 0; i < keys.length; i++) {
                    var prop = keys[i];
                    var text = props[prop].toLowerCase();
                    if (item[prop] && item[prop].toString().toLowerCase().indexOf(text) !== -1) {
                        itemMatches = true;
                        break;
                    }
                }

                if (itemMatches) {
                    out.push(item);
                }
            });
        } else {
            // Let the output be the input untouched
            out = items;
        }

        return out;
    };
}).filter('startFrom', function() {
    return function(input, start) {
        start = +start; //parse to int
        return input.slice(start);
    }
}).filter('parseService', function() {
    return function(input) {
        var ser=[];
        _.forEach(input, function (obj) {
            ser.push(obj.programNameDesc);
        });
        return ser.join(', ');
    }
}).filter('parseRole', function() {
    return function(input) {
        var rol=[];
        _.forEach(input, function (obj) {
            rol.push(obj.roleName);
        });
        return rol.toString();
    }
}).filter('partnameList', function() {
    return function(input) {
        var partNameList = [];
        _.forEach(input, function (obj) {
            var temp = obj.firstname+' '+obj.lastname;
            partNameList.push(temp);
        });
        return partNameList.toString();
    }

}).filter('lineBrRemove', function() {
    return function(input) {
        var lineBrStr = input;
        if(lineBrStr){
            return lineBrStr.replace(/\r?\n|\r/g, " ");
        } else {
            return " ";
        }
    }
}).filter('supplierNameList', function() {
    return function(input) {
        var supplierNameList = [];
        _.forEach(input, function (obj) {
            var temp = obj.name;
            supplierNameList.push(temp);
        });
        return supplierNameList.toString();
    }
}).filter('getByUnId', function() {
    return function(input, id) {
        var i=0, len=input.length;
        for (; i<len; i++) {
            if (input[i]._id === id) {
                return input[i];
            }
        }
        return {};
    }
}).filter('servicesNameList', function() {
    return function (input) {
        var servicesNameList = [];
        _.forEach(input, function (obj) {
            var temp = obj.programNameDesc;
            servicesNameList.push(temp);
        });
        return servicesNameList.toString();
    }
}).filter('initiativesList', function() {
    return function (input) {
        var initiativesList = [];
        _.forEach(input, function (obj) {
            var temp = obj.initiative;
            initiativesList.push(temp);
        });
        return initiativesList.toString();
    }
}).filter('age',function(){
    return function(startdate){
        // var formatdate;
        // if (startdate && startdate.match(/^\d{4}[\/.-]\d{1,2}[\/.-]\d{1,2}.*/)) {
        //    formatdate = startdate.substr(5, 2) + "-" + startdate.substr(8, 2) + "-" + startdate.substr(0, 4);
        // } else {
        //     formatdate = startdate;
        // }
        // var date = new Date();
        // var year1 = date.getFullYear();
        // var month1 = date.getMonth() + 1;
        // var days1 = date.getDate();
        //
        // var month2 = formatdate.substring(0, 2);
        // var days2 = formatdate.substring(3, 5);
        // var year2 = formatdate.substring(6, 10);
        // var age = year1 - year2;
        // if (month1 == month2) {
        //     if (days1 < days2)
        //         age--;
        // }
        // else if (month1 < month2) {
        //     age--;
        // }
        //   return age;

        var today = new Date();
        var birthDate = new Date(startdate);
        var age = today.getFullYear() - birthDate.getFullYear();
        var m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age > 0 ? age : 0 ;
    }
}).filter('roundOfPer',function(){
    return function(input){
        return Math.round(input * 100) / 100;
    }

}).filter('getCategoryName',function(){
    var category = [{
        name: "residential",
        alias: "Residential Information"
    }, {
        name: "chronicillness",
        alias: "Chronic Illness"
    }, {
        name: "custodyreview",
        alias: "Custody Review"
    }, {
        name: "programreview",
        alias: "Program Update"
    }, {
        name: "casemgntreview",
        alias: "Client Contact"
    }, {
        name: "demographic",
        alias: "Demographic Information"
    }, {
        name: "education",
        alias: "Education History"
    }, {
        name: "selfassessment",
        alias: "Self Assessment"
    }, {
        name: "inmateprogram",
        alias: "Pre-Admit Program"
    }, {
        name: "employment",
        alias: "Employment History"
    }, {
        name: "physicaldisability",
        alias: "Physical Disability"
    }, {
        name: "mentalhealth",
        alias: "Mental Health"
    }, {
        name: "substanceabuse",
        alias: "Substance Use"
    }, {
        name: "criminaljustice",
        alias: "Criminal Justice History"
    }, {
        name: "prerelease",
        alias: "Pre-Release Home Plan"
    }];
    var alias = '';
    return function(input){
        _.forEach(category, function (obj) {
            if(obj.name == input){
                alias = obj.alias;
                return false;
            }
        });
        return alias;
    }
}).filter('phoneFiler', function() {
    return function(input) {
        var phone='';
        if(input && input.length> 0){
            var pPhone = -1;
            var sPhone = -1;
            _.forEach(input, function (iphoneNum, $index) {
                if(iphoneNum.phoneType === 'Primary'){
                    pPhone = $index;
                } else if(iphoneNum.phoneType === 'Secondary'){
                    if($index == 0){
                        sPhone = $index;
                    }
                }
            });
            if(pPhone > -1){
                phone =  input[pPhone].phoneNum
            } else if(((sPhone===0) && (input.length === 1))||(sPhone!==0)){
                phone =  input[0].phoneNum
            } else {
                phone =  input[1].phoneNum
            }
        }
        return phone;
    }
}).filter('phoneFilter', function() {
    return function(input,type) {
        if (input && input.length > 0) {
            var hasPrimary = _.find(input, {'phoneType': 'Primary'}) || _.find(input, {'phoneType': ''});
            hasPrimary = hasPrimary ? hasPrimary.phoneNum : '';
            if (type == 'Primary') {
                return hasPrimary;
            } else {
                var secondaries = [];
                _.filter(input, function (phone) {
                    if (phone.phoneNum != hasPrimary) {
                        secondaries.push(phone.phoneNum);
                    }
                });
                return secondaries.join(", ");
            }
        }
    }
}).filter('dateFormat',function(){
    return function (input) {
        if (input && input.match(/^\d{4}[\/.-]\d{1,2}[\/.-]\d{1,2}.*/)) {
            return input.substr(5, 2) + "-" + input.substr(8, 2) + "-" + input.substr(0, 4);
        } else {
            return "";
        }
    }
}).filter('currencyFormat',function($filter){
    return function (input) {
        var amount = $filter('currency')(input) || '';
        if(input >= 0){
            return amount;
        }
        return '-'+amount.replace(/[\(\)]/g,"");
    }
}).filter('getAssessmentType', function () {
    var type = [{
        name: "selfassessment",
        alias: "Client Self Assessment"
    }, {
        name: "mentalhealth",
        alias: "Mental Health"
    }, {
        name: "socialandfamilialInf",
        alias: "Social and Familial Influences"
    }, {
        name: "substanceuse",
        alias: "Substance Use"
    }, {
        name: "directtraumaassessment",
        alias: "Direct Trauma Assessment"
    }, {
        name: "lifestabilizers",
        alias: "Life Stabilizers"
    }, {
        name: "cogandbehvlthinking",
        alias: "Cognitive and Behavioral Thinking"
    }, {
        name: "fatherhoodPreAssessment",
        alias: "Fatherhood Pre-Assessment"
    }, {
        name: "fatherhoodPostAssessment",
        alias: "Fatherhood Post-Assessment"
    }, {
        name: "motherhoodPreAssessment",
        alias: "Motherhood Pre-Assessment"
    }, {
        name: "motherhoodPostAssessment",
        alias: "Motherhood Post-Assessment"
    }, {
        name: "uricaAssessment",
        alias: "URICA Scale"
    }, {
        name: "clientperiodicalprogress",
        alias: "Client Periodical Progress Assessment"
    }, {
        name: "finalmeasures",
        alias: "Final Measures"
    }, {
        name: "ace",
        alias: "Adverse Childhood Experience"
    }];
    var alias = '';
    return function (input) {
        _.forEach(type, function (obj) {
            if (obj.name == input) {
                alias = obj.alias;
                return false;
            }
        });
        return alias;
    }
}).filter('getCarrierType', function () {
    var insuranceCarrier = '';
    return function (input, type) {
        _.forEach(type, function (carrier) {
            if (carrier._id == input) {
                insuranceCarrier = carrier.insuranceCarrier;
                return false;
            }
        });
        return insuranceCarrier;
    }
});