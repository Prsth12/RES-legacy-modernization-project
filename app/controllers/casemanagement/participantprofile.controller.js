var _                       = require('lodash'),
    errorHandler            = require('../errors.server.controller.js'),
    mongoose                = require('mongoose'),
    async                   = require("async"),
    Participant             = mongoose.model('Participant'),
    Assignment              = mongoose.model('Assignment'),
    AssignmentStatus        = mongoose.model('AssignmentStatus'),
    Initiative              = mongoose.model('Initiative'),
    Attendance              = mongoose.model('Attendance'),
    Supplier                = mongoose.model('Supplier'),
    Referral                = mongoose.model('Referral'),
    DocumentMapping         = mongoose.model('DocumentMapping'),
    logger                  = require('../../logger'),
    AdhocServices = mongoose.model('AdhocServices');

module.exports = {

    getPrcntProfileInfo: function (req, res) {
        if (req.params.participantID) {
            var prcntSmryObj = {
                matchCond: {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.session.clientID),
                        "_id": mongoose.Types.ObjectId(req.params.participantID)
                    }
                },
                limitCond: {
                    $limit: 1
                }
            };
            async.waterfall([
                function (prcntDetails) {
                    Participant.aggregate([
                        prcntSmryObj.matchCond,
                        {
                            $lookup: {
                                "from": "users",
                                "localField": "updatedBy",
                                "foreignField": "_id",
                                "as": "updatedUser"
                            }
                        },
                        {
                            $unwind:
                                {
                                    path: "$updatedUser",
                                    preserveNullAndEmptyArrays: true
                                }
                        },
                        {
                            $project: {
                                firstname: 1,
                                lastname: 1,
                                birthdate: 1,
                                state_federal: {$ifNull: ["$state_federal", '']},
                                isActive: 1,
                                photo: 1,
                                statusChangeDate: {$ifNull: ["$statusChangeDate", '']},
                                created: 1,
                                updated: {$ifNull: ["$updated", '']},
                                userFirstName: {$ifNull: ["$updatedUser.firstName", '']},
                                userlastName: {$ifNull: ["$updatedUser.lastName", '']},
                                admitDate: {$ifNull: ["$admitDate", '']},
                                dischargeDate: {$ifNull: ["$dischargeDate", '']},
                                redFlag: {$ifNull: ["$redFlag", false]},
                            }
                        }
                    ]).exec(function (err, prcntInfo) {
                        if (err) {
                            prcntDetails(err, null);
                        } else {
                            if (!_.isEmpty(prcntInfo)) {
                                prcntDetails(null, prcntInfo[0]);
                            } else {
                                prcntDetails('Not available', null);
                            }
                        }
                    })
                },
                function (prcntInfo, addressDetails) {
                    Participant.aggregate([
                        prcntSmryObj.matchCond,
                        {
                            $project: {
                                addressDocs: {$size: "$addresses"},
                                address: {
                                    $filter: {
                                        input: "$addresses",
                                        as: "addr",
                                        cond: {$eq: ["$$addr.isCurrent", true]}
                                    }
                                }
                            }
                        }
                    ]).exec(function (err, addressInfo) {
                        if (err) {
                            addressDetails(err, null);
                        } else {
                            var prnctSmryObj = prcntInfo;
                            if (!_.isEmpty(addressInfo)) {
                                if (!_.isEmpty(addressInfo[0].address)) {
                                    prnctSmryObj.email = addressInfo[0].address[0].email;
                                    prnctSmryObj.phone = addressInfo[0].address[0].phone;
                                    addressDetails(null, prnctSmryObj);
                                } else if (addressInfo[0].addressDocs > 0) {
                                    getLatestAddrDoc(prcntSmryObj.matchCond, prcntSmryObj.limitCond, function (err, addrDoc) {
                                        if (err) {
                                            addressDetails(err, null);
                                        } else {
                                            if (!_.isEmpty(addrDoc)) {
                                                prnctSmryObj.email = addrDoc[0].email;
                                                prnctSmryObj.phone = addrDoc[0].phone;
                                                addressDetails(null, prnctSmryObj);
                                            }
                                        }
                                    })
                                } else {
                                    addressDetails(null, prnctSmryObj);
                                }
                            } else {
                                addressDetails(null, prnctSmryObj);
                            }
                        }
                    })
                }
            ], function (err, result) {
                if (err) {
                    if (err === 'Not Available') {
                        res.status(400).json({message: "ID_NOT_FOUND"});
                    } else {
                        logger.error("Error occurred during housingAssistanceSuppliers for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    }
                } else {
                    res.status(200).json(result);
                }
            });
        } else {
            res.status(400).json({message: "ID_NOT_FOUND"});
        }
    },

    getPrcntProfileSmry: function (req, res) {

        if (req.params.participantID) {
            var prcntSmryObj = {
                matchCond: {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.session.clientID),
                        "_id": mongoose.Types.ObjectId(req.params.participantID)
                    }
                },
                limitCond: {
                    $limit: 1
                }
            };
            async.parallel({
                demographic: function (demographicInfo) {
                    Participant.aggregate([
                        prcntSmryObj.matchCond,
                        {
                            $lookup: {
                                "from": "genders",
                                "localField": "gender",
                                "foreignField": "_id",
                                "as": "gender"
                            }
                        },
                        {$unwind: "$gender"},
                        {
                            $lookup: {
                                "from": "races",
                                "localField": "race",
                                "foreignField": "_id",
                                "as": "race"
                            }
                        },
                        {$unwind: "$race"},
                        {
                            $lookup: {
                                "from": "nativelanguages",
                                "localField": "nativeLang",
                                "foreignField": "_id",
                                "as": "nativeLang"
                            }
                        },
                        {
                            $unwind: {
                                path : "$nativeLang",
                                preserveNullAndEmptyArrays: true
                            }
                        },
                        {
                            $unwind: {
                                path: "$medicalInsurance",
                                preserveNullAndEmptyArrays: true
                            }
                        },
                        {
                            $lookup: {
                                "from": "insurancecarriers",
                                "localField": "medicalInsurance.insuranceCarrier",
                                "foreignField": "_id",
                                "as": "insuranceCarrier"
                            }
                        },
                        {
                            $unwind: {
                                path: "$insuranceCarrier",
                                preserveNullAndEmptyArrays: true
                            }
                        },
                        {
                            $lookup: {
                                "from": "religions",
                                "localField": "religion",
                                "foreignField": "_id",
                                "as": "releg"
                            }
                        },
                        {
                            $unwind: {
                                path: "$releg",
                                preserveNullAndEmptyArrays: true
                            }
                        },
                        {
                            $group: {
                                _id: "$_id",
                                firstname: {"$first": "$firstname"},
                                lastname: {"$first": "$lastname"},
                                isActive: {"$first": "$isActive"},
                                photo: {"$first": "$photo"},
                                state_federal: {"$first": "$state_federal"},
                                gender: {"$first": "$gender"},
                                race: {"$first": "$race"},
                                religion:{"$first":"$releg"},
                                nativeLang: {"$first": "$nativeLang"},
                                veteran: {"$first": "$veteran"},
                                militaryID: {"$first": "$militaryID"},
                                status: {"$first": "$status"},
                                branch: {"$first": "$branch"},
                                haveCurrentIncome: {"$first": "$haveCurrentIncome"},
                                hasDependents: {"$first": "$hasDependents"},
                                dependents: {"$first": "$dependents"},
                                hasActiveMedicalInsurance: {"$first": "$hasActiveMedicalInsurance"},
                                incomes: {"$first": "$incomes"},
                                medicalInsurance: {
                                    "$push": {
                                        "Policy Number": {$ifNull: ["$medicalInsurance.policyNumber", '']},
                                        "Insurance Carrier": {$ifNull: ["$insuranceCarrier.insuranceCarrier", '']},
                                        "Insurance Carrier Other": {$ifNull: ["$medicalInsurance.specifyInsuranceCarrierOther", '']}
                                    }
                                },
                            }
                        },
                        {
                            $project: {
                                firstname: 1,
                                lastname: 1,
                                isActive: 1,
                                photo: 1,
                                "State/ Federal ID": {$ifNull: ["$state_federal", '']},
                                "Gender": {$ifNull: ["$gender.genderDesc", '']},
                                "Race": {$ifNull: ["$race.raceDesc", '']},
                                "Religion":{"$ifNull":["$religion.religionDesc",'']},
                                "Native Language": {$ifNull: ["$nativeLang.nativeLangDesc", '']},
                                "Veteran Status": {$ifNull: ["$veteran", '']},
                                "Military ID": {$ifNull: ["$militaryID", '']},
                                "Status": {$ifNull: ["$status", '']},
                                "Branch": {$ifNull: ["$branch", '']},
                                "Access to Income": {$ifNull: ["$haveCurrentIncome", '']},
                                "Active Medical Insurance": {$cond: [{$eq: ["$hasActiveMedicalInsurance", true]}, "Yes", {$cond: [{$eq: ["$hasActiveMedicalInsurance", false]}, "No", ""]}]},
                                "Dependents ": {$cond: [{$eq: ["$hasDependents", true]}, "Yes", {$cond: [{$eq: ["$hasDependents", false]}, "No", ""]}]},
                                "Dependents": {
                                    "$map": {
                                        "input": "$dependents",
                                        "as": "dependents",
                                        "in": {
                                            "Dependent Name": {$ifNull: ["$$dependents.dependentName", '']},
                                            "Dependent BirthDate": {
                                                $ifNull: [{
                                                    $dateToString: {
                                                        format: "%m-%d-%Y",
                                                        date: "$$dependents.dependentBirthdate"
                                                    }
                                                }, '']
                                            },
                                            "Dependent Father": {$ifNull: ["$$dependents.dependentFather", '']},
                                            "Dependent Mother": {$ifNull: ["$$dependents.dependentMother", '']},
                                            "Has Existing CustodialArrangement": {$cond: [{$eq: ["$$dependents.hasExistCustodialArrangement", true]}, "Yes", {$cond: [{$eq: ["$$dependents.hasExistCustodialArrangement", false]}, "No", ""]}]},
                                            "Specify CustodyArrangement": {$ifNull: ["$$dependents.specifyCustodyArrangement", '']},
                                            "Is ChildSupport": {$cond: [{$eq: ["$$dependents.isChildSupport", true]}, "Yes", {$cond: [{$eq: ["$$dependents.isChildSupport", false]}, "No", ""]}]},
                                            "Child Support": {$ifNull: ["$$dependents.childSupport", '']},
                                            "ChildSupport Amount": {$ifNull: ["$$dependents.childSupportAmount", '']},
                                        }
                                    }
                                },
                                "incomes": {
                                    "$map": {
                                        "input": "$incomes",
                                        "as": "incomes",
                                        "in": {
                                            "Monthly Income": {$ifNull: ["$$incomes.monthlyIncome", '']},
                                            "Current Income": {$ifNull: ["$$incomes.currentIncome", '']},
                                            "Current Income Other": {$ifNull: ["$$incomes.currentIncomeOther", '']},
                                        }
                                    }
                                },
                                medicalInsurance: {
                                    $filter: {
                                        input: "$medicalInsurance",
                                        as: "insurance",
                                        cond: { $and : [{$ne: [ "$$insurance.Policy Number", '' ]},{$ne: [ "$$insurance.Insurance Carrier", '' ]}] }
                                    }
                                }
                            }
                        }
                    ]).exec(function (err, demoDet) {
                        demographicInfo(err, {
                            order: 1,
                            heading: "Demographic",
                            demographic: _.isEmpty(demoDet) ? {} : demoDet[0],
                            TH: ["State/ Federal ID", "Gender", "Race","Religion" ,"Native Language", "Veteran Status", "Military ID", "Status", "Branch", "Access to Income", ['incomes','Monthly Income','Current Income','Current Income Other'], "Active Medical Insurance", ['medicalInsurance','Policy Number', 'Insurance Carrier', 'Insurance Carrier Other'], "Dependents ", ['Dependents', 'Dependent Name', 'Dependent BirthDate', 'Dependent Father', 'Dependent Mother', 'Has Existing CustodialArrangement', 'Specify CustodyArrangement', 'Is ChildSupport', 'Child Support', 'ChildSupport Amount']]
                        });
                    });
                },
                address: function (addressInfo) {
                    Participant.aggregate([
                        prcntSmryObj.matchCond,
                        {
                            $unwind: "$addresses"

                        },
                        {
                            $sort: {
                                "addresses.updated": -1
                            }
                        },
                        prcntSmryObj.limitCond,
                        {
                            $lookup: {
                                "from": "states",
                                "localField": "addresses.state",
                                "foreignField": "_id",
                                "as": "states"
                            }
                        },
                        {
                            $unwind: {
                                "path": "$states",
                                "preserveNullAndEmptyArrays": true
                            }
                        },
                        {
                            $lookup: {
                                "from": "residencetypes",
                                "localField": "addresses.residencetype",
                                "foreignField": "_id",
                                "as": "residencetypes"
                            }
                        },
                        {
                            $unwind: {
                                "path": "$residencetypes",
                                "preserveNullAndEmptyArrays": true
                            }
                        },
                        {
                            $project: {
                                "Address 1": {$ifNull: ["$addresses.address1", '']},
                                "Address 2": {$ifNull: ["$addresses.address2", '']},
                                "City": {$ifNull: ["$addresses.city", '']},
                                "State": {$ifNull: ["$states.stateDesc", '']},
                                "Zip": {$ifNull: ["$addresses.zip", '']},
                                "County of Residence": {$ifNull: ["$addresses.country", '']},
                                "Residence Type": {$ifNull: ["$residencetypes.residenceTypeDesc", '']},
                                isCurrent: {$ifNull: ["$addresses.isCurrent", '']},
                                "Move In": {$dateToString: {format: "%m-%d-%Y", date: "$addresses.moveIn"}},
                                "Move Out": {$dateToString: {format: "%m-%d-%Y", date: "$addresses.moveOut"}},
                                "Lengths of Time at Residence": {$ifNull: ["$addresses.residenceTime", '']}
                            }
                        }
                    ]).exec(function (err, addressDet) {
                        addressInfo(err, {
                            order: 2,
                            heading: "Address",
                            address: _.isEmpty(addressDet) ? {} : addressDet[0],
                            TH: ["Address 1", "Address 2", "City", "State", "Zip", "County of Residence", "Residence Type", "Move In", "Move Out", "Lengths of Time at Residence"]
                        });
                    });
                },
                education: function (educationInfo) {
                    Participant.aggregate([
                        prcntSmryObj.matchCond,
                        {
                            $unwind: "$educations"

                        },
                        {
                            $sort: {
                                "educations.updated": -1
                            }
                        },
                        prcntSmryObj.limitCond,
                        {
                            $lookup: {
                                "from": "states",
                                "localField": "educations.state",
                                "foreignField": "_id",
                                "as": "states"
                            }
                        },
                        {
                            $unwind: {
                                "path": "$states",
                                "preserveNullAndEmptyArrays": true
                            }
                        },
                        {
                            $project: {
                                "School/ Institution": {$ifNull: ["$educations.schoolName", '']},
                                "City": {$ifNull: ["$educations.city", '']},
                                "State": {$ifNull: ["$states.stateDesc", '']},
                                /*zip : "$educations.zip",*/
                                "Year Obtained": {$ifNull: ["$educations.year", '']},
                                "Diploma/ Certification Received": {$ifNull: ["$educations.diplomaOrCertification", '']},
                                "Start Date": {
                                    $ifNull: [{
                                        $dateToString: {
                                            format: "%m-%d-%Y",
                                            date: "$educations.startDate"
                                        }
                                    }, '']
                                },
                                endDate: {$ifNull: ["$educations.endDate", '']}
                            }
                        }
                    ]).exec(function (err, eduDet) {
                        educationInfo(err, {
                            order: 3,
                            heading: "Education",
                            education: _.isEmpty(eduDet) ? {} : eduDet[0],
                            TH: ["School/ Institution", "City", "State", "Start Date", "Year Obtained", "Diploma/ Certification Received"]
                        });
                    });
                },
                employment: function (employmentInfo) {
                    Participant.aggregate([
                        prcntSmryObj.matchCond,
                        {
                            $unwind: "$employments"

                        },
                        {
                            $sort: {
                                "employments.updated": -1
                            }
                        },
                        prcntSmryObj.limitCond,
                        {
                            $lookup: {
                                "from": "jobcodes",
                                "localField": "employments.jobcode",
                                "foreignField": "_id",
                                "as": "jobcode"
                            }
                        },
                        {
                            $unwind: "$jobcode"
                        },
                        {
                            $lookup: {
                                "from": "states",
                                "localField": "employments.state",
                                "foreignField": "_id",
                                "as": "states"
                            }
                        },
                        {
                            $unwind: "$states"
                        },
                        {
                            $lookup: {
                                "from": "employmenttypes",
                                "localField": "employments.emptype",
                                "foreignField": "_id",
                                "as": "emptype"
                            }
                        },
                        {
                            $unwind: "$emptype"
                        },
                        {
                            $project: {
                                "Job Title": {$ifNull: ["$employments.jobtitle", '']},
                                "Job Code": {$ifNull: ["$jobcode.jobDesc", '']},
                                "Wage": {$ifNull: ["$employments.wage", '']},
                                "Dates of Employment ( to End Date)": {
                                    $ifNull: [{
                                        $concat: [{
                                            $ifNull: [{
                                                $dateToString: {
                                                    format: "%m-%d-%Y",
                                                    date: "$employments.startdate"
                                                }
                                            }, " - "]
                                        }, " to ", {
                                            $ifNull: [{
                                                $dateToString: {
                                                    format: "%m-%d-%Y",
                                                    date: "$employments.enddate"
                                                }
                                            }, " - "]
                                        }]
                                    }, '']
                                },
                                "Employer": {$ifNull: ["$employments.employer", '']},
                                "City": {$ifNull: ["$employments.city", '']},
                                "State": {$ifNull: ["$states.stateDesc", '']},
                                "Employment Type": {$ifNull: ["$emptype.employmenttypeDesc", '']},
                                isEmployed: {$ifNull: ["$employments.isEmployed", '']}
                            }
                        }
                    ]).exec(function (err, emplmtDet) {
                        employmentInfo(err, {
                            order: 4,
                            heading: "Employment",
                            employment: _.isEmpty(emplmtDet) ? {} : emplmtDet[0],
                            TH: ["Job Title", "Job Code", "Wage", "Dates of Employment ( to End Date)", "Employer", "City", "State", "Employment Type"]
                        });
                    });
                },
                chronicillnesses: function (chronicIllInfo) {
                    Participant.aggregate([
                        prcntSmryObj.matchCond,
                        {
                            $unwind: "$chronicillnesses"

                        },
                        {
                            $sort: {
                                "chronicillnesses.updated": -1
                            }
                        },
                        prcntSmryObj.limitCond,
                        {
                            $project: {
                                "Chronic Illness": {$ifNull: ["$chronicillnesses.illness", '']},
                                "Receiving Treatment": {$ifNull: ["$chronicillnesses.receivingTreatment", '']},
                                "Type of Treatment": {$ifNull: ["$chronicillnesses.typeOfTreatment", '']},
                                "Treatment Facility": {$ifNull: ["$chronicillnesses.treatmentFacility", '']},
                                "Prescribed Medications": {$ifNull: ["$chronicillnesses.hasPrescribedMedications", '']},
                                "PrescribedMedications": {
                                    $map: {
                                        input: "$chronicillnesses.prescribedMedications",
                                        as: "prescribedMedication",
                                        in: {
                                            "Type": "$$prescribedMedication.type",
                                            "Dosage": "$$prescribedMedication.dosage"
                                        }
                                    }
                                },
                                "Medical Equipment Needs": {$ifNull: ["$chronicillnesses.medicalEquipmentNeed", '']},
                                "Medical Equipment": {$ifNull: ["$chronicillnesses.medicalEquipments", '']}
                            }
                        }
                    ]).exec(function (err, chricIllDet) {
                        chronicIllInfo(err, {
                            order: 5,
                            heading: "Chronic Illnesses",
                            chronicillnesses: _.isEmpty(chricIllDet) ? {} : chricIllDet[0],
                            TH: ["Chronic Illness", "Receiving Treatment", "Type of Treatment", "Treatment Facility", "Prescribed Medications", ["PrescribedMedications", "Type", "Dosage"], "Medical Equipment Needs", "Medical Equipment"]
                        });
                    });
                },
                physicalDisabilities: function (phyDisabltsInfo) {
                    Participant.aggregate([
                        prcntSmryObj.matchCond,
                        {
                            $unwind: "$physicalDisabilities"

                        },
                        {
                            $sort: {
                                "physicalDisabilities.updated": -1
                            }
                        },
                        prcntSmryObj.limitCond,
                        {
                            $project: {
                                "Illness": {$ifNull: ["$physicalDisabilities.physicaldisability", '']},
                                "Receiving Treatment": {$ifNull: ["$physicalDisabilities.receivingTreatment", '']},
                                "Type of Treatment": {$ifNull: ["$physicalDisabilities.typeOfTreatment", '']},
                                "Treatment Facility": {$ifNull: ["$physicalDisabilities.treatmentFacility", '']},
                                "Prescribed Medications": {$ifNull: ["$physicalDisabilities.hasPrescribedMedications", '']},
                                "PrescribedMedications": {
                                    $map: {
                                        input: "$physicalDisabilities.prescribedMedications",
                                        as: "prescribedMedication",
                                        in: {
                                            "Type": "$$prescribedMedication.type",
                                            "Dosage": "$$prescribedMedication.dosage"
                                        }
                                    }
                                },
                                "Medical Equipment Needs": {$ifNull: ["$physicalDisabilities.medicalEquipmentNeed", '']},
                                "Medical Equipment": {$ifNull: ["$physicalDisabilities.medicalEquipments", '']}
                            }
                        }
                    ]).exec(function (err, phyDisabltsDet) {
                        phyDisabltsInfo(err, {
                            order: 6,
                            heading: "Physical Disability",
                            physicalDisabilities: _.isEmpty(phyDisabltsDet) ? {} : phyDisabltsDet[0],
                            TH: ["Illness", "Receiving Treatment", "Type of Treatment", "Treatment Facility",  "Prescribed Medications", ["PrescribedMedications", "Type", "Dosage"], "Medical Equipment Needs", "Medical Equipment"]
                        });
                    });
                },
                mentalhealths: function (mentalHealthInfo) {
                    Participant.aggregate([
                        prcntSmryObj.matchCond,
                        {
                            $unwind: "$mentalhealths"

                        },
                        {
                            $sort: {
                                "mentalhealths.updated": -1
                            }
                        },
                        prcntSmryObj.limitCond,
                        {
                            $project: {
                                "Current Mental Health Issues": {$ifNull: ["$mentalhealths.isMentalHealthHistory", '']},
                                "Issues": {$ifNull: ["$mentalhealths.mentalHealthHistory", '']},
                                "Current Diagnoses": {$ifNull: ["$mentalhealths.diagnoses", '']},
                                "Receiving Treatment": {$ifNull: ["$mentalhealths.receivingTreatment", '']},
                                "Type": {$ifNull: ["$mentalhealths.typeOfTreatment", '']},
                                "Facility": {$ifNull: ["$mentalhealths.treatmentFacility", '']},
                                "Prescribed Medications": {$ifNull: ["$mentalhealths.hasPrescribedMedications", '']},
                                "PrescribedMedications": {
                                    $map: {
                                        input: "$mentalhealths.prescribedMedications",
                                        as: "prescribedMedication",
                                        in: {
                                            "Type": "$$prescribedMedication.type",
                                            "Dosage": "$$prescribedMedication.dosage"
                                        }
                                    }
                                },
                                "Coexisting Disorders": {$ifNull: ["$mentalhealths.iscoexistingDisorders", '']},
                                "Coexisting Disorders Notes": {$ifNull: ["$mentalhealths.coexistingDisorders", '']}
                            }
                        }
                    ]).exec(function (err, mentlHlthDet) {
                        mentalHealthInfo(err, {
                            order: 7,
                            heading: "Mental Health",
                            mentalhealths: _.isEmpty(mentlHlthDet) ? {} : mentlHlthDet[0],
                            TH: ["Current Mental Health Issues", "Issues", "Current Diagnoses", "Receiving Treatment", "Type", "Facility",  "Prescribed Medications", ["PrescribedMedications", "Type", "Dosage"], "Coexisting Disorders", "Coexisting Disorders Notes"]
                        });
                    });
                },
                substanceabuses: function (subtnceAbuseInfo) {
                    Participant.aggregate([
                        prcntSmryObj.matchCond,
                        {
                            $unwind: "$substanceabuses"

                        },
                        {
                            $sort: {
                                "substanceabuses.updated": -1
                            }
                        },
                        prcntSmryObj.limitCond,
                        {
                            $project: {
                                "Previous Dependence": {$ifNull: ["$substanceabuses.previousDependence", '']},
                                "Frequency of Use": {$ifNull: ["$substanceabuses.frequencyOfUsePerWeek", '']},
                                "Drug of Choice": {$ifNull: ["$substanceabuses.drugOfChoice", '']},
                                "Level of Dependence": {$ifNull: ["$substanceabuses.dependenceLevel", '']},
                                "Current Dependence": {$ifNull: ["$substanceabuses.currentDependence", '']},
                                "Receiving Treatment": {$ifNull: ["$substanceabuses.receivingTreatment", '']},
                                "Type": {$ifNull: ["$substanceabuses.treatmentType", '']},
                                treatmentFacility: {$ifNull: ["$substanceabuses.treatmentFacility", '']},
                                "DSM-V Dependence": {$ifNull: ["$substanceabuses.isDsmvDepdnce", '']},
                                "Code": {$ifNull: ["$substanceabuses.dsmvDepdnceCode", '']}
                            }
                        }
                    ]).exec(function (err, substnceAbseDet) {
                        subtnceAbuseInfo(err, {
                            order: 8,
                            heading: "Substance Use",
                            substanceabuses: _.isEmpty(substnceAbseDet) ? {} : substnceAbseDet[0],
                            TH: ["Previous Dependence", "Frequency of Use", "Drug of Choice", "Level of Dependence", "Current Dependence", "Receiving Treatment", "Type ", "DSM-V Dependence", "Code"]
                        });
                    });
                },
                assignments: function (assgmtInfo) {
                    Participant.aggregate([
                        prcntSmryObj.matchCond,
                        {
                            $unwind: "$assignments"

                        },
                        {
                            $sort: {
                                "assignments.updated": -1
                            }
                        },
                        prcntSmryObj.limitCond,
                        {
                            $lookup:
                                {
                                    "from": "initiatives",
                                    "localField": "assignments.initiativeID",
                                    "foreignField": "_id",
                                    "as": "initiativenew"
                                }
                        },
                        {
                            $unwind: {
                                "path": "$initiativenew",
                                "preserveNullAndEmptyArrays": true
                            }
                        },
                        {
                            $lookup:
                                {
                                    "from": "initiativelookups",
                                    "localField": "initiativenew.initiativename",
                                    "foreignField": "_id",
                                    "as": "initiativename"
                                }
                        },
                        {
                            $unwind: {
                                "path": "$initiativename",
                                "preserveNullAndEmptyArrays": true
                            }
                        },
                        {
                            $lookup:
                                {
                                    "from": "programnames",
                                    "localField": "initiativename.program",
                                    "foreignField": "_id",
                                    "as": "serviceType"
                                }
                        },
                        {
                            $unwind: {
                                "path": "$serviceType",
                                "preserveNullAndEmptyArrays": true
                            }
                        },
                        {
                            $lookup:
                                {
                                    "from": "suppliers",
                                    "localField": "initiativenew.supplier",
                                    "foreignField": "_id",
                                    "as": "suppliernew"
                                }
                        },
                        {
                            $unwind: {
                                "path": "$suppliernew",
                                "preserveNullAndEmptyArrays": true
                            }
                        },
                        {
                            $lookup: {
                                "from": "assignmentstatuses",
                                "localField": "assignments.status",
                                "foreignField": "_id",
                                "as": "status"
                            }
                        },
                        {
                            $unwind: "$status"
                        },
                        {
                            $lookup: {
                                "from": "assessmentfrequencies",
                                "localField": "assignments.frequency",
                                "foreignField": "_id",
                                "as": "frequency"
                            }
                        },
                        {
                            $unwind: {
                                "path": "$frequency",
                                "preserveNullAndEmptyArrays": true
                            }
                        },
                        {
                            $project: {
                                "Initiative": {$ifNull: ["$initiativename.initiative", '']},
                                "Partner": {$ifNull: ["$suppliernew.name", '']},
                                "Track": {$ifNull: ["$initiativenew.track", '']},
                                "Enrollment Date": {
                                    $ifNull: [{
                                        $dateToString: {
                                            format: "%m-%d-%Y",
                                            date: "$assignments.enrolldate"
                                        }
                                    }, '']
                                },
                                "Status": {$ifNull: ["$status.assignmentstatusDesc", '']},
                                "Review Frequency": {$ifNull: ["$frequency.assessmentfrequencyDesc", '']},
                                "Service Type": {$ifNull: ["$serviceType.programNameDesc", '']},
                            }
                        }
                    ]).exec(function (err, assgmt) {
                        assgmtInfo(err, {
                            order: 9,
                            heading: "Current Programming",
                            assignments: _.isEmpty(assgmt) ? {} : assgmt[0],
                            TH: ["Initiative", "Service Type", "Partner", "Track", "Enrollment Date", "Status", "Review Frequency"]
                        });
                    });
                }
            }, function (err, result) {
                if (err) {
                    logger.error("Error occurred during getPrcntProfileSmry for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    res.status(200).json(result);
                }
            });
        } else {
            res.status(404).json({"message": "ID_NOT_FOUND"});
        }
    },

    getPrcntPgmSmry: function (req, res) {

        if (req.params.participantID) {
            var clientID = req.session.clientID,
                prcntID = req.params.participantID;
            async.parallel({
                assignedInfo: function (assignedResult) {
                    async.waterfall([
                        function (assignedStatus) {
                            getAsgmtStatusID(clientID, 'Assigned', function (err, statusID) {
                                if (err) {
                                    assignedStatus(err, null);
                                } else {
                                    if (statusID._id) {
                                        assignedStatus(null, statusID)
                                    } else {
                                        assignedStatus('Not Available', null);
                                    }
                                }
                            })
                        },
                        function (statusID, asgmtDetailsByStatus) {
                            getPrcntAsgmtDetails(clientID, prcntID, statusID._id, function (err, asgmtDetails) {
                                if (err) {
                                    asgmtDetailsByStatus(err, null);
                                } else {
                                    if (!_.isEmpty(asgmtDetails)) {
                                        asgmtDetailsByStatus(null, statusID, asgmtDetails[0].assignments)
                                    } else {
                                        asgmtDetailsByStatus('Not Available', null);
                                    }
                                }
                            })
                        },
                        function (statusID, asgmtDetails, totalCost) {
                            generateORCondForMtch(asgmtDetails, function (orCondsAry) {
                                if (_.isEmpty(orCondsAry)) {
                                    totalCost('Not Available', null);
                                } else {
                                    calcTotCostOfAsgmts(clientID, orCondsAry, function (err, totCostAmt) {
                                        if (err) {
                                            totalCost(err, null);
                                        } else {
                                            totalCost(null, statusID, asgmtDetails, totCostAmt);
                                        }
                                    })
                                }
                            })
                        },
                        function (statusID, asgmtDetails, totCostAmt, latestAsgmtDoc) {
                            getLastestAsgmtDoc(clientID, prcntID, statusID._id, function (err, latestDoc) {
                                if (err) {
                                    latestAsgmtDoc(err, null);
                                } else {
                                    if (_.isEmpty(latestDoc)) {
                                        latestAsgmtDoc('Not Available', null);
                                    } else {
                                        latestAsgmtDoc(null, statusID, asgmtDetails, totCostAmt, latestDoc);
                                    }
                                }
                            })
                        },
                        function (statusID, asgmtDetails, totCostAmt, latestDoc, fresult) {
                            var assignedObj = {};
                            assignedObj.statusID = statusID._id;
                            assignedObj.status = statusID.assignmentstatusDesc;
                            assignedObj.asgmtDetails = asgmtDetails;
                            assignedObj.latestDoc = latestDoc;
                            assignedResult(null, {
                                order: 1,
                                heading: "Active Assignments",
                                assignedInfo: _.isEmpty(assignedObj.latestDoc) ? {} : assignedObj.latestDoc,
                                name: "assignedInfo",
                                TH: ['Initiative', 'Service Type', 'Partner', 'Track', 'Enrollment Date', 'Review Frequency', 'Is Continuous Program', 'Enrollment Cost Per Client', 'Start Date', 'End Date', 'No of Present', 'No of Absent', 'Description']
                            });
                        }
                    ], function (err) {
                        if (err === 'Not Available') {
                            assignedResult(null, {
                                order: 1,
                                heading: "Active Assignments",
                                assignedInfo: {},
                                name: "assignedInfo",
                                TH: ['Initiative', 'Service Type', 'Partner', 'Track', 'Enrollment Date', 'Review Frequency', 'Is Continuous Program', 'Enrollment Cost Per Client', 'Start Date', 'End Date', 'No of Present', 'No of Absent', 'Description']
                            });
                        } else {
                            logger.error("Error occurred during getPrcntPgmSmry - assigned for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            assignedResult(err, null);
                        }
                    });
                },
                completedInfo: function (completedResult) {
                    async.waterfall([
                        function (assignedStatus) {
                            getAsgmtStatusID(clientID, 'Completed', function (err, statusID) {
                                if (err) {
                                    assignedStatus(err, null);
                                } else {
                                    if (statusID._id) {
                                        assignedStatus(null, statusID)
                                    } else {
                                        assignedStatus('Not Available', null);
                                    }
                                }
                            })
                        },
                        function (statusID, asgmtDetailsByStatus) {
                            getPrcntAsgmtDetails(clientID, prcntID, statusID._id, function (err, asgmtDetails) {
                                if (err) {
                                    asgmtDetailsByStatus(err, null);
                                } else {
                                    if (!_.isEmpty(asgmtDetails)) {
                                        asgmtDetailsByStatus(null, statusID, asgmtDetails[0].assignments)
                                    } else {
                                        asgmtDetailsByStatus('Not Available', null);
                                    }
                                }
                            })
                        },
                        function (statusID, asgmtDetails, totalCost) {
                            generateORCondForMtch(asgmtDetails, function (orCondsAry) {
                                if (_.isEmpty(orCondsAry)) {
                                    totalCost('Not Available', null);
                                } else {
                                    calcTotCostOfAsgmts(clientID, orCondsAry, function (err, totCostAmt) {
                                        if (err) {
                                            totalCost(err, null);
                                        } else {
                                            totalCost(null, statusID, asgmtDetails, totCostAmt);
                                        }
                                    })
                                }
                            })
                        },
                        function (statusID, asgmtDetails, totCostAmt, latestAsgmtDoc) {
                            getLastestAsgmtDoc(clientID, prcntID, statusID._id, function (err, latestDoc) {
                                if (err) {
                                    latestAsgmtDoc(err, null);
                                } else {
                                    if (_.isEmpty(latestDoc)) {
                                        latestAsgmtDoc('Not Available', null);
                                    } else {
                                        latestAsgmtDoc(null, statusID, asgmtDetails, totCostAmt, latestDoc);
                                    }
                                }
                            })
                        },
                        function (statusID, asgmtDetails, totCostAmt, latestDoc, fresult) {
                            var cmpltedObj = {};
                            cmpltedObj.statusID = statusID._id;
                            cmpltedObj.status = statusID.assignmentstatusDesc;
                            cmpltedObj.asgmtDetails = latestDoc;
                            completedResult(null, {
                                order: 2,
                                heading: "Completed Assignments",
                                name: "completedInfo",
                                completedInfo: _.isEmpty(cmpltedObj.asgmtDetails) ? {} : cmpltedObj.asgmtDetails,
                                TH: ['Initiative', 'Service Type', 'Partner', 'Track', 'Enrollment Date', 'Review Frequency', 'Is Continuous Program', 'Enrollment Cost Per Client', 'Start Date', 'End Date', 'Completion Date']
                            });
                        }
                    ], function (err) {
                        if (err === 'Not Available') {
                            completedResult(null, {
                                order: 2,
                                heading: "Completed Assignments",
                                name: "completedInfo",
                                completedInfo: {},
                                TH: ['Initiative', 'Service Type', 'Partner', 'Track', 'Enrollment Date', 'Review Frequency', 'Is Continuous Program', 'Enrollment Cost Per Client', 'Start Date', 'End Date', 'Completion Date']
                            });
                        } else {
                            logger.error("Error occurred during getPrcntPgmSmry - completed for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            completedResult(err, null);
                        }
                    });
                },
                droppedInfo: function (droppedResult) {
                    async.waterfall([
                        function (assignedStatus) {
                            getAsgmtStatusID(clientID, 'Dropped', function (err, statusID) {
                                if (err) {
                                    assignedStatus(err, null);
                                } else {
                                    if (statusID._id) {
                                        assignedStatus(null, statusID)
                                    } else {
                                        assignedStatus('Not Available', null);
                                    }
                                }
                            })
                        },
                        function (statusID, asgmtDetailsByStatus) {
                            getPrcntAsgmtDetails(clientID, prcntID, statusID._id, function (err, asgmtDetails) {
                                if (err) {
                                    asgmtDetailsByStatus(err, null);
                                } else {
                                    if (!_.isEmpty(asgmtDetails)) {
                                        asgmtDetailsByStatus(null, statusID, asgmtDetails[0].assignments)
                                    } else {
                                        asgmtDetailsByStatus('Not Available', null);
                                    }
                                }
                            })
                        },
                        function (statusID, asgmtDetails, totalCost) {
                            generateORCondForMtch(asgmtDetails, function (orCondsAry) {
                                if (_.isEmpty(orCondsAry)) {
                                    totalCost('Not Available', null);
                                } else {
                                    calcTotCostOfAsgmts(clientID, orCondsAry, function (err, totCostAmt) {
                                        if (err) {
                                            totalCost(err, null);
                                        } else {
                                            totalCost(null, statusID, asgmtDetails, totCostAmt);
                                        }
                                    })
                                }
                            })
                        },
                        function (statusID, asgmtDetails, totCostAmt, latestAsgmtDoc) {
                            getLastestAsgmtDoc(clientID, prcntID, statusID._id, function (err, latestDoc) {
                                if (err) {
                                    latestAsgmtDoc(err, null);
                                } else {
                                    if (_.isEmpty(latestDoc)) {
                                        latestAsgmtDoc('Not Available', null);
                                    } else {
                                        latestAsgmtDoc(null, statusID, asgmtDetails, totCostAmt, latestDoc);
                                    }
                                }
                            })
                        },
                        function (statusID, asgmtDetails, totCostAmt, latestDoc, initDetail, fresult) {
                            var drppedObj = {};
                            drppedObj.statusID = statusID._id;
                            drppedObj.status = statusID.assignmentstatusDesc;
                            drppedObj.asgmtDetails = latestDoc;
                            droppedResult(null, {
                                order: 3,
                                heading: "Dropped Assignments",
                                name: "droppedInfo",
                                droppedInfo: _.isEmpty(drppedObj.asgmtDetails) ? {} : drppedObj.asgmtDetails,
                                TH: ['Initiative', 'Service Type', 'Partner', 'Track', 'Enrollment Date', 'Review Frequency', 'Is Continuous Program', 'Enrollment Cost Per Client', 'Start Date', 'End Date', 'Disenroll Date', 'Disenrollment Reason']
                            });
                        }
                    ], function (err) {
                        if (err === 'Not Available') {
                            droppedResult(null, {
                                order: 3,
                                heading: "Dropped Assignments",
                                name: "droppedInfo",
                                droppedInfo: {},
                                TH: ['Initiative', 'Service Type', 'Partner', 'Track', 'Enrollment Date', 'Review Frequency', 'Is Continuous Program', 'Enrollment Cost Per Client', 'Start Date', 'End Date', 'Disenroll Date', 'Disenrollment Reason']
                            });
                        } else {
                            logger.error("Error occurred during getPrcntPgmSmry - dropped for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            droppedResult(err, null);
                        }
                    });
                }
            }, function (err, result) {
                if (err) {
                    logger.error("Error occurred in getPrcntPgmSmry for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    res.status(400).json({"message": "Something went wrong."});
                } else {
                    res.status(200).json({
                        result,
                        style: "withoutcolor",
                        heading: "Programming",
                    });
                }
            });
        }
    },

    getPrcntRefrlHstry: function (req, res) {

        Referral.aggregate([
            {
                $project: {
                    initiatives: 1,
                    services: 1,
                    suppliers: 1,
                    created: 1,
                    updated: 1,
                    date: 1,
                    notes: 1,
                    participants: {
                        $filter: {
                            input: "$participants",
                            as: "participant",
                            cond: {$eq: ["$$participant", mongoose.Types.ObjectId(req.params.participantID)]}
                        }
                    }
                }
            },
            {
                $match: {
                    "participants": {$ne: []}
                }
            },
            {
                $unwind: {
                    "path": "$initiatives",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from": "initiatives",
                    "localField": "initiatives",
                    "foreignField": "_id",
                    "as": "initiative"
                }
            },
            {
                $unwind: {
                    "path": "$initiative",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $group: {
                    "_id": "$_id",
                    "initiatives": {
                        "$push": {
                            "_id": "$initiative._id",
                            "initiativename": "$initiative.initiativename",
                            "track": "$initiative.track"
                        }
                    },
                    "services": {"$first": "$services"},
                    "notes": {"$first": "$notes"},
                    "participants": {"$first": "$participants"},
                    "suppliers": {"$first": "$suppliers"},
                    "date": {"$first": "$date"},
                    "created": {"$first": "$created"},
                    "updated": {"$first": "$updated"}
                }
            },
            {
                $unwind: {
                    "path": "$initiatives",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from": "initiativelookups",
                    "localField": "initiatives.initiativename",
                    "foreignField": "_id",
                    "as": "initiativelookup"
                }
            },
            {
                $unwind: {
                    "path": "$initiativelookup",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $group: {
                    "_id": "$_id",
                    "initiatives": {
                        "$push": {
                            "_id": "$initiatives._id",
                            "initiative": {"$concat": ["$initiativelookup.initiative", "(", "$initiatives.track", ")"]}
                        }
                    },
                    "services": {"$first": "$services"},
                    "notes": {"$first": "$notes"},
                    "participants": {"$first": "$participants"},
                    "suppliers": {"$first": "$suppliers"},
                    "date": {"$first": "$date"},
                    "created": {"$first": "$created"},
                    "updated": {"$first": "$updated"}
                }
            },
            {
                $unwind: "$suppliers"
            },
            {
                $lookup: {
                    "from": "suppliers",
                    "localField": "suppliers",
                    "foreignField": "_id",
                    "as": "supplier"
                }
            },
            {
                $unwind: "$supplier"
            },
            {
                $group: {
                    "_id": "$_id",
                    "initiatives": {"$first": "$initiatives"},
                    "services": {"$first": "$services"},
                    "notes": {"$first": "$notes"},
                    "participants": {"$first": "$participants"},
                    "suppliers": {"$push": {"_id": "$supplier._id", "name": "$supplier.name"}},
                    "date": {"$first": "$date"},
                    "created": {"$first": "$created"},
                    "updated": {"$first": "$updated"},
                }
            },
            {
                $unwind: {
                    "path": "$services",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from": "programnames",
                    "localField": "services",
                    "foreignField": "_id",
                    "as": "service"
                }
            },
            {
                $unwind: {
                    "path": "$service",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $group: {
                    "_id": "$_id",
                    "initiatives": {"$first": "$initiatives.initiative"},
                    "services": {"$push": "$service.programNameDesc"},
                    "notes": {"$first": "$notes"},
                    "participants": {"$first": "$participants"},
                    "suppliers": {"$first": "$suppliers.name"},
                    "date": {"$first": "$date"},
                    "created": {"$first": "$created"},
                    "updated": {"$first": "$updated"}
                }
            },
            {
                $sort: {
                    "updated": -1
                }
            },
            {
                $project: {
                    "Initiative(s)": "$initiatives",
                    "Service type(s)": "$services",
                    "Email Message": "$notes",
                    "Partner(s)": "$suppliers",
                    "Referral Date": {$dateToString: {format: "%m-%d-%Y", date: "$date"}},
                }
            }
        ]).exec(function (err, referral) {
            if (err) {
                logger.error("Error at getPrcntRefrlHstry for clientID " + req.session.clientID + " userID " + req.session.userID + " ReferralID " + req.params.referralID + " stack " + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json({
                    heading: "Referral History",
                    style: "withoutcolor",
                    name: "referral",
                    referral,
                    TH: ['Referral Date', 'Partner(s)', 'Service type(s)', 'Initiative(s)', 'Email Message']
                });
            }
        });
    },

    getPrcntCaseNotesLog: function (req, res) {
        if (req.params.participantID) {
            Participant.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.session.clientID),
                        "_id": mongoose.Types.ObjectId(req.params.participantID)
                    }
                },
                {
                    $lookup: {
                        "from": "attendances",
                        "localField": "_id",
                        "foreignField": "participant",
                        "as": "attendanceDetail"
                    }
                },
                {
                    $project: {
                        attendanceDetail: {
                            "$map": {
                                "input": "$attendanceDetail",
                                "as": "attdnce",
                                "in": {
                                    _id: "$$attdnce._id",
                                    created: "$$attdnce.created",
                                    date: "$$attdnce.created",
                                    updated: "$$attdnce.updated",
                                    initiative: "$$attdnce.initiative",
                                    supplier: "$$attdnce.supplier",
                                    track: "$$attdnce.track",
                                    log: "$$attdnce.log",
                                    type: {$literal: "Attendance"},
                                    reviewedBy: "$$attdnce.updatedBy"
                                }
                            }
                        },
                        caseMgntReviews: {
                            "$map": {
                                "input": "$caseMgntReviews",
                                "as": "el",
                                "in": {
                                    _id: "$$el._id",
                                    created: "$$el.created",
                                    updated: "$$el.updated",
                                    date: {$cond: [{$and: [{$ne: ["$$el.date", '']}, {$ne: ["$$el.date", null]}]}, "$$el.date", "$$el.created"]},
                                    notes: "$$el.meetingNotes",
                                    type: {$literal: "Client Contact"},
                                    reviewedBy: "$$el.reviewedBy"

                                }
                            }
                        },
                        custodyreviews: {
                            _id: 1,
                            created: 1,
                            updated: 1,
                            date: 1,
                            notes: 1,
                            type: {$literal: "Custody Review"},
                            reviewedBy: 1
                        },
                        programreviews: {
                            _id: 1,
                            created: 1,
                            updated: 1,
                            date: 1,
                            notes: 1,
                            type: {$literal: "Program Update"},
                            reviewedBy: 1
                        }
                    }
                },
                {
                    $project: {
                        caseNotesLog: {$concatArrays: ["$caseMgntReviews", "$custodyreviews", "$attendanceDetail", "$programreviews"]}
                    }
                },
                {
                    $unwind: "$caseNotesLog"
                },
                {
                    $project: {
                        _id: 1,
                        caseNotesLog: {
                            _id: 1,
                            created: 1,
                            updated: 1,
                            date: 1,
                            notes: 1,
                            type: 1,
                            log: {
                                $filter: {
                                    input: "$caseNotesLog.log",
                                    as: "item",
                                    cond: {$ne: ["$$item.caseNotes", '']}
                                }
                            },
                            reviewedBy: 1
                        }
                    }
                },
                {
                    $match: {
                        $or: [{$and: [{"caseNotesLog.type": "Attendance"}, {"caseNotesLog.log": {$ne: []}}]}, {$and: [{"caseNotesLog.notes": {$exists: true}}, {"caseNotesLog.notes": {$ne: ''}}]}]
                    }
                },
                {
                    $lookup: {
                        "from": "users",
                        "localField": "caseNotesLog.reviewedBy",
                        "foreignField": "_id",
                        "as": "updatedBy"
                    }
                },
                {
                    $unwind: {
                        "path": "$updatedBy",
                        "preserveNullAndEmptyArrays": true
                    }
                },
                {
                    $project: {
                        updated: "$caseNotesLog.updated",
                        "Date": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$caseNotesLog.date"
                                }
                            }, {$dateToString: {format: "%m-%d-%Y", date: "$caseNotesLog.created"}}]
                        },
                        "Type": {$ifNull: ["$caseNotesLog.type", '']},
                        "Reviewer": {$ifNull: [{$concat: ["$updatedBy.firstName", " ", "$updatedBy.lastName"]}, '']},
                        "Case Notes": {$ifNull: ["$caseNotesLog.notes", '']},
                        "id": "$caseNotesLog._id"
                    }
                },
                {
                    $sort: {
                        "updated": -1
                    }
                },
                {
                    $group: {
                        "_id": "$id",
                        "Date": {"$first": "$Date"},
                        "Type": {"$first": "$Type"},
                        "Reviewer": {"$push": "$Reviewer"},
                        "Case Notes": {"$first": "$Case Notes"}
                    }
                }
            ]).exec(function (err, caseNotesLog) {
                if (err) {
                    logger.error('Error during getPrcntCaseNotesLog for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                    res.status(400).json({message: 'Something went wrong'});
                } else {
                    res.status(200).json({
                        heading: "Case Notes Log",
                        style: "withoutcolor",
                        name: "caseNotesLog",
                        caseNotesLog,
                        TH: ['Date', 'Type', 'Reviewer', 'Case Notes']
                    });
                }
            })
        } else {
            res.status(400).json({message: 'ID_NOT_FOUND'});
        }
    },

    getPrcntCntctAndRvwLog: function (req, res) {
        if (req.params.participantID) {
            Participant.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.session.clientID),
                        "_id": mongoose.Types.ObjectId(req.params.participantID)
                    }
                },
                {
                    $project: {
                        caseMgntReviews: {
                            created: 1,
                            updated: 1,
                            date: 1,
                            notes: "$meetingNotes",
                            reviewedBy: 1,
                            timeSpent: 1,
                            topic: 1,
                            type: {$literal: "Client Contact"}
                        },
                        custodyreviews: {
                            created: 1,
                            updated: 1,
                            date: 1,
                            notes: 1,
                            reviewedBy: 1,
                            timeSpent: 1,
                            topic: 1,
                            type: {$literal: "Custody Review"}
                        },
                        programreviews: {
                            created: 1,
                            updated: 1,
                            date: 1,
                            notes: 1,
                            reviewedBy: 1,
                            timeSpent: 1,
                            topic: 1,
                            type: {$literal: "Program Update"}
                        }
                    }
                },
                {
                    $project: {
                        cntctRvwLog: {$concatArrays: ["$caseMgntReviews", "$custodyreviews", "$programreviews"]}
                    }
                },
                {
                    $unwind: "$cntctRvwLog"
                },
                {
                    $lookup: {
                        "from": "users",
                        "localField": "cntctRvwLog.reviewedBy",
                        "foreignField": "_id",
                        "as": "cntctRvwLog.reviewedBy"
                    }
                },
                {
                    $unwind: {
                        "path": "$cntctRvwLog.reviewedBy",
                        "preserveNullAndEmptyArrays": true
                    }
                },
                {
                    $sort: {
                        "cntctRvwLog.updated": -1
                    }
                },
                {
                    $project: {
                        created: "$cntctRvwLog.created",
                        updated: "$cntctRvwLog.updated",
                        "Date Of Contact/ Review": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$cntctRvwLog.date"
                                }
                            }, {$dateToString: {format: "%m-%d-%Y", date: "$cntctRvwLog.created"}}]
                        },
                        notes: "$cntctRvwLog.notes",
                        "Time Spent With Client": {$ifNull: ["$cntctRvwLog.timeSpent", '']},
                        "Review Topic": {$ifNull: ["$cntctRvwLog.topic", '']},
                        "Type": {$ifNull: ["$cntctRvwLog.type", '']},
                        "Reviewer": {$concat: ["$cntctRvwLog.reviewedBy.firstName", " ", "$cntctRvwLog.reviewedBy.lastName"]}
                    }
                }
            ]).exec(function (err, contctAndREviews) {
                if (err) {
                    logger.error('Error during getPrcntCntctAndRvwLog for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                    res.status(400).json({message: 'Something went wrong'});
                } else {
                    res.status(200).json({
                        contctAndREviews,
                        style: "withoutcolor",
                        heading: "Contacts & Reviews Log",
                        name: "contctAndREviews",
                        TH: ['Date Of Contact/ Review', 'Type', 'Review Topic', 'Time Spent With Client', 'Reviewer']
                    });
                }
            })
        } else {
            res.status(400).json({message: 'ID_NOT_FOUND'});
        }
    },

    getPrcntClntInvstmnt: function (req, res) {

        if (req.params.participantID) {
            async.waterfall([
                function (asgmtDetails) {
                    Participant.aggregate([
                        {
                            $match: {
                                "clientID": mongoose.Types.ObjectId(req.session.clientID),
                                "_id": mongoose.Types.ObjectId(req.params.participantID)
                            }
                        },
                        {
                            $unwind: "$assignments"
                        },
                        {
                            $project: {
                                initiativeID: "$assignments.initiativeID"
                            }
                        }
                    ]).exec(function (err, asgmtInfo) {
                        if (err) {
                            asgmtDetails(err, null);
                        } else {
                            asgmtDetails(null, asgmtInfo);
                        }
                    })
                },
                function (asgmtInfo, initiativeCostDetails) {
                    if (_.isEmpty(asgmtInfo)) {
                        initiativeCostDetails(null, 0);
                    } else {
                        generateORCondForMtch(asgmtInfo, function (orCondsAry) {
                            if (_.isEmpty(orCondsAry)) {
                                initiativeCostDetails(null, 0);
                            } else {
                                calcTotCostOfAsgmts(mongoose.Types.ObjectId(req.session.clientID), orCondsAry, function (err, asgmtCost) {
                                    if (err) {
                                        initiativeCostDetails(err, null);
                                    } else {
                                        initiativeCostDetails(null, asgmtCost);
                                    }
                                })
                            }
                        })
                    }
                },
                function (asgmtCost, clntCnctDetails) {
                    Participant.aggregate([
                        {
                            $match: {
                                "clientID": mongoose.Types.ObjectId(req.session.clientID),
                                "_id": mongoose.Types.ObjectId(req.params.participantID)
                            }
                        },
                        {
                            $project: {
                                caseMgntReviews:1,
                                custodyreviews:1,
                                programreviews:1
                            }
                        },
                        {
                            $project: {
                                contactAndReviews: {$concatArrays: ["$caseMgntReviews", "$custodyreviews", "$programreviews"]}
                            }
                        },
                        {
                            $unwind: "$contactAndReviews"
                        },
                        {
                            $group: {
                                _id: "$_id",
                                clntCnctCost: {$sum: "$contactAndReviews.additionalCost"}
                            }
                        }
                    ]).exec(function (err, clntCnctCost) {
                        if (err) {
                            clntCnctDetails(err, null);
                        } else {
                            var totCost = {};
                            if (!_.isEmpty(clntCnctCost)) {
                                totCost = {
                                    asgmtCosts: asgmtCost,
                                    clntCnctCosts: clntCnctCost[0].clntCnctCost,
                                    totInvestments: asgmtCost + clntCnctCost[0].clntCnctCost
                                };
                                clntCnctDetails(null, totCost);
                            } else {
                                totCost = {
                                    asgmtCosts: asgmtCost,
                                    clntCnctCosts: 0,
                                    totInvestments: asgmtCost + 0
                                };
                                clntCnctDetails(null, totCost);
                            }
                        }
                    })
                }
            ], function (err, result) {
                if (err) {
                    logger.error("Error occurred during getPrcntClntInvstmnt for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    res.status(200).json(result);
                }
            });
        } else {
            res.status(400).json({message: 'ID_NOT_FOUND'});
        }
    },
    getClntInvstmt: function (req, res) {
        async.parallel({
            prgmAssignments: function(ass) {
                getAsgmts(req, function (err, assignments) {
                    ass(null,{
                        order: 1,
                        assignments,
                        heading:'From Program Assignments',
                        name:"assignments",
                        TH: ["Initiative", "Service", "Track", "Enrollment Date", "Start Date", "End Date", "Enrollment Cost per Client", "Additional Cost per Client"]
                    })
                })
            },
            addContactReviews: function(reviews) {
                addContAndReviews(req, function (err, participants) {
                    reviews(null, {
                        order: 2,
                        participants,
                        heading: 'From Additional Contacts & Reviews',
                        name: "participants",
                        TH: ["Date", "Review Topic","Category", "Reviewer", "Cost"]
                    })
                })
            },
            clntContribution: function (contribution) {
                addConReviews(req, function (err, clntCon) {
                    clntCon = clntCon.contributions;
                    contribution(null, {
                        order: 3,
                        clntCon,
                        heading: 'Total Client Contributions',
                        name: "clntCon",
                        TH: ["Expenses", "Amount","Paid Date"]
                    })
                })
            },
            netInvesment: function (invesment) {
                netInvesment(req, function (err, netInves) {
                    invesment(null, {
                        order: 4,
                        netInves,
                        style: "rightalign",
                        heading: 'Net Investment',
                        name: "netInves",
                        TH: []
                    });
                })
            }
        }, function (err, result) {
            if (err) {
                logger.error("Error occurred during getClntInvstmt for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " and participantID- " + req.params.participantID + " Stack" + JSON.stringify(err));
                return res.status(400).send({message: errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json({
                    result,
                    style: "withoutcolor",
                    heading: "Client invesment",
                });
            }
        });
    },
    getAsgmtsForClntInvstmt: function (req, res) {
        getAsgmts(req, function (err, assignments) {
            if (err) {
                logger.error("Error occurred during getAsgmts for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " and participantID- " + req.params.participantID + " Stack" + JSON.stringify(err));
                return res.status(400).send({message: errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json(assignments);
            }
        })
    },
    getAdditionalForCntandRevws: function (req, res) {
        addContAndReviews(req, function (err, participants) {
            if (err) {
                logger.error("Error occurred during getAsgmts for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " and participantID- " + req.params.participantID + " Stack" + JSON.stringify(err));
                return res.status(400).send({message: errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json(participants);
            }
        })
    },
    getParticipantExpenses: function (req, res) {
        addConReviews(req, function (err, conReviews) {
            if (err) {
                logger.error("Error occurred during addConReviews for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({message: errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json(conReviews);
            }
        })
    },

    getNetInvestment: function (req, res) {
        netInvesment(req, function (err, invesment) {
            if (err) {
                logger.error("Error occurred during netInvesment for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({message: errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json(invesment);
            }
        })
    },

    getDocumentsLib: function (req, res) {
        if (req.params.participantID) {
            DocumentMapping.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.session.clientID),
                        "participantID": mongoose.Types.ObjectId(req.params.participantID)
                    }
                },
                {
                    $lookup: {
                        "from": "users",
                        "localField": "createdBy",
                        "foreignField": "_id",
                        "as": "uploadedBy"
                    }
                },
                {
                    $unwind: "$uploadedBy"
                },
                {
                    $sort: {
                        created: -1
                    }
                },
                {
                    $project: {
                        "Upload Date": {$ifNull: [{$dateToString: {format: "%m-%d-%Y", date: "$created"}}, '']},
                        "Document Name": {$ifNull: ["$originFileName", '']},
                        "File Name": {$ifNull: ["$fileName", '']},
                        "Category": {$ifNull: ["$category", '']},
                        "Uploaded By": {$ifNull: [{$concat: ["$uploadedBy.firstName", " ", "$uploadedBy.lastName"]}, '']}
                    }
                }
            ]).exec(function (err, documents) {
                if (err) {
                    logger.error('Error during getDocumentsLib for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                    res.status(400).json({message: 'Something went wrong'});
                } else {
                    res.status(200).json({
                        documents,
                        style: "withoutcolor",
                        heading: "Client Document Library",
                        name: "documents",
                        TH: ['File Name', 'Document Name', 'Category', 'Upload Date', 'Uploaded By']
                    });
                }
            })
        } else {
            res.status(400).json({message: 'ID_NOT_FOUND'});
        }
    },

    getAssessmentsHistory: function (req, res) {
        if (req.params.participantID) {
            Participant.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.session.clientID),
                        "_id": mongoose.Types.ObjectId(req.params.participantID)
                    }
                },
                {
                    $project: {
                        _id: 1,
                        assessments: {
                            _id: 1,
                            updated: 1,
                            type: 1,
                            status: 1,
                            archive: 1
                        }
                    }
                },
                {
                    $lookup: {
                        from: "finalmeasures",
                        localField: "_id",
                        foreignField: "participantID",
                        as: "finalMeasures"
                    }
                },
                {
                    $unwind: {
                        path: "$finalMeasures",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $unwind: {
                        path: "$finalMeasures.finalMeasures",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $group: {
                        _id: "$_id",
                        assessment: {"$first": "$assessments"},
                        finalMeasures: {
                            $push: {
                                type: "$finalMeasures.type",
                                _id: "$finalMeasures.finalMeasures._id",
                                created: "$finalMeasures.finalMeasures.created",
                                updated: "$finalMeasures.finalMeasures.updated",
                                status: "$finalMeasures.finalMeasures.status",
                                archive: "$finalMeasures.finalMeasures.archive"
                            }
                        }
                    }
                },
                {
                    $project: {
                        _id: 1,
                        assessments: {$concatArrays: ["$assessment", "$finalMeasures"]}
                    }
                },
                {
                    $unwind: {
                        path: "$assessments",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $match: {
                        assessments: {$ne: {}}
                    }
                },
                {
                    $project: {
                        "Assessment Type": "$assessments.type",
                        "Status": "$assessments.status",
                        "Archive": "$assessments.archive",
                        "assessmentID": "$assessments._id",
                        "Updated On": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$assessments.updated"
                                }
                            }, '']
                        }
                    }
                }
            ]).exec(function (err, assessmentHistory) {
                if (err) {
                    logger.error('Error during getDocumentsLib for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                    res.status(400).json({message: 'Something went wrong'});
                } else {
                    res.status(200).json({
                        assessmentHistory,
                        style: "withoutcolor",
                        heading: "Client Assessment History ",
                        name: "assessmentHistory",
                        TH: ["Assessment Type", "Status", "Updated On", "Archive"]
                    });
                }
            })
        } else {
            res.status(400).json({message: 'ID_NOT_FOUND'});
        }
    },
    getAdhocHistory: function (req, res) {
        if (req.params.participantID) {
            AdhocServices.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.session.clientID)
                        // "_id": mongoose.Types.ObjectId(req.params.participantID)
                    }
                },
                {
                    $lookup: {
                        "from": "participants",
                        "localField": "participantID",
                        "foreignField": "_id",
                        "as": "participant"
                    }
                },
                {
                    $unwind: {
                        "path": "$participantID"
                    }
                },
                {
                    $match: {
                        "participantID": mongoose.Types.ObjectId(req.params.participantID),
                    }
                },
                {
                    $lookup: {
                        "from": "adhocservicetypes",
                        "localField": "services",
                        "foreignField": "_id",
                        "as": "service"
                    }
                },
                {
                    $unwind: {
                        path: "$service",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        "from": "regions",
                        "localField": "serviceRegions",
                        "foreignField": "_id",
                        "as": "region"
                    }
                },
                {
                    $unwind: {
                        path: "$region",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $group: {
                        _id: "$_id",
                        // participantID: {"$first":"$participant._id"},
                        "Adhoc Service": {"$first": "$service.serviceType"},
                        // startTime:{"$first":"$startTime"},
                        // endTime:{"$first":"$endTime"},
                        // 'Service Date':{"$addToSet":"$region.regionDesc"},
                        'Service Date': {"$first": {$dateToString: {format: "%m-%d-%Y", date: "$serviceIssueDate"}}},
                        'Cost Type': {"$first": "$allCosts.costType"},
                        'Cost': {"$first": "$allCosts.cost"},
                        'AllCost': {"$first": "$allCosts"},
                        /*'Cost Type': {"$first": "$allCosts"},
                        'Cost': {"$first": "$allCosts"},*/
                        'Total Cost': {"$first": "$totalCost"},
                    },
                }
            ]).exec(function (err, adhoc) {
                if (err) {
                    logger.error('Error during getAdhocHistory for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                    res.status(400).json({message: 'Something went wrong'});
                } else {
                    res.status(200).json({
                        adhoc,
                        style: "withoutcolor",
                        heading: "Adhoc History",
                        name: "adhoc",
                        TH: ['Adhoc Service', 'Service Date', 'Cost Type', 'Cost', 'Total Cost']
                    });
                }
            })
        } else {
            res.status(400).json({message: 'ID_NOT_FOUND'});
        }
    }
}

function getPrcntAsgmtDetails(clientID, prcntID, statusID, callback) {
    Participant.aggregate([
        {
            $match: {
                "clientID": mongoose.Types.ObjectId(clientID),
                "_id": mongoose.Types.ObjectId(prcntID)
            }
        },
        {
            $project: {
                assignments: {
                    $filter: {
                        input: "$assignments",
                        as: "assignments",
                        cond: { $eq: [ "$$assignments.status", mongoose.Types.ObjectId(statusID) ] }
                    }
                }
            }
        }
    ]).exec( function (err, assignmentsDetail) {
        if(err){
            callback(err,null);
        } else {
            callback(null, assignmentsDetail);
        }
    });
}

function getAsgmtStatusID(clientID, asgmtStatus, callback) {
    AssignmentStatus.findOne({clientID:mongoose.Types.ObjectId(clientID),assignmentstatusDesc:asgmtStatus}, function(err,statusInfo){
        if(_.isEmpty(statusInfo)){
            callback(err,null);
        } else {
            callback(null,statusInfo);
        }
    })
}

function generateORCondForMtch(mcond, callback) {
    var manyCond = [];
    _.forEach(mcond, function (status) {
        var temp = {};
        temp = {
            /*"initiativename": mongoose.Types.ObjectId(status.initiative),
            "supplier": mongoose.Types.ObjectId(status.supplier),
            "track": status.track*/
            "_id": mongoose.Types.ObjectId(status.initiativeID)
        };
        manyCond.push(temp)
    });
    callback(manyCond);
}

