module.exports = {

  friendlyName: 'Fetch complete categoryNode tree',


  description: '',

  inputs: {
    categoryNode: {
      type: "json",
      required: true
    }
  },

  exits: {
    success: {},
    dbError: {success: false, "msg": "Some database error occured"}
  },

  fn: async function (inputs,exits) {
    var categoryNode;
    categoryNode = inputs.categoryNode;
    try{
      categoryNode = await CategoryTreeNode.findOne({id: categoryNode.id}).populate('childrens');
      for (var i = 0; i < categoryNode.childrens.length; i++) {
          categoryNode.childrens[i] = await sails.helpers.fetchCompleteCategoryTree(categoryNode.childrens[i]);
      }
    }catch(error){
      return 'dbError';
    }
    return exits.success(categoryNode);
  }
};

