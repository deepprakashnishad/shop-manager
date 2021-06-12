/**
 * Category.js
 *
 * @description :: A model definition represents a database table/collection.
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  attributes: {
    title: {type: "string", required: true},
    category: {model: "Category"},
    parent: { model: "CategoryTreeNode"},
    childrens:{ collection:"CategoryTreeNode", via: "parent" },
    ancestors: {type: "string", required: true}
  },
};