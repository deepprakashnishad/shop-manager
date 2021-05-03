/**
 * Brand.js
 *
 * @description :: A model definition represents a database table/collection.
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  attributes: {
    url: {type: "string"},
    name: {type: "string"},
    uploadPath: {type: "string", required:true},
    link: {type: "string"},
    index: {type: "string"},
    bannerType: {type: "string", defaultsTo:"only_image"},
    bannerText: {type: "string"}
  },

};

