module.exports = {


  friendlyName: 'Activity Logger',


  description: 'Log activity to mongo db ActivityLog table',


  inputs: {
    token: {type: "string"},
    person: {type: "string"},
    entityAffected: {type: "string", required: true},
    actionType: {type: "string", isIn: ['CREATE', 'UPDATE', 'DELETE'], required: true},
    oldValue: {type: "json"},
    newValue: {type: "json"}
  },


  exits: {
    success: {},
  },


  fn: async function (inputs, exits) {
    try{
      if(token===undefined && inputs.person===undefined){
        return exits.success(false);  
      }
      if(inputs.actionType==="CREATE" && inputs.newValue===undefined){
        return exits.success(false);  
      }
      if(inputs.actionType==="UPDATE" && (inputs.newValue===undefined || inputs.oldValue===undefined)){
        return exits.success(false);  
      }
      if(inputs.personId===undefined){
        payload = await sails.helpers.verifyJwt.with({token: inputs.token})
          .intercept('invalidToken', ()=>'invalidToken')
          .intercept('tokenExpired', ()=>'tokenExpired');
        inputs.person = payload['uid'];
      }
      delete inputs['token'];
      ActivityLog.create(inputs).then((result)=>{});
      return exits.success(true);
    }catch(err){
      console.log(err);
      return exits.success(false);  
    }
    return exits.success(false);
  }
};

