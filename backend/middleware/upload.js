const multer = require("multer");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (req, file, callback) => {
    const isPdf = file.mimetype === "application/pdf" && /\.pdf$/i.test(file.originalname);

    if (!isPdf) {
      return callback(new Error("Only PDF attachments are supported"));
    }

    return callback(null, true);
  },
});

const handleUploadError = (err, req, res, next) => {
  if (!err) {
    return next();
  }

  if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      message: "Attachment must be 5 MB or smaller",
    });
  }

  return res.status(400).json({
    success: false,
    message: err.message || "Unable to upload attachment",
  });
};

module.exports = {
  upload,
  handleUploadError,
};
