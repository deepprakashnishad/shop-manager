/**
 * Person.js
 *
 * @description :: A model definition.  Represents a database table/collection/etc.
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  attributes: {
    name:{
        type: "string",
        required: true
    },
    mobile:{
        type:"string",
        required: true,
        unique: true
    },
    isMobileVerified:{
        type: "boolean",
        defaultsTo: false
    },
    email:{
        type:"string",
        isEmail: true,
        required: true,
        unique: true
    },
    isEmailVerified:{
        type: "boolean",
        defaultsTo:false
    },
    userLogin:{
        model: "userLogin",
    },
    role:{
        model: "role",
    },
    permissions:{
        collection: "permission",
        via:"persons"
    },
    status:{
        type: "string",
        isIn: ['Active', 'Pending', 'Deleted'],
        defaultsTo: 'Active'
    }
  },

};

