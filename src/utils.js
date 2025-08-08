const moment = require('moment');

/**
 * Format a Date object into a human-readable string.
 * @param {Date} date - The date to format.
 * @returns {string} A formatted date string (e.g., "August 7, 2025").
 */
function formatDate(date) {
  return moment(date).format('MMMM D, YYYY');
}

module.exports = { formatDate };