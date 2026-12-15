var express             = require('express'),
    matchapp            = require('../../middleware/matchapp'),
    lookUps             = require('../../controllers');


var lookupRouter = express.Router();

//race routing
lookupRouter.get("/lookup/race", lookUps.getAllRaces);
lookupRouter.post("/lookup/race", lookUps.addNewRace);
lookupRouter.delete("/lookup/race/:raceID", lookUps.deleteRace);
lookupRouter.get("/lookup/race/:raceID", lookUps.getRaceByID);
lookupRouter.put("/lookup/race/:raceID", lookUps.updateRace);

//marital status routing
lookupRouter.get("/lookup/maritalstatus", lookUps.getAllMaritalStatus);
lookupRouter.post("/lookup/maritalstatus", lookUps.addNewMaritalStatus);
lookupRouter.delete("/lookup/maritalstatus/:mstatusID", lookUps.deleteMaritalStatus);
lookupRouter.get("/lookup/maritalstatus/:mstatusID", lookUps.getMaritalStatusByID);
lookupRouter.put("/lookup/maritalstatus/:mstatusID", lookUps.updateMaritalStatus);

//immediate Direct Service routing
lookupRouter.get("/lookup/iDService", lookUps.getAllImmdiateDirectServices);
lookupRouter.post("/lookup/iDService", lookUps.addNewImmdiateDirectService);
lookupRouter.get("/lookup/iDService/:iDServiceID", lookUps.getImmdiateDirectServiceByID);
lookupRouter.put("/lookup/iDService/:iDServiceID", lookUps.updateImmdiateDirectService);
lookupRouter.delete("/lookup/iDService/:iDServiceID", lookUps.deleteImmdiateDirectService);

//gender routing
lookupRouter.get("/lookup/gender", lookUps.getAllGenders);
lookupRouter.post("/lookup/gender", lookUps.addNewGender);
lookupRouter.delete("/lookup/gender/:genderID", lookUps.deleteGender);
lookupRouter.get("/lookup/gender/:genderID", lookUps.getGenderByID);
lookupRouter.put("/lookup/gender/:genderID", lookUps.updateGender);

//residence type routing
lookupRouter.get("/lookup/residencetype", lookUps.getAllResidenceTypes);
lookupRouter.post("/lookup/residencetype", lookUps.addNewResidenceType);
lookupRouter.delete("/lookup/residencetype/:residenceTypeID", lookUps.deleteResidenceType);
lookupRouter.get("/lookup/residencetype/:residenceTypeID", lookUps.getResidenceTypeByID);
lookupRouter.put("/lookup/residencetype/:residenceTypeID", lookUps.updateResidenceType);

//Religion routing
lookupRouter.get("/lookup/religion", lookUps.getAllReligion);
lookupRouter.post("/lookup/religion", lookUps.addReligion);
lookupRouter.delete("/lookup/religion/:religionID", lookUps.deleteReligion);
lookupRouter.get("/lookup/religion/:religionID", lookUps.getReligionByID);
lookupRouter.put("/lookup/religion/:religionID", lookUps.updateReligion);

//state routing
lookupRouter.get("/lookup/state", lookUps.getAllStates);
lookupRouter.post("/lookup/state", lookUps.addNewState);
lookupRouter.delete("/lookup/state/:stateID", lookUps.deleteState);
lookupRouter.get("/lookup/state/:stateID", lookUps.getStateByID);
lookupRouter.put("/lookup/state/:stateID", lookUps.updateState);

//crime of conviction routing
lookupRouter.get("/lookup/crimeofconviction", lookUps.getAllCrimeofConvictions);
lookupRouter.post("/lookup/crimeofconviction", lookUps.addNewCrimeofConviction);
lookupRouter.delete("/lookup/crimeofconviction/:cocID", lookUps.deleteCrimeofConviction);
lookupRouter.get("/lookup/crimeofconviction/:cocID", lookUps.getCrimeofConvictionByID);
lookupRouter.put("/lookup/crimeofconviction/:cocID", lookUps.updateCrimeofConviction);

//native language routing
lookupRouter.get("/lookup/nativelanguage", lookUps.getAllNativeLanguages);
lookupRouter.post("/lookup/nativelanguage", lookUps.addNewNativeLanguage);
lookupRouter.delete("/lookup/nativelanguage/:nativeLangID", lookUps.deleteNativeLanguage);
lookupRouter.get("/lookup/nativelanguage/:nativeLangID", lookUps.getNativeLanguageByID);
lookupRouter.put("/lookup/nativelanguage/:nativeLangID", lookUps.updateNativeLanguage);

