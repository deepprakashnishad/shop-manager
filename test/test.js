var request = require('supertest');
var assert = require('assert');
var should = require('should');

var assert = require('assert');
describe('Array', function() {
  describe('#indexOf()', function() {
    it('should return -1 when the value is not present', function(){
      assert.equal(-1, [1,2,3].indexOf(4));
    });
  });
});

describe('Math', function(){
	it('should return square of the number', function(){
		assert.equal(9, 3*3);
	});	
	it('should return negation of given number', function(){
		assert.equal(-6, (3-4)*8);
	});
  });