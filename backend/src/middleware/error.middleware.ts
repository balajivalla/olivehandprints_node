import type {
  ErrorRequestHandler,
} from "express";

export const errorHandler: ErrorRequestHandler = (
  error,
  _req,
  res,
  next
) => {
  console.error(
    "API Error:",
    error
  );

  if (res.headersSent) {
    next(error);

    return;
  }

  const requestedStatus =
    typeof error.statusCode === "number"
      ? error.statusCode
      : typeof error.status === "number"
        ? error.status
        : 500;

  const statusCode =
    Number.isInteger(requestedStatus) &&
    requestedStatus >= 400 &&
    requestedStatus <= 599
      ? requestedStatus
      : 500;

  const message =
    statusCode >= 500 &&
    process.env.NODE_ENV === "production"
      ? "Internal server error"
      : error.message ||
        "Something went wrong";

  res.status(statusCode).json({
    success: false,

    message,
  });
};