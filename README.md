# 🎯 SmartHire - AI-Powered ATS Resume Analyzer

SmartHire is an intelligent resume analysis tool that helps job seekers optimize their resumes for Applicant Tracking Systems (ATS). Using advanced AI models, it analyzes resumes against job descriptions, identifies missing keywords, and provides actionable suggestions to improve your chances of landing an interview.

![SmartHire Banner](https://ai.google.dev/static/site-assets/images/share-ais-513315318.png)

## ✨ Features

- **🤖 AI-Powered Analysis**: Leverages Groq and Gemini AI models for intelligent resume evaluation
- **📊 Match Score**: Get a percentage score showing how well your resume matches the job description
- **🔍 Keyword Detection**: Identifies missing ATS keywords and technical skills
- **✍️ STAR Method Rewrites**: Transforms weak bullet points into impactful, results-driven statements
- **💬 Interview Questions**: Generates tailored interview questions based on skill gaps
- **📝 PDF Support**: Upload PDF resumes or paste text directly
- **🔐 Google Authentication**: Secure sign-in with Google OAuth
- **📜 History Tracking**: Save and review past resume analyses
- **💾 Dual Storage**: Supports MongoDB Atlas or local JSON storage

## 🚀 Tech Stack

### Frontend
- **React 19** with TypeScript
- **Vite** for blazing-fast development
- **TailwindCSS 4** for styling
- **Motion** for smooth animations
- **Lucide React** for icons

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **MongoDB** for data persistence
- **JWT** for authentication
- **Multer** for file uploads
- **pdf-parse** for PDF text extraction

### AI Integration
- **Groq API** (Primary) - Fast inference with gpt-oss-120b model
- **Google Gemini** (Fallback) - gemini-2.5-flash model

## 📋 Prerequisites

- **Node.js** (v18 or higher)
- **npm** or **bun**
- **MongoDB Atlas** account (optional - falls back to local storage)
- **Groq API Key** - [Get one here](https://console.groq.com/keys)
- **Gemini API Key** - [Get one here](https://aistudio.google.com/app/apikey)
- **Google OAuth Client ID** - [Get one here](https://console.cloud.google.com/apis/credentials)

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/attarkhubaib-dev/SmartHire.git
   cd SmartHire
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```bash
   cp .env.example .env
   ```

4. **Configure your `.env` file**
   ```env
   # AI API Keys
   GEMINI_API_KEY="your_gemini_api_key_here"
   GROQ_API_KEY="your_groq_api_key_here"
   
   # MongoDB (optional)
   MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/?appName=Cluster0"
   
   # Google OAuth
   GOOGLE_CLIENT_ID="your_google_client_id_here"
   
   # JWT Secret (change in production)
   JWT_SECRET="your_secure_jwt_secret_key"
   
   # Server Configuration
   PORT=3000
   APP_URL="http://localhost:3000"
   CLIENT_URL="http://localhost:5173"
   
   # Frontend Environment Variables
   VITE_GOOGLE_CLIENT_ID="your_google_client_id_here"
   VITE_API_URL="http://localhost:3000"
   ```

## 🎮 Usage

### Development Mode

Start the development server:
```bash
npm run dev
```

This will:
- Start the Express backend on `http://localhost:3000`
- Launch Vite dev server with hot module replacement
- Both frontend and backend run in a single process

Open your browser and navigate to `http://localhost:3000`

### Production Build

Build for production:
```bash
npm run build
```

Start the production server:
```bash
npm start
```

### Other Commands

```bash
# Type checking
npm run lint

# Clean build artifacts
npm run clean
```

## 📱 How to Use SmartHire

1. **Sign In**: Click "Sign in with Google" or use demo mode
2. **Upload Resume**: Upload a PDF resume or paste your resume text
3. **Add Job Description**: Paste the target job description
4. **Analyze**: Click "Analyze Match" and wait for AI processing
5. **Review Results**:
   - View your match score
   - Check missing keywords
   - Review rewritten bullet points
   - Generate interview questions
6. **View History**: Access past analyses from the sidebar

## 🔒 Security Features

- Google OAuth 2.0 authentication
- JWT token-based session management
- API key encryption in environment variables
- Secure file upload with type validation
- Protected API endpoints with authentication middleware

## 🗄️ Database

SmartHire supports two storage modes:

### MongoDB Atlas (Recommended for Production)
- Scalable cloud database
- Automatic backups
- Global availability

### Local JSON Storage (Development/Testing)
- Automatic fallback if MongoDB connection fails
- Stores data in `.smart_hire_db.json`
- Perfect for local testing

## 🤝 API Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/api/auth/google` | Google OAuth login | ❌ |
| `POST` | `/api/auth/demo` | Demo instant auth | ❌ |
| `GET` | `/api/auth/me` | Get current user | ✅ |
| `POST` | `/api/analyze` | Analyze resume | ✅ |
| `GET` | `/api/history` | Get analysis history | ✅ |
| `POST` | `/api/analyze/:id/interview-questions` | Generate questions | ✅ |
| `DELETE` | `/api/history/:id` | Delete analysis | ✅ |
| `GET` | `/api/health` | Health check | ❌ |

## 🎨 Screenshots

### Landing Page
![SmartHire Landing Page](assets/screenshot-landing.png)

The landing page welcomes users with a clean, modern interface featuring:
- **ATS Match Score & Gaps**: Calculate precise match percentages between your resume and target job descriptions
- **3 STAR Bullet Rewrites**: Transform weak resume bullets into high-impact STAR-method statements
- **5 Interview Questions**: Generate realistic interview questions tailored to your skill gaps
- **Instant Demo Mode**: Try the app without signing in

## 🐛 Troubleshooting

### MongoDB Connection Issues
If you see "Operating in local persistent store mode":
- Verify your `MONGODB_URI` is correct
- Check MongoDB Atlas network access settings
- Ensure your IP is whitelisted in Atlas
- The app will work with local storage as fallback

### PDF Parsing Errors
- Ensure the PDF is not password-protected
- Try copying text manually if PDF parsing fails
- Check file size (max 10MB)

### AI API Errors
- Verify your API keys are correct
- Check API rate limits
- Groq API will automatically fallback to Gemini if it fails

## 🚀 Deployment

### Deploy to Vercel/Netlify/Railway

1. Push your code to GitHub
2. Connect your repository to your hosting platform
3. Add environment variables in the platform's dashboard
4. Deploy!

### Environment Variables for Production
Make sure to set all required environment variables in your hosting platform's settings.

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

**Attar Khubaib**
- GitHub: [@attarkhubaib-dev](https://github.com/attarkhubaib-dev)

## 🙏 Acknowledgments

- Built with [React](https://react.dev/)
- AI powered by [Groq](https://groq.com/) and [Google Gemini](https://ai.google.dev/)
- UI components styled with [TailwindCSS](https://tailwindcss.com/)
- Animations by [Motion](https://motion.dev/)

## 📧 Support

For issues, questions, or contributions, please open an issue on GitHub.

---

Made with ❤️ to help job seekers land their dream jobs!
