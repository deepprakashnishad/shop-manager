module.exports = {


  friendlyName: 'Update tree node level',


  description: '',


  inputs: {
    sylDetail: {
      type: "json",
      required: true
    }
  },


  exits: {
    success: {},
    dbError: {success: false, "msg": "Some database error occured"}
  },


  fn: async function (inputs) {
    var sylDetail;
    sylDetail = inputs.sylDetail;
    try{
      sylDetail = await SylDetail.findOne({id: sylDetail.id})
                            .populate('topics').populate('children', {sort: 'order ASC'});
      await SylDetail.updateOne({id: sylDetail.id}).set({level: sylDetail.level-1});
      for (var i = 0; i < sylDetail.children.length; i++) {
        sylDetail.children[i] = 
                    await sails.helpers.updateTreeNodeLevel(sylDetail.children[i]);
      }
    }catch(error){
      return 'dbError';
    }
    return exits.success(sylDetail);
  }
};

