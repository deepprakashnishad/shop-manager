module.exports = {
    seed: true,
    Permission: [{
        permission: 'CREATE_ROLE'
    }, {
        permission: 'UPDATE_ROLE'
    }, {
        permission: 'DELETE_ROLE'
    }, {
        permission: 'GET_ROLE'
    }, {
        permission: 'ASSIGN_ROLE_TO_USER'
    }, {
        permission: 'REMOVE_PERMISSION_FROM_USER'
    }, {
        permission: 'ASSIGN_PERMISSION_TO_USER'
    }, {
        permission: 'CREATE_PERMISSION'
    }, {
        permission: 'UPDATE_PERMISSION'
    }, {
        permission: 'DELETE_PERMISSION'
    }, {
        permission: 'GET_PERMISSION'
    }, {
        permission: 'GET_PERSON'
    },{
        permission: 'DELETE_PERSON'
    },{
        permission: 'CREATE_PERSON'
    },{
        permission: 'UPDATE_PERSON'
    }, {
        permission: 'SHOP_EDITOR'
    }, {
        permission: 'DELETE_PRODUCT'
    },{
        permission: 'CREATE_PRODUCT'
    },{
        permission: 'UPDATE_PRODUCT'
    }, {
        permission: 'DELETE_INVENTORY'
    },{
        permission: 'CREATE_INVENTORY'
    },{
        permission: 'UPDATE_INVENTORY'
    },{
        permission: 'DELETE_PRICE'
    },{
        permission: 'CREATE_PRICE'
    },{
        permission: 'UPDATE_PRICE'
    },{
        permission: 'DELETE_BRAND'
    },{
        permission: 'CREATE_BRAND'
    },{
        permission: 'UPDATE_BRAND'
    },{
        permission: 'DELETE_FACET'
    },{
        permission: 'CREATE_FACET'
    },{
        permission: 'UPDATE_FACET'
    },{
        permission: 'DELETE_TAG'
    },{
        permission: 'CREATE_TAG'
    },{
        permission: 'UPDATE_TAG'
    },{
        permission: 'DELETE_CATEGORY'
    },{
        permission: 'CREATE_CATEGORY'
    },{
        permission: 'UPDATE_CATEGORY'
    },{
        permission: 'DELETE_STORE'
    },{
        permission: 'CREATE_STORE'
    },{
        permission: 'UPDATE_STORE'
    },],

    Facet: [{
        title: "Color",
        valueType: "Enumeration",
        values:["Red", "Green", "Yellow", "Blue", "Pink", "Magenta", "Violet"]
    },{
        title: "Size",
        valueType: "Enumeration",
        values:["XXL", "XL", "L", "M", "S", "XS", "XXS"]
    }],

    Category: [{
        title: "Clothes"
    },{
        title: "Shoes"
    },{
        title: "Women"
    },{
        title: "Men"
    },{
        title: "Pants"
    },{
        title: "Shirts"
    },{
        title: "T-Shirts"
    },{
        title: "Kurtas"
    },{
        title: "Kurtis"
    },{
        title: "Leggings"
    },{
        title: "Salwars"
    },{
        title: "Party Wear"
    },{
        title: "Casuals"
    },{
        title: "Electronics"
    },{
        title: "Mobiles"
    },{
        title: "Computers"
    },{
        title: "Earphones"
    },{
        title: "Mobile Accessories"
    },{
        title: "Laptops"
    }],

    Role: [{
        name: 'ADMIN'
    }, {
        name: 'PRODUCT_MANAGER'
    }, {
        name: 'STORE_MANAGER'
    }, {
        name: 'GUEST'
    }],

    Person:[{
        name: 'Administrator',
        email: 'admin@academic.com',
        mobile:'0000000000'
    }],
};