//Assignment Status routing
lookupRouter.get("/lookup/assignmentstatus", lookUps.getAllAssignmentStatus);
lookupRouter.post("/lookup/assignmentstatus", lookUps.addAssignmentStatus);
lookupRouter.delete("/lookup/assignmentstatus/:assignmentstatusID", lookUps.deleteAssignmentStatus);
lookupRouter.get("/lookup/assignmentstatus/:assignmentstatusID", lookUps.getAssignmentStatusByID);
lookupRouter.put("/lookup/assignmentstatus/:assignmentstatusID", lookUps.updateAssignmentStatus);

//Assessment Frequency routing
lookupRouter.get("/lookup/assessmentfrequency", lookUps.getAllAssessmentFrequency);
lookupRouter.post("/lookup/assessmentfrequency", lookUps.addAssessmentFrequency);
lookupRouter.delete("/lookup/assessmentfrequency/:assessmentfrequencyID", lookUps.deleteAssessmentFrequency);
lookupRouter.get("/lookup/assessmentfrequency/:assessmentfrequencyID", lookUps.getAssessmentFrequencyByID);
lookupRouter.put("/lookup/assessmentfrequency/:assessmentfrequencyID", lookUps.updateAssessmentFrequency);

//Employment Type routing
lookupRouter.get("/lookup/employmenttype", lookUps.getAllEmploymentTypes);
lookupRouter.post("/lookup/employmenttype", lookUps.addEmploymentType);
lookupRouter.delete("/lookup/employmenttype/:employmenttypeID", lookUps.deleteEmploymentType);
lookupRouter.get("/lookup/employmenttype/:employmenttypeID", lookUps.getEmploymentTypeByID);
lookupRouter.put("/lookup/employmenttype/:employmenttypeID", lookUps.updateEmploymentType);

//Job Code
lookupRouter.get("/lookup/jobcode", lookUps.getAllJobCodes);
lookupRouter.post("/lookup/jobcode", lookUps.addJobCode);
lookupRouter.delete("/lookup/jobcode/:jobcodeID", lookUps.deleteJobCode);
lookupRouter.get("/lookup/jobcode/:jobcodeID", lookUps.getJobCodeByID);
lookupRouter.put("/lookup/jobcode/:jobcodeID", lookUps.updateJobCode);

//Program Name
lookupRouter.get("/lookup/programname", lookUps.getAllProgramNames);
lookupRouter.post("/lookup/programname", lookUps.addProgramName);
lookupRouter.delete("/lookup/programname/:programnameID", lookUps.deleteProgramName);
lookupRouter.get("/lookup/programname/:programnameID", lookUps.getProgramNameByID);
lookupRouter.put("/lookup/programname/:programnameID", lookUps.updateProgramName);

//Internal Program Name
lookupRouter.get('/lookup/internalprogramname', lookUps.getAllInternalProgramNames);
lookupRouter.post('/lookup/internalprogramname', lookUps.addInternalProramName);
lookupRouter.delete('/lookup/internalprogramname/:internalproramnameID', lookUps.deleteInternalProgramName);
lookupRouter.get('/lookup/internalprogramname/:internalproramnameID', lookUps.getInternalProgramNameByID);
lookupRouter.put('/lookup/internalprogramname/:internalproramnameID', lookUps.updateInternalProgramName);

//Initiative Lookup
lookupRouter.get('/lookup/initiative', lookUps.getAllInitiativeLookups);
lookupRouter.post('/lookup/initiative', lookUps.addInitiativeLookup);
lookupRouter.get('/lookup/initiative/:initiativeID', lookUps.getInitiativeLookupByID);
lookupRouter.put('/lookup/initiative/:initiativeID', lookUps.updateInitiativeLookup);
lookupRouter.get('/lookup/initiative/getinitiativelookups/:programID', lookUps.getInitiativeLookupByProgram);
lookupRouter.delete("/lookup/initiative/:initiativeID", lookUps.deleteInitiativeLookup);

//Employer
lookupRouter.get("/lookup/employer", lookUps.getAllEmployers);
lookupRouter.post("/lookup/employer", lookUps.addEmployer);
lookupRouter.delete("/lookup/employer/:employerID", lookUps.deleteEmployer);
lookupRouter.get("/lookup/employer/:employerID", lookUps.getEmployerByID);
lookupRouter.put("/lookup/employer/:employerID", lookUps.updateEmployer);

