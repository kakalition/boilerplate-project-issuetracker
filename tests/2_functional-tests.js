const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function () {
    let deleteID;

    suite('POST /api/issues/{project}', function () {
        test('Create an issue with every field', function (done) {
            chai.request(server)
                .post('/api/issues/test')
                .send({
                    issue_title: 'Title',
                    issue_text: 'text',
                    created_by: 'Functional Test - Every field',
                    assigned_to: 'Chai',
                    status_text: 'In Progress'
                })
                .end(function (err, res) {
                    assert.equal(res.status, 200);
                    deleteID = res.body._id; // Save for later tests
                    assert.equal(res.body.issue_title, 'Title');
                    assert.equal(res.body.assigned_to, 'Chai');
                    done();
                });
        });

        test('Create an issue with only required fields', function (done) {
            chai.request(server)
                .post('/api/issues/test')
                .send({
                    issue_title: 'Required',
                    issue_text: 'text',
                    created_by: 'Tester'
                })
                .end(function (err, res) {
                    assert.equal(res.status, 200);
                    assert.equal(res.body.issue_title, 'Required');
                    assert.equal(res.body.assigned_to, "");
                    done();
                });
        });

        test('Create an issue with missing required fields', function (done) {
            chai.request(server)
                .post('/api/issues/test')
                .send({ issue_title: 'Title' })
                .end(function (err, res) {
                    assert.equal(res.body.error, 'required field(s) missing');
                    done();
                });
        });
    });

    suite('GET /api/issues/{project}', function () {
        test('View issues on a project', function (done) {
            chai.request(server)
                .get('/api/issues/test')
                .end(function (err, res) {
                    assert.isArray(res.body);
                    done();
                });
        });

        test('View issues on a project with one filter', function (done) {
            chai.request(server)
                .get('/api/issues/test?open=true')
                .end(function (err, res) {
                    res.body.forEach(issue => assert.equal(issue.open, true));
                    done();
                });
        });

        test('View issues on a project with multiple filters', function (done) {
            chai.request(server)
                .get('/api/issues/test?open=true&created_by=Tester')
                .end(function (err, res) {
                    res.body.forEach(issue => {
                        assert.equal(issue.open, true);
                        assert.equal(issue.created_by, 'Tester');
                    });
                    done();
                });
        });
    });

    suite('PUT /api/issues/{project}', function () {
        test('Update one field on an issue', function (done) {
            chai.request(server)
                .put('/api/issues/test')
                .send({ _id: deleteID, issue_title: 'Updated Title' })
                .end(function (err, res) {
                    assert.equal(res.body.result, 'successfully updated');
                    done();
                });
        });

        test('Update multiple fields on an issue', function (done) {
            chai.request(server)
                .put('/api/issues/test')
                .send({ _id: deleteID, issue_title: 'New', issue_text: 'Newer' })
                .end(function (err, res) {
                    assert.equal(res.body.result, 'successfully updated');
                    done();
                });
        });

        test('Update an issue with missing _id', function (done) {
            chai.request(server)
                .put('/api/issues/test')
                .send({ issue_title: 'New' })
                .end(function (err, res) {
                    assert.equal(res.body.error, 'missing _id');
                    done();
                });
        });

        test('Update an issue with no fields to update', function (done) {
            chai.request(server)
                .put('/api/issues/test')
                .send({ _id: deleteID })
                .end(function (err, res) {
                    assert.equal(res.body.error, 'no update field(s) sent');
                    done();
                });
        });

        test('Update an issue with an invalid _id', function (done) {
            chai.request(server)
                .put('/api/issues/test')
                .send({ _id: 'invalid_id', issue_title: 'New' })
                .end(function (err, res) {
                    assert.equal(res.body.error, 'could not update');
                    done();
                });
        });
    });

    suite('DELETE /api/issues/{project}', function () {
        test('Delete an issue', function (done) {
            chai.request(server)
                .delete('/api/issues/test')
                .send({ _id: deleteID })
                .end(function (err, res) {
                    assert.equal(res.body.result, 'successfully deleted');
                    done();
                });
        });

        test('Delete an issue with an invalid _id', function (done) {
            chai.request(server)
                .delete('/api/issues/test')
                .send({ _id: 'invalid_id' })
                .end(function (err, res) {
                    assert.equal(res.body.error, 'could not delete');
                    done();
                });
        });

        test('Delete an issue with missing _id', function (done) {
            chai.request(server)
                .delete('/api/issues/test')
                .send({})
                .end(function (err, res) {
                    assert.equal(res.body.error, 'missing _id');
                    done();
                });
        });
    });

});