'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var resultsSchema = new Schema({
    archive: {
        type: Boolean,
        default: false
    },
    status : {
        type: String,
        trim: true
    },
    created : {
        type : Date,
        trim : true
    },
    createdBy : {
        type:  Schema.Types.ObjectId,
        ref: 'User'
    },
    updated : {
        type : Date,
        trim : true
    },
    updatedBy : {
        type:  Schema.Types.ObjectId,
        ref: 'User'
    },
    results: {
        CJM1: {
            questionCode: {
                type: String,
                default: "CJM1",
                trim: true
            },
            order: {
                type: Number,
                default:1,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CJM2: {
            questionCode: {
                type: String,
                default: "CJM2",
                trim: true
            },
            order: {
                type: Number,
                default:2,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CJM3: {
            questionCode: {
                type: String,
                default: "CJM3",
                trim: true
            },
            order: {
                type: Number,
                default:3,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CJM4: {
            questionCode: {
                type: String,
                default: "CJM4",
                trim: true
            },
            order: {
                type: Number,
                default:4,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CJM5: {
            questionCode: {
                type: String,
                default: "CJM5",
                trim: true
            },
            order: {
                type: Number,
                default:5,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CJM6: {
            questionCode: {
                type: String,
                default: "CJM6",
                trim: true
            },
            order: {
                type: Number,
                default:6,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT1: {
            questionCode: {
                type: String,
                default: "CSAT1",
                trim: true
            },
            order: {
                type: Number,
                default:7,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT2: {
            questionCode: {
                type: String,
                default: "CSAT2",
                trim: true
            },
            order: {
                type: Number,
                default:8,
            },
            answer: {
                type:String,
                default:"Yes",
                trim: true
            }
        },
        CSAT2_A1: {
            questionCode: {
                type: String,
                default: "CSAT2_A1",
                trim: true
            },
            order: {
                type: Number,
                default:9,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT2_A1_NUM: {
            questionCode: {
                type: String,
                default: "CSAT2_A1",
                trim: true
            },
            order: {
                type: Number,
                default:10,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT2_A2: {
            questionCode: {
                type: String,
                default: "CSAT2_A2",
                trim: true
            },
            order: {
                type: Number,
                default:11,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT2_A2_NUM: {
            questionCode: {
                type: String,
                default: "CSAT2_A2_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:12,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT2_A3: {
            questionCode: {
                type: String,
                default: "CSAT2_A3",
                trim: true
            },
            order: {
                type: Number,
                default:13,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT2_A3_NUM: {
            questionCode: {
                type: String,
                default: "CSAT2_A3_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:14,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT2_B1: {
            questionCode: {
                type: String,
                default: "CSAT2_B1",
                trim: true
            },
            order: {
                type: Number,
                default:15,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT2_B1_NUM: {
            questionCode: {
                type: String,
                default: "CSAT2_B1_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:16,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT2_B2: {
            questionCode: {
                type: String,
                default: "CSAT2_B2",
                trim: true
            },
            order: {
                type: Number,
                default:17,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT2_B2_NUM: {
            questionCode: {
                type: String,
                default: "CSAT2_B2_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:18,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT2_B3: {
            questionCode: {
                type: String,
                default: "CSAT2_B3",
                trim: true
            },
            order: {
                type: Number,
                default:19,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT2_B3_NUM: {
            questionCode: {
                type: String,
                default: "CSAT2_B3_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:20,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT2_C1: {
            questionCode: {
                type: String,
                default: "CSAT2_C1",
                trim: true
            },
            order: {
                type: Number,
                default:21,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT2_C1_NUM: {
            questionCode: {
                type: String,
                default: "CSAT2_C1_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:22,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT2_C2: {
            questionCode: {
                type: String,
                default: "CSAT2_C2",
                trim: true
            },
            order: {
                type: Number,
                default:23,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT2_C2_NUM: {
            questionCode: {
                type: String,
                default: "CSAT2_C2_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:24,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT2_C3: {
            questionCode: {
                type: String,
                default: "CSAT2_C3",
                trim: true
            },
            order: {
                type: Number,
                default:25,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT2_C3_NUM: {
            questionCode: {
                type: String,
                default: "CSAT2_C3_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:26,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT3: {
            questionCode: {
                type: String,
                default: "CSAT3",
                trim: true
            },
            order: {
                type: Number,
                default:27,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT4: {
            questionCode: {
                type: String,
                default: "CSAT4",
                trim: true
            },
            order: {
                type: Number,
                default:28,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT5: {
            questionCode: {
                type: String,
                default: "CSAT5",
                trim: true
            },
            order: {
                type: Number,
                default:29,
            },
            answer: {
                type:String,
                trim: true,
                default:"Yes"
            }
        },
        CSAT5_A: {
            questionCode: {
                type: String,
                default: "CSAT5_A",
                trim: true
            },
            order: {
                type: Number,
                default:30,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT5_A_NUM: {
            questionCode: {
                type: String,
                default: "CSAT5_A_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:31,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT5_B: {
            questionCode: {
                type: String,
                default: "CSAT5_B",
                trim: true
            },
            order: {
                type: Number,
                default:32,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT5_B_NUM: {
            questionCode: {
                type: String,
                default: "CSAT5_B_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:33,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT5_C: {
            questionCode: {
                type: String,
                default: "CSAT5_C",
                trim: true
            },
            order: {
                type: Number,
                default:34,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT5_C_NUM: {
            questionCode: {
                type: String,
                default: "CSAT5_C_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:35,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT5_D: {
            questionCode: {
                type: String,
                default: "CSAT5_D",
                trim: true
            },
            order: {
                type: Number,
                default:36,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT5_D_NUM: {
            questionCode: {
                type: String,
                default: "CSAT5_D_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:37,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT5_E: {
            questionCode: {
                type: String,
                default: "CSAT5_E",
                trim: true
            },
            order: {
                type: Number,
                default:38,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT5_E_NUM: {
            questionCode: {
                type: String,
                default: "CSAT5_E_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:39,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT5_F: {
            questionCode: {
                type: String,
                default: "CSAT5_F",
                trim: true
            },
            order: {
                type: Number,
                default:40,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT5_F_NUM: {
            questionCode: {
                type: String,
                default: "CSAT5_F_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:41,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT5_G: {
            questionCode: {
                type: String,
                default: "CSAT5_G",
                trim: true
            },
            order: {
                type: Number,
                default:42,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT5_G_NUM: {
            questionCode: {
                type: String,
                default: "CSAT5_G_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:43,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT5_H: {
            questionCode: {
                type: String,
                default: "CSAT5_H",
                trim: true
            },
            order: {
                type: Number,
                default:44,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT5_H_NUM: {
            questionCode: {
                type: String,
                default: "CSAT5_H_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:45,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CAST6: {
            questionCode: {
                type: String,
                default: "CAST6",
                trim: true
            },
            order: {
                type: Number,
                default:46,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        IMP1 : {
            questionCode: {
                type: String,
                default: "IMP1",
                trim: true
            },
            order: {
                type: Number,
                default:47,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        IMP2 : {
            questionCode: {
                type: String,
                default: "IMP2",
                trim: true
            },
            order: {
                type: Number,
                default:48,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        IMP3: {
            questionCode: {
                type: String,
                default: "IMP3",
                trim: true
            },
            order: {
                type: Number,
                default:49,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        IMP4: {
            questionCode: {
                type: String,
                default: "IMP4",
                trim: true
            },
            order: {
                type: Number,
                default:50,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        IMP5: {
            questionCode: {
                type: String,
                default: "IMP5",
                trim: true
            },
            order: {
                type: Number,
                default:51,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        IMP6: {
            questionCode: {
                type: String,
                default: "IMP6",
                trim: true
            },
            order: {
                type: Number,
                default:52,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        IMP7: {
            questionCode: {
                type: String,
                default: "IMP7",
                trim: true
            },
            order: {
                type: Number,
                default:53,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        IMP8: {
            questionCode: {
                type: String,
                default: "IMP8",
                trim: true
            },
            order: {
                type: Number,
                default:54,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        IMP9: {
            questionCode: {
                type: String,
                default: "IMP9",
                trim: true
            },
            order: {
                type: Number,
                default:55,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        IMP10: {
            questionCode: {
                type: String,
                default: "IMP10",
                trim: true
            },
            order: {
                type: Number,
                default:56,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        IMP11: {
            questionCode: {
                type: String,
                default: "IMP11",
                trim: true
            },
            order: {
                type: Number,
                default:57,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        IMP12: {
            questionCode: {
                type: String,
                default: "IMP12",
                trim: true
            },
            order: {
                type: Number,
                default:58,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        IMP13: {
            questionCode: {
                type: String,
                default: "IMP13",
                trim: true
            },
            order: {
                type: Number,
                default:59,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        IMP14: {
            questionCode: {
                type: String,
                default: "IMP14",
                trim: true
            },
            order: {
                type: Number,
                default:60,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        IMP15: {
            questionCode: {
                type: String,
                default: "IMP15",
                trim: true
            },
            order: {
                type: Number,
                default:61,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        ASPD1: {
            questionCode: {
                type: String,
                default: "ASPD1",
                trim: true
            },
            order: {
                type: Number,
                default:62,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        ASPD2: {
            questionCode: {
                type: String,
                default: "ASPD2",
                trim: true
            },
            order: {
                type: Number,
                default:63,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        ASPD3: {
            questionCode: {
                type: String,
                default: "ASPD3",
                trim: true
            },
            order: {
                type: Number,
                default:64,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        ASPD4: {
            questionCode: {
                type: String,
                default: "ASPD4",
                trim: true
            },
            order: {
                type: Number,
                default:65,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        ASPD5: {
            questionCode: {
                type: String,
                default: "ASPD5",
                trim: true
            },
            order: {
                type: Number,
                default:66,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        ASPD6: {
            questionCode: {
                type: String,
                default: "ASPD6",
                trim: true
            },
            order: {
                type: Number,
                default:67,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        ASPD7: {
            questionCode: {
                type: String,
                default: "ASPD7",
                trim: true
            },
            order: {
                type: Number,
                default:68,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        ASPD8: {
            questionCode: {
                type: String,
                default: "ASPD8",
                trim: true
            },
            order: {
                type: Number,
                default:69,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        ASPD9: {
            questionCode: {
                type: String,
                default: "ASPD9",
                trim: true
            },
            order: {
                type: Number,
                default:70,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        ASPD10: {
            questionCode: {
                type: String,
                default: "ASPD10",
                trim: true
            },
            order: {
                type: Number,
                default:71,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        ASPD11: {
            questionCode: {
                type: String,
                default: "ASPD11",
                trim: true
            },
            order: {
                type: Number,
                default:72,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        DAD1: {
            questionCode: {
                type: String,
                default: "DAD1",
                trim: true
            },
            order: {
                type: Number,
                default:73,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        DAD2: {
            questionCode: {
                type: String,
                default: "DAD2",
                trim: true
            },
            order: {
                type: Number,
                default:74,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        STAGE_OF_CHANGE: {
            questionCode: {
                type: String,
                default: "STAGE_OF_CHANGE",
                trim: true
            },
            order: {
                type: Number,
                default:75,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO1: {
            questionCode: {
                type: String,
                default: "WHO1",
                trim: true
            },
            order: {
                type: Number,
                default:76,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO2: {
            questionCode: {
                type: String,
                default: "WHO2",
                trim: true
            },
            order: {
                type: Number,
                default:77,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO3: {
            questionCode: {
                type: String,
                default: "WHO3",
                trim: true
            },
            order: {
                type: Number,
                default:78,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO4: {
            questionCode: {
                type: String,
                default: "WHO4",
                trim: true
            },
            order: {
                type: Number,
                default:79,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO5: {
            questionCode: {
                type: String,
                default: "WHO5",
                trim: true
            },
            order: {
                type: Number,
                default:80,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO6: {
            questionCode: {
                type: String,
                default: "WHO6",
                trim: true
            },
            order: {
                type: Number,
                default:81,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO7: {
            questionCode: {
                type: String,
                default: "WHO7",
                trim: true
            },
            order: {
                type: Number,
                default:82,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO8: {
            questionCode: {
                type: String,
                default: "WHO8",
                trim: true
            },
            order: {
                type: Number,
                default:83,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO9: {
            questionCode: {
                type: String,
                default: "WHO9",
                trim: true
            },
            order: {
                type: Number,
                default:84,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO10: {
            questionCode: {
                type: String,
                default: "WHO10",
                trim: true
            },
            order: {
                type: Number,
                default:85,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO11: {
            questionCode: {
                type: String,
                default: "WHO11",
                trim: true
            },
            order: {
                type: Number,
                default:86,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO12: {
            questionCode: {
                type: String,
                default: "WHO12",
                trim: true
            },
            order: {
                type: Number,
                default:87,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO13: {
            questionCode: {
                type: String,
                default: "WHO13",
                trim: true
            },
            order: {
                type: Number,
                default:88,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO14: {
            questionCode: {
                type: String,
                default: "WHO14",
                trim: true
            },
            order: {
                type: Number,
                default:89,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO15: {
            questionCode: {
                type: String,
                default: "WHO15",
                trim: true
            },
            order: {
                type: Number,
                default:90,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO16: {
            questionCode: {
                type: String,
                default: "WHO16",
                trim: true
            },
            order: {
                type: Number,
                default:91,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO17: {
            questionCode: {
                type: String,
                default: "WHO17",
                trim: true
            },
            order: {
                type: Number,
                default:92,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO18: {
            questionCode: {
                type: String,
                default: "WHO18",
                trim: true
            },
            order: {
                type: Number,
                default:93,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO19: {
            questionCode: {
                type: String,
                default: "WHO19",
                trim: true
            },
            order: {
                type: Number,
                default:94,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO20: {
            questionCode: {
                type: String,
                default: "WHO20",
                trim: true
            },
            order: {
                type: Number,
                default:95,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO21: {
            questionCode: {
                type: String,
                default: "WHO21",
                trim: true
            },
            order: {
                type: Number,
                default:96,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO22: {
            questionCode: {
                type: String,
                default: "WHO22",
                trim: true
            },
            order: {
                type: Number,
                default:97,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        WHO23: {
            questionCode: {
                type: String,
                default: "WHO23",
                trim: true
            },
            order: {
                type: Number,
                default:98,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT7: {
            questionCode: {
                type: String,
                default: "CSAT7",
                trim: true
            },
            order: {
                type: Number,
                default:99,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT7_NUM: {
            questionCode: {
                type: String,
                default: "CSAT7_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:99,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT7_NUM_OTHER: {
            questionCode: {
                type: String,
                default: "CSAT7_NUM_OTHER",
                trim: true
            },
            order: {
                type: Number,
                default:99,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT8: {
            questionCode: {
                type: String,
                default: "CSAT8",
                trim: true
            },
            order: {
                type: Number,
                default:100,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT9: {
            questionCode: {
                type: String,
                default: "CSAT9",
                trim: true
            },
            order: {
                type: Number,
                default:101,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT10: {
            questionCode: {
                type: String,
                default: "CSAT10",
                trim: true
            },
            order: {
                type: Number,
                default:102,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT10_OTHER: {
            questionCode: {
                type: String,
                default: "CSAT10_OTHER",
                trim: true
            },
            order: {
                type: Number,
                default:102,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT11: {
            questionCode: {
                type: String,
                default: "CSAT11",
                trim: true
            },
            order: {
                type: Number,
                default:103,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT11_A: {
            questionCode: {
                type: String,
                default: "CSAT11_A",
                trim: true
            },
            order: {
                type: Number,
                default:104,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT11_A_DOLLER: {
            questionCode: {
                type: String,
                default: "CSAT11_A_DOLLER",
                trim: true
            },
            order: {
                type: Number,
                default:104,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT11_B: {
            questionCode: {
                type: String,
                default: "CSAT11_B",
                trim: true
            },
            order: {
                type: Number,
                default:105,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT11_B_DOLLER: {
            questionCode: {
                type: String,
                default: "CSAT11_B_DOLLER",
                trim: true
            },
            order: {
                type: Number,
                default:105,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT11_C: {
            questionCode: {
                type: String,
                default: "CSAT11_C",
                trim: true
            },
            order: {
                type: Number,
                default:106,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT11_C_DOLLER: {
            questionCode: {
                type: String,
                default: "CSAT11_C_DOLLER",
                trim: true
            },
            order: {
                type: Number,
                default:106,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT11_D: {
            questionCode: {
                type: String,
                default: "CSAT11_D",
                trim: true
            },
            order: {
                type: Number,
                default:107,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT11_D_DOLLER: {
            questionCode: {
                type: String,
                default: "CSAT11_D_DOLLER",
                trim: true
            },
            order: {
                type: Number,
                default:107,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT11_E: {
            questionCode: {
                type: String,
                default: "CSAT11_E",
                trim: true
            },
            order: {
                type: Number,
                default:108,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT11_E_DOLLER: {
            questionCode: {
                type: String,
                default: "CSAT11_E_DOLLER",
                trim: true
            },
            order: {
                type: Number,
                default:108,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT11_F: {
            questionCode: {
                type: String,
                default: "CSAT11_F",
                trim: true
            },
            order: {
                type: Number,
                default:109,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT11_F_DOLLER: {
            questionCode: {
                type: String,
                default: "CSAT11_F_DOLLER",
                trim: true
            },
            order: {
                type: Number,
                default:109,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT11_G: {
            questionCode: {
                type: String,
                default: "CSAT11_G",
                trim: true
            },
            order: {
                type: Number,
                default:110,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT11_G_OTHER: {
            questionCode: {
                type: String,
                default: "CSAT11_G_OTHER",
                trim: true
            },
            order: {
                type: Number,
                default:110,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT11_G_DOLLER: {
            questionCode: {
                type: String,
                default: "CSAT11_G_DOLLER",
                trim: true
            },
            order: {
                type: Number,
                default:110,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT12: {
            questionCode: {
                type: String,
                default: "CSAT12",
                trim: true
            },
            order: {
                type: Number,
                default:111,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT13: {
            questionCode: {
                type: String,
                default: "CSAT13",
                trim: true
            },
            order: {
                type: Number,
                default:112,
            },
            answer: {
                type:String,
                trim: true,
                default:"Yes"
            }
        },
        CSAT13_A: {
            questionCode: {
                type: String,
                default: "CSAT13_A",
                trim: true
            },
            order: {
                type: Number,
                default:113,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT13_A_NUM: {
            questionCode: {
                type: String,
                default: "CSAT13_A_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:114,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT13_B: {
            questionCode: {
                type: String,
                default: "CSAT13_B",
                trim: true
            },
            order: {
                type: Number,
                default:115,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT13_B_NUM: {
            questionCode: {
                type: String,
                default: "CSAT13_B_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:116,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT13_C: {
            questionCode: {
                type: String,
                default: "CSAT13_C",
                trim: true
            },
            order: {
                type: Number,
                default:117,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT13_C_NUM: {
            questionCode: {
                type: String,
                default: "CSAT13_C_NUM",
                trim: true
            },
            order: {
                type: Number,
                default:118,
            },
            answer: {
                type:Number,
                trim: true,
                default: ''
            }
        },
        CSAT14: {
            questionCode: {
                type: String,
                default: "CSAT14",
                trim: true
            },
            order: {
                type: Number,
                default:119,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT14_OTHER: {
            questionCode: {
                type: String,
                default: "CSAT14_OTHER",
                trim: true
            },
            order: {
                type: Number,
                default:119,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        CSAT15: {
            questionCode: {
                type: String,
                default: "CSAT15",
                trim: true
            },
            order: {
                type: Number,
                default:120,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        FRRFF1: {
            questionCode: {
                type: String,
                default: "FRRFF1",
                trim: true
            },
            order: {
                type: Number,
                default:121,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        FRRFF2: {
            questionCode: {
                type: String,
                default: "FRRFF2",
                trim: true
            },
            order: {
                type: Number,
                default:122,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        FRRFF3: {
            questionCode: {
                type: String,
                default: "FRRFF3",
                trim: true
            },
            order: {
                type: Number,
                default:123,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        FRRFF4: {
            questionCode: {
                type: String,
                default: "FRRFF4",
                trim: true
            },
            order: {
                type: Number,
                default:124,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        FRRFF5: {
            questionCode: {
                type: String,
                default: "FRRFF5",
                trim: true
            },
            order: {
                type: Number,
                default:125,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        FRRFF6: {
            questionCode: {
                type: String,
                default: "FRRFF6",
                trim: true
            },
            order: {
                type: Number,
                default:126,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        FRRFF7: {
            questionCode: {
                type: String,
                default: "FRRFF7",
                trim: true
            },
            order: {
                type: Number,
                default:127,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        FRRFF8: {
            questionCode: {
                type: String,
                default: "FRRFF8",
                trim: true
            },
            order: {
                type: Number,
                default:128,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        FFP1: {
            questionCode: {
                type: String,
                default: "FFP1",
                trim: true
            },
            order: {
                type: Number,
                default:129,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        FFP2: {
            questionCode: {
                type: String,
                default: "FFP2",
                trim: true
            },
            order: {
                type: Number,
                default:130,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        FFP3: {
            questionCode: {
                type: String,
                default: "FFP3",
                trim: true
            },
            order: {
                type: Number,
                default:131,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        FFP4: {
            questionCode: {
                type: String,
                default: "FFP4",
                trim: true
            },
            order: {
                type: Number,
                default:132,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        FFP5: {
            questionCode: {
                type: String,
                default: "FFP5",
                trim: true
            },
            order: {
                type: Number,
                default:133,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        FFP6: {
            questionCode: {
                type: String,
                default: "FFP6",
                trim: true
            },
            order: {
                type: Number,
                default:134,
            },
            answer: {
                type:String,
                trim: true,
            }
        },
        FFP7: {
            questionCode: {
                type: String,
                default: "FFP7",
                trim: true
            },
            order: {
                type: Number,
                default:135,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        FFP8: {
            questionCode: {
                type: String,
                default: "FFP8",
                trim: true
            },
            order: {
                type: Number,
                default:136,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        },
        FFP9: {
            questionCode: {
                type: String,
                default: "FFP9",
                trim: true
            },
            order: {
                type: Number,
                default:137,
            },
            answer: {
                type:String,
                trim: true,
                default: ''
            }
        }

    }
});

mongoose.model('results', resultsSchema);
var results = mongoose.model('results').schema;

var FinalmeasuresSchema = new Schema({

    clientID : {
        type:  Schema.Types.ObjectId,
        ref: 'Client'
    },
    participantID : {
        type:  Schema.Types.ObjectId,
        ref: 'Participant'
    },
    type : {
        type: String,
        trim: true,
        default: 'Final Measures'
    },
    finalMeasures: [results]
});

mongoose.model('Finalmeasures', FinalmeasuresSchema);