//Insurance Carrier
lookupRouter.get("/lookup/insurancecarrier", lookUps.getAllInsuranceCarriers);
lookupRouter.post("/lookup/insurancecarrier", lookUps.addInsuranceCarrier);
lookupRouter.delete("/lookup/insurancecarrier/:insurancecarrierID", lookUps.deleteInsuranceCarrier);
lookupRouter.get("/lookup/insurancecarrier/:insurancecarrierID", lookUps.getInsuranceCarrierByID);
lookupRouter.put("/lookup/insurancecarrier/:insurancecarrierID", lookUps.updateInsuranceCarrier);

//Goals
lookupRouter.get("/lookup/goals", lookUps.getGoals);
lookupRouter.post("/lookup/goal", lookUps.addGoal);
lookupRouter.get("/lookup/goal/:goalID", lookUps.getGoalByID);
lookupRouter.put("/lookup/goal/:goalID", lookUps.updateGoal);
lookupRouter.delete("/lookup/goal/:goalID", lookUps.deleteGoal);

//Grant and Donations Sources
lookupRouter.get("/lookup/gdsources", lookUps.getGDSources);
lookupRouter.post("/lookup/gdsources", lookUps.addGDSource);
lookupRouter.get("/lookup/gdsources/:gdsourceID", lookUps.getGDSourceByID);
lookupRouter.put("/lookup/gdsources/:gdsourceID", lookUps.updateGDSource);
lookupRouter.delete("/lookup/gdsources/:gdsourceID", lookUps.deleteGDSource);

//Reason for Placement with your Organization Sources
lookupRouter.get("/lookup/rfplacement", lookUps.getRFPlacements);
lookupRouter.post("/lookup/rfplacement", lookUps.addRFPlacement);
lookupRouter.get("/lookup/rfplacement/:rfpID", lookUps.getRFPlacementByID);
lookupRouter.put("/lookup/rfplacement/:rfpID", lookUps.updateRFPlacement);
lookupRouter.delete("/lookup/rfplacement/:rfpID", lookUps.deleteRFPlacement);

//Region
lookupRouter.get("/lookup/region", lookUps.getRegions);
lookupRouter.post("/lookup/region", lookUps.addRegion);
lookupRouter.get("/lookup/region/:rID", lookUps.getRegionByID);
lookupRouter.put("/lookup/region/:rID", lookUps.updateRegion);
lookupRouter.delete("/lookup/region/:rID", lookUps.deleteRegion);

//Referral Source
lookupRouter.get("/lookup/referralsource",matchapp.bulidMatchCond(), lookUps.getReferralSources);
lookupRouter.get("/lookup/referralsourceregion",matchapp.bulidMatchCond(), lookUps.getReferralSourcesRegion);
lookupRouter.post("/lookup/referralsource", lookUps.addReferralSource);
lookupRouter.get("/lookup/referralsource/:rsID", lookUps.getReferralSourceByID);
lookupRouter.put("/lookup/referralsource/:rsID", lookUps.updateReferralSource);
lookupRouter.delete("/lookup/referralsource/:rsID", lookUps.deleteReferralSource);

//Skills set routing
lookupRouter.get("/lookup/skillsset", lookUps.getAllSkillsSet);
lookupRouter.post("/lookup/skillsset", lookUps.addNewSkillsSet);
lookupRouter.delete("/lookup/skillsset/:ssetID", lookUps.deleteSkillsSet);
lookupRouter.get("/lookup/skillsset/:ssetID", lookUps.getSkillsSetByID);
lookupRouter.put("/lookup/skillsset/:ssetID", lookUps.updateSkillsSet);

//Supervisor routing

lookupRouter.post("/lookup/supervisor", lookUps.addNewSupervisor);
lookupRouter.get("/lookup/supervisor", lookUps.getAllSupervisor);
lookupRouter.get("/lookup/supervisor/:supervisorID", lookUps.getSupervisorByID);
lookupRouter.put("/lookup/supervisor/:supervisorID", lookUps.updateSupervisor);
 lookupRouter.delete("/lookup/supervisor/:supervisorID", lookUps.deleteSupervisor);

// Adhoc Services

lookupRouter.get("/lookup/adhocservice", lookUps.getAllAdhocServicesType);
lookupRouter.post("/lookup/adhocservice", lookUps.addNewAdhocServices);
lookupRouter.delete("/lookup/adhocservice/:adhocServiceTypeID", lookUps.deleteAdhocService);
lookupRouter.get("/lookup/adhocservice/:adhocServiceTypeID", lookUps.getAdhocServiceByID);
lookupRouter.put("/lookup/adhocservice/:adhocServiceTypeID", lookUps.updateAdhocServiceType);


lookupRouter.post("/lookup/import", lookUps.importLookupData);


module.exports = lookupRouter;


