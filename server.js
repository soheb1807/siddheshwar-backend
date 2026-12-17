const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// Render keep-alive / health check
app.get("/health", (req, res) => {
  res
    .status(200)
    .json({ status: "OK", message: "Siddheshwar Tea API running" });
});

// Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Franchise Enquiry Route
app.post("/api/enquiry", async (req, res) => {
  const { name, phone, city, space, budget } = req.body;

  if (!name || !phone || !city) {
    return res
      .status(400)
      .json({ success: false, message: "Name, Phone, and City are required." });
  }

  const mailOptions = {
    from: `"Shri Siddheshwar Website" <${process.env.EMAIL_USER}>`,
    to: process.env.CLIENT_RECEIVER_EMAIL,
    subject: `New Franchise Enquiry: ${name} (${city})`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; background: #FFF8F0; border: 1px solid #E5A93C; border-radius: 8px;">
        <h2 style="color: #5C2C16;">☕ New Franchise Lead Received</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Phone / WhatsApp:</strong> ${phone}</p>
        <p><strong>City / State:</strong> ${city}</p>
        <p><strong>Shop Space Available:</strong> ${space || "Not specified"}</p>
        <p><strong>Investment Budget:</strong> ${budget || "Not specified"}</p>
        <hr style="border: 0; border-top: 1px solid #ddd; margin: 16px 0;" />
        <p style="font-size: 12px; color: #666;">Sent from Shri Siddheshwar Jaggery Tea official website.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    res
      .status(200)
      .json({ success: true, message: "Enquiry sent successfully!" });
  } catch (error) {
    console.error("Email error:", error);
    res
      .status(500)
      .json({
        success: false,
        message: "Failed to send email. Please try WhatsApp.",
      });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
