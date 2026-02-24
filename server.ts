import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from "better-sqlite3";
import cors from "cors";
import morgan from "morgan";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("database.sqlite");
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key";

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    role TEXT NOT NULL,
    unique_id TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS events (
    event_id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_name TEXT NOT NULL,
    category TEXT NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    venue TEXT NOT NULL,
    max_participants INTEGER NOT NULL,
    status TEXT DEFAULT 'upcoming'
  );

  CREATE TABLE IF NOT EXISTS event_registrations (
    registration_id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER NOT NULL,
    college_id INTEGER NOT NULL,
    status TEXT DEFAULT 'pending',
    FOREIGN KEY (event_id) REFERENCES events(event_id),
    FOREIGN KEY (college_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS students (
    student_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE NOT NULL,
    student_unique_id TEXT UNIQUE NOT NULL,
    student_name TEXT NOT NULL,
    college_id INTEGER NOT NULL,
    event_id INTEGER,
    department TEXT,
    year TEXT,
    email TEXT UNIQUE NOT NULL,
    contact TEXT,
    login_status TEXT DEFAULT 'active',
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (college_id) REFERENCES users(id),
    FOREIGN KEY (event_id) REFERENCES events(event_id)
  );

  CREATE TABLE IF NOT EXISTS scores (
    score_id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER NOT NULL,
    judge_id INTEGER NOT NULL,
    student_id INTEGER NOT NULL,
    marks INTEGER NOT NULL,
    comments TEXT,
    FOREIGN KEY (event_id) REFERENCES events(event_id),
    FOREIGN KEY (judge_id) REFERENCES users(id),
    FOREIGN KEY (student_id) REFERENCES students(student_id)
  );
`);

// Seed Admin if not exists
const adminExists = db.prepare("SELECT * FROM users WHERE role = 'admin'").get();
if (!adminExists) {
  const hashedPassword = bcrypt.hashSync("admin123", 10);
  db.prepare("INSERT INTO users (role, unique_id, name, email, password) VALUES (?, ?, ?, ?, ?)")
    .run("admin", "ADM001", "System Admin", "admin@meet.com", hashedPassword);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(morgan("dev"));
  app.use(express.json());

  // Middleware to verify JWT
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ message: "Unauthorized" });

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.status(403).json({ message: "Forbidden" });
      req.user = user;
      next();
    });
  };

  // Auth Routes
  app.post("/api/auth/login", (req, res) => {
    const { unique_id, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE unique_id = ?").get(unique_id) as any;

    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user.id, role: user.role, unique_id: user.unique_id }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, role: user.role, unique_id: user.unique_id, name: user.name } });
  });

  app.post("/api/auth/register-college", (req, res) => {
    const { name, email, password } = req.body;
    const hashedPassword = bcrypt.hashSync(password, 10);
    
    // Generate College Unique ID: COL + Random
    const unique_id = `COL${Math.floor(1000 + Math.random() * 9000)}`;

    try {
      db.prepare("INSERT INTO users (role, unique_id, name, email, password, status) VALUES (?, ?, ?, ?, ?, ?)")
        .run("college", unique_id, name, email, hashedPassword, "pending");
      res.status(201).json({ unique_id, message: "Registration successful. Please wait for admin approval." });
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  // Admin/Manager: Manage Users
  app.get("/api/users", authenticateToken, (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'manager') return res.status(403).json({ message: "Unauthorized" });
    const users = db.prepare("SELECT id, role, unique_id, name, email, status FROM users").all();
    res.json(users);
  });

  app.post("/api/users", authenticateToken, (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'manager') return res.status(403).json({ message: "Unauthorized" });
    const { role, name, email, password, unique_id } = req.body;
    const hashedPassword = bcrypt.hashSync(password, 10);
    try {
      db.prepare("INSERT INTO users (role, unique_id, name, email, password) VALUES (?, ?, ?, ?, ?)")
        .run(role, unique_id, name, email, hashedPassword);
      res.status(201).json({ message: "User created" });
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  // Events
  app.get("/api/events", authenticateToken, (req, res) => {
    const events = db.prepare("SELECT * FROM events").all();
    res.json(events);
  });

  app.post("/api/events", authenticateToken, (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'manager') return res.status(403).json({ message: "Unauthorized" });
    const { event_name, category, date, time, venue, max_participants } = req.body;
    db.prepare("INSERT INTO events (event_name, category, date, time, venue, max_participants) VALUES (?, ?, ?, ?, ?, ?)")
      .run(event_name, category, date, time, venue, max_participants);
    res.status(201).json({ message: "Event created" });
  });

  // College: Add Students
  app.post("/api/college/students", authenticateToken, (req: any, res) => {
    if (req.user.role !== 'college') return res.status(403).json({ message: "Unauthorized" });
    const { student_name, department, year, email, contact, event_id } = req.body;
    const college_id = req.user.id;
    
    // Generate Student Unique ID: STU + Year + Random
    const student_unique_id = `STU${new Date().getFullYear()}${Math.floor(1000 + Math.random() * 9000)}`;
    const defaultPassword = "password123";
    const hashedPassword = bcrypt.hashSync(defaultPassword, 10);

    try {
      const result = db.transaction(() => {
        const userResult = db.prepare("INSERT INTO users (role, unique_id, name, email, password) VALUES (?, ?, ?, ?, ?)")
          .run("student", student_unique_id, student_name, email, hashedPassword);
        
        db.prepare("INSERT INTO students (user_id, student_unique_id, student_name, college_id, event_id, department, year, email, contact) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
          .run(userResult.lastInsertRowid, student_unique_id, student_name, college_id, event_id, department, year, email, contact);
      })();
      res.status(201).json({ student_unique_id, password: defaultPassword });
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.get("/api/college/students", authenticateToken, (req: any, res) => {
    if (req.user.role !== 'college') return res.status(403).json({ message: "Unauthorized" });
    const students = db.prepare(`
      SELECT s.*, e.event_name 
      FROM students s 
      LEFT JOIN events e ON s.event_id = e.event_id 
      WHERE s.college_id = ?
    `).all(req.user.id);
    res.json(students);
  });

  // Judge: Enter Scores
  app.post("/api/scores", authenticateToken, (req: any, res) => {
    if (req.user.role !== 'judge') return res.status(403).json({ message: "Unauthorized" });
    const { event_id, student_id, marks, comments } = req.body;
    const judge_id = req.user.id;
    db.prepare("INSERT INTO scores (event_id, judge_id, student_id, marks, comments) VALUES (?, ?, ?, ?, ?)")
      .run(event_id, judge_id, student_id, marks, comments);
    res.status(201).json({ message: "Score submitted" });
  });

  // Results
  app.get("/api/results/:event_id", authenticateToken, (req, res) => {
    const { event_id } = req.params;
    const results = db.prepare(`
      SELECT s.student_name, u.name as college_name, AVG(sc.marks) as avg_score
      FROM scores sc
      JOIN students s ON sc.student_id = s.student_id
      JOIN users u ON s.college_id = u.id
      WHERE sc.event_id = ?
      GROUP BY sc.student_id
      ORDER BY avg_score DESC
    `).all(event_id);
    res.json(results);
  });

  // Student Dashboard Data
  app.get("/api/student/dashboard", authenticateToken, (req: any, res) => {
    if (req.user.role !== 'student') return res.status(403).json({ message: "Unauthorized" });
    const student = db.prepare(`
      SELECT s.*, e.event_name, e.date, e.time, e.venue, u.name as college_name
      FROM students s
      LEFT JOIN events e ON s.event_id = e.event_id
      JOIN users u ON s.college_id = u.id
      WHERE s.user_id = ?
    `).get(req.user.id) as any;

    const scores = db.prepare(`
      SELECT sc.marks, sc.comments, u.name as judge_name
      FROM scores sc
      JOIN users u ON sc.judge_id = u.id
      WHERE sc.student_id = ?
    `).all(student.student_id);

    res.json({ student, scores });
  });

  // Admin Stats
  app.get("/api/admin/stats", authenticateToken, (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'manager') return res.status(403).json({ message: "Unauthorized" });
    
    const colleges = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'college'").get() as any;
    const students = db.prepare("SELECT COUNT(*) as count FROM students").get() as any;
    const events = db.prepare("SELECT COUNT(*) as count FROM events").get() as any;
    const judges = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'judge'").get() as any;
    
    res.json({
      colleges: colleges.count,
      students: students.count,
      events: events.count,
      judges: judges.count
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
