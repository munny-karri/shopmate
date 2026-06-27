const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') });

const cleanEnvValue = (value) => {
    if (!value) return '';
    return value.toString().trim().replace(/^['"]|['"]$/g, '');
};

const smtpEmail = cleanEnvValue(process.env.SMTP_EMAIL);
const smtpPassword = cleanEnvValue(process.env.SMTP_PASSWORD);

console.log('DEBUG SMTP - Email:', smtpEmail);
console.log('DEBUG SMTP - Password:', smtpPassword ? '***' : 'NOT SET');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
        user: smtpEmail,
        pass: smtpPassword
    },
    tls: {
        rejectUnauthorized: false
    }
});

const sendVerificationEmail = async (email, name, token) => {
    const verifyLink = `http://localhost:3001/verify-email?token=${token}`;
    
    await transporter.sendMail({
        from: `"shopMate" <${smtpEmail}>`,
        to: email,
        subject: "Verify Your email",
        html: `
            <h2>Hello ${name},</h2>
            <p>please verify your email to activate your account.</p>
            <a href="${verifyLink}">Verify Email</a>
        `
    });
};

const sendEmail = async ({to, subject, text, html}) => {
    await transporter.sendMail({
        from: `"shopMate" <${smtpEmail}>`,
        to,
        subject,
        text,
        html
    });
};

module.exports = {sendVerificationEmail, sendEmail};