var admin = require('firebase-admin');

var serviceAccount = require("./../../firebaseServiceAccountKey.json")

module.exports = {


  friendlyName: 'Firebase authenticator',


  description: '',


  inputs: {

  },


  exits: {
    success: {}
  },


  fn: async function (inputs, exits) {
    var firebaseToken;
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: "shop-manager1.appspot.com",
      databaseURL: 'https://shop-manager1.firebaseio.com'
    });

    var bucket = admin.storage().bucket();

    await bucket.upload('/media/deep/Projects/nodejs/myshop/assets/images/brands/5c948bb0472ea83e56f0507a.png',{
      gzip:true,
      destination:"product",
      public: true,
      metadata:{
        cacheControl: 'public, max-age=31536000'
      }
    }, function(err, file, apiResponse){
      console.log(err);
      // console.log(apiResponse);
      console.log(file);
      return exits.success(apiResponse);
    });
    console.log(`file uploaded to ${bucket.name}.`);
    
  }


};

