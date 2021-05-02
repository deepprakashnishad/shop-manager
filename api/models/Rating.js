module.exports = {
  attributes: {
    stars: {
        type: "number",
        defaultsTo: 3,
        min: 1,
        max: 5
    },
    comment: {
        type: "string"
    },
    recipientId: {
        type: "string",
        required: true
    },
    recipientType: {
        type: "string",
        required: true
    },
    byPerson: {
        model: "person"
    },
    byPersonName:{
        type: "string"
    },
    byPersonUrl: {
      type: "string"  
    }
  },
};

