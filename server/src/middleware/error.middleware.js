import AppError from "../utils/AppError.js";

function normalizeError(err) {
  if (err instanceof AppError) {
    return {
      statusCode: err.statusCode,
      message: err.statusCode >= 500 ? "Internal Server Error" : err.message,
      errors: err.errors,
    };
  }

  if (err?.type === "entity.parse.failed") {
    return {
      statusCode: 400,
      message: "Invalid JSON payload",
      errors: undefined,
    };
  }

  if (err?.name === "CastError") {
    return {
      statusCode: 400,
      message: "Invalid identifier",
      errors: undefined,
    };
  }

  if (err?.name === "ValidationError") {
    return {
      statusCode: 400,
      message: "Validation failed",
      errors: Object.values(err.errors ?? {}).map((item) => ({
        field: item.path,
        message: item.message,
      })),
    };
  }

  if (err?.code === 11000) {
    return {
      statusCode: 409,
      message: "A record with these details already exists",
      errors: undefined,
    };
  }

  const statusCode = err?.statusCode || err?.status || 500;

  return {
    statusCode,
    message: statusCode >= 500 ? "Internal Server Error" : err?.message || "Request failed",
    errors: undefined,
  };
}

export function errorMiddleware(err, req, res, next) {
  const normalized = normalizeError(err);

  if (normalized.statusCode >= 500) {
    console.error("Unhandled error:", err);
  }

  const body = {
    status: normalized.statusCode >= 500 ? "error" : "fail",
    message: normalized.message,
  };

  if (normalized.errors?.length > 0) {
    body.errors = normalized.errors;
  }

  return res.status(normalized.statusCode).json(body);
}

export default errorMiddleware;
