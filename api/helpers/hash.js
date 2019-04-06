module.exports = {


  friendlyName: 'Hash',


  description: 'Hash given string.',


  inputs: {
    inputStr:{
      type: "string",
      required: true,
      description:"Any string for which hash is to be created"
    }
  },


  exits: {

  },


  fn: async function (inputs, exits) {
      // var md5 = require('md5');

      const crypto = require('crypto');
      const secret = sails.config.models.dataEncryptionKeys.passHashKey;
      const hash = crypto.createHmac('sha256', secret)
                   .update(inputs.inputStr)
                   .digest('hex');
      // All done.
      return exits.success(hash);
  }


};

