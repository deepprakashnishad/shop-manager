module.exports = {

  friendlyName: 'Fetch complete categoryNode tree',


  description: '',

  inputs: {
    id: {
      type: "json",
      required: true
    },
    token:{
      type:"string"
    }
  },

  exits: {
    success: {},
    dbError: {success: false, "msg": "Some database error occured"}
  },

  fn: async function (inputs,exits) {
    try{
      let node = await CategoryTreeNode.findOne({id: inputs.id}).populate('childrens');
      
      for (var i = 0; i < node.childrens.length; i++) {
        await sails.helpers.deleteCategorySubTree(node.childrens[i].id);
      }  
      var categoryNode = await CategoryTreeNode.destroyOne({id: node.id});
    }catch(error){
      return 'dbError';
    }
    return exits.success(categoryNode);
  }
};

