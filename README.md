# 🚀 AI-Based Portfolio Generator (MERN Stack)

A premium, full-stack portfolio generator application built with the MERN stack (MongoDB, Express.js, React, Node.js), featuring AI-powered content enhancement using Google Gemini 3 Flash. Create, customize, and publish professional portfolios with ease.

---

## 📋 Table of Contents

- [Introduction](#-introduction)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [UI/UX Design Philosophy](#-uiux-design-philosophy)
- [Prerequisites](#-prerequisites)
- [Setup](#-setup)
  - [MongoDB Atlas Setup](#mongodb-atlas-setup)
  - [Google Gemini API Key Setup](#google-gemini-api-key-setup)
  - [Project Installation](#project-installation)
- [Configuration](#-configuration)
- [Running the Application](#-running-the-application)
- [Project Structure](#-project-structure)
- [API Endpoints](#-api-endpoints)
- [Database Schema](#-database-schema)
- [Key Features Explained](#-key-features-explained)
- [Authentication & Authorization](#-authentication--authorization)
- [File Uploads](#-file-uploads)
- [Deployment](#-deployment)
- [Troubleshooting](#-troubleshooting)
- [Performance & Quality Standards](#-performance--quality-standards)
- [Project Goals & Evaluation Criteria](#-project-goals--evaluation-criteria)

---

## 📖 Introduction

The **AI-Based Portfolio Generator** is a premium, full-fledged MERN stack web application designed to help students and professionals create high-quality, modern, and professional portfolios without writing any code. This platform is positioned as a premium SaaS-style product, not a basic portfolio builder.

### Project Overview

The application uses AI to refine user content, generate optimized layouts, and deliver export-ready portfolio websites. It converts raw user data into polished portfolios with live preview and export options, making it suitable for hackathons, startups, and real-world deployment.

### Problem Statement

Users often struggle with:
- **Poor UI/UX design skills** - Creating visually appealing portfolios
- **Weak or unpolished portfolio content** - Writing professional descriptions
- **Complex web frameworks** - Learning HTML, CSS, JavaScript
- **Limited customization** - Existing tools don't offer enough flexibility

**The Solution**: An AI-driven, fully automated system that transforms raw user data into professional-grade portfolios with zero coding required.

### Key Highlights

- **Intuitive Editor**: Drag-and-drop interface for easy portfolio customization
- **AI-Powered Enhancement**: Automatically improve content using Google Gemini AI
- **Multiple Templates**: Choose from various professional portfolio templates
- **Real-time Preview**: See changes instantly with responsive preview options (Desktop/Tablet/Mobile)
- **Public Sharing**: Publish portfolios with shareable public URLs
- **User Management**: Secure authentication and profile management
- **GitHub Integration**: Fetch profile and project data directly from GitHub
- **Export Options**: Export as HTML, PDF, or React components

The application uses MongoDB Atlas (cloud database) for data storage, making it easy to deploy and scale without managing local database servers.

---

## ✨ Features

### Core Features
- **🎨 Multiple Templates**: Choose from various professional portfolio templates
- **🤖 AI Content Enhancement**: Improve summaries, bullet points, and project descriptions using Google Gemini 3 Flash
- **📱 Responsive Preview**: Real-time preview with Desktop/Tablet/Mobile view options
  - **View Dropdown**: Easy device selection with clear icons (Desktop 🖥️, Tablet 📱, Mobile 📱)
  - **Smooth Transitions**: Animated width changes when switching views
- **🌓 Dark Mode**: Beautiful dark theme with smooth transitions
- **💾 Save/Load Portfolios**: Save multiple portfolio versions and load them anytime
- **📤 Export Options**: Export portfolios as HTML or PDF
- **🔗 Public Sharing**: Publish portfolios with shareable public URLs (slug-based)
- **👤 User Authentication**: Secure registration, login, and profile management
- **🖼️ Profile Picture Upload**: Upload and manage profile pictures
- **🔗 Dynamic Links**: Add custom social media and other URLs (Instagram, Facebook, Twitter, YouTube, etc.)
- **🔄 Smart GitHub Integration**: 
  - **Profile Section**: Enter GitHub URL to fetch profile data (name, bio, location, website)
  - **Projects Section**: Smart auto-fill from GitHub repository README (extracts title, description, tech stack using AI)

### Portfolio Sections
- **Profile Section**: Name, headline, contact information, profile picture
- **About Section**: Professional summary with AI enhancement
- **Skills Section**: List of technical and soft skills
- **Experience Section**: Work history with start/end dates, current position toggle
- **Projects Section**: Project showcase with live URLs and repository links
  - **Smart GitHub Import**: Paste GitHub repository URL to auto-fill project details from README
  - **Manual Entry**: Full control to edit all project details
- **Education Section**: Educational background with currently studying option
- **Certifications Section**: Professional certifications
- **Links Section**: Custom social media and external links

### UI/UX Features
- **Premium SaaS Design**: Clean, minimal, high-end dashboard feel
- **Glassmorphism Design**: Modern glassmorphism effects on dropdowns
- **Icon Integration**: Icons on all buttons for better UX
- **Toast Notifications**: Real-time feedback for all actions
- **Auto-save**: Automatic portfolio saving
- **Drag & Drop**: Intuitive section ordering
- **ATS-Friendly Mode**: Generate ATS-optimized portfolios
- **Dark Mode**: Fully supported with smooth transitions
- **Responsive Design**: Works seamlessly on all devices

### Advanced & Unique Features
- **AI Tone Selector**: Choose between Formal, Creative, or Bold writing styles
- **Portfolio Regeneration**: AI-powered complete portfolio regeneration
- **Version History**: Track changes and undo functionality
- **Resume-style PDF Export**: Professional PDF export for job applications
- **React & HTML Export**: Export portfolio as standalone React components or HTML
- **Smart GitHub Integration**: 
  - Auto-fill project details from GitHub repository README using AI
  - Fetch profile data from GitHub profile URL
  - Intelligent content extraction and formatting
- **Live Preview System**: Real-time updates as you edit
- **Section Control**: Enable/disable sections and drag-and-drop reordering

---

## 🛠️ Tech Stack

### Frontend
- **React 18.2.0**: UI library
- **React Router DOM 7.12.0**: Client-side routing
- **React Context API**: State management (Auth, Portfolio, Theme, Toast, Device View, Navigation)
- **Tailwind CSS 3.4.0**: Utility-first CSS framework
- **Framer Motion 10.16.16**: Animation library
- **Axios 1.6.2**: HTTP client for API calls
- **Vite 5.0.8**: Build tool and dev server

### Backend
- **Node.js**: JavaScript runtime
- **Express.js 4.18.2**: Web framework for RESTful APIs
- **RESTful API Architecture**: Standard HTTP methods (GET, POST, PUT, PATCH, DELETE)
- **MongoDB Atlas**: Cloud NoSQL database (MongoDB 7.0.0)
- **Mongoose 8.0.3**: MongoDB object modeling
- **bcryptjs 3.0.3**: Password hashing
- **Multer 2.0.2**: File upload handling
- **Puppeteer 21.6.1**: PDF generation
- **Google Generative AI 0.21.0**: AI content enhancement

### Development Tools
- **Nodemon**: Auto-restart server during development
- **PostCSS & Autoprefixer**: CSS processing
- **ES Modules**: Modern JavaScript module system

### AI Integration
- **Google Gemini 3 Flash**: AI content enhancement
- **Bio Rewriting**: Professional bio optimization
- **Skill Enhancement**: Improve skill descriptions
- **Project Description Optimization**: Enhance project descriptions
- **Section Ordering Suggestions**: AI-powered layout recommendations

---

## 🎨 UI/UX Design Philosophy

### Overall Feel
- **Clean & Minimal**: High-end SaaS dashboard aesthetic
- **Professional**: Recruiter-friendly design
- **Modern**: Contemporary web standards

### Design Principles
- **White Space Focused**: Generous spacing for clarity
- **Grid-Based Alignment**: Consistent layout structure
- **Soft Shadows**: Subtle depth and elevation
- **Rounded Cards**: Modern, friendly appearance
- **Consistent Spacing System**: 4px/8px base unit system

### Color Scheme
- **Neutral Base**: White / light gray backgrounds
- **Accent Colors**: Blue, violet, or emerald accents
- **Dark Mode**: Fully supported with proper contrast
- **Accessibility**: WCAG compliant color choices

### Typography
- **Primary Font**: Inter / Poppins (modern, readable)
- **Clear Hierarchy**:
  - Headings: Bold, large (24px-48px)
  - Body: Readable, relaxed (16px-18px)
  - Labels: Subtle and clean (12px-14px)

### Application Layout

**Top Navigation Bar:**
- Logo + Product Name
- Theme switcher (Light/Dark)
- User profile menu with avatar
- View selector (Desktop/Tablet/Mobile)
- More menu (Save, Load, Publish, Share)

**Left Sidebar (Editor Panel):**
- Personal Information section
- Skills management
- Projects showcase
- Experience timeline
- Education details
- Certifications
- Links & Social media
- Theme & Layout settings
- Export Options

**Main Content Area:**
- Live portfolio preview
- Real-time updates as you edit
- Responsive preview toggle (Desktop / Tablet / Mobile)
- Full-screen preview option

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v18 or higher)
   - Download from [nodejs.org](https://nodejs.org/)
   - Verify installation: `node --version`

2. **MongoDB Atlas Account** (Recommended)
   - Free tier available at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
   - We'll set this up in the Setup section below

3. **Google Gemini API Key** (Required for AI features)
   - Get your API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Detailed setup instructions in the Setup section below

4. **Git** (Optional, for version control)
   - Download from [git-scm.com](https://git-scm.com/)

---

## 🚀 Setup

### MongoDB Atlas Setup

MongoDB Atlas is a cloud-based MongoDB service that eliminates the need for local database installation. Follow these steps to set up your database:

#### Step 1: Create MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Click **"Try Free"** or **"Sign Up"**
3. Fill in your details and create an account
4. Verify your email address

#### Step 2: Create a Cluster

1. After logging in, you'll see the **"Deploy a cloud database"** screen
2. Select **"M0 FREE"** (Free tier) - This is perfect for development
3. Choose a **Cloud Provider** (AWS, Google Cloud, or Azure)
4. Select a **Region** closest to your location
5. Click **"Create Cluster"**
6. Wait 3-5 minutes for the cluster to be created

#### Step 3: Create Database User

1. In the **"Security"** section, click **"Database Access"**
2. Click **"Add New Database User"**
3. Choose **"Password"** authentication method
4. Enter a **Username** (e.g., `portfolio_user`)
5. Enter a **Password** (save this securely - you'll need it for the connection string)
6. Under **"Database User Privileges"**, select **"Read and write to any database"**
7. Click **"Add User"**

#### Step 4: Configure Network Access

1. In the **"Security"** section, click **"Network Access"**
2. Click **"Add IP Address"**
3. For development, click **"Add Current IP Address"** (adds your current IP)
4. Or click **"Allow Access from Anywhere"** and enter `0.0.0.0/0` (less secure, but convenient for development)
5. Click **"Confirm"**

**Note**: For production, always restrict IP access to your server's IP address only.

#### Step 5: Get Connection String

1. Go back to **"Database"** section
2. Click **"Connect"** on your cluster
3. Select **"Connect your application"**
4. Choose **"Node.js"** as the driver and **"4.1 or later"** as the version
5. Copy the connection string (it looks like this):
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. Replace `<username>` with your database username
7. Replace `<password>` with your database password
8. Add your database name at the end (before `?`):
   ```
   mongodb+srv://portfolio_user:your_password@cluster0.xxxxx.mongodb.net/portfolio_generator?retryWrites=true&w=majority
   ```

**Important**: Save this connection string - you'll use it in the `.env` file!

#### Step 6: Verify Connection (Optional)

You can test the connection using MongoDB Compass or any MongoDB client:
- Download [MongoDB Compass](https://www.mongodb.com/products/compass)
- Use the connection string to connect
- If connection succeeds, you're all set!

---

### Google Gemini API Key Setup

Google Gemini API key is required for AI-powered content enhancement features (improving summaries, bullet points, project descriptions, etc.). Follow these steps to get your API key:

#### Step 1: Go to Google AI Studio

1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. You'll need a Google account to proceed
3. If you're not logged in, click **"Sign in"** and enter your Google credentials

#### Step 2: Create API Key

1. Once logged in, you'll see the **"Get API key"** page
2. Click **"Create API key"** button
3. A popup will appear asking you to select a Google Cloud project:
   - **Option 1**: Select an existing Google Cloud project from the dropdown
   - **Option 2**: Click **"Create API key in new project"** to create a new project
4. Click **"Create API key in new project"** (recommended for first-time users)

#### Step 3: Copy Your API Key

1. After creating the API key, a popup will appear with your API key
2. **Important**: Copy the API key immediately - it looks like this:
   ```
   AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
   ```
3. Click **"Close"** after copying

**⚠️ Security Note:**
- Never share your API key publicly
- Don't commit it to version control (Git)
- Keep it secure and private

#### Step 4: Verify API Key (Optional)

You can test your API key by making a simple API call:

```bash
curl "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=YOUR_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"contents":[{"parts":[{"text":"Hello"}]}]}'
```

Replace `YOUR_API_KEY` with your actual API key. If successful, you'll get a JSON response.

#### Step 5: API Key Usage Limits

**Free Tier:**
- 60 requests per minute (RPM)
- 1,500 requests per day (RPD)
- Sufficient for development and small projects

**Paid Tier:**
- Higher rate limits available
- Check [Google AI Studio Pricing](https://ai.google.dev/pricing) for details

#### Step 6: Manage Your API Keys

1. To view or manage your API keys later:
   - Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Click on your project name
   - You'll see all your API keys
   - You can create, delete, or regenerate keys from here

2. **Regenerate API Key** (if compromised):
   - Click on the key you want to regenerate
   - Click **"Regenerate API key"**
   - Update the key in your `.env` file

**Important**: Save your API key securely - you'll add it to the `.env` file in the Configuration section!

---

### Project Installation

#### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd Portfolio
```

#### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

This will install all backend dependencies including:
- Express.js
- Mongoose
- bcryptjs
- Multer
- Puppeteer
- Google Generative AI
- And more...

#### Step 3: Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

This will install all frontend dependencies including:
- React
- React Router DOM
- Tailwind CSS
- Framer Motion
- Axios
- Vite
- And more...

#### Step 4: Create Required Directories

**For Backend (File Uploads):**

```bash
# Windows PowerShell
cd backend
if (-not (Test-Path uploads)) { New-Item -ItemType Directory -Path uploads }
if (-not (Test-Path uploads/profile-pics)) { New-Item -ItemType Directory -Path uploads/profile-pics }

# Linux/Mac
cd backend
mkdir -p uploads/profile-pics
```

---

## ⚙️ Configuration

### Backend Environment Variables

Create a `.env` file in the `backend` directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Atlas Configuration
# Use the connection string from MongoDB Atlas setup (see Setup section)
MONGODB_URI=mongodb+srv://portfolio_user:your_password@cluster0.xxxxx.mongodb.net/portfolio_generator?retryWrites=true&w=majority

# Google Gemini API Key (Required for AI features)
# Get your API key from: https://aistudio.google.com/app/apikey (see Setup section)
GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

**Important Notes:**
- Replace `your_password` with your actual database user password (from MongoDB Atlas setup)
- Replace `cluster0.xxxxx` with your actual cluster address (from MongoDB Atlas setup)
- Replace `AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX` with your actual Gemini API key (from Google Gemini API Key setup)
- Make sure `.env` is in `.gitignore` to avoid committing secrets
- Never commit your `.env` file to version control!

### Frontend Configuration

The frontend is configured to proxy API requests to `http://localhost:5000` (configured in `vite.config.js`). No additional configuration needed unless you change the backend port.

**Note**: The frontend runs on port 3000 by default (configured in `vite.config.js`).

---

## 🏃 Running the Application

### Development Mode

#### Start Backend Server

```bash
cd backend
npm run dev
```

The backend server will start on `http://localhost:5000`

**Expected Output:**
```
🚀 Server running on port 5000
📡 Attempting to connect to MongoDB...
✅ Connected to MongoDB
```

If you see connection errors, check:
- MongoDB Atlas connection string in `.env`
- Network access settings in MongoDB Atlas
- Database user credentials

#### Start Frontend Development Server

Open a new terminal:

```bash
cd frontend
npm run dev
```

The frontend will start on `http://localhost:3000`

**Expected Output:**
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

### Production Build

#### Build Frontend

```bash
cd frontend
npm run build
```

This creates an optimized production build in the `frontend/dist` directory.

#### Start Production Server

```bash
cd backend
npm start
```

---

## 📁 Project Structure

```
Portfolio/
│
├── backend/                          # Backend Server (Node.js/Express)
│   ├── controllers/                  # Business logic controllers
│   │   ├── aiController.js          # AI content enhancement logic
│   │   ├── exportController.js      # PDF/HTML export & GitHub fetch logic
│   │   └── githubImportController.js # Smart GitHub import (README extraction)
│   │
│   ├── models/                       # MongoDB Mongoose models
│   │   ├── Portfolio.js            # Portfolio data schema
│   │   └── User.js                  # User authentication schema
│   │
│   ├── routes/                       # API route handlers
│   │   ├── aiRoutes.js              # AI endpoints
│   │   ├── authRoutes.js            # Authentication endpoints
│   │   ├── exportRoutes.js          # Export & GitHub endpoints
│   │   └── portfolioRoutes.js       # Portfolio CRUD endpoints
│   │
│   ├── uploads/                      # File uploads directory
│   │   └── profile-pics/            # User profile pictures
│   │
│   ├── server.js                     # Main server entry point
│   ├── package.json                  # Backend dependencies
│   └── .env                          # Environment variables (create this)
│
├── frontend/                         # Frontend Application (React)
│   ├── public/                       # Static assets
│   │   ├── favicon.ico              # Site favicon
│   │   ├── Logo.png                 # Main logo
│   │   └── MainLogo.png             # Alternative logo
│   │
│   ├── src/                          # Source code
│   │   ├── components/              # React components
│   │   │   ├── sections/           # Portfolio section components
│   │   │   │   ├── AboutSection.jsx
│   │   │   │   ├── CertificationsSection.jsx
│   │   │   │   ├── EducationSection.jsx
│   │   │   │   ├── ExperienceSection.jsx
│   │   │   │   ├── LinksSection.jsx
│   │   │   │   ├── ProfileSection.jsx
│   │   │   │   ├── ProjectsSection.jsx
│   │   │   │   └── SkillsSection.jsx
│   │   │   │
│   │   │   ├── ActionCard.jsx       # Action card component
│   │   │   ├── EditorPanel.jsx      # Portfolio editor panel
│   │   │   ├── ExportMenu.jsx       # Export menu component
│   │   │   ├── Navbar.jsx           # Navigation bar
│   │   │   ├── OnboardingSelector.jsx
│   │   │   ├── PortfolioCard.jsx    # Portfolio card display
│   │   │   ├── PreviewPanel.jsx      # Live preview panel
│   │   │   ├── SaveLoadMenu.jsx     # Save/load dropdown menu
│   │   │   ├── TemplateCard.jsx     # Template selection card
│   │   │   ├── TemplateSelector.jsx # Template selector
│   │   │   └── Toast.jsx            # Toast notification component
│   │   │
│   │   ├── context/                 # React Context API providers (State Management)
│   │   │   ├── AuthContext.jsx      # Authentication state (user, login, logout)
│   │   │   ├── DeviceViewContext.jsx # Device view state (Desktop/Tablet/Mobile)
│   │   │   ├── NavigationContext.jsx # Navigation state
│   │   │   ├── PortfolioContext.jsx  # Portfolio data state (CRUD, save, load, AI)
│   │   │   ├── ThemeContext.jsx     # Dark/light theme state
│   │   │   └── ToastContext.jsx     # Toast notifications state
│   │   │
│   │   ├── data/                    # Static data
│   │   │   └── templates.js         # Portfolio templates configuration
│   │   │
│   │   ├── pages/                   # Page components
│   │   │   ├── Dashboard.jsx       # User dashboard
│   │   │   ├── Editor.jsx          # Portfolio editor page
│   │   │   ├── Login.jsx           # Login/Register page
│   │   │   ├── PortfolioList.jsx   # List of user portfolios
│   │   │   ├── ProfileEdit.jsx      # Profile editing page
│   │   │   ├── PublicPortfolioView.jsx # Public portfolio view
│   │   │   └── TemplateSelect.jsx   # Template selection page
│   │   │
│   │   ├── utils/                   # Utility functions
│   │   │   ├── apiHelpers.js        # API configuration helpers
│   │   │   ├── dateValidation.js     # Date validation utilities
│   │   │   ├── imageHelpers.js      # Image URL and profile pic helpers
│   │   │   ├── portfolioHelpers.js  # Portfolio display and formatting helpers
│   │   │   └── portfolioRenderer.js # HTML rendering utility
│   │   │
│   │   ├── App.jsx                  # Main app component with routes
│   │   ├── main.jsx                 # React entry point
│   │   └── index.css                # Global styles
│   │
│   ├── index.html                   # HTML template
│   ├── package.json                 # Frontend dependencies
│   ├── vite.config.js               # Vite configuration
│   ├── tailwind.config.js           # Tailwind CSS configuration
│   └── postcss.config.js             # PostCSS configuration
│
└── README.md                        # This file
```

---

## 🔧 API Endpoints

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/profile/:id` | Get user profile | Yes (via header) |
| PUT | `/api/auth/profile/:id` | Update user profile | Yes (via header) |
| PUT | `/api/auth/change-password/:id` | Change password | Yes (via header) |

**Request Headers:**
- `x-user-id`: User ID (for authenticated requests)

### Portfolio Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/portfolios` | Get all portfolios for user | Yes |
| GET | `/api/portfolios/:id` | Get single portfolio | Yes |
| GET | `/api/portfolios/public/:slug` | Get public portfolio by slug | No |
| POST | `/api/portfolios` | Create new portfolio | Yes |
| PUT | `/api/portfolios/:id` | Update portfolio | Yes |
| DELETE | `/api/portfolios/:id` | Delete portfolio | Yes |
| PATCH | `/api/portfolios/:id/publish` | Toggle publish status | Yes |

**Request Headers:**
- `x-user-id`: User ID (required for all authenticated endpoints)

**RESTful Conventions:**
- `GET /` - List all portfolios (collection)
- `GET /:id` - Get single portfolio (resource)
- `GET /public/:slug` - Get public portfolio by slug
- `POST /` - Create new portfolio
- `PUT /:id` - Update entire portfolio
- `PATCH /:id/publish` - Partial update (toggle publish status)
- `DELETE /:id` - Delete portfolio

### AI Endpoints

| Method | Endpoint | Description | Body |
|--------|----------|-------------|------|
| POST | `/api/ai/refine` | Improve content with AI | `{ task, text, context }` |

**Task Types:**
- `headline`: Improve profile headline
- `about`: Improve about section summary
- `bullet`: Improve bullet points
- `project`: Improve project descriptions
- `layout`: Get layout suggestions

### Export Endpoints

| Method | Endpoint | Description | Body |
|--------|----------|-------------|------|
| POST | `/api/export/pdf` | Export portfolio as PDF | `{ html }` |
| POST | `/api/export/github` | Fetch GitHub profile/repository data | `{ url, type }` |
| POST | `/api/export/import/github` | Smart GitHub import (extract from README) | `{ repoUrl }` |

**GitHub Fetch Types:**
- `profile`: Fetch only profile data (name, bio, location, website)
- `repos`: Fetch profile + all repositories (deprecated - not used in UI)
- `repo`: Fetch single repository details (name, description, language, homepage)

**Smart GitHub Import:**
- Accepts GitHub repository URL
- Fetches README.md from repository
- Uses AI to extract: title, description, tech stack
- Returns structured JSON with extracted data

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health check |

---

## 🗄️ Database Schema

### User Schema

```javascript
{
  name: String (required),
  email: String (required, unique, lowercase),
  password: String (required, minlength: 6, hashed),
  profilePic: String (default: null),
  role: String (enum: ['user', 'admin'], default: 'user'),
  createdAt: Date,
  updatedAt: Date
}
```

**Features:**
- Password is automatically hashed using bcrypt before saving
- Password is excluded from JSON responses
- Email is stored in lowercase and trimmed

### Portfolio Schema

```javascript
{
  name: String (required, default: 'Untitled Portfolio'),
  templateId: String (default: null),
  slug: String (unique, sparse), // Auto-generated from name
  thumbnail: String (default: null),
  isPublished: Boolean (default: false),
  data: Mixed (required), // Portfolio content data
  userId: String (default: 'default'),
  createdAt: Date,
  updatedAt: Date
}
```

**Features:**
- Slug is auto-generated from portfolio name when published
- Indexed on `userId` and `updatedAt` for faster queries
- Indexed on `slug` for public portfolio lookups
- `data` field contains the complete portfolio structure

**Portfolio Data Structure:**
```javascript
{
  profile: {
    fullName: String,
    headline: String,
    email: String,
    phone: String,
    location: String,
    website: String,
    linkedin: String,
    github: String
  },
  about: {
    summary: String
  },
  skills: Array,
  experience: Array,
  projects: Array,
  education: Array,
  certifications: Array,
  links: Array, // Dynamic links: [{ label, url }]
  settings: {
    atsMode: Boolean,
    theme: String,
    sectionOrder: Array
  }
}
```

---

## 🎯 Key Features Explained

### 1. State Management (React Context API)

**How it works:**
- The project uses **React Context API** (not Zustand or Redux) for state management
- Multiple context providers manage different aspects of the application:
  - **AuthContext**: User authentication state (login, logout, profile)
  - **PortfolioContext**: Portfolio data, CRUD operations, auto-save, AI features
  - **ThemeContext**: Dark/light theme preference
  - **ToastContext**: Toast notification system
  - **DeviceViewContext**: Device preview selection (Desktop/Tablet/Mobile)
  - **NavigationContext**: Navigation state management

**Benefits:**
- No external dependencies needed (built into React)
- Simple and lightweight
- Perfect for medium-sized applications
- Easy to understand and maintain

**Usage Example:**
```javascript
import { usePortfolio } from '../context/PortfolioContext';
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const { portfolio, updatePortfolio } = usePortfolio();
  const { user } = useAuth();
  // Use portfolio data and user info
}
```

### 2. Authentication System

**How it works:**
- Users register with name, email, and password
- Passwords are hashed using bcrypt before storage
- Login returns user data (without password)
- User ID is sent in `x-user-id` header for authenticated requests
- Special handling for admin user (`admin_001`)

**Admin Credentials (for testing/demo):**
- **Email**: `admin@portfolio.com`
- **Password**: `admin123`
- **User ID**: `admin_001`
- **Note**: Admin user is handled separately and cannot update profile/password via API

**Protected Routes:**
- `/editor/:id` - Portfolio editor
- `/my-portfolios` - Portfolio list
- `/profile/edit` - Profile editing

### 2. Portfolio Management

**Save/Load:**
- Portfolios are saved to MongoDB Atlas
- Auto-save functionality saves drafts every few seconds
- Local storage backup for offline editing
- Multiple portfolio versions can be saved

**Publish/Share:**
- Portfolios can be published to make them public
- Published portfolios get a unique slug (URL-friendly)
- Public URL format: `/p/:slug`
- Share button copies public URL to clipboard

### 4. AI Content Enhancement

**How it works:**
- Uses Google Gemini 3 Flash API
- Can improve headlines, summaries, bullet points, project descriptions
- Context-aware improvements based on portfolio data
- Separate loading state to prevent full-page loading

**Usage:**
- Click "AI Improve" button on any text field
- Select improvement type
- AI generates enhanced content
- User can accept or reject changes

### 5. Smart GitHub Integration

**Profile Section:**
- Simply enter your GitHub profile URL in the GitHub field
- Profile data (name, bio, location, website) is automatically fetched when needed
- No separate fetch button - clean and simple interface

**Projects Section - Smart Auto-Fill:**
- **GitHub Repository URL Input**: Paste any GitHub repository URL
- **Auto-Fill Details Button**: Automatically extracts project details from README.md using AI
  - Extracts: Project title, description, and tech stack
  - Uses Google Gemini AI to intelligently parse README content
  - All extracted data is editable - you maintain full control
- **Error Handling**: If README is not found, shows clear message to enter details manually
- **Manual Override**: You can always edit or replace AI-extracted content

**How It Works:**
1. Add a new project or select an existing one
2. Scroll to "GitHub Repository URL (for auto-fill)" field
3. Paste the GitHub repository URL (e.g., `https://github.com/username/project-name`)
4. Click "Auto-Fill Details from GitHub"
5. System fetches README.md, analyzes it with AI, and fills in project details
6. Review and edit the auto-filled content as needed

### 6. File Uploads

**Profile Pictures:**
- Uploaded via Multer middleware
- Stored in `backend/uploads/profile-pics/`
- File size limit: 5MB
- Allowed formats: JPEG, JPG, PNG, GIF, WEBP
- Files are served statically at `/api/uploads/profile-pics/:filename`

### 7. Export Functionality

**HTML Export:**
- Generates standalone HTML file
- Includes all styles inline
- Can be opened in any browser

**PDF Export:**
- Uses Puppeteer to render HTML and convert to PDF
- Maintains formatting and styling
- Suitable for printing or sharing

### 8. Responsive Preview & View Selection

**View Button (Top Navigation):**
- Located in the top navigation bar next to "More" button
- Dropdown menu with three device options:
  - **🖥️ Desktop**: Full-width preview (100%)
  - **📱 Tablet**: Tablet-sized preview (768px width)
  - **📱 Mobile**: Mobile-sized preview (375px width)
- **Visual Indicators**:
  - Clear icons for each device type
  - Checkmark (✓) shows currently selected view
  - Smooth animations when switching views
- **Smooth Transitions**: Animated width changes with layout animations

**Preview Features:**
- Real-time preview updates as you edit
- Preserves scroll position during updates
- GPU-accelerated animations for smooth performance
- Responsive design testing in real-time

### 9. Dark Mode

**Implementation:**
- Theme preference stored in localStorage
- Toggle button in navbar
- Smooth transitions between themes
- Glassmorphism effects work in both themes

---

## 🔐 Authentication & Authorization

### User Registration

```javascript
POST /api/auth/register
Body: {
  name: "John Doe",
  email: "john@example.com",
  password: "password123"
}
```

### User Login

```javascript
POST /api/auth/login
Body: {
  email: "john@example.com",
  password: "password123"
}
Response: {
  user: { id, name, email, profilePic, role },
  message: "Login successful"
}
```

### Authenticated Requests

All portfolio operations require the user ID in the request header:

```javascript
Headers: {
  'x-user-id': 'user_id_here'
}
```

### Admin User

Special user ID `admin_001` is handled separately:
- **Email**: `admin@portfolio.com`
- **Password**: `admin123`
- Profile retrieval returns mock data
- Profile/password updates are blocked (403 Forbidden)
- Used for testing/demo purposes

---

## 📤 File Uploads

### Profile Picture Upload

**Endpoint:** `PUT /api/auth/profile/:id`

**Request Format:**
- Content-Type: `multipart/form-data`
- Field name: `profilePic`
- File size limit: 5MB
- Allowed types: JPEG, JPG, PNG, GIF, WEBP

**Storage:**
- Files saved to: `backend/uploads/profile-pics/`
- Filename format: `profile-{timestamp}-{random}.{ext}`
- Served at: `http://localhost:5000/api/uploads/profile-pics/{filename}`

---

## 🚀 Deployment

### Backend Deployment (Heroku/Railway/Render)

1. **Set Environment Variables:**
   ```
   PORT=5000
   MONGODB_URI=your_mongodb_atlas_connection_string
   GEMINI_API_KEY=your_gemini_api_key
   NODE_ENV=production
   ```

2. **Update CORS Settings:**
   - In `backend/server.js`, update CORS to allow your frontend domain

3. **Update MongoDB Atlas Network Access:**
   - Add your deployment server's IP address to MongoDB Atlas Network Access
   - Or temporarily allow `0.0.0.0/0` for testing (not recommended for production)

4. **Build Command:** (if needed)
   ```bash
   npm install
   ```

5. **Start Command:**
   ```bash
   npm start
   ```

### Frontend Deployment (Vercel/Netlify)

1. **Build Command:**
   ```bash
   npm run build
   ```

2. **Output Directory:**
   ```
   dist
   ```

3. **Environment Variables:**
   - Update API base URL in `PortfolioContext.jsx` to your backend URL
   - Or use environment variables for API URL

### MongoDB Atlas for Production

1. **Upgrade Cluster** (if needed):
   - Free tier (M0) is suitable for small applications
   - For production with more traffic, consider M10 or higher

2. **Security Best Practices:**
   - Restrict IP access to your server's IP only
   - Use strong database user passwords
   - Enable MongoDB Atlas encryption at rest
   - Regularly rotate database user passwords

3. **Monitoring:**
   - Use MongoDB Atlas monitoring dashboard
   - Set up alerts for unusual activity
   - Monitor database size and performance

---

## 🐛 Troubleshooting

### MongoDB Atlas Connection Issues

**Error:**
```
❌ MongoDB connection error: ...
```

**Solutions:**
1. **Check Connection String:**
   - Verify username and password are correct
   - Ensure database name is included in the connection string
   - Check for special characters in password (may need URL encoding)

2. **Check Network Access:**
   - Go to MongoDB Atlas → Network Access
   - Ensure your IP address is whitelisted
   - For development, you can temporarily allow `0.0.0.0/0` (all IPs)

3. **Check Database User:**
   - Verify the database user exists and has correct permissions
   - Ensure password hasn't been changed

4. **Check Cluster Status:**
   - Ensure cluster is running (not paused)
   - Free tier clusters pause after 1 week of inactivity

**Connection String Format:**
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/database_name?retryWrites=true&w=majority
```

### Backend Issues

**Port Already in Use:**
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:**
- Change `PORT` in `.env` to a different port
- Or kill the process using port 5000

**Missing Dependencies:**
```
Error: Cannot find module '...'
```
**Solution:**
```bash
cd backend
npm install
```

### Frontend Issues

**API Connection Error:**
```
Failed to fetch
```
**Solution:**
- Ensure backend is running on port 5000
- Check `vite.config.js` proxy configuration
- Check CORS settings in backend

**Build Errors:**
```
Module not found
```
**Solution:**
```bash
cd frontend
rm -rf node_modules
npm install
```

**Port Already in Use:**
```
Port 3000 is in use
```
**Solution:**
- Change port in `vite.config.js`:
  ```javascript
  server: {
    port: 3001 // or any available port
  }
  ```

### Common Issues

**AI Features Not Working:**
- Verify `GEMINI_API_KEY` is set in `.env`
- Check API key is valid and has quota

**File Uploads Not Working:**
- Ensure `uploads/profile-pics` directory exists
- Check file size (max 5MB)
- Verify file type is allowed

**Dark Mode Text Not Visible:**
- Clear browser cache
- Check `dark:` classes in components
- Verify Tailwind dark mode is enabled

**GitHub Integration Issues:**
- **Profile Fetch**: Verify GitHub URL is correct and public
- **Smart Import**: 
  - Ensure repository has a README.md file
  - Check if README is in main/master/develop branch
  - Verify repository is public (private repos may not work)
  - If README not found, you'll see: "Please enter details manually. This project doesn't have a README file."
- **General Issues**:
  - Check network connectivity
  - Ensure GitHub API rate limits aren't exceeded
  - Verify repository URL format: `https://github.com/username/repo-name`

---

## ⚡ Performance & Quality Standards

### Performance
- **Fast Rendering**: Optimized React components with proper memoization
- **Skeleton Loaders**: Loading states for better UX
- **Lazy Loading**: Code splitting for faster initial load
- **Efficient State Management**: Context API for optimal re-renders

### Quality Standards
- **Graceful AI Failure Handling**: Fallback when AI services are unavailable
- **Clean, Modular Codebase**: Well-organized, maintainable code
- **Scalable Architecture**: Ready for production deployment
- **Error Boundaries**: Proper error handling throughout the app
- **Type Safety**: Consistent data structures and validation

### Code Quality
- **ES6+ JavaScript**: Modern syntax and features
- **Component-Based Architecture**: Reusable, composable components
- **Separation of Concerns**: Clear separation between UI, logic, and data
- **Best Practices**: Following React and Node.js best practices

---

## 🎯 Project Goals & Evaluation Criteria

This project is designed to:

✅ **Look like a real AI SaaS product** - Premium design and functionality  
✅ **Offer zero-code portfolio creation** - No technical knowledge required  
✅ **Deliver professional-grade output** - Production-ready portfolios  
✅ **Impress recruiters, judges, and users** - Stand out from basic builders  

### Success Metrics
- **User Experience**: Intuitive, fast, and enjoyable
- **Output Quality**: Professional, recruiter-friendly portfolios
- **AI Integration**: Seamless content enhancement
- **Performance**: Fast load times and smooth interactions
- **Design**: Premium, modern, and accessible

### Failure Condition
❌ If it feels like a basic template builder, the project has not met its goals.

---

## 🎉 Acknowledgments

- **Google Gemini API** for AI content enhancement
- **MongoDB Atlas** for cloud database hosting
- **Tailwind CSS** for beautiful UI components
- **React Community** for excellent libraries

---

**Built with ❤️ using the MERN Stack**

*This AI-Based Portfolio Generator is designed to be production-ready, visually premium, and functionally advanced. It reflects modern web standards, clean UI principles, and intelligent automation—making it suitable for hackathons, startups, and real-world deployment.*
