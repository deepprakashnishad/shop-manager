var request = require('supertest');
var assert = require('assert');
var should = require('should');
var randomstring = require('randomstring');
describe("ProductController", function () {
	var user;
	let token;
	let variantLength=0;
	let product = {
		"name": "Women's Kate Ivory Peep-Toe Stiletto Heel",
    	"lname": "women's kate ivory peep-toe stiletto heel",
		"category":["Women/Shoes"],
		"assets":{
			"imgs": [
            {
                "img": {
                    "height": "1900",
                    "src": "http://c.shld.net/rpx/i/s/i/spin/image/spin_prod_967112812",
                    "width": "1900"
                }
            },
            {
                "img": {
                    "height": "1900",
                    "src": "http://c.shld.net/rpx/i/s/i/spin/image/spin_prod_945877912",
                    "width": "1900"
                }
            },
            {
                "img": {
                    "height": "1900",
                    "src": "http://c.shld.net/rpx/i/s/i/spin/image/spin_prod_945878012",
                    "width": "1900"
                }
            }
        ]},
        "shipping": {
	        "dimensions": {
	            "height": "13.0",
	            "length": "1.8",
	            "width": "26.8"
	        },
	        "weight": "1.75"
	    },
	    "specs": [
	        {
	            "name": "Heel Height (in.)",
	            "val": "3.75"
	        }
	    ],
	    "attrs": [
	        {
	            "name": "Heel Height",
	            "value": "High (2-1/2 to 4 in.)"
	        },
	        {
	            "name": "Upper Material",
	            "value": "Synthetic"
	        },
	        {
	            "name": "Toe",
	            "value": "Open toe"
	        },
	        {
	            "name": "Brand",
	            "value": "Metaphor"
	        }
	    ],
	    "sattrs":[
	    	{
	    		"name": "style",
	    		"value": "designer"
	    	}
	    ],
	    "variants": {
	        "cnt": 9,
	        "attrs": [
	            {
	                "dispType": "COMBOBOX",
	                "name": "Width",
	            },
	            {
	                "dispType": "DROPDOWN",
	                "name": "Color",
	            },
	            {
	                "dispType": "DROPDOWN",
	                "name": "Shoe Size",
	            }
	        ]
	    },
		"desc": [
	        {
	            "lang": "en",
	            "val": "Give your dressy look a lift with these women's Kate high-heel shoes by Metaphor. These playful peep-toe pumps feature satin-wrapped stiletto heels and chiffon pompoms at the toes. Rhinestones on each of the silvertone buckles add just a touch of sparkle to these shoes for a flirty footwear look that's made for your next night out."
	        }
	    ],
	};

	let variant = {
	    "name": "Width:Medium,Color:Ivory,Shoe Size:6.5",
	    "lname": "width:medium,color:ivory,shoe size:6.5",
	    "altIds": {
	        "upc": "632576103580"
	    },
	    "assets": {
	        "imgs": [
	            {
	                "width": "1900",
	                "height": "1900",
	                "src": "http://c.shld.net/rpx/i/s/i/spin/image/spin_prod_945348512"
	            },
	            {
	                "width": "1900",
	                "height": "1900",
	                "src": "http://c.shld.net/rpx/i/s/i/spin/image/spin_prod_945348612"
	            }
	        ]
	    },
	    "attrs": [
	        {
	            "name": "Width",
	            "value": "Medium"
	        },
	        {
	            "name": "Color",
	            "family": "White",
	            "value": "Ivory"
	        },
	        {
	            "name": "6.5",
	            "value": "6.5"
	        }
	    ]
	};

	before(function(){
		return new Promise(function(done){
			request(sails.hooks.http.app)
				.post("/UserLogin/login")
				.auth("0000000000", "admin")
				.send()
				.end(function(err, res){
					if(err) throw err;
					token = ***REMOVED***
					done();
				});
		});
	});

	before(function(){
		return new Promise(function(done){
			request(sails.hooks.http.app)
			.get('/Brand')
			.end(function(err, res){
				if(err) throw err;
				product.brand = res.body[0];
				done()
			});
		});
	});	

	before(function(){
		return new Promise(function(done){
			request(sails.hooks.http.app)
				.post('/Variant')
				.send(variant)
				.set({Authorization: "Bearer "+token})
			.end(function(err, res){
				if(err) throw err;
				variant.id = res.body.id;
				done();
			});
		});
	});	

	after(function(){
		return new Promise(function(done){
			request(sails.hooks.http.app)
			.delete(`/Variant/${variant.id}`)
			.set('Authorization', 'Bearer '+token)
			.end(function(err, res){
				if(err) throw err;
				done();
			});
		});
	});		

	describe('createProduct', function(){
		it('should not create product and return permission denied', function(done){
			request(sails.hooks.http.app)
			.post('/Product')
			.send(product)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should create product and return product with id', function(done){
			request(sails.hooks.http.app)
				.post('/Product')
				.send(product)
				.set({Authorization: "Bearer "+token})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(201);
				res.body.should.have.property("name", product.name);
				res.body.should.have.property("lname", product.lname);
				res.body.should.have.property("id");
				product.id = res.body.id;
				done();
			});
		});
	});

	describe('getProductByQuery', function(){
		it('should get product with given name', function(done){
			request(sails.hooks.http.app)
			.get(`/Product/${product.id}`)
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body.should.have.property("name", product.name);
				res.body.should.have.property("lname", product.lname);
				done();
			});
		});

		it('should get list of products', function(done){
			request(sails.hooks.http.app)
			.get('/Product')
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body.length.should.not.eql(0);
				done()
			});
		});
	});


	describe('updateProduct', function(){
		it('should not update product and return permission denied', function(done){
			request(sails.hooks.http.app)
			.put('/Product')
			.send(product)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should update product and return updated value', function(done){
			product.name = randomstring.generate(6).toUpperCase();
			request(sails.hooks.http.app)
				.put("/Product")
				.set('Authorization', 'Bearer '+token)
				.send(product)
				.end(function(err, res){
					if(err) throw err;
					res.status.should.eql(200);
					res.body.should.have.property("name", product.name);
					done();
				});
		});
	});

	describe('assignVariations', function(){
		it('should not assign variation with insufficient permission', function(done){
			request(sails.hooks.http.app)
			.patch('/Product/assignVariants')
			.send({"id":product.id, "variations":[variant]})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should assign variation with proper Authorization', function(done){
			request(sails.hooks.http.app)
			.patch('/Product/assignVariants')
			.set('Authorization', 'Bearer '+token)
			.send({"id":product.id, "variations":[variant]})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(200);
				res.body.should.have.property("variations");
				res.body.variations.length.should.be.aboveOrEqual(1);
				variantLength = res.body.variations.length;
				done();
			});
		});
	});

	describe('removeVariations', function(){
		it('should not remove variation from person with insufficient permission', function(done){
			request(sails.hooks.http.app)
			.patch('/Product/removeVariants')
			.send({"id":product.id, "variations":[variant]})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should remove variation with proper Authorization', function(done){
			request(sails.hooks.http.app)
			.patch('/Product/removeVariants')
			.set('Authorization', 'Bearer '+token)
			.send({"id":product.id, "variations":[variant]})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(200);
				res.body.should.have.property("variations");
				res.body.variations.length.should.be.eql(variantLength-1);
				done();
			});
		});
	});

	describe('deleteProduct', function(){
		it('should not delete product and return permission denied', function(done){
			request(sails.hooks.http.app)
			.delete('/Product/'+product.id)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should delete product and return deleted record', function(done){
			request(sails.hooks.http.app)
			.delete('/Product/'+product.id)
			.set('Authorization', 'Bearer '+token)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(202);
				res.body.should.have.property("name", product.name);
				done();
			});
		});
	});
});