function calcTotCostOfAsgmts(clientID, initiativeCond, callback) {

    Initiative.aggregate([
        {
            $match: {$or: initiativeCond}
        },
        {
            $group: {
                _id: "$clientID",
                initiativeDetails: {
                    $push: {
                        initiative: "$initiativename",
                        supplier: "$supplier",
                        track: "$track"
                    }
                },
                totCost: { $sum:{$add:["$cost",{$ifNull: ["$additionalCost.amount", 0]}]}}
            }
        }
    ]).exec(function (err, cost) {
        if(err){
            callback(err, null);
        } else {
            var tcost = 0;
            if(!_.isEmpty(cost)){
                tcost = cost[0].totCost;
            }
            callback(null, tcost);
        }
    })
}

/*function getLastestAsgmtDoc( clientID, prcntID,statusID, callback) {

    Participant.aggregate([
        {
            $match: {
                "clientID": mongoose.Types.ObjectId(clientID),
                "_id": mongoose.Types.ObjectId(prcntID)
            }
        },
        {
            $unwind: "$assignments"
        },
        {
            $match: {
                "assignments.status": mongoose.Types.ObjectId(statusID)
            }
        },
        {
            $sort: {
                "assignments.updated": -1
            }
        },
        {
            $limit: 1
        },
        {
            $lookup: {
                "from" : "initiatives",
                "localField" : "assignments.initiativeID",
                "foreignField" : "_id",
                "as" : "assignments.initiative"
            }
        },
        {
            $unwind: "$assignments.initiative"
        },
        {
            $lookup: {
                "from" : "initiativelookups",
                "localField" : "assignments.initiative.initiativename",
                "foreignField" : "_id",
                "as" : "initiativenew"
            }
        },
        {
            $unwind: "$initiativenew"
        },
        {
            $lookup: {
                "from" : "suppliers",
                "localField" : "assignments.initiative.supplier",
                "foreignField" : "_id",
                "as" : "supplier"
            }
        },
        {
            $unwind: "$supplier"
        },
        {
            $lookup: {
                "from" : "programnames",
                "localField" : "initiativenew.program",
                "foreignField" : "_id",
                "as" : "program"
            }
        },
        {
            $unwind: "$program"
        },
        {
            $lookup: {
                "from" : "assessmentfrequencies",
                "localField" : "assignments.frequency",
                "foreignField" : "_id",
                "as" : "assessmentfrequency"
            }
        },
        {
            $unwind: {
                path: "$assessmentfrequency",
                preserveNullAndEmptyArrays: true
            }
        },
        {
            $project: {
                initiative: "$initiativenew.initiative",
                initiativeID: "$assignments.initiativeID",
                srvceType: "$program.programNameDesc",
                supplierID: "$supplier._id",
                supplier: "$supplier.name",
                track: "$assignments.initiative.track",
                enrollmtDate: { $dateToString: { format: "%m-%d-%Y", date: "$assignments.enrolldate" } },
                frequency: "$assessmentfrequency.assessmentfrequencyDesc",
                description: "$assignments.description",
                disenrollreason: "$assignments.disenrollreason"
            }
        }
    ]).exec(function (err, asgmtDoc) {
        if(err){
            callback(err, null);
        } else {
            var asgmtDocObj = {};
            if(_.isEmpty(asgmtDoc)){
                callback(null, asgmtDocObj);
            } else {
                asgmtDocObj = asgmtDoc;
                callback(null, asgmtDocObj);
            }
        }
    })
}*/

//Latest Doc
function getLastestAsgmtDoc( clientID, prcntID,statusID, callback) {

    Participant.aggregate([
        {
            $match: {
                "clientID": mongoose.Types.ObjectId(clientID),
                "_id": mongoose.Types.ObjectId(prcntID)
            }
        },
        {
            $unwind: "$assignments"
        },
        {
            $match: {
                "assignments.status": mongoose.Types.ObjectId(statusID)
            }
        },
        {
            $sort: {
                "assignments.updated": -1

            }
        },
        {
            $lookup: {
                "from": "initiatives",
                "localField": "assignments.initiativeID",
                "foreignField": "_id",
                "as": "assignments.initiative"
            }
        },
        {
            $unwind: {
                "path": "$assignments.initiative",
                "preserveNullAndEmptyArrays": false
            }
        },
        {
            $lookup: {
                "from": "initiativelookups",
                "localField": "assignments.initiative.initiativename",
                "foreignField": "_id",
                "as": "initiativenew"
            }
        },
        {
            $unwind: {
                "path": "$initiativenew",
                "preserveNullAndEmptyArrays": false
            }
        },
        {
            $lookup: {
                "from": "suppliers",
                "localField": "assignments.initiative.supplier",
                "foreignField": "_id",
                "as": "supplier"
            }
        },
        {
            $unwind: {
                "path": "$supplier",
                "preserveNullAndEmptyArrays": false
            }
        },
        {
            $lookup: {
                "from": "programnames",
                "localField": "initiativenew.program",
                "foreignField": "_id",
                "as": "program"
            }
        },
        {
            $unwind: {
                "path": "$program",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $lookup: {
                "from": "assessmentfrequencies",
                "localField": "assignments.frequency",
                "foreignField": "_id",
                "as": "assessmentfrequency"
            }
        },
        {
            $unwind: {
                "path": "$assessmentfrequency",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $lookup:
                {
                    from: "attendances",
                    localField: "assignments._id",
                    foreignField: "assignmentID",
                    as: "attendances"
                }
        },
        {
            $unwind: {
                path: "$attendances",
                preserveNullAndEmptyArrays: true
            }
        },
        {
            $project:
                {
                    isContinuous: {$cond: [{$eq: ["$assignments.initiative.isContinuous", true]}, "Yes", {$cond: [{$eq: ["$assignments.initiative.isContinuous", false]}, "No", ""]}]},
                    enrollmentCost: {$ifNull: ["$assignments.initiative.cost", 0]},
                    startDate: {
                        $ifNull: [{
                            $dateToString: {
                                format: "%m-%d-%Y",
                                date: "$assignments.initiative.startDate"
                            }
                        }, ""]
                    },
                    endDate: {
                        $ifNull: [{
                            $dateToString: {
                                format: "%m-%d-%Y",
                                date: "$assignments.initiative.endDate"
                            }
                        }, ""]
                    },
                    initiative: {$ifNull: ["$initiativenew.initiative", ""]},
                    initiativeID: {$ifNull: ["$assignments.initiativeID", ""]},
                    srvceType: {$ifNull: ["$program.programNameDesc", ""]},
                    supplierID: {$ifNull: ["$supplier._id", ""]},
                    supplier: {$ifNull: ["$supplier.name", ""]},
                    track: {$ifNull: ["$assignments.initiative.track", ""]},
                    completionDate: {$ifNull: [{
                            $dateToString: {
                                format: "%m-%d-%Y",
                                date: "$assignments.enddate"
                            }
                        }, ""]
                    },
                    disenrolldate: {
                        $ifNull: [{
                            $dateToString: {
                                format: "%m-%d-%Y",
                                date: "$assignments.disenrolldate"
                            }
                        }, ""]
                    },
                    enrollmtDate: {
                        $ifNull: [{
                            $dateToString: {
                                format: "%m-%d-%Y",
                                date: "$assignments.enrolldate"
                            }
                        }, ""]
                    },
                    frequency: {$ifNull: ["$assessmentfrequency.assessmentfrequencyDesc", ""]},
                    description: {$ifNull: ["$assignments.description", ""]},
                    disenrollreason: {$ifNull: ["$assignments.disenrollreason", ""]},
                    attendanceLogs: {$ifNull: ["$attendances.log", []]}
                }
        },
        {
            $project:
                {
                    isContinuous: 1,
                    enrollmentCost: 1,
                    startDate: 1,
                    endDate: 1,
                    completionDate: 1,
                    disenrolldate: 1,
                    initiative: 1,
                    initiativeID: 1,
                    srvceType: 1,
                    supplierID: 1,
                    supplier: 1,
                    track: 1,
                    enrollmtDate: 1,
                    frequency: 1,
                    description: 1,
                    disenrollreason: 1,
                    attendanceLogs: 1,
                    present: {
                        $filter: {
                            input: "$attendanceLogs",
                            as: "item",
                            cond: {$eq: ["$$item.status", 'PRE']}
                        }
                    },
                    absent: {
                        $filter: {
                            input: "$attendanceLogs",
                            as: "item",
                            cond: {$eq: ["$$item.status", 'AB']}
                        }
                    }
                }
        },
        {
            $project:
                {
                    initiative: 1,
                    srvceType: 1,
                    supplier: 1,
                    isContinuous: 1,
                    enrollmentCost: 1,
                    startDate: 1,
                    endDate: 1,
                    completionDate: 1,
                    disenrolldate: 1,
                    initiativeID: 1,
                    supplierID: 1,
                    track: 1,
                    enrollmtDate: 1,
                    frequency: 1,
                    description: 1,
                    disenrollreason: 1,
                    present: {$size: "$present"},
                    absent: {$size: "$absent"}
                }
        },
        {
            $project:
                {
                    "Initiative": "$initiative",
                    "Service Type": "$srvceType",
                    "Partner": "$supplier",
                    "Track": "$track",
                    "Enrollment Date": "$enrollmtDate",
                    "Completion Date": "$completionDate",
                    "Disenroll Date": "$disenrolldate",
                    "Review Frequency": "$frequency",
                    "Is Continuous Program": "$isContinuous",
                    "Enrollment Cost Per Client": "$enrollmentCost",
                    "Start Date": "$startDate",
                    'End Date': "$endDate",
                    "No of Present": "$present",
                    "No of Absent": "$absent",
                    "Description": "$description",
                    "Disenrollment Reason": "$disenrollreason"
                }
        }
    ]).exec(function (err, asgmtDoc) {
        if (err) {
            callback(err, null);
        } else {
            var asgmtDocObj = {};
            if (_.isEmpty(asgmtDoc)) {
                callback(null, asgmtDocObj);
            } else {
                asgmtDocObj = asgmtDoc;
                callback(null, asgmtDocObj);
            }
        }
    })
}

function findAttendanceStatus (log, stat, callback) {
    _.find(log, function (o) {
        if(o.status == stat){
            callback(o.count)
        }
    });
}

function getLatestAddrDoc(addrMatchCond, addrLimitCond, callback){
    Participant.aggregate([
        addrMatchCond,
        {
            $unwind: "$addresses"

        },
        {
            $sort: {
                "addresses.updated": -1
            }
        },
        addrLimitCond,
        {
            $project: {
                isCurrent: "$addresses.isCurrent",
                email: {$ifNull: ["$addresses.email", '']},
                phone: {$ifNull: ["$addresses.phone", '']}
            }
        }
    ]).exec(function (err, addressDet) {
        callback(err,addressDet);
    });
}

function getAsgmts(req, callback){
    if (req.params.participantID) {
        async.waterfall([
            function (asgmtDetails) {
                Participant.aggregate([
                    {
                        $match: {
                            "clientID": mongoose.Types.ObjectId(req.session.clientID),
                            "_id": mongoose.Types.ObjectId(req.params.participantID)
                        }
                    },
                    {
                        $unwind: "$assignments"
                    },
                    {
                        $lookup: {
                            "from": "initiatives",
                            "localField": "assignments.initiativeID",
                            "foreignField": "_id",
                            "as": "assignments.initiative"
                        }
                    },
                    {
                        $unwind: "$assignments.initiative"
                    },
                    {
                        $lookup: {
                            "from": "initiativelookups",
                            "localField": "assignments.initiative.initiativename",
                            "foreignField": "_id",
                            "as": "initiativenew"
                        }
                    },
                    {
                        $unwind: "$initiativenew"
                    },
                    {
                        $lookup: {
                            "from": "programnames",
                            "localField": "initiativenew.program",
                            "foreignField": "_id",
                            "as": "program"
                        }
                    },
                    {
                        $unwind: "$program"
                    },
                    {
                        $project: {
                            initiative: {$ifNull: ["$assignments.initiativeID", '']},
                            initiativeName: {$ifNull: ["$initiativenew.initiative", '']},
                            serviceType: {$ifNull: ["$program.programNameDesc", '']},
                            supplier: {$ifNull: ["$assignments.initiative.supplier", '']},
                            track: {$ifNull: ["$assignments.initiative.track", '']},
                            enrolldate: {$dateToString: {format: "%m-%d-%Y", date: "$assignments.enrolldate"}}
                        }
                    }
                ]).exec(function (err, asgmtInfo) {
                    if (err) {
                        asgmtDetails(err, null);
                    } else {
                        asgmtDetails(null, asgmtInfo);
                    }
                })
            },
            function (asgmtsInfo, initiativesDetails) {
                Initiative.aggregate([
                    {
                        $match: {
                            "clientID": mongoose.Types.ObjectId(req.session.clientID)
                        }
                    },
                    {
                        $project: {
                            initiativename: {$ifNull: ["$initiativename", '']},
                            supplier: {$ifNull: ["$supplier", '']},
                            track: {$ifNull: ["$track", '']},
                            cost: {$ifNull: ["$cost", '']},
                            additionalCost: {$ifNull: ["$additionalCost.amount", '']},
                            startDate: {$ifNull: [{$dateToString: {format: "%m-%d-%Y", date: "$startDate"}}, '']},
                            endDate: {$ifNull: [{$dateToString: {format: "%m-%d-%Y", date: "$endDate"}}, '']}
                        }
                    }
                ]).exec(function (err, initiativeInfo) {
                    if (err) {
                        initiativesDetails(err, null);
                    } else {
                        var asgmtsCosts = [];
                        if ((!_.isEmpty(initiativeInfo)) && (!_.isEmpty(asgmtsInfo))) {
                            _.forEach(initiativeInfo, function (initiative) {
                                _.forEach(asgmtsInfo, function (assignments) {
                                    if (initiative._id.toString() === assignments.initiative.toString()) {
                                        var tempObj = {};
                                        tempObj.Initiative = assignments.initiativeName;
                                        tempObj.Service = assignments.serviceType;
                                        tempObj.Track = assignments.track;
                                        tempObj['Enrollment Date'] = assignments.enrolldate;
                                        tempObj['Start Date'] =initiative.startDate;
                                        tempObj['End Date'] =  initiative.endDate;
                                        tempObj['Enrollment Cost per Client'] = initiative.cost;
                                        tempObj['Additional Cost per Client'] = (initiative.additionalCost || 0);
                                        asgmtsCosts.push(tempObj);
                                    }
                                })
                            });
                            initiativesDetails(null, asgmtsCosts);
                        } else {
                            initiativesDetails(null, asgmtsCosts);
                        }
                    }
                })
            }
        ], function (err, result) {
            callback(err,result);
        });
    } else {
        callback(true,{message: 'ID_NOT_FOUND'});
    }
}
function addContAndReviews (req, callback){
    Participant.aggregate([
        {
            $match: {
                "clientID": mongoose.Types.ObjectId(req.session.clientID),
                "_id": mongoose.Types.ObjectId(req.params.participantID)
            }
        },
        {
            $project: {
                caseMgntReviews: {
                    created: 1,
                    date: 1,
                    additionalCost: 1,
                    topic: 1,
                    reviewedBy: 1,
                    category: {$literal: "Client Contact"},
                },
                custodyreviews: {
                    created: 1,
                    date: 1,
                    additionalCost: 1,
                    topic: 1,
                    reviewedBy: 1,
                    category: {$literal: "Custody Review"},
                },
                programreviews: {
                    created: 1,
                    date: 1,
                    additionalCost: 1,
                    topic: 1,
                    reviewedBy: 1,
                    category: {$literal: "Program Update"},
                },
            }
        },
        {
            $project: {
                cntctRvw: {$concatArrays: ["$caseMgntReviews", "$custodyreviews", "$programreviews"]}
            }
        },
        {
            $unwind: "$cntctRvw"
        },
        {
            $lookup: {
                "from": "users",
                "localField": "cntctRvw.reviewedBy",
                "foreignField": "_id",
                "as": "cntctRvw.reviewedBy"
            }
        },
        {
            $unwind: {
                "path": "$cntctRvw.reviewedBy",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $sort: {
                "cntctRvw.updated": -1
            }
        },
        {
            $project: {
                "Date": {$ifNull: [{$dateToString: {format: "%m-%d-%Y", date: "$cntctRvw.date"}}, {$dateToString: {format: "%m-%d-%Y", date: "$cntctRvw.created"}}]},
                "Review Topic": {$ifNull: ["$cntctRvw.topic", '']},
                "Reviewer": {$ifNull: [{$concat: ["$cntctRvw.reviewedBy.firstName", " ", "$cntctRvw.reviewedBy.lastName"]}, '']},
                "Cost": {$ifNull: ["$cntctRvw.additionalCost", 0]},
                "Category":{$ifNull: ["$cntctRvw.category", '']}
            }
        },
        {
            $match:{
                "Cost":{"$exists" : true, "$ne" : 0}

                }
        }
    ]).exec(function (err, participants) {
        if (err) {
            logger.error("Error occured during addConReviews for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
            callback(err,{
                message: errorHandler.getErrorMessage(err)
            });
        } else {
            callback(null, participants);
        }
    })
}
function addConReviews (req, callback){
    Participant.aggregate([
        {
            $match: {
                "clientID": mongoose.Types.ObjectId(req.session.clientID),
                "_id": mongoose.Types.ObjectId(req.params.participantID)
            }
        },
        {
            $project: {
                contributions: {
                    "$map": {
                        "input": "$contributions",
                        "as": "contri",
                        "in": {
                            "Expenses": "$$contri.expense",
                            "Amount": "$$contri.amount",
                            "Paid Date": {$dateToString: {format: "%m-%d-%Y", date: "$$contri.paidDate"}},
                        }
                    }
                }
            }
        }
        ]).exec(function (err, participants) {
        if (err) {
            logger.error("Error occured during addConReviews for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
            callback(err,{
                message: errorHandler.getErrorMessage(err)
            });
        } else {
            callback(null, participants[0]);
        }
    })
}

function netInvesment (req, callback) {
    Participant.aggregate([
        {
            $match: {
                "clientID": mongoose.Types.ObjectId(req.session.clientID),
                "_id": mongoose.Types.ObjectId(req.params.participantID)
            }
        },
        {
            $project: {
                totParticipantCost: {$sum: {$ifNull: ["$contributions.amount", 0]}}
            }
        }
    ]).exec(function (err, documents) {
        if (err) {
            logger.error('Error during getNetInvestment for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
            callback(err,{message: 'Something went wrong'});
        } else {
            callback(null,documents);
        }
    })
}