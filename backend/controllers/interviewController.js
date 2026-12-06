const Interview = require("../models/interview");

const addInterview = async (req, res) => {
  try {
    const { companyName, interviewDate, post } = req.body;

    if (!companyName || !post || !interviewDate) {
      return res.status(400).json({ success: false, message: "Company, role and interview date are required" });
    }

    const interview = await Interview.create({
      companyName: companyName.trim(),
      interviewDate,
      post: post.trim(),
      userId: req.user.userId,
    });

    return res.status(201).json({ success: true, interview });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const getInterviews = async (req, res) => {
  try {
    const interviews = await Interview.findAll({
      where: { userId: req.user.userId },
      order: [["interviewDate", "ASC"]],
    });

    return res.status(200).json({ success: true, interviews });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const getInterview = async (req, res) => {
  try {
    const interview = await Interview.findOne({
      where: { id: req.params.id, userId: req.user.userId },
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: "Interview not found" });
    }

    return res.status(200).json({ success: true, interview });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const updateInterview = async (req, res) => {
  try {
    const interview = await Interview.findOne({
      where: { id: req.params.id, userId: req.user.userId },
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: "Interview not found" });
    }

    const allowedFields = ["companyName", "interviewDate", "post"];
    const updateData = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    });

    await interview.update(updateData);
    return res.status(200).json({ success: true, interview });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const deleteInterview = async (req, res) => {
  try {
    const deletedCount = await Interview.destroy({
      where: { id: req.params.id, userId: req.user.userId },
    });

    if (!deletedCount) {
      return res.status(404).json({ success: false, message: "Interview not found" });
    }

    return res.status(200).json({ success: true, message: "Interview deleted" });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

module.exports = { addInterview, getInterviews, getInterview, updateInterview, deleteInterview };
