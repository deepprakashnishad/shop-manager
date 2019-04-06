module.exports = {


  friendlyName: 'Model error',


  description: '',


  inputs: {
    name:{
      type:"string",
      required: true
    },
    message:{
      type: "string",
      description: "Error message to display"
    },
    code: {
      type: "string",
      description: "Error code",
      defaultsTo: "UsageError"
    }
  },


  exits: {

    success: {},

  },


  fn: async function (inputs, exits) {
    var err = new Error();
    err.name = inputs.name;
    err.code = inputs.code;
    err.message = inputs.message;
    exits.success(err);
  }


};

