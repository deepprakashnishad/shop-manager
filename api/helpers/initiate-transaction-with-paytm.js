module.exports = {


  friendlyName: 'Initiate transaction with paytm',


  description: '',


  inputs: {
    orderId:{ 
      type:"string",
      required: true
    },
    channelId: {
      type: "string",
      defaultsTo: "WEB"
    },
    clientId:{
      type: "string",
    },
    requestType:{
      type: "string",
      isIn: ['Payment', 'UNI_PAY'],
      defaultsTo: "Payment"
    },
    currency: {
      type: "string",
      defaultsTo: "INR"
    },
    transactionValue:{
      type: "number",
      required: true
    },
    personId: {
      type: "string",
      required: true
    }
  },


  exits: {
    success: {},
    invalidToken: {"description":"Provided token is invalid."},
    tokenExpired: {"description": "Permission denied. Token Expired."},
    authorizationFailed: {"success": false, "msg":"Permission denied", "description": "Unauthorized access attempted."},
    dbError: {success: false, "msg": "Some database error occured"}
  },


  fn: async function (inputs, exits) {
    if(inputs.orderId){
      try{
        const PaytmChecksum = require('paytmchecksum');
        const axios = require('axios');

        var paytmParams = {};

        paytmParams.body = {
            "requestType"   : inputs.requestType,
            "mid"           : sails.config.custom.PAYTM.merchantId,
            "websiteName"   : sails.config.custom.PAYTM.websiteName,
            "orderId"       : inputs.orderId,
            "callbackUrl"   : "https://localhost:1337/StaticPages/paytmCallback",
            "txnAmount"     : {
                "value"     : inputs.transactionValue,
                "currency"  : inputs.currency,
            },
            "userInfo"      : {
                "custId"    : inputs.personId,
            },
        };

        /*
        * Generate checksum by parameters we have in body
        * Find your Merchant Key in your Paytm Dashboard at https://dashboard.paytm.com/next/apikeys 
        */
        var checksum = await PaytmChecksum.generateSignature(JSON.stringify(paytmParams.body), sails.config.custom.PAYTM.merchantKey);
        paytmParams.head = {
            "signature"    : checksum
        };

        var post_data = JSON.stringify(paytmParams);

        var options = {
            port: 443,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        var result = await axios.post(
        	`${sails.config.custom.PAYTM.hostname}/theia/api/v1/initiateTransaction?mid=${sails.config.custom.PAYTM.merchantId}&orderId=${inputs.orderId}`,
        	paytmParams,
        	options
        );    

        //Call Fetch payment option api


        return exits.success(result.data);
        
      }catch(err){
        console.log(err);
      }
      return exits.success(false);
    }else{
      return exits.success(false);
    }
  }
};
