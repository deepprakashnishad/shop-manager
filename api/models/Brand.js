/**
 * Brand.js
 *
 * @description :: A model definition represents a database table/collection.
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  attributes: {
    sname: {type: "string", required:true, unique: true},
    lname: {type: "string"},
    img: {type: "json"}
  },

};

