module.exports = {


  friendlyName: 'FirebaseAuthTokenGenerator',


  description: 'Generate token for firebase login',


  inputs: {
    uid:{
      type: "string",
      required: true
    },
    additionalClaims:{
      type:"json",
      required: true,
    }
  },


  exits: {
    success:{
    },
    userIdMissing: {"description":"User id missing."}
  },


  fn: async function (inputs, exits) {
    var admin = require('firebase-admin');
    try{
      var fbAdmin = require('firebase-admin');
      if(!fbAdmin.apps.length){
        fbAdmin.initializeApp({
          credential: fbAdmin.credential.cert(sails.config.custom.FIREBASE_CREDENTIAL),
          databaseURL: "https://fir-erp-944d6.firebaseio.com",
          storageBucket: "fir-erp-944d6.appspot.com",
        });
      }
      var customToken = await fbAdmin.auth().createCustomToken(inputs.uid, inputs.additionalClaims);

      return exits.success(customToken);
    }catch(e){
      console.log(e);
      return exits.success(false);
    }
  }
};

