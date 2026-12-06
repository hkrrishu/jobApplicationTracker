const ApplyLater = require("../models/applyLater");

const isValidApplyLink = (applyLink) => {
  try {
    const url = new URL(applyLink);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (err) {
    return false;
  }
};

const addApplyLater = async (req, res) => {
  try {
    const { companyName, applyLink } = req.body;

    if (!companyName || !applyLink || !isValidApplyLink(applyLink)) {
      return res.status(400).json({
        success: false,
        message: "A company name and valid HTTP or HTTPS application link are required",
      });
    }

    const applyLater = await ApplyLater.create({
      companyName: companyName.trim(),
      applyLink: applyLink.trim(),
      userId: req.user.userId,
    });

    return res.status(201).json({ success: true, applyLater });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const getApplyLaters = async (req, res) => {
  try {
    const applyLaters = await ApplyLater.findAll({
      where: { userId: req.user.userId },
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({ success: true, applyLaters });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const getApplyLater = async (req, res) => {
  try {
    const applyLater = await ApplyLater.findOne({
      where: { id: req.params.id, userId: req.user.userId },
    });

    if (!applyLater) {
      return res.status(404).json({ success: false, message: "Saved job not found" });
    }

    return res.status(200).json({ success: true, applyLater });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const updateApplyLater = async (req, res) => {
  try {
    const applyLater = await ApplyLater.findOne({
      where: { id: req.params.id, userId: req.user.userId },
    });

    if (!applyLater) {
      return res.status(404).json({ success: false, message: "Saved job not found" });
    }

    const updateData = {};
    if (req.body.companyName !== undefined) {
      if (!req.body.companyName.trim()) {
        return res.status(400).json({ success: false, message: "Company name is required" });
      }
      updateData.companyName = req.body.companyName.trim();
    }
    if (req.body.applyLink !== undefined) {
      if (!isValidApplyLink(req.body.applyLink)) {
        return res.status(400).json({ success: false, message: "Enter a valid HTTP or HTTPS link" });
      }
      updateData.applyLink = req.body.applyLink.trim();
    }
    if (req.body.applied !== undefined) {
      if (typeof req.body.applied !== "boolean") {
        return res.status(400).json({ success: false, message: "Applied must be true or false" });
      }
      updateData.applied = req.body.applied;
    }

    await applyLater.update(updateData);
    return res.status(200).json({ success: true, applyLater });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const deleteApplyLater = async (req, res) => {
  try {
    const deletedCount = await ApplyLater.destroy({
      where: { id: req.params.id, userId: req.user.userId },
    });

    if (!deletedCount) {
      return res.status(404).json({ success: false, message: "Saved job not found" });
    }

    return res.status(200).json({ success: true, message: "Saved job deleted" });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

module.exports = { addApplyLater, getApplyLaters, getApplyLater, updateApplyLater, deleteApplyLater };
