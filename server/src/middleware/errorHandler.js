export const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

export const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message;

  if (err.name === "CastError") { status = 400; message = "Invalid id format"; }
  if (err.code === 11000) { status = 400; message = "Already exists"; }
  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(", ");
  }
  if (status === 500 && process.env.NODE_ENV === "production") {
    message = "Something went wrong";
  }

  res.status(status).json({ message });
};