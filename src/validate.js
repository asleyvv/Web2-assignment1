const REQUIRED_TEXT_FIELDS = ['title', 'artist'];

function hasField(body, field) {
  return Object.hasOwn(body, field);
}

function checkRequiredText(body, field, partial, errors, values) {
  if (!hasField(body, field)) {
    if (!partial) {
      errors.push(`${field} is required`);
    }
    return;
  }
  const value = body[field];
  if (typeof value !== 'string') {
    errors.push(`${field} must be a string`);
  } else if (value.trim() === '') {
    errors.push(`${field} must not be empty`);
  } else {
    values[field] = value.trim();
  }
}

function checkGenre(body, errors, values) {
  if (!hasField(body, 'genre')) {
    return;
  }
  if (typeof body.genre !== 'string') {
    errors.push('genre must be a string');
  } else {
    values.genre = body.genre.trim();
  }
}

function checkDuration(body, errors, values) {
  if (!hasField(body, 'durationSec')) {
    return;
  }
  const value = body.durationSec;
  if (!Number.isInteger(value) || value <= 0) {
    errors.push('durationSec must be an integer greater than 0');
  } else {
    values.durationSec = value;
  }
}

// POST and PUT: partial = false (title and artist are required).
// PATCH: partial = true (only the fields that were sent are checked).
// Fields outside the variant are ignored and never reach `values`.
function validateSong(body, partial = false) {
  const errors = [];
  const values = {};

  for (const field of REQUIRED_TEXT_FIELDS) {
    checkRequiredText(body, field, partial, errors, values);
  }
  checkGenre(body, errors, values);
  checkDuration(body, errors, values);

  return { errors, values };
}

module.exports = { validateSong };
