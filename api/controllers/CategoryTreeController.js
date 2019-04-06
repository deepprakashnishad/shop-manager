/**
 * CategoryController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

module.exports = {
  create: async function (req, res) {
    const isAuthorized = await sails.helpers.authorizeUser.with
    ({token: req.headers.authorization, "permission": "CREATE_CATEGORY"})
    .intercept('tokenExpired', ()=>{
      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
    })
    .intercept('invalidToken', ()=>{
      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
    }).intercept('dbError', ()=>{
      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
    });
    if(isAuthorized){
      try{
          
          let categoryNode = {};
          categoryNode.title = req.body.category.title;
          categoryNode.category = req.body.category.id;

          if(req.body.parent){
            categoryNode.ancestors = req.body.parent.ancestors +"/"+ req.body.category.title;
            categoryNode.parent = req.body.parent.id;
          }else{
            categoryNode.ancestors = req.body.category.title;
          }

          let categoryTreeNode = await CategoryTreeNode.create(categoryNode).fetch();
          categoryTreeNode = await CategoryTreeNode
                              .findOne({id: categoryTreeNode.id})
                              .populate("childrens");
          let parent;
          if(req.body.parent){
            await CategoryTreeNode.addToCollection(req.body.parent.id, "childrens")
              .members([categoryTreeNode.id]);  
            parent = await CategoryTreeNode.findOne({id: req.body.parent.id}).populate("childrens");
          }else{
            parent = null;
          }
          
          return res.successResponse({node:categoryTreeNode, parent:parent }, 201, null, true, "Category created successfully");
      }catch(err){
        switch(err.code){
          case 'UsageError': return res.badRequest(err);
            break;
          case 'E_UNIQUE': return res.successResponse({msg: "Unique constraint voilated"}, 400, null, false, "Unique constraint voilated");
          default: {
            throw err;
          }
        }
      }
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
  },

  /**
   * `ClassroomSyllabusController.update()`
   */
  update: async function (req, res) {
    const isAuthorized = await sails.helpers.authorizeUser.with(
      {token: req.headers.authorization, "permission": "UPDATE_CATEGORY"})
    .intercept('tokenExpired', ()=>{
      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
    })
    .intercept('invalidToken', ()=>{
      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
    }).intercept('dbError', ()=>{
      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
    });
    if(isAuthorized){
      try{
        let category = req.body;
        category.childrens = category.childrens.map((children) => children.id);
        category.parents = category.parents.map((parent) => parent.id);
        category.primaryFacets = category.primaryFacets.map((facet) => facet.id);
        category.secondaryFacets = category.secondaryFacets.map((facet) => facet.id);
        category.filterFacets = category.filterFacets.map((facet) => facet.id);
        category = await Category.updateOne({id: category.id}, category);
        return res.successResponse(category, 200, null, true, "Category updated successfully");
      }catch(err){
        switch(err){
          case 'UsageError': return res.badRequest(err);
            break;
          default: {
            throw err;
          }
        }
      }
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
  },

  /**
   * `ClassroomSyllabusController.delete()`
   */
  delete: async function (req, res) {
    const isAuthorized = await sails.helpers.authorizeUser.with(
      {token: req.headers.authorization, "permission": "DELETE_CATEGORY"})
    .intercept('tokenExpired', ()=>{
      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
    })
    .intercept('invalidToken', ()=>{
      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
    }).intercept('dbError', ()=>{
      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
    });
    if(isAuthorized){
      try{
          var node = await sails.helpers.deleteCategorySubTree(req.params.id, "Token 1");
          // let category = await CategoryTreeNode.destroyOne({id: req.params.id});
        return res.successResponse(node, 200, null, true, "Category deleted successfully");
      }catch(err){
        switch(err){
          case 'UsageError': return res.badRequest(err);
            break;
          default: {
            throw err;
          }
        }
      }
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
  },

  /**
   * `ClassroomSyllabusController.get()`
   */
  get: async function (req, res) {
    if(req.query){
    var categorys = await Category.find(req.query)
        .populate("parents")
        .populate("childrens");       
    }else{
      var categorys = await Category.find()
      .populate("parents")
      .populate("childrens");     
    }
    return res.successResponse(categorys, 200, null, true, '${categorys.size()} categorys are found.');
  },

  fetchCategoryTree: async function(req, res){
    let departments = await CategoryTreeNode.find({parent: null})
                      .populate('childrens');

    for (var i = departments.length - 1; i >= 0; i--) {
      departments[i] = await sails.helpers.fetchCompleteCategoryTree(departments[i]/*, departments[i].title*/);
    }
    return res.successResponse(departments, 200, null, true, '${categorys.size()} categorys are found.');
  },

  assignChildrens: async function(req, res){
    const isAuthorized = await sails.helpers.authorizeUser
    .with({token: req.headers.authorization, "permission": "UPDATE_CATEGORY"})
    .intercept('tokenExpired', ()=>{
      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
    })
    .intercept('invalidToken', ()=>{
      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
    }).intercept('dbError', ()=>{
      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
    });
    if(isAuthorized){
      var childrenIds=[];
      if(typeof req.body.childrens[0] == "string"){
        childrenIds = req.body.childrens;
      }else{
        for (var i = 0; i < req.body.childrens.length; i++) {
          childrenIds.push(req.body.childrens[i].id);
        }
      }
      await Category.addToCollection(req.body.id, "childrens").members(childrenIds);
      var category = await Category.findOne({id: req.body.id}).populate("childrens");
      return res.successResponse(category, 200, null, true, "Childrens assigned successfully to category");      
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied"); 
    }
  },
  
  removeChildrens: async function(req, res){
    const isAuthorized = await sails.helpers.authorizeUser
    .with({token: req.headers.authorization, "permission": "UPDATE_CATEGORY"})
    .intercept('tokenExpired', ()=>{
      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
    })
    .intercept('invalidToken', ()=>{
      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
    }).intercept('dbError', ()=>{
      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
    });
    var childrenIds=[];
    if(typeof req.body.childrens[0] == "string"){
      childrenIds = req.body.childrens;
    }else{
      for (var i = 0; i < req.body.childrens.length; i++) {
        childrenIds.push(req.body.childrens[i].id);
      }
    }
    if(isAuthorized){
      await Category.removeFromCollection(req.body.id, "childrens").members(childrenIds);
      var category = await Category.findOne({id: req.body.id}).populate("childrens");
      return res.successResponse(category, 200, null, true, "Childrens removed successfully");      
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
  },

  updateChildrens: async function(req, res){
    const isAuthorized = await sails.helpers.authorizeUser
    .with({token: req.headers.authorization, "permission": "UPDATE_CATEGORY"})
    .intercept('tokenExpired', ()=>{
      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
    })
    .intercept('invalidToken', ()=>{
      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
    }).intercept('dbError', ()=>{
      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
    });
    if(isAuthorized){
      let childrenIds = [];
      if(typeof req.body.childrens[0] == "string"){
        childrenIds = req.body.childrens;
      }else{
        for (var i = 0; i < req.body.childrens.length; i++) {
          childrenIds.push(req.body.childrens[i].id);
        }
      }
      await Category.replaceCollection(req.body.id, "childrens").members(childrenIds);
      var category = await Category.findOne({id: req.body.id}).populate("childrens");
      return res.successResponse(category, 200, null, true, "Category updated successfully");
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
  }
};


