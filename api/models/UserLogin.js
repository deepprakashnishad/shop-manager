/**
 * UserLogin.js
 *
 * @description :: A model definition.  Represents a database table/collection/etc.
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  attributes: {
    loginType:{
        type: "String",
        isIn: ["Google", "Facebook", "MobileAuthentication", "Portal"],
        defaultsTo: "Portal"
    },
    token1:{
        type: "String"
    },
    token2:{
        type: "String"
    },
    email:{
        type:"String",
        unique: true,
        isEmail: true
    },
    mobile:{
        type:"string",
        unique: true,
    },
    person: {
        model: "Person",
        required: true,
        unique: true
    },
    password: {
        type: "String",
        maxLength: 64,
        minLength: 4,
        allowNull: true
    },
    issuer_unique_userid: {
        type: "String",
        allowNull: true
    },
  },
  beforeCreate: async function (valuesToSet, proceed) {
        if(valuesToSet.password){
            const crypto = require('crypto');
            const hash = crypto.createHmac('sha256', sails.config.models.dataEncryptionKeys.passHashKey)
                           .update(valuesToSet.password)
                           .digest('hex');
            valuesToSet.password = hash;
        }
        console.log(valuesToSet.mobile);
        console.log(valuesToSet.email.length);
        if(valuesToSet.mobile.length==0 && valuesToSet.email.length==0){
            console.log("Could not create user");
          return null;
        }
        return proceed();
  },
  beforeUpdate: async function (valuesToSet, proceed) {
        if(valuesToSet.password){
            const crypto = require('crypto');
            const hash = crypto.createHmac('sha256', sails.config.models.dataEncryptionKeys.passHashKey)
                           .update(valuesToSet.password)
                           .digest('hex');
            valuesToSet.password = hash;
        }
        if((valuesToSet.hasOwnProperty("mobile") && valuesToSet.mobile == null) || 
            (valuesToSet.hasOwnProperty("email") && valuesToSet.email == null)){
          return null;
        }
        return proceed();
  },
};

