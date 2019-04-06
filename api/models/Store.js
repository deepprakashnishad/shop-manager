/**
 * Store.js
 *
 * @description :: A model definition represents a database table/collection.
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  attributes: {
  	storeId:{type: "string"},
    title: {type: "string", required:true},
    address:{model: "Address"},
    location:{type: "json"},
    person: {model: "person"},
    status: {type: "string", defaultsTo: "Active"}
  },

};

