/**
 * Address.js
 *
 * @description :: A model definition represents a database table/collection.
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  attributes: {

    recipientName:{
        type: "String",
        required: true,
        maxLength: 50
    },
    addressLine1:{
        type: "String",
        required: true,
        maxLength: 50
    },
    addressLine2:{
        type: "String",
        maxLength: 50
    },
    colony:{
        type: "String",
        maxLength: 100
    },
    streetName:{
        type: "String",
        maxLength: 50
    },
    contact:{
        type: "json",
        required: true
    },
    pincode:{
        type: "String",
        maxLength: 8,
        minLength: 4,
        required: true
    },
    areaname:{
        type: "String",
        required: true
    },
    city:{
        type: "String",
        required: true
    },
    district:{
        type: "String"
    },
    state: {
        type: "String",
        required: true
    },
    country:{
        type: "String",
        defaultsTo: "India"
    },
    location:{type: "json"},

    person: { model: "Person"}
  },

};

