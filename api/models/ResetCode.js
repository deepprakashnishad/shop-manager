module.exports = {
  attributes: {
    username: {
        type: "String",
        required: true,
        unique: true,
        minLength: 3
    },
    code: {
        type: "String",
        required: true,
        minLength: 6,
        maxLength: 6
    },
  },
};