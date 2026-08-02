import { MongoClient, ObjectId } from 'mongodb';
import fs from 'fs';
import path from 'path';

export interface UserDoc {
  _id: string;
  googleId: string;
  email: string;
  name: string;
  avatarUrl: string;
  createdAt: Date;
}

export interface RewrittenBullet {
  original: string;
  rewritten: string;
}

export interface AnalysisDoc {
  _id: string;
  userId: string;
  jobDescription: string;
  resumeFileName: string;
  matchScore: number;
  missingKeywords: string[];
  rewrittenBullets: RewrittenBullet[];
  interviewQuestions: string[];
  createdAt: Date;
}

class StorageEngine {
  private mongoClient: MongoClient | null = null;
  private dbName = 'smarthire';
  private useMongo = false;

  // Local JSON fallback storage file
  private dataFilePath = path.join(process.cwd(), '.smart_hire_db.json');
  private localData: { users: UserDoc[]; analyses: AnalysisDoc[] } = {
    users: [],
    analyses: []
  };

  constructor() {
    this.initLocalStore();
  }

  private initLocalStore() {
    try {
      if (fs.existsSync(this.dataFilePath)) {
        const raw = fs.readFileSync(this.dataFilePath, 'utf-8');
        this.localData = JSON.parse(raw);
        // Parse ISO strings back to Date objects
        this.localData.users.forEach(u => u.createdAt = new Date(u.createdAt));
        this.localData.analyses.forEach(a => a.createdAt = new Date(a.createdAt));
      } else {
        this.saveLocalStore();
      }
    } catch (err) {
      console.warn('Could not initialize local JSON database file, using in-memory store:', err);
    }
  }

  private saveLocalStore() {
    try {
      fs.writeFileSync(this.dataFilePath, JSON.stringify(this.localData, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to write to local storage file:', err);
    }
  }

  public async connect(): Promise<void> {
    const uri = process.env.MONGODB_URI;
    if (uri && uri.trim().startsWith('mongodb')) {
      try {
        console.log('Attempting to connect to MongoDB Atlas...');
        this.mongoClient = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
        await this.mongoClient.connect();
        this.useMongo = true;
        console.log('Successfully connected to MongoDB Atlas!');
        return;
      } catch (err) {
        console.warn('MongoDB Atlas connection failed. Falling back to local persistent store:', (err as Error).message);
        this.useMongo = false;
      }
    } else {
      console.log('No MONGODB_URI set or valid. Operating in local persistent store mode.');
      this.useMongo = false;
    }
  }

  // --- USER OPERATIONS ---

  public async findUserByGoogleId(googleId: string): Promise<UserDoc | null> {
    if (this.useMongo && this.mongoClient) {
      const collection = this.mongoClient.db(this.dbName).collection('users');
      const user = await collection.findOne({ googleId });
      if (!user) return null;
      return {
        _id: user._id.toString(),
        googleId: user.googleId,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt
      };
    } else {
      const user = this.localData.users.find(u => u.googleId === googleId);
      return user || null;
    }
  }

  public async findUserById(id: string): Promise<UserDoc | null> {
    if (this.useMongo && this.mongoClient) {
      const collection = this.mongoClient.db(this.dbName).collection('users');
      try {
        const user = await collection.findOne({ _id: new ObjectId(id) });
        if (!user) return null;
        return {
          _id: user._id.toString(),
          googleId: user.googleId,
          email: user.email,
          name: user.name,
          avatarUrl: user.avatarUrl,
          createdAt: user.createdAt
        };
      } catch {
        return null;
      }
    } else {
      const user = this.localData.users.find(u => u._id === id);
      return user || null;
    }
  }

  public async createOrUpdateUser(data: { googleId: string; email: string; name: string; avatarUrl: string }): Promise<UserDoc> {
    const existing = await this.findUserByGoogleId(data.googleId);
    if (existing) {
      // update details if changed
      if (this.useMongo && this.mongoClient) {
        const collection = this.mongoClient.db(this.dbName).collection('users');
        await collection.updateOne(
          { _id: new ObjectId(existing._id) },
          { $set: { email: data.email, name: data.name, avatarUrl: data.avatarUrl } }
        );
      } else {
        existing.email = data.email;
        existing.name = data.name;
        existing.avatarUrl = data.avatarUrl;
        this.saveLocalStore();
      }
      return { ...existing, ...data };
    }

    if (this.useMongo && this.mongoClient) {
      const collection = this.mongoClient.db(this.dbName).collection('users');
      const newDoc = {
        googleId: data.googleId,
        email: data.email,
        name: data.name,
        avatarUrl: data.avatarUrl,
        createdAt: new Date()
      };
      const result = await collection.insertOne(newDoc);
      return {
        _id: result.insertedId.toString(),
        ...newDoc
      };
    } else {
      const newUser: UserDoc = {
        _id: 'user_' + Math.random().toString(36).substr(2, 9),
        googleId: data.googleId,
        email: data.email,
        name: data.name,
        avatarUrl: data.avatarUrl,
        createdAt: new Date()
      };
      this.localData.users.push(newUser);
      this.saveLocalStore();
      return newUser;
    }
  }

  // --- ANALYSIS OPERATIONS ---

  public async createAnalysis(analysis: Omit<AnalysisDoc, '_id' | 'createdAt' | 'interviewQuestions'> & { interviewQuestions?: string[] }): Promise<AnalysisDoc> {
    const newRecord = {
      ...analysis,
      interviewQuestions: analysis.interviewQuestions || [],
      createdAt: new Date()
    };

    if (this.useMongo && this.mongoClient) {
      const collection = this.mongoClient.db(this.dbName).collection('analyses');
      const mongoRecord = {
        ...newRecord,
        userId: new ObjectId(newRecord.userId)
      };
      const res = await collection.insertOne(mongoRecord);
      return {
        _id: res.insertedId.toString(),
        userId: newRecord.userId,
        jobDescription: newRecord.jobDescription,
        resumeFileName: newRecord.resumeFileName,
        matchScore: newRecord.matchScore,
        missingKeywords: newRecord.missingKeywords,
        rewrittenBullets: newRecord.rewrittenBullets,
        interviewQuestions: newRecord.interviewQuestions,
        createdAt: newRecord.createdAt
      };
    } else {
      const created: AnalysisDoc = {
        _id: 'analysis_' + Math.random().toString(36).substr(2, 9),
        ...newRecord
      };
      this.localData.analyses.unshift(created);
      this.saveLocalStore();
      return created;
    }
  }

  public async getAnalysesByUserId(userId: string): Promise<AnalysisDoc[]> {
    if (this.useMongo && this.mongoClient) {
      const collection = this.mongoClient.db(this.dbName).collection('analyses');
      try {
        const list = await collection
          .find({ userId: new ObjectId(userId) })
          .sort({ createdAt: -1 })
          .toArray();
        return list.map(item => ({
          _id: item._id.toString(),
          userId: item.userId.toString(),
          jobDescription: item.jobDescription,
          resumeFileName: item.resumeFileName,
          matchScore: item.matchScore,
          missingKeywords: item.missingKeywords || [],
          rewrittenBullets: item.rewrittenBullets || [],
          interviewQuestions: item.interviewQuestions || [],
          createdAt: item.createdAt
        }));
      } catch {
        return [];
      }
    } else {
      return this.localData.analyses
        .filter(a => a.userId === userId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  }

  public async getAnalysisById(id: string): Promise<AnalysisDoc | null> {
    if (this.useMongo && this.mongoClient) {
      const collection = this.mongoClient.db(this.dbName).collection('analyses');
      try {
        const item = await collection.findOne({ _id: new ObjectId(id) });
        if (!item) return null;
        return {
          _id: item._id.toString(),
          userId: item.userId.toString(),
          jobDescription: item.jobDescription,
          resumeFileName: item.resumeFileName,
          matchScore: item.matchScore,
          missingKeywords: item.missingKeywords || [],
          rewrittenBullets: item.rewrittenBullets || [],
          interviewQuestions: item.interviewQuestions || [],
          createdAt: item.createdAt
        };
      } catch {
        return null;
      }
    } else {
      const found = this.localData.analyses.find(a => a._id === id);
      return found || null;
    }
  }

  public async updateInterviewQuestions(analysisId: string, questions: string[]): Promise<AnalysisDoc | null> {
    if (this.useMongo && this.mongoClient) {
      const collection = this.mongoClient.db(this.dbName).collection('analyses');
      try {
        await collection.updateOne(
          { _id: new ObjectId(analysisId) },
          { $set: { interviewQuestions: questions } }
        );
        return this.getAnalysisById(analysisId);
      } catch {
        return null;
      }
    } else {
      const found = this.localData.analyses.find(a => a._id === analysisId);
      if (found) {
        found.interviewQuestions = questions;
        this.saveLocalStore();
        return found;
      }
      return null;
    }
  }

  public async deleteAnalysis(id: string, userId: string): Promise<boolean> {
    if (this.useMongo && this.mongoClient) {
      const collection = this.mongoClient.db(this.dbName).collection('analyses');
      try {
        const result = await collection.deleteOne({
          _id: new ObjectId(id),
          userId: new ObjectId(userId)
        });
        return result.deletedCount > 0;
      } catch {
        return false;
      }
    } else {
      const index = this.localData.analyses.findIndex(a => a._id === id && a.userId === userId);
      if (index !== -1) {
        this.localData.analyses.splice(index, 1);
        this.saveLocalStore();
        return true;
      }
      return false;
    }
  }
}

export const db = new StorageEngine();
