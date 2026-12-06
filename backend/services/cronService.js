const cron = require("node-cron");
const { Op } = require("sequelize");
const { Reminder, User } = require("../models");
const { sendReminderEmail } = require("./emailService");

let isSendingReminders = false;

const sendDueReminders = async () => {
  if (isSendingReminders) {
    return;
  }

  isSendingReminders = true;

  try {
    const dueReminders = await Reminder.findAll({
      where: {
        reminderDate: { [Op.lte]: new Date() },
        isSent: false,
      },
      include: [{ model: User, attributes: ["email"] }],
    });

    for (const reminder of dueReminders) {
      try {
        if (!reminder.user || !reminder.user.email) {
          throw new Error("Reminder owner does not have an email address");
        }

        await sendReminderEmail(reminder.user.email, reminder.title, reminder.note);
        await reminder.update({ isSent: true });
      } catch (err) {
        console.log(`Unable to send reminder ${reminder.id}`, err.message);
      }
    }
  } catch (err) {
    console.log("Unable to check due reminders", err);
  } finally {
    isSendingReminders = false;
  }
};

const startReminderWorker = () => {
  if (!process.env.BREVO_API_KEY || !process.env.BREVO_SENDER_EMAIL) {
    console.log("Reminder emails are disabled until Brevo settings are configured");
    return;
  }

  cron.schedule("* * * * *", sendDueReminders);
};

module.exports = startReminderWorker;
