const Reminder = require("../models/reminder");

const isValidDate = (date) => {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  return new Date(`${date}T00:00:00.000Z`).toISOString().slice(0, 10) === date;
};

const addReminder = async (req, res) => {
  try {
    const { title, reminderDate, note } = req.body;

    if (typeof title !== "string" || !title.trim() || !isValidDate(reminderDate) || typeof note !== "string" || !note.trim()) {
      return res.status(400).json({
        success: false,
        message: "A title, note and valid reminder date are required",
      });
    }

    const reminder = await Reminder.create({
      title: title.trim(),
      reminderDate,
      note: note.trim(),
      userId: req.user.userId,
    });

    return res.status(201).json({ success: true, reminder });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const getReminders = async (req, res) => {
  try {
    const reminders = await Reminder.findAll({
      where: { userId: req.user.userId },
      order: [["reminderDate", "ASC"]],
    });

    return res.status(200).json({ success: true, reminders });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const getReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findOne({
      where: { id: req.params.id, userId: req.user.userId },
    });

    if (!reminder) {
      return res.status(404).json({ success: false, message: "Reminder not found" });
    }

    return res.status(200).json({ success: true, reminder });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const updateReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findOne({
      where: { id: req.params.id, userId: req.user.userId },
    });

    if (!reminder) {
      return res.status(404).json({ success: false, message: "Reminder not found" });
    }

    const updateData = {};
    if (req.body.title !== undefined) {
      if (typeof req.body.title !== "string" || !req.body.title.trim()) {
        return res.status(400).json({ success: false, message: "Reminder title is required" });
      }
      updateData.title = req.body.title.trim();
    }
    if (req.body.note !== undefined) {
      if (typeof req.body.note !== "string" || !req.body.note.trim()) {
        return res.status(400).json({ success: false, message: "Reminder note is required" });
      }
      updateData.note = req.body.note.trim();
    }
    if (req.body.reminderDate !== undefined) {
      if (!isValidDate(req.body.reminderDate)) {
        return res.status(400).json({ success: false, message: "Enter a valid reminder date" });
      }
      updateData.reminderDate = req.body.reminderDate;
      updateData.isSent = false;
    }

    await reminder.update(updateData);
    return res.status(200).json({ success: true, reminder });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const deleteReminder = async (req, res) => {
  try {
    const deletedCount = await Reminder.destroy({
      where: { id: req.params.id, userId: req.user.userId },
    });

    if (!deletedCount) {
      return res.status(404).json({ success: false, message: "Reminder not found" });
    }

    return res.status(200).json({ success: true, message: "Reminder deleted" });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

module.exports = { addReminder, getReminders, getReminder, updateReminder, deleteReminder };
