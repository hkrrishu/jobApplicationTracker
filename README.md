# Job Application Tracker

A job search tracker built with Node.js, Express, MySQL, Sequelize, and vanilla HTML, CSS, and JavaScript.

## Features

- Track applications, change their status, and attach a PDF resume or cover letter.
- Keep company research, saved jobs, interviews, offers, and to-do notes.
- Schedule follow-up reminders and send an email when a reminder is due.
- Manage account details with authenticated, user-scoped APIs.

## Setup

1. Install Node.js 20 or newer and MySQL, then create a MySQL database.
2. In `backend`, copy `.env.example` to `.env` and set the database and JWT values.
3. Install and start the backend:

   ```sh
   cd backend
   npm install
   npm run dev
   ```

   The API listens on `http://localhost:3000`.

4. Open `frontend/index.html` with Live Server. The frontend runs separately from Express.

## Optional services

Application attachments use a private AWS S3 bucket. Set `AWS_REGION` and `AWS_BUCKET_NAME`, then provide AWS credentials through the standard AWS credential chain (environment variables, an AWS profile, or an IAM role). The application accepts PDF files up to 5 MB and creates short-lived download links for the signed-in owner.

Reminder emails use Brevo. Set `BREVO_API_KEY` and `BREVO_SENDER_EMAIL`; configure a verified sender address in Brevo. Until both values are set, reminders can still be created and managed, but the email worker stays disabled. `BREVO_SENDER_NAME` is optional.

Never commit `.env` or real access keys. The checked-in `.env.example` contains blank settings only.
