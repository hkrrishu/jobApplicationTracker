const Note = require("../models/note");

const addNote = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: "Note content is required" });
    }

    const note = await Note.create({
      content: content.trim(),
      userId: req.user.userId,
    });

    return res.status(201).json({ success: true, note });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const getNotes = async (req, res) => {
  try {
    const notes = await Note.findAll({
      where: { userId: req.user.userId },
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({ success: true, notes });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const updateNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      where: { id: req.params.id, userId: req.user.userId },
    });

    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found" });
    }

    const updateData = {};
    if (req.body.content !== undefined) {
      if (!req.body.content.trim()) {
        return res.status(400).json({ success: false, message: "Note content is required" });
      }
      updateData.content = req.body.content.trim();
    }
    if (req.body.completed !== undefined) {
      if (typeof req.body.completed !== "boolean") {
        return res.status(400).json({ success: false, message: "Completed must be true or false" });
      }
      updateData.completed = req.body.completed;
    }

    await note.update(updateData);
    return res.status(200).json({ success: true, note });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const deleteNote = async (req, res) => {
  try {
    const deletedCount = await Note.destroy({
      where: { id: req.params.id, userId: req.user.userId },
    });

    if (!deletedCount) {
      return res.status(404).json({ success: false, message: "Note not found" });
    }

    return res.status(200).json({ success: true, message: "Note deleted" });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

module.exports = { addNote, getNotes, updateNote, deleteNote };
