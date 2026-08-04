# PHYSIQUE OS ⚡
> **AI-Powered Bodybuilding Protocol & Grocery Budget Engine**

Physique OS is an evidence-based fitness application designed to optimize hypertrophy training, macro nutrition targets, daily recovery logging, and monthly grocery spend in INR (₹). Powered by Google Gemini AI and Supabase authentication.

---

## 🌟 Key Features

### 🤖 1. Coach Zeus AI Intelligence Engine
- **Direct Gemini REST Integration**: Uses active, high-speed Google Gemini models (`gemini-3.6-flash`, `gemini-3.5-flash`, `gemini-3.1-flash-lite`).
- **OpenRouter Fallback**: Automatic fallback mechanism using `openai/gpt-oss-20b:free`.
- **Diet-Guarded Coaching**: Hyper-personalized workout, recovery, and nutrition advice tailored strictly to your dietary preferences (Pure Veg, Eggetarian, Vegan, Non-Veg) and supplement stack.

### 🪄 2. AI Setup Wizard & Protocol Generator
- **4-Step Setup**: Input body stats, target weight, training frequency, diet style, supplement stack, and monthly food budget limit.
- **Automated Generation**: Produces a full 7-day gym split, daily target macros, structured 3-meal split, and a calculated grocery shopping list under your budget cap.

### 🥗 3. Fuel & Stock Studio
- **3-Meal Split Engine**: Interactive meal cards (Breakfast, Lunch, Dinner, Snacks) with instant macro breakdown (P/C/F) and per-meal cost in ₹.
- **Inventory & Grocery Manager**: Track item quantities, unit prices (₹), categories, and protein per serving. Calculates monthly grocery cost vs budget limit in real time.

### 📊 4. Interactive Performance Cards
- **Macro Matrix Card**: Track consumed vs target Calories, Protein (g), Carbs (g), and Fats (g).
- **Workout Split Tracker**: 5-Day Push/Pull/Legs split with target set weight, rep range, and muscle group tagging.
- **Sleep & Water Loggers**: Monitor sleep duration (hours) and daily water intake (Liters).
- **Supplement Stack Card**: Active supplement stack management.
- **Budget Tracker**: Visual budget meter staying under ₹6,500/month limit.

### 🔐 5. Authentication & Cloud Sync
- **Supabase Cloud Sync**: Google OAuth 2.0 Sign-In powered by Supabase Auth with fallback local session support.

---

## 🛠️ Architecture & Tech Stack

- **Framework**: React 18, Vite
- **Styling**: Tailwind CSS, Vanilla CSS animations
- **Icons & UI Components**: Lucide React Icons, Framer Motion
- **AI Integrations**: Google Gemini API (`generativelanguage.googleapis.com`), OpenRouter API (`openrouter.ai`)
- **Backend & Auth**: Supabase PostgreSQL + Auth REST endpoints

---

## ⚙️ Project Setup & Installation

### Prerequisites
Make sure you have **Node.js** (v18 or higher) and **npm** installed on your system.

### 1. Clone the Repository
```bash
git clone https://github.com/adhayan002/Phsique-OS.git
cd Phsique-OS
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory:

```env
# Supabase Cloud Credentials
VITE_SUPABASE_URL=https://your-supabase-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# AI API Keys
VITE_GEMINI_API_KEY=your_google_gemini_api_key
VITE_OPENROUTER_API_KEY=your_openrouter_api_key
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 5. Production Build
```bash
npm run build
```

---

## 🔒 Supabase OAuth Redirect Setup
To ensure local authentication redirects back to `http://localhost:5173` instead of production:

1. Open your **Supabase Dashboard** > **Authentication** > **URL Configuration**.
2. Add your local server URL to **Redirect URLs**:
   - `http://localhost:5173/**`
   - `http://localhost:5173`
3. Save changes.

---

## 📜 License
MIT License. Built for performance and aesthetics.
