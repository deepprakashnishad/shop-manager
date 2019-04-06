var request = require('supertest');
var assert = require('assert');
var should = require('should');
var randomstring = require('randomstring');
describe("CategoryController", function () {
	var user, facets;
	let parents=[];
	let childrens=[];
	let token;
	let data = {
		"title": "title "+randomstring.generate(8).toUpperCase()
	};

	let facetsLength=0;
	let parentsLength = 0;
	let childrensLength = 0;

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
			.get('/Facet')
			.end(function(err, res){
				if(err) throw err;
				facetsLength = res.body.length;
				facets = res.body;
				done()
			});
		});
	});

	before(function(){
		return new Promise(function(done){
			request(sails.hooks.http.app)
			.get('/Category')
			.end(function(err, res){
				if(err) throw err;
				parentsLength = 2;
				parents[0] = res.body[0];
				parents[1] = res.body[1];
				childrens[0] = res.body[0];
				childrens[1] = res.body[1];
				childrens[2] = res.body[2];
				childrens[3] = res.body[3];
				done()
			});
		});
	});

	describe('createCategory', function(){
		it('should not create category and return permission denied', function(done){
			request(sails.hooks.http.app)
			.post('/Category')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should create category and return category with id', function(done){
			request(sails.hooks.http.app)
				.post('/Category')
				.send(data)
				.set({Authorization: "Bearer "+token})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(201);
				res.body.should.have.property("title", data.title);
				res.body.should.have.property("id");
				data.id = res.body.id;
				done();
			});
		});
	});

	describe('getCategoryByQuery', function(){
		it('should get category with given name', function(done){
			request(sails.hooks.http.app)
			.get('/Category')
			.query({"title": data.title})
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body[0].should.have.property("title", data.title);
				done();
			});
		});

		it('should get list of categorys', function(done){
			request(sails.hooks.http.app)
			.get('/Category')
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body.length.should.not.eql(0);
				done()
			});
		});
	});


	describe('updateCategory', function(){
		it('should not update category and return permission denied', function(done){
			request(sails.hooks.http.app)
			.put('/Category')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should update category and return updated value', function(done){
			data.title = randomstring.generate(6).toUpperCase();
			request(sails.hooks.http.app)
				.put("/Category")
				.set('Authorization', 'Bearer '+token)
				.send(data)
				.end(function(err, res){
					if(err) throw err;
					res.status.should.eql(200);
					res.body.should.have.property("title", data.title);
					done();
				});
		});
	});

	describe('assignFacets', function(){
		it('should not assign facet with insufficient permission', function(done){
			request(sails.hooks.http.app)
			.patch('/Category/assignFacets')
			.send({"id":data.id, "facets":facets})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should assign facet with proper Authorization', function(done){
			request(sails.hooks.http.app)
			.patch('/Category/assignFacets')
			.set('Authorization', 'Bearer '+token)
			.send({"id":data.id, "facets":facets})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(200);
				res.body.should.have.property("facets");
				res.body.facets.length.should.be.aboveOrEqual(3);
				permissionLength = res.body.facets.length;
				done();
			});
		});
	});

	describe('removeFacets', function(){
		it('should not remove facet from person with insufficient permission', function(done){
			request(sails.hooks.http.app)
			.patch('/Category/removeFacets')
			.send({"id":data.id, "facets":facets})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should remove facet with proper Authorization', function(done){
			request(sails.hooks.http.app)
			.patch('/Category/removeFacets')
			.set('Authorization', 'Bearer '+token)
			.send({"id":data.id, "facets":facets})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(200);
				res.body.should.have.property("facets");
				res.body.facets.length.should.be.eql(facetsLength-facets.length);
				done();
			});
		});
	});

	describe('assignParents', function(){
		it('should not assign parent with insufficient permission', function(done){
			request(sails.hooks.http.app)
			.patch('/Category/assignParents')
			.send({"id":data.id, "parents":parents})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should assign parent with proper Authorization', function(done){
			request(sails.hooks.http.app)
			.patch('/Category/assignParents')
			.set('Authorization', 'Bearer '+token)
			.send({"id":data.id, "parents":parents})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(200);
				res.body.should.have.property("parents");
				res.body.parents.length.should.be.aboveOrEqual(2);
				parentsLength = res.body.parents.length;
				done();
			});
		});
	});

	describe('removeParents', function(){
		it('should not remove parent from category with insufficient permission', function(done){
			request(sails.hooks.http.app)
			.patch('/Category/removeParents')
			.send({"id":data.id, "parents":parents})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should remove parents with proper Authorization', function(done){
			request(sails.hooks.http.app)
			.patch('/Category/removeParents')
			.set('Authorization', 'Bearer '+token)
			.send({"id":data.id, "parents":parents})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(200);
				res.body.should.have.property("parents");
				res.body.parents.length.should.be.eql(parentsLength-parents.length);
				done();
			});
		});
	});

	describe('assignChildren', function(){
		it('should not assign children with insufficient permission', function(done){
			request(sails.hooks.http.app)
			.patch('/Category/assignChildrens')
			.send({"id":data.id, "childrens":childrens})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should assign childrens with proper Authorization', function(done){
			request(sails.hooks.http.app)
			.patch('/Category/assignChildrens')
			.set('Authorization', 'Bearer '+token)
			.send({"id":data.id, "childrens":childrens})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(200);
				res.body.should.have.property("childrens");
				res.body.childrens.length.should.be.aboveOrEqual(3);
				childrensLength = res.body.childrens.length;
				done();
			});
		});
	});

	describe('removeChildren', function(){
		it('should not remove childrens from category with insufficient permission', function(done){
			request(sails.hooks.http.app)
			.patch('/Category/removeChildrens')
			.send({"id":data.id, "childrens":childrens})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should remove parent with proper Authorization', function(done){
			request(sails.hooks.http.app)
			.patch('/Category/removeChildrens')
			.set('Authorization', 'Bearer '+token)
			.send({"id":data.id, "childrens":childrens})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(200);
				res.body.should.have.property("childrens");
				res.body.childrens.length.should.be.eql(childrensLength-childrens.length);
				done();
			});
		});
	});

	describe('deleteCategory', function(){
		it('should not delete category and return permission denied', function(done){
			request(sails.hooks.http.app)
			.delete('/Category/'+data.id)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should delete category and return deleted record', function(done){
			request(sails.hooks.http.app)
			.delete('/Category/'+data.id)
			.set('Authorization', 'Bearer '+token)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(200);
				res.body.should.have.property("title", data.title);
				done();
			});
		});
	});
});