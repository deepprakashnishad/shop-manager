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
        let category = await Category.create(req.body).fetch();
        //Log to activity log table
        sails.helpers.activityLogger.with({
            token: req.headers.authorization,
            entityAffected: Category.tableName,
            actionType: 'CREATE',
            newValue: category
          }).tolerate(()=>{
            console.log("Failed to log activity");
          }).then((result)=>{
            if(result){
              console.log("Activity logged successfully");
            }else{
              console.log("Failed to log activity");
            }
          });
        return res.successResponse(category, 201, null, true, "Category created successfully");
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
        var oldCategory = await Category.findOne({id: category.id});
        if(category.childrens){
          category.childrens = category.childrens.map((children) => children.id);
        }
        if(category.parents){
          category.parents = category.parents.map((parent) => parent.id);
        }
        if(category.primaryFacets){
          category.primaryFacets = category.primaryFacets.map((facet) => facet.id);
        }
        if(category.secondaryFacets){
          category.secondaryFacets = category.secondaryFacets.map((facet) => facet.id);
        }
        if(category.filterFacets){
          category.filterFacets = category.filterFacets.map((facet) => facet.id);
        }
        category = await Category.updateOne({id: category.id}, category);

        //Log to activity log table
        sails.helpers.activityLogger.with({
            token: req.headers.authorization,
            entityAffected: Category.tableName,
            actionType: 'UPDATE',
            newValue: category,
            oldValue: oldCategory
          }).tolerate(()=>{
            console.log("Failed to log activity");
          }).then((result)=>{
            if(result){
              console.log("Activity logged successfully");
            }else{
              console.log("Failed to log activity");
            }
          });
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
        let category = await Category.destroyOne({id: req.params.id});
        //Log to activity log table
        sails.helpers.activityLogger.with({
              token: req.headers.authorization,
              entityAffected: Category.tableName,
              actionType: 'DELETE',
              oldValue: category
            }).tolerate(()=>{
              console.log("Failed to log activity");
            }).then((result)=>{
              if(result){
                console.log("Activity logged successfully");
              }else{
                console.log("Failed to log activity");
              }
            });
        return res.successResponse(category, 200, null, true, "Category deleted successfully");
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
      var categories = await Category.find(req.query).sort("sortIndex DESC");      
    }else{
      var categories = await Category.find().sort("sortIndex DESC")
      .populate("primaryFacets")
      .populate("secondaryFacets")
      .populate("filterFacets")
      .populate("parents")
      .populate("childrens");     
    }
    return res.successResponse(categories, 200, null, true, '${categories.size()} categories are found.');
  },

  fetchCategoryTree: async function(req, res){
    let departments = await CategoryTreeNode.find({parent: null})
                      .populate('childrens');

    for (var i = departments.length - 1; i >= 0; i--) {
      departments[i] = await sails.helpers.fetchCompleteCategoryTree(departments[i]/*, departments[i].title*/);
    }
    return res.successResponse(departments, 200, null, true, '${categorys.size()} categorys are found.');
  },

  assignFacets: async function(req, res){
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
      var facetIds=[];
      if(typeof req.body.facets[0] == "string"){
        facetIds = req.body.facets;
      }else{
        for (var i = 0; i < req.body.facets.length; i++) {
          facetIds.push(req.body.facets[i].id);
        }
      }
      await Category.addToCollection(req.body.id, "primaryFacets").members(facetIds);
      var category = await Category.findOne({id: req.body.id})
                      .populate("primaryFacets")
                      .populate("secondaryFacets")
                      .populate("filterFacets")
                      .populate("parents")
                      .populate("childrens");     ;
      return res.successResponse(category, 200, null, true, "Facets assigned successfully to category");      
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied"); 
    }
  },
  
  removeFacets: async function(req, res){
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
    var facetIds=[];
    if(typeof req.body.facets[0] == "string"){
      facetIds = req.body.facets;
    }else{
      for (var i = 0; i < req.body.facets.length; i++) {
        facetIds.push(req.body.facets[i].id);
      }
    }
    if(isAuthorized){
      await Category.removeFromCollection(req.body.id, "primaryFacets").members(facetIds);
      var category = await Category.findOne({id: req.body.id}).populate("facets");
      return res.successResponse(category, 200, null, true, "Facets removed successfully");      
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
  },

  updateFacets: async function(req, res){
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
      let facetIds = [];
      if(typeof req.body.facets[0] == "string"){
        facetIds = req.body.facets;
      }else{
        for (var i = 0; i < req.body.facets.length; i++) {
          facetIds.push(req.body.facets[i].id);
        }
      }
      await Category.replaceCollection(req.body.id, "primaryFacets").members(facetIds);
      var category = await Category.findOne({id: req.body.id}).populate("facets");
      return res.successResponse(category, 200, null, true, "Category updated successfully");
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
  },

  assignParents: async function(req, res){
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
      var parentIds=[];
      if(typeof req.body.parents[0] == "string"){
        parentIds = req.body.parents;
      }else{
        for (var i = 0; i < req.body.parents.length; i++) {
          parentIds.push(req.body.parents[i].id);
        }
      }
      await Category.addToCollection(req.body.id, "parents").members(parentIds);
      var category = await Category.findOne({id: req.body.id}).populate("parents");
      return res.successResponse(category, 200, null, true, "Parents assigned successfully to category");      
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied"); 
    }
  },
  
  removeParents: async function(req, res){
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
    var parentIds=[];
    if(typeof req.body.parents[0] == "string"){
      parentIds = req.body.parents;
    }else{
      for (var i = 0; i < req.body.parents.length; i++) {
        parentIds.push(req.body.parents[i].id);
      }
    }
    if(isAuthorized){
      await Category.removeFromCollection(req.body.id, "parents").members(parentIds);
      var category = await Category.findOne({id: req.body.id}).populate("parents");
      return res.successResponse(category, 200, null, true, "Parents removed successfully");      
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
  },

  updateParents: async function(req, res){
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
      let parentIds = [];
      if(typeof req.body.parents[0] == "string"){
        parentIds = req.body.parents;
      }else{
        for (var i = 0; i < req.body.parents.length; i++) {
          parentIds.push(req.body.parents[i].id);
        }
      }
      await Category.replaceCollection(req.body.id, "parents").members(parentIds);
      var category = await Category.findOne({id: req.body.id}).populate("parents");
      return res.successResponse(category, 200, null, true, "Category updated successfully");
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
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
  },

  getSearchOptions: async function(req, res){
    var resultSize = 10;
    if(req.query.resultSize){
      resultSize = req.query.resultSize;
    }
    if(req.query.searchStr===undefined){
      req.query['searchStr'] = "";
    }
    var searchResults = [];
    var collection = Category.getDatastore().manager.collection(Category.tableName);
    var result = await collection.find({ title: { $regex: `^${req.query.searchStr}.*`, $options: 'i'} });
    var categories = await result.toArray();
    searchResults = categories.map(category => {return {displayName: category.title, type: "category"}});

    if(searchResults.length < resultSize){
      var collection = Brand.getDatastore().manager.collection(Brand.tableName);
      var result = await collection.find({ $or: [
          {sname: { $regex: `^${req.query.searchStr}.*`, $options: 'i'}},
          {lname: { $regex: `^${req.query.searchStr}.*`, $options: 'i'}}
        ]  
      });
      var brands = await result.toArray();
      brands.forEach(brand => {
        searchResults.push({displayName: brand.lname, type: "brand"});
      });
    }

    if(searchResults.length < resultSize){
      var collection = Product.getDatastore().manager.collection(Product.tableName);
      var result = await collection.find({ $or: [
          {name: { $regex: `^${req.query.searchStr}.*`, $options: 'i'}},
          {lname: { $regex: `^${req.query.searchStr}.*`, $options: 'i'}}
        ]  
      });
      var products = await result.toArray();
      products.forEach(product => {
        searchResults.push({displayName: product.name, type: "product"});
      });
    }
    return res.successResponse(searchResults, 200, null, true, "Results retrieved successfully");
  }
};


