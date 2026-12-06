const Offer = require("../models/offer");

const addOffer = async (req, res) => {
  try {
    const { companyName, lastDate, post } = req.body;
    if (!companyName || !lastDate || !post) {
      return res.status(400).json({ success: false, message: "Company, role and offer date are required" });
    }

    const offer = await Offer.create({
      companyName: companyName.trim(),
      lastDate,
      post: post.trim(),
      userId: req.user.userId,
    });

    return res.status(201).json({ success: true, offer });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const getOffers = async (req, res) => {
  try {
    const offers = await Offer.findAll({
      where: { userId: req.user.userId },
      order: [["lastDate", "ASC"]],
    });

    return res.status(200).json({ success: true, offers });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const getOffer = async (req, res) => {
  try {
    const offer = await Offer.findOne({
      where: { id: req.params.id, userId: req.user.userId },
    });

    if (!offer) {
      return res.status(404).json({ success: false, message: "Offer not found" });
    }

    return res.status(200).json({ success: true, offer });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const updateOffer = async (req, res) => {
  try {
    const offer = await Offer.findOne({
      where: { id: req.params.id, userId: req.user.userId },
    });

    if (!offer) {
      return res.status(404).json({ success: false, message: "Offer not found" });
    }

    const allowedFields = ["companyName", "lastDate", "post"];
    const updateData = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    });

    await offer.update(updateData);
    return res.status(200).json({ success: true, offer });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const deleteOffer = async (req, res) => {
  try {
    const deletedCount = await Offer.destroy({
      where: { id: req.params.id, userId: req.user.userId },
    });

    if (!deletedCount) {
      return res.status(404).json({ success: false, message: "Offer not found" });
    }

    return res.status(200).json({ success: true, message: "Offer deleted" });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

module.exports = { addOffer, getOffers, getOffer, updateOffer, deleteOffer };
