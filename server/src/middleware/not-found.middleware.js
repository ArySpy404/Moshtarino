import AppError from "../utils/AppError.js";

export function notFoundMiddleware(req, res, next) {
  next(new AppError("Route not found", 404));
}

export default notFoundMiddleware;
