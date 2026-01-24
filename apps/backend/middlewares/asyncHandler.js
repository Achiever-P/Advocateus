// middlewares/asyncHandler.js

/**
 * Wraps an async route handler and passes any errors to next().
 *
 * @param {function} fn - Async (req, res, next) => Promise
 * @returns {function} (req, res, next) => void
 */
export default function asyncHandler(fn) {
  return function (req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
