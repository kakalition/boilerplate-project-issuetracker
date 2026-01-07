'use strict';

// Temporary in-memory storage. 
// Note: In production or for persistence, use a database like MongoDB.
let projectData = {};

module.exports = function (app) {

  app.route('/api/issues/:project')

    .get(function (req, res) {
      let project = req.params.project;
      let issues = projectData[project] || [];

      // Filter logic
      let filters = req.query;
      if (Object.keys(filters).length > 0) {
        issues = issues.filter(issue => {
          return Object.keys(filters).every(key => {
            return String(issue[key]) === String(filters[key]);
          });
        });
      }
      res.json(issues);
    })

    .post(function (req, res) {
      let project = req.params.project;
      const { issue_title, issue_text, created_by, assigned_to, status_text } = req.body;

      if (!issue_title || !issue_text || !created_by) {
        return res.json({ error: 'required field(s) missing' });
      }

      const newIssue = {
        _id: new Date().getTime().toString(), // Simple unique ID
        issue_title,
        issue_text,
        created_on: new Date(),
        updated_on: new Date(),
        created_by,
        assigned_to: assigned_to || "",
        open: true,
        status_text: status_text || ""
      };

      if (!projectData[project]) projectData[project] = [];
      projectData[project].push(newIssue);
      res.json(newIssue);
    })

    .put(function (req, res) {
      let project = req.params.project;
      const { _id, ...updateFields } = req.body;

      if (!_id) return res.json({ error: 'missing _id' });

      // Remove empty strings from updateFields
      Object.keys(updateFields).forEach(key => (updateFields[key] === '' || updateFields[key] === undefined) && delete updateFields[key]);

      if (Object.keys(updateFields).length === 0) {
        return res.json({ error: 'no update field(s) sent', '_id': _id });
      }

      let projectIssues = projectData[project];
      if (!projectIssues) return res.json({ error: 'could not update', '_id': _id });

      let issue = projectIssues.find(i => i._id === _id);
      if (!issue) return res.json({ error: 'could not update', '_id': _id });

      // Update fields
      Object.assign(issue, updateFields, { updated_on: new Date() });
      res.json({ result: 'successfully updated', '_id': _id });
    })

    .delete(function (req, res) {
      let project = req.params.project;
      const { _id } = req.body;

      if (!_id) return res.json({ error: 'missing _id' });

      let projectIssues = projectData[project];
      if (!projectIssues) return res.json({ error: 'could not delete', '_id': _id });

      const index = projectIssues.findIndex(i => i._id === _id);
      if (index === -1) return res.json({ error: 'could not delete', '_id': _id });

      projectIssues.splice(index, 1);
      res.json({ result: 'successfully deleted', '_id': _id });
    });

};