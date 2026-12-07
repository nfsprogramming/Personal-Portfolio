require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Database (MongoDB) ----------
const Project = mongoose.model('Project', new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  tech: [String],
  link: String,
  createdAt: { type: Date, default: Date.now }
}));

const Message = mongoose.model('Message', new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, maxlength: 120 },
  message: { type: String, required: true, trim: true, maxlength: 2000 },
  createdAt: { type: Date, default: Date.now }
}));

const seed = [
  { title: 'Task Tracker', description: 'A to-do app with login, categories and due-date reminders.', tech: ['React', 'Node.js', 'MongoDB'], link: '#' },
  { title: 'Weather Now', description: 'Live weather dashboard using a public API with city search.', tech: ['HTML', 'CSS', 'JavaScript'], link: '#' },
  { title: 'Campus Blog', description: 'Multi-author blog platform with posts, comments and tags.', tech: ['Express', 'MongoDB'], link: '#' }
];

let connecting;
function connectDB() {
  if (!process.env.MONGODB_URI) return Promise.resolve(false);
  if (!connecting) {
    connecting = mongoose.connect(process.env.MONGODB_URI)
      .then(async () => {
        if (await Project.countDocuments() === 0) await Project.insertMany(seed);
        console.log('MongoDB connected');
        return true;
      })
      .catch(err => { console.error('MongoDB error:', err.message); connecting = null; return false; });
  }
  return connecting;
}

// ---------- API ----------
app.get('/api/projects', async (req, res) => {
  const ok = await connectDB();
  if (!ok) return res.json(seed); // fallback so the site still works without a DB
  res.json(await Project.find().sort({ createdAt: -1 }));
});

app.post('/api/contact', async (req, res) => {
  const { name, email, message } = req.body || {};
  if (!name || !email || !message || !/^\S+@\S+\.\S+$/.test(email))
    return res.status(400).json({ error: 'Please fill in your name, a valid email and a message.' });
  if (!(await connectDB()))
    return res.status(503).json({ error: 'Database is not connected. Check MONGODB_URI.' });
  await Message.create({ name, email, message });
  res.status(201).json({ ok: true });
});

module.exports = app;
if (require.main === module) {
  const port = process.env.PORT || 3000;
  connectDB().then(() => app.listen(port, () => console.log(`http://localhost:${port}`)));
}
