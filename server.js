
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();

app.use(express.json());

app.use(cors({
  origin: process.env.CLIENT_URL || '*'
}));

// ===============================
// MONGODB CONNECTION
// ===============================

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('MONGO_URI is missing');
  process.exit(1);
}

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB connected successfully');
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  });

// ===============================
// USER MODEL
// ===============================

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

const User = mongoose.model('User', userSchema);

// ===============================
// MEDICINE MODEL
// ===============================

const medicineSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  dosage: String,
  frequency: String,
  time: String,
  startDate: String,
  endDate: String,
  notes: String
}, {
  timestamps: true
});

const Medicine = mongoose.model('Medicine', medicineSchema);

// ===============================
// AUTHENTICATION MIDDLEWARE
// ===============================

const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Please login first'
      });
    }

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.userId = decoded.userId;

    next();

  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token'
    });
  }
};

// ===============================
// HOME ROUTE
// ===============================

app.get('/', (req, res) => {
  res.json({
    message: 'Medicine Reminder API is running!'
  });
});

// ===============================
// HEALTH CHECK
// ===============================

app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    database: mongoose.connection.readyState === 1
      ? 'connected'
      : 'disconnected'
  });
});

// ===============================
// REGISTER USER
// ===============================

app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Please fill all fields'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters'
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase()
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'Email already registered'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    res.status(201).json({
      message: 'Registration successful',
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Register error:', error);

    res.status(500).json({
      message: 'Registration failed'
    });
  }
});

// ===============================
// LOGIN USER
// ===============================

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password required'
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase()
    });

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: 'Authentication configuration missing'
      });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Login error:', error);

    res.status(500).json({
      message: 'Login failed'
    });
  }
});

// ===============================
// GET USER PROFILE
// ===============================

app.get('/api/profile', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .select('-password');

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    res.json(user);

  } catch (error) {
    res.status(500).json({
      message: 'Could not load profile'
    });
  }
});

// ===============================
// ADD MEDICINE
// ===============================

app.post('/api/medicines', authenticate, async (req, res) => {
  try {
    const {
      name,
      dosage,
      frequency,
      time,
      startDate,
      endDate,
      notes
    } = req.body;

    if (!name) {
      return res.status(400).json({
        message: 'Medicine name is required'
      });
    }

    const medicine = await Medicine.create({
      userId: req.userId,
      name,
      dosage,
      frequency,
      time,
      startDate,
      endDate,
      notes
    });

    res.status(201).json({
      message: 'Medicine added successfully',
      medicine
    });

  } catch (error) {
    console.error('Add medicine error:', error);

    res.status(500).json({
      message: 'Could not add medicine'
    });
  }
});

// ===============================
// GET MEDICINES
// ===============================

app.get('/api/medicines', authenticate, async (req, res) => {
  try {
    const medicines = await Medicine.find({
      userId: req.userId
    }).sort({ createdAt: -1 });

    res.json(medicines);

  } catch (error) {
    res.status(500).json({
      message: 'Could not fetch medicines'
    });
  }
});

// ===============================
// UPDATE MEDICINE
// ===============================

app.put('/api/medicines/:id', authenticate, async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.userId
      },
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!medicine) {
      return res.status(404).json({
        message: 'Medicine not found'
      });
    }

    res.json({
      message: 'Medicine updated successfully',
      medicine
    });

  } catch (error) {
    res.status(400).json({
      message: 'Could not update medicine'
    });
  }
});

// ===============================
// DELETE MEDICINE
// ===============================

app.delete('/api/medicines/:id', authenticate, async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!medicine) {
      return res.status(404).json({
        message: 'Medicine not found'
      });
    }

    res.json({
      message: 'Medicine deleted successfully'
    });

  } catch (error) {
    res.status(500).json({
      message: 'Could not delete medicine'
    });
  }
});

// ===============================
// 404 ROUTE
// ===============================

app.use((req, res) => {
  res.status(404).json({
    message: 'API route not found'
  });
});

// ===============================
// START SERVER
// ===============================

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
