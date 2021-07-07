/**
 * Address.js
 *
 * @description :: A model definition represents a database table/collection.
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  attributes: {

    name:{
        type: "String",
        required: true,
        maxLength: 100
    },
    line1:{
        type: "String",
        required: true,
        maxLength: 150
    },
    line2:{
        type: "String",
        maxLength: 150
    },
    area:{
        type: "String",
        maxLength: 100
    },
    landmark:{
        type: "String",
        maxLength: 150
    },
    mob1:{
        type: "string",
        required: true
    },
    mob2:{
        type: "string",
    },
    pincode:{
        type: "String",
        maxLength: 8,
        minLength: 4,
        required: true
    },
    city:{
        type: "String",
        required: true
    },
    state: {
        type: "String",
        required: true
    },
    country:{
        type: "String",
        defaultsTo: "India"
    },
    type: {
        type: "String",
        defaultsTo: "Home"
    },
    forType: {
        type: "String",
        defaultsTo: "Person"  
    },
    forId: {
        type: "String", 
    }
  },

};

