/**
 * ProductController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

module.exports = {
  get: async function (req, res) {
    req.query['status'] = 'Active';
    if(req.query){
      var products = await Product.find(req.query).populate("brand").sort("sortIndex DESC");       
    }else{
      var products = await Product.find().populate("brand").sort("sortIndex DESC");      
    }
    return res.successResponse(products, 200, null, true, '${products.size()} products are found.');
  },

  getProductById: async function(req, res){
    var product = await Product.findOne({id: req.params.id, status: 'Active'}).populate("brand");
    if(product){
      var ratings = await Rating.find({recipientId: req.params.id, recipientType: "product"});
      product['ratings'] = ratings;
      return res.successResponse(product, 200, null, true, `${product.name} has been found`);
    }else{
      return res.successResponse({msg: "Product not found", success: false}, 200, null, false, `Product could not be found`);
    }
  },

  getByFilter: async function(req, res){
    var searchFilter={};
    searchFilter['status'] = 'Active';
    if(req.query.productIds){
      searchFilter['id'] = req.query.productIds.split(",");
    }

    else if(req.query.searchType && req.query.searchType==="STRING_SEARCH"){
      if(req.query.type && req.query.text){
        if(req.query.type === "category"){
          searchFilter['taxonomies'] = {contains: req.query.text}
        }else if(req.query.type === "brand"){
          var brand = await Brand.findOne({where: {or: [{lname: req.query.text}, {sname: req.query.text}]}});
          var products = await Product.find({brand: brand.id, status: 'Active'}).populate("brand").sort("sortIndex DESC");
          return res.successResponse(products, 200, null, true, `Product list retrieved successfully`);      
        }else{
          var products = await Product.find({
            where: {
              status: 'Active', 
              or: [{lname: req.query.text}, {name: req.query.text}]
            }
          }).populate("brand").sort("sortIndex DESC");
          return res.successResponse(products, 200, null, true, `Product list retrieved successfully`);      
        }
      }else{
        return res.successResponse({code:"MissingParameters"}, 400, null, false, "Search type and text are required."); 
      }
    }

    else if(req.query.taxonomy){
      searchFilter['taxonomies'] = {contains: req.query.taxonomy};
    }
    searchFilter['status'] = 'Active';
    var products = await Product.find(searchFilter).populate("brand").sort("sortIndex DESC");
    return res.successResponse(products, 200, null, true, `Product list retrieved successfully`);
  },  

  getProductByCategoryId: async function (req, res) {
    var categoryNodes = await CategoryTreeNode.find({category: req.query.categoryId}).populate('childrens').populate("category");
    if(categoryNodes.length===0){
      var categoryNode = await Category.findOne({id: req.query.categoryId});
    }else{
      var categoryNode = categoryNodes[0];
    }
    var results = {};
    if(categoryNode && categoryNode.childrens){
      for(var child of categoryNode.childrens){
        if(child.ancestors){
          var products = await Product.find({"taxonomies": {contains: child.ancestors}, "status": "Active"}).populate("brand").sort("sortIndex DESC");
          if(products && products.length>0){
            results[child.ancestors] = products;
          }
        }
      }
    }
    if(categoryNode && categoryNode.title){
      var products = await Product.find({"taxonomies": {contains: categoryNode.title}, "status": "Active"}).populate("brand").sort("sortIndex DESC");
      if(products && products.length>0){
        if(categoryNode.ancestors){
          results[categoryNode.ancestors] = products;
        }else{
          results[categoryNode.title] = products;
        }
      }
    }
    return res.successResponse(results, 200, null, true, results.length>0?"Products fetched successfully":"No products found");
  },
};


