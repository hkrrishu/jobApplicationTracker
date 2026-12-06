const Company = require("../models/company");

const addCompany = async (req, res) => {
  try {
    const { companyName, companySize, industry, contactDetails, note } = req.body;

    if (!companyName || !companyName.trim()) {
      return res.status(400).json({ success: false, message: "Company name is required" });
    }

    const company = await Company.create({
      companyName: companyName.trim(),
      companySize: companySize || null,
      industry,
      contactDetails,
      note,
      userId: req.user.userId,
    });

    return res.status(201).json({ success: true, company });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const getCompanies = async (req, res) => {
  try {
    const companies = await Company.findAll({
      where: { userId: req.user.userId },
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({ success: true, companies });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const getCompany = async (req, res) => {
  try {
    const company = await Company.findOne({
      where: { id: req.params.id, userId: req.user.userId },
    });

    if (!company) {
      return res.status(404).json({ success: false, message: "Company not found" });
    }

    return res.status(200).json({ success: true, company });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const updateCompany = async (req, res) => {
  try {
    const company = await Company.findOne({
      where: { id: req.params.id, userId: req.user.userId },
    });

    if (!company) {
      return res.status(404).json({ success: false, message: "Company not found" });
    }

    const allowedFields = ["companyName", "companySize", "industry", "contactDetails", "note"];
    const updateData = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (updateData.companyName !== undefined) {
      if (!updateData.companyName.trim()) {
        return res.status(400).json({ success: false, message: "Company name is required" });
      }
      updateData.companyName = updateData.companyName.trim();
    }

    await company.update(updateData);
    return res.status(200).json({ success: true, company });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const deleteCompany = async (req, res) => {
  try {
    const deletedCount = await Company.destroy({
      where: { id: req.params.id, userId: req.user.userId },
    });

    if (!deletedCount) {
      return res.status(404).json({ success: false, message: "Company not found" });
    }

    return res.status(200).json({ success: true, message: "Company deleted" });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

module.exports = { addCompany, getCompanies, getCompany, updateCompany, deleteCompany };
