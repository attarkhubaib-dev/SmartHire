import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { createRequire } from 'module';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './src/server/db.js';
import { requireAuth, verifyGoogleIdToken, signUserJwt, AuthenticatedRequest } from './src/server/auth.js';
import { analyzeResumeWithAI, generateInterviewQuestionsWithAI } from './src/server/ai.js';

// Import pdf-parse using require
const require = createRequire(import.meta.url);
const pdfParseModule = require('pdf-parse');
const pdfParse = pdfParseModule.default || pdfParseModule;

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Initialize DB Connection
  await db.connect();

  // Configure Middlewares
  app.use(cors({
    origin: '*',
    credentials: true
  }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Multer Setup for PDF Uploads in memory
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
      if (file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')) {
        cb(null, true);
      } else {
        cb(new Error('Only PDF files are supported.'));
      }
    }
  });

  // --- API ROUTES ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'SmartHire API', timestamp: new Date() });
  });

  // 1. Google Auth Route
  app.post('/api/auth/google', async (req, res) => {
    try {
      const { idToken, demoUser } = req.body;
      let userData;

      if (demoUser) {
        userData = {
          googleId: demoUser.googleId || 'demo_google_123456',
          email: demoUser.email || 'demo.candidate@smarthire.ai',
          name: demoUser.name || 'Alex Morgan',
          avatarUrl: demoUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
        };
      } else if (idToken) {
        const verified = await verifyGoogleIdToken(idToken);
        userData = {
          googleId: verified.googleId,
          email: verified.email,
          name: verified.name,
          avatarUrl: verified.picture
        };
      } else {
        res.status(400).json({ error: 'Missing idToken in request body' });
        return;
      }

      const user = await db.createOrUpdateUser(userData);
      const token = signUserJwt(user._id);

      res.json({
        token,
        user: {
          id: user._id,
          googleId: user.googleId,
          email: user.email,
          name: user.name,
          avatarUrl: user.avatarUrl,
          createdAt: user.createdAt
        }
      });
    } catch (err: any) {
      console.error('Auth error:', err);
      res.status(500).json({ error: err.message || 'Authentication failed' });
    }
  });

  // 2. Demo Instant Auth (for frictionless testing)
  app.post('/api/auth/demo', async (req, res) => {
    try {
      const userData = {
        googleId: 'google_demo_987654321',
        email: 'alex.morgan@smarthire.ai',
        name: 'Alex Morgan',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
      };

      const user = await db.createOrUpdateUser(userData);
      const token = signUserJwt(user._id);

      res.json({
        token,
        user: {
          id: user._id,
          googleId: user.googleId,
          email: user.email,
          name: user.name,
          avatarUrl: user.avatarUrl,
          createdAt: user.createdAt
        }
      });
    } catch (err: any) {
      res.status(500).json({ error: 'Demo auth failed: ' + err.message });
    }
  });

  // 3. Get Current Logged-in User
  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.user });
  });

  // 4. Primary Resume Analysis Endpoint
  app.post('/api/analyze', requireAuth, upload.single('resume'), async (req: AuthenticatedRequest, res) => {
    try {
      const jobDescription = req.body.jobDescription;
      if (!jobDescription || jobDescription.trim().length === 0) {
        res.status(400).json({ error: 'Job description is required.' });
        return;
      }

      let resumeText = '';
      let fileName = 'resume.pdf';

      if (req.file) {
        fileName = req.file.originalname;
        try {
          const pdfData = await pdfParse(req.file.buffer);
          resumeText = pdfData.text;
        } catch (pdfErr) {
          console.warn('PDF parsing error, attempting plain string extraction:', pdfErr);
          resumeText = req.file.buffer.toString('utf-8');
        }
      } else if (req.body.resumeText) {
        resumeText = req.body.resumeText;
        fileName = req.body.resumeFileName || 'pasted_resume.txt';
      } else {
        res.status(400).json({ error: 'A PDF resume file or resume text is required.' });
        return;
      }

      if (!resumeText || resumeText.trim().length === 0) {
        res.status(400).json({ error: 'Could not extract text from the provided resume file.' });
        return;
      }

      console.log(`Analyzing resume (${fileName}, ${resumeText.length} chars) against job description (${jobDescription.length} chars)...`);

      // Call AI Model (Groq / Gemini)
      const aiResult = await analyzeResumeWithAI(resumeText, jobDescription);

      // Save to database
      const savedAnalysis = await db.createAnalysis({
        userId: req.userId!,
        jobDescription: jobDescription.trim(),
        resumeFileName: fileName,
        matchScore: aiResult.matchScore,
        missingKeywords: aiResult.missingKeywords,
        rewrittenBullets: aiResult.rewrittenBullets,
        interviewQuestions: []
      });

      res.status(201).json(savedAnalysis);
    } catch (err: any) {
      console.error('Analysis error:', err);
      res.status(500).json({ error: err.message || 'Failed to complete resume analysis.' });
    }
  });

  // 5. Get User Analysis History
  app.get('/api/history', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const history = await db.getAnalysesByUserId(req.userId!);
      res.json(history);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to fetch analysis history.' });
    }
  });

  // 6. Stretch Feature: Generate 5 Interview Questions on Demand
  app.post('/api/analyze/:id/interview-questions', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const analysisId = req.params.id;
      const analysis = await db.getAnalysisById(analysisId);

      if (!analysis) {
        res.status(404).json({ error: 'Analysis record not found.' });
        return;
      }

      if (analysis.userId !== req.userId) {
        res.status(403).json({ error: 'Forbidden: You do not own this analysis record.' });
        return;
      }

      // If already generated, return cached
      if (analysis.interviewQuestions && analysis.interviewQuestions.length >= 5) {
        res.json({ interviewQuestions: analysis.interviewQuestions });
        return;
      }

      console.log(`Generating interview questions for analysis ${analysisId}...`);
      const aiQuestions = await generateInterviewQuestionsWithAI(
        analysis.jobDescription,
        analysis.missingKeywords
      );

      const updated = await db.updateInterviewQuestions(analysisId, aiQuestions.interviewQuestions);

      res.json({ interviewQuestions: updated?.interviewQuestions || aiQuestions.interviewQuestions });
    } catch (err: any) {
      console.error('Interview questions error:', err);
      res.status(500).json({ error: 'Failed to generate interview questions.' });
    }
  });

  // 7. Delete History Item
  app.delete('/api/history/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const deleted = await db.deleteAnalysis(req.params.id, req.userId!);
      if (deleted) {
        res.json({ success: true, message: 'Analysis record deleted.' });
      } else {
        res.status(404).json({ error: 'Record not found or unauthorized.' });
      }
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to delete record.' });
    }
  });

  // --- VITE MIDDLEWARE SETUP ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SmartHire Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
