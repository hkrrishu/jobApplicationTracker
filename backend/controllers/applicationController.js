
const Application = require("../models/application");
const { deleteFile, getDownloadUrl, uploadFile } = require("../services/s3Service");

const isPdfFile = (file) => {
  return file && file.buffer.subarray(0, 5).toString() === "%PDF-";
};

const removeUploadedFile = async (fileKey) => {
  if (!fileKey) {
    return;
  }

  try {
    await deleteFile(fileKey);
  } catch (err) {
    console.log("Unable to remove application attachment", err);
  }
};

const addApplication = async (req, res) => {
  let attachmentKey;

  try {
    const { companyName, post, applyDate, status, note } = req.body;

    if (!companyName || !post || !applyDate) {
      return res.status(400).json({
        success: false,
        message: "Company, post and application date are required",
      });
    }

    if (req.file) {
      if (!isPdfFile(req.file)) {
        return res.status(400).json({
          success: false,
          message: "The attachment must be a valid PDF file",
        });
      }

      attachmentKey = await uploadFile(req.file, req.user.userId);
    }

    const application = await Application.create({
      companyName,
      post,
      applyDate,
      status: status || "Applied",
      note,
      attachments: attachmentKey || null,
      userId: req.user.userId,
    });

    return res.status(201).json({
      success: true,
      message: "Application added successfully",
      application,
    });
  } catch (err) {
    console.log(err);
    await removeUploadedFile(attachmentKey);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

const getApplications = async (req, res) => {
  try {
    const applications = await Application.findAll({
      where: {
        userId: req.user.userId,
      },
      order: [["applyDate", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      applications,
    });
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

const getApplication = async (req, res) => {
  try {
    const application = await Application.findOne({
      where: {
        id: req.params.id,
        userId: req.user.userId,
      },
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    return res.status(200).json({
      success: true,
      application,
    });
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

const updateApplication = async (req, res) => {
  let newAttachmentKey;
  let previousAttachmentKey;

  try {
    const application = await Application.findOne({
      where: {
        id: req.params.id,
        userId: req.user.userId,
      },
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    previousAttachmentKey = application.attachments;

    const allowedFields = [
      "companyName",
      "post",
      "applyDate",
      "status",
      "note",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (req.file) {
      if (!isPdfFile(req.file)) {
        return res.status(400).json({
          success: false,
          message: "The attachment must be a valid PDF file",
        });
      }

      newAttachmentKey = await uploadFile(req.file, req.user.userId);
      updateData.attachments = newAttachmentKey;
    }

    await application.update(updateData);

    if (newAttachmentKey && previousAttachmentKey !== newAttachmentKey) {
      await removeUploadedFile(previousAttachmentKey);
    }

    return res.status(200).json({
      success: true,
      message: "Application updated successfully",
      application,
    });
  } catch (err) {
    console.log(err);
    await removeUploadedFile(newAttachmentKey);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

const deleteApplication = async (req, res) => {
  try {
    const application = await Application.findOne({
      where: {
        id: req.params.id,
        userId: req.user.userId,
      },
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    const attachmentKey = application.attachments;
    await application.destroy();
    await removeUploadedFile(attachmentKey);

    return res.status(200).json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

const getApplicationAttachment = async (req, res) => {
  try {
    const application = await Application.findOne({
      where: {
        id: req.params.id,
        userId: req.user.userId,
      },
    });

    if (!application || !application.attachments) {
      return res.status(404).json({
        success: false,
        message: "Attachment not found",
      });
    }

    const attachmentUrl = await getDownloadUrl(application.attachments, application.id);

    return res.status(200).json({
      success: true,
      attachmentUrl,
    });
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve attachment",
    });
  }
};

module.exports = {
  addApplication,
  getApplications,
  getApplication,
  getApplicationAttachment,
  updateApplication,
  deleteApplication,
};
