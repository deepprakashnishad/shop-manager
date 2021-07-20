/**
 * Route Mappings
 * (sails.config.routes)
 *
 * Your routes tell Sails what to do each time it receives a request.
 *
 * For more information on configuring custom routes, check out:
 * https://sailsjs.com/anatomy/config/routes-js
 */

module.exports.routes = {

  /***************************************************************************
  *                                                                          *
  * Make the view located at `views/homepage.ejs` your home page.            *
  *                                                                          *
  * (Alternatively, remove this and add an `index.html` file in your         *
  * `assets` directory)                                                      *
  *                                                                          *
  ***************************************************************************/

  '/': { view: 'pages/homepage' },


  /***************************************************************************
  *                                                                          *
  * More custom routes here...                                               *
  * (See https://sailsjs.com/config/routes for examples.)                    *
  *                                                                          *
  * If a request to a URL doesn't match any of the routes in this file, it   *
  * is matched against "shadow routes" (e.g. blueprint routes).  If it does  *
  * not match any of those, it is matched against static assets.             *
  *                                                                          *
  ***************************************************************************/

  '/getPrivacyPolicy':{controller: "StaticPage", action:"getPrivacyPolicy"},
  '/getTnC':{controller: "StaticPage", action:"getTnC"},
  '/getActivityLog':{controller: "StaticPage", action:"getActivityLog"},
  '/getActivityLog/count':{controller: "StaticPage", action:"getActivityLogCount"},
  '/submitFeedback': {controller: "StaticPage", action: "submitFeedback"},
  'POST /StaticPage/createStaticPage': {controller: "StaticPage", action: "createStaticPage"},
  'PUT /StaticPage/updateStaticPage': {controller: "StaticPage", action: "updateStaticPage"},
  'DELETE /StaticPage/deleteStaticPage/:id': {controller: "StaticPage", action: "deleteStaticPage"},
  'GET /StaticPage/getPages/:id?': {controller: "StaticPage", action: "getStaticPages"},
  'GET /StaticPage/getPages': {controller: "StaticPage", action: "getStaticPages"},

  'POST /payment/verifyRazorpayPayment': {controller: "payment/Razorpay", action: "verifyPayment"},
  // 'POST /payment/retryPayment': {controller: "payment/Payment", action: "retryPayment"},
  'GET /payment/checkPayment': {controller: "payment/Payment", action:"checkPayment"},

  'POST /deleteFBData': {controller: "StaticPage", action: "deleteFacebookData"},
  'POST /logger': {controller: "StaticPage", action: "logger"},
  'POST /testSender': {controller: "StaticPage", action: "testSender"},

  'POST /UserLogin': {controller: "UserLogin", action:"signup"},
  'DELETE /UserLogin/:personId': {controller: "UserLogin", action:"delete"},
  'PUT /UserLogin': {controller: "UserLogin", action:"update"},
  'PUT /UserLogin/resetUserPasswordByAdmin': {controller: "UserLogin", action:"resetUserPasswordByAdmin"},
  'POST /UserLogin/login': {
      controller: "UserLogin", 
      action:"login"
  },
  'POST /UserLogin/resetPassword': {controller: "UserLogin", action:"sendResetPasswordCode"},
  'POST /UserLogin/updatePasswordWithResetCode': {controller: "UserLogin", action:"updatePasswordWithResetCode"},

  'POST /Role': {controller: "Role", action:"create"},
  'DELETE /Role/:id': {controller: "Role", action:"delete"},
  'PUT /Role': {controller: "Role", action:"update"},
  'PUT /Role/updatePermissionCollection': {controller: "Role", action:"updateRolePermissions"},
  'GET /Role': {controller: "Role", action:"get"},

  'POST /Permission': {controller: "Permission", action:"create"},
  'DELETE /Permission/:id': {controller: "Permission", action:"delete"},
  'PUT /Permission': {controller: "Permission", action:"update"},
  'GET /Permission': {controller: "Permission", action:"get"},

  'POST /Banner': {controller: "Banner", action:"create"},
  'DELETE /Banner/:id': {controller: "Banner", action:"delete"},
  'PUT /Banner': {controller: "Banner", action:"update"},
  'GET /Banner': {controller: "Banner", action:"get"},

  'POST /Section': {controller: "shoppin/Section", action:"create"},
  'DELETE /Section/:id': {controller: "shoppin/Section", action:"delete"},
  'PUT /Section': {controller: "shoppin/Section", action:"update"},
  'PUT /Section/updateProductIds': {controller: "shoppin/Section", action:"updateProductIds"},
  'GET /Section': {controller: "shoppin/Section", action:"get"},

  'POST /Person': {controller: "Person", action:"create"},
  'DELETE /Person/:id': {controller: "Person", action:"delete"},
  'PUT /Person': {controller: "Person", action:"update"},  
  'GET /Person': {controller: "Person", action:"get"},  
  'GET /Person/get': {controller: "Person", action:"fetchFilteredList"},  
  'PATCH /Person/assignPermission': {controller: "Person", action:"assignPermissionToPerson"},  
  'PATCH /Person/removePermission': {controller: "Person", action:"removePermissionFromPerson"}, 
  'PATCH /Person/updatePermissionCollection': {controller: "Person", action:"updatePermissions"}, 

  'POST /Order': {controller: "shoppin/Order", action:"create"},
  'GET /Order': {controller: "shoppin/Order", action:"get"},
  'GET /Order/list': {controller: "shoppin/Order", action:"list"},
  'GET /Order/detail': {controller: "shoppin/Order", action:"getOrderDetail"},  
  'PUT /Order/updateStatus': {controller: "shoppin/Order", action:"updateStatus"},  

  'POST /Address': {controller: "Address", action:"create"},
  'DELETE /Address/:id': {controller: "Address", action:"delete"},
  'PUT /Address': {controller: "Address", action:"update"},
  'GET /Address/:forType': {controller: "Address", action:"get"},

  'POST /Brand': {controller: "Brand", action:"create"},
  'DELETE /Brand/:id': {controller: "Brand", action:"delete"},
  'PUT /Brand': {controller: "Brand", action:"update"},
  'GET /Brand': {controller: "Brand", action:"get"},
  'POST /Brand/uploadAvatar': {controller: "Brand", action:"uploadAvatar"},

  'POST /Facet': {controller: "Facet", action:"create"},
  'DELETE /Facet/:id': {controller: "Facet", action:"delete"},
  'PUT /Facet': {controller: "Facet", action:"update"},
  'GET /Facet': {controller: "Facet", action:"get"},

  'POST /rating': {controller: "Rating", action:"create"},
  'DELETE /rating/:id': {controller: "Rating", action:"delete"},
  'PUT /rating': {controller: "Rating", action:"update"},
  'GET /rating': {controller: "Rating", action:"get"},

  'POST /Category': {controller: "Category", action:"create"},
  'DELETE /Category/:id': {controller: "Category", action:"delete"},
  'PUT /Category': {controller: "Category", action:"update"},
  'GET /Category': {controller: "Category", action:"get"},
  'GET /Category/fetchCategoryTree': {controller: "Category", action:"fetchCategoryTree"},
  'GET /Category/getSearchOptions': {controller: "Category", action:"getSearchOptions"},
  'PATCH /Category/assignFacets': {controller: "Category", action:"assignFacets"},  
  'PATCH /Category/removeFacets': {controller: "Category", action:"removeFacets"}, 
  'PATCH /Category/updateFacets': {controller: "Category", action:"updateFacets"}, 
  'PATCH /Category/assignParents': {controller: "Category", action:"assignParents"},  
  'PATCH /Category/removeParents': {controller: "Category", action:"removeParents"}, 
  'PATCH /Category/updateParents': {controller: "Category", action:"updateParents"},
  'PATCH /Category/assignChildrens': {controller: "Category", action:"assignChildrens"},  
  'PATCH /Category/removeChildrens': {controller: "Category", action:"removeChildrens"}, 
  'PATCH /Category/updateChildrens': {controller: "Category", action:"updateChildrens"},  

  'POST /CategoryTree': {controller: "CategoryTree", action:"create"},
  'DELETE /CategoryTree/:id': {controller: "CategoryTree", action:"delete"},
  'PUT /CategoryTree': {controller: "CategoryTree", action:"update"},
  'GET /CategoryTree': {controller: "CategoryTree", action:"get"},
  'GET /CategoryTree/fetchCategoryTree': {controller: "CategoryTree", action:"fetchCategoryTree"},

  'PUT /Cart': {controller: "Cart", action:"update"},
  'GET /Cart': {controller: "Cart", action:"get"},
  'PUT /Cart/syncCart': {controller: "Cart", action:"syncCart"},

  'POST /Product': {controller: "Product", action:"create"},
  'DELETE /Product/:id': {controller: "Product", action:"delete"},
  'PUT /Product': {controller: "Product", action:"update"},
  'GET /Product': {controller: "Product", action:"get"},
  'GET /Product/:id': {controller: "Product", action:"getProductById"},
  'GET /Product/getByIds': {controller: "Product", action:"getByIds"},
  'GET /Product/getByFilter': {controller: "Product", action:"getByFilter"},
  'GET /Product/getProductByCategoryId': {controller: "Product", action:"getProductByCategoryId"},
  'PATCH /Product/assignVariants': {controller: "Product", action:"assignVariants"},  
  'PATCH /Product/removeVariants': {controller: "Product", action:"removeVariants"},
  'POST /Product/uploadImages': {controller: "Product", action:"uploadImages"},
  'PATCH /Product/removeProductImage': {controller: "Product", action: "removeProductImage"},

  'GET /Shoppin': {controller: "shoppin/ShoppingProduct", action:"get"},
  'GET /Shoppin/:id': {controller: "shoppin/ShoppingProduct", action:"getProductById"},
  'GET /Shoppin/getByIds': {controller: "shoppin/ShoppingProduct", action:"getByIds"},
  'GET /Shoppin/getByFilter': {controller: "shoppin/ShoppingProduct", action:"getByFilter"},
  'GET /Shoppin/getProductByCategoryId': {controller: "shoppin/ShoppingProduct", action:"getProductByCategoryId"},

  'POST /Variant': {controller: "Variant", action:"create"},
  'DELETE /Variant/:id': {controller: "Variant", action:"delete"},
  'PUT /Variant': {controller: "Variant", action:"update"},
  'GET /Variant/getById/:id': {controller: "Variant", action:"getById"},
  'GET /Variant/getByProductId/:productId': {controller: "Variant", action:"getByProductId"},
  'POST /Variant/uploadImages': {controller: "Variant", action:"uploadImages"},
  'PATCH /Variant/removeVariantImage': {controller: "Variant", action: "removeVariantImage"},

  'POST /Store': {controller: "Store", action:"create"},
  'DELETE /Store/:id': {controller: "Store", action:"delete"},
  'PUT /Store': {controller: "Store", action:"update"},
  'GET /Store': {controller: "Store", action:"get"},

  'POST /Inventory': {controller: "Inventory", action:"create"},
  'DELETE /Inventory/:storeid/:productid': {controller: "Inventory", action:"delete"},
  'PUT /Inventory': {controller: "Inventory", action:"update"},
  'GET /Inventory': {controller: "Inventory", action:"get"},

  'POST /Price': {controller: "Price", action:"create"},
  'DELETE /Price/:storeid/:productid': {controller: "Price", action:"delete"},
  'PUT /Price': {controller: "Price", action:"update"},
  'GET /Price': {controller: "Price", action:"get"},

  'POST /delivery': {controller: "shoppin/Delivery", action:"bulkUpload"},
  'GET /delivery/checkPincodeAvailability/:pincode': {controller: "shoppin/Delivery", action:"checkPincodeAvailability"},

  'GET /Test/firebase': { controller: "TestController", action: "initializeFirebase"}
};
//Added to restart server