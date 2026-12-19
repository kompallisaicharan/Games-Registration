const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));

app.use(express.json());

// Available Games
const games = [
  "Cricket",
  "Volleyball",
  "Kabaddi",
  "Chess",
  "Carrom Board",
  "Table Tennis"
];

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully");
  })
  .catch((error) => {
    console.log("MongoDB Error:", error.message);
  });

// Student Registration Schema
const registrationSchema = new mongoose.Schema({

  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80
  },

  rollNo: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    maxlength: 30
  },

  department: {
    type: String,
    required: true
  },

  year: {
    type: String,
    required: true,
    enum: ["1st Year", "2nd Year", "3rd Year", "4th Year"]
  },

  phone: {
    type: String,
    required: true,
    match: /^[0-9]{10}$/
  },

  game: {
    type: String,
    required: true,
    enum: games
  },

  type: {
    type: String,
    required: true,
    enum: ["Individual", "Team"]
  }

}, {
  timestamps: true
});

const Registration = mongoose.model(
  "Registration",
  registrationSchema
);

// Home Route
app.get("/", (req, res) => {
  res.send("College Annual Day API is Running");
});

// Register Student
app.post("/register", async (req, res) => {

  try {

    const {
      name,
      rollNo,
      department,
      year,
      phone,
      game,
      type
    } = req.body;

    if (
      !name ||
      !rollNo ||
      !department ||
      !year ||
      !phone ||
      !game ||
      !type
    ) {
      return res.status(400).json({
        message: "Please fill all fields"
      });
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      return res.status(400).json({
        message: "Enter valid 10-digit mobile number"
      });
    }

    if (!games.includes(game)) {
      return res.status(400).json({
        message: "Invalid game selected"
      });
    }

    if (!["Individual", "Team"].includes(type)) {
      return res.status(400).json({
        message: "Invalid participation type"
      });
    }

    const existingStudent = await Registration.findOne({
      rollNo: rollNo.trim()
    });

    if (existingStudent) {
      return res.status(409).json({
        message: "This roll number is already registered"
      });
    }

    const student = await Registration.create({
      name: name.trim(),
      rollNo: rollNo.trim(),
      department,
      year,
      phone,
      game,
      type
    });

    res.status(201).json({
      message: "Registration Successful",
      registration: student
    });

  } catch (error) {

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Roll number already exists"
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Invalid registration details"
      });
    }

    res.status(500).json({
      message: "Registration failed"
    });

  }

});

// View All Registrations
app.get("/registrations", async (req, res) => {

  try {

    const students = await Registration.find()
      .sort({ createdAt: -1 });

    res.status(200).json(students);

  } catch (error) {

    res.status(500).json({
      message: "Unable to fetch registrations"
    });

  }

});

// Total Registrations
app.get("/total", async (req, res) => {

  try {

    const total = await Registration.countDocuments();

    res.status(200).json({
      totalRegistrations: total
    });

  } catch (error) {

    res.status(500).json({
      message: "Unable to count registrations"
    });

  }

});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});