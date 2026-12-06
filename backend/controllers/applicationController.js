
const Application = require("../models/application");

const addApplication = async (req, res) => {
  try {
    const { companyName, post, applyDate, status, note } = req.body;

    if (!companyName || !post || !applyDate) {
      return res.status(400).json({
        success: false,
        message: "Company, post and application date are required",
      });
    }

    const application = await Application.create({
      companyName,
      post,
      applyDate,
      status: status || "Applied",
      note,
      userId: req.user.userId,
    });

    return res.status(201).json({
      success: true,
      message: "Application added successfully",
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

    await application.update(updateData);

    return res.status(200).json({
      success: true,
      message: "Application updated successfully",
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

    await application.destroy();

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

module.exports = {
  addApplication,
  getApplications,
  getApplication,
  updateApplication,
  deleteApplication,
};
