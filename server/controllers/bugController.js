const mongoose = require('mongoose');
const Bug = require('../models/Bug');

const writableFields = [
  'title',
  'description',
  'priority',
  'severity',
  'status',
  'assignedDeveloper',
  'stepsToReproduce',
];

const filterFields = [
  'priority',
  'severity',
  'status',
  'assignedDeveloper',
];

const sortFields = [
  'title',
  'priority',
  'severity',
  'status',
  'createdAt',
  'updatedAt',
];

function sendBadRequest(res, message) {
  return res.status(400).json({ message });
}

function validateBugData(data, { partial = false } = {}) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return 'Request body must be a JSON object.';
  }

  const unknownFields = Object.keys(data).filter(
    (field) => !writableFields.includes(field)
  );

  if (unknownFields.length) {
    return `Unknown field(s): ${unknownFields.join(', ')}.`;
  }

  if (!partial && (!data.title || !data.description)) {
    return 'Title and description are required.';
  }

  for (const field of ['title', 'description']) {
    if (!(field in data)) continue;

    if (typeof data[field] !== 'string' || !data[field].trim()) {
      return `${field} must be a non-empty string.`;
    }

    if (data[field].length > (field === 'title' ? 200 : 10000)) {
      return `${field} is too long.`;
    }
  }

  for (const field of ['priority', 'severity', 'status']) {
    if (!(field in data)) continue;

    if (typeof data[field] !== 'string' || !data[field].trim()) {
      return `${field} must be a non-empty string.`;
    }

    const enumValues = Bug.schema.path(field)?.enumValues;

    if (enumValues?.length && !enumValues.includes(data[field])) {
      return `${field} must be one of: ${enumValues.join(', ')}.`;
    }
  }

  if (
    'assignedDeveloper' in data &&
    typeof data.assignedDeveloper !== 'string'
  ) {
    return 'assignedDeveloper must be a string.';
  }

  if (
    'stepsToReproduce' in data &&
    typeof data.stepsToReproduce !== 'string'
  ) {
    return 'stepsToReproduce must be a string.';
  }

  return null;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function validId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// Create a bug
exports.createBug = async (req, res, next) => {
  const validationError = validateBugData(req.body);

  if (validationError) {
    return sendBadRequest(res, validationError);
  }

  try {
    const bug = await Bug.create(req.body);
    return res.status(201).json(bug);
  } catch (error) {
    return next(error);
  }
};

// Get all bugs with search, filters and sorting
exports.getBugs = async (req, res, next) => {
  try {
    const filter = {};

    for (const field of filterFields) {
      const value = req.query[field];

      if (value === undefined) continue;

      if (typeof value !== 'string' || !value.trim()) {
        return sendBadRequest(res, `Invalid ${field} filter.`);
      }

      const enumValues = Bug.schema.path(field)?.enumValues;

      if (enumValues?.length && !enumValues.includes(value)) {
        return sendBadRequest(
          res,
          `${field} must be one of: ${enumValues.join(', ')}.`
        );
      }

      filter[field] = value;
    }

    if (req.query.search !== undefined) {
      if (typeof req.query.search !== 'string') {
        return sendBadRequest(res, 'search must be a string.');
      }

      const search = req.query.search.trim();

      if (search) {
        const expression = new RegExp(escapeRegex(search), 'i');

        filter.$or = [
          { title: expression },
          { description: expression },
          { assignedDeveloper: expression },
          { stepsToReproduce: expression },
        ];
      }
    }

    const sortBy = req.query.sortBy || 'createdAt';

    if (!sortFields.includes(sortBy)) {
      return sendBadRequest(
        res,
        `sortBy must be one of: ${sortFields.join(', ')}.`
      );
    }

    const sortOrder = req.query.sortOrder || 'desc';

    if (!['asc', 'desc'].includes(sortOrder)) {
      return sendBadRequest(
        res,
        'sortOrder must be "asc" or "desc".'
      );
    }

    const bugs = await Bug.find(filter).sort({
      [sortBy]: sortOrder === 'asc' ? 1 : -1,
    });

    return res.status(200).json(bugs);
  } catch (error) {
    return next(error);
  }
};

// Get a single bug
exports.getBugById = async (req, res, next) => {
  if (!validId(req.params.id)) {
    return sendBadRequest(res, 'Invalid bug ID.');
  }

  try {
    const bug = await Bug.findById(req.params.id);

    if (!bug) {
      return res.status(404).json({
        message: 'Bug not found.',
      });
    }

    return res.status(200).json(bug);
  } catch (error) {
    return next(error);
  }
};

// Update a bug
exports.updateBug = async (req, res, next) => {
  if (!validId(req.params.id)) {
    return sendBadRequest(res, 'Invalid bug ID.');
  }

  const validationError = validateBugData(req.body, {
    partial: true,
  });

  if (validationError) {
    return sendBadRequest(res, validationError);
  }

  if (!Object.keys(req.body || {}).length) {
    return sendBadRequest(
      res,
      'Provide at least one field to update.'
    );
  }

  try {
    const bug = await Bug.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!bug) {
      return res.status(404).json({
        message: 'Bug not found.',
      });
    }

    return res.status(200).json(bug);
  } catch (error) {
    return next(error);
  }
};

// Delete a bug
exports.deleteBug = async (req, res, next) => {
  if (!validId(req.params.id)) {
    return sendBadRequest(res, 'Invalid bug ID.');
  }

  try {
    const bug = await Bug.findByIdAndDelete(req.params.id);

    if (!bug) {
      return res.status(404).json({
        message: 'Bug not found.',
      });
    }

    return res.status(200).json({
      message: 'Bug deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};