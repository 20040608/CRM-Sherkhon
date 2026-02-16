const HttpError = require("../errors/http-error");

function errorHandler(error, _req, res, _next) {
  if (error instanceof HttpError) {
    return res.status(error.statusCode).json({
      message: error.message,
      details: error.details || null,
    });
  }

  if (error && error.code === "23505") {
    return res.status(409).json({ message: "Bunday email allaqachon mavjud" });
  }

  if (error && error.code === "22P02") {
    return res.status(400).json({ message: "Noto'g'ri parametr formatda" });
  }

  console.error(error);

  return res.status(500).json({
    message: "Server xatosi",
  });
}

module.exports = errorHandler;
