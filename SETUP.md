# NavAI - Setup Guide

## Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)
- A Supabase account (for backend services)

## Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Configuration**
   
   Create a `.env` file in the root directory:
   ```bash
   # Supabase Configuration
   VITE_SUPABASE_URL=your_supabase_project_url_here
   VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key_here
   ```

   To get your Supabase credentials:
   - Go to [Supabase Dashboard](https://supabase.com/dashboard)
   - Create a new project or select an existing one
   - Go to Settings → API
   - Copy the `Project URL` (VITE_SUPABASE_URL)
   - Copy the `anon public` key (VITE_SUPABASE_PUBLISHABLE_KEY)

3. **Database Setup**
   
   Run the migrations in the `supabase/migrations` folder to set up your database:
   - You can use Supabase CLI: `supabase db push`
   - Or manually run the SQL in your Supabase SQL editor

4. **Supabase Edge Functions**
   
   The following Edge Functions need to be deployed for full functionality:
   - `speech-to-text`: Converts voice input to text
   - `text-to-speech`: Converts AI responses to audio
   - `scene-understanding`: Analyzes camera images using AI
   - `conversational-ai`: Handles AI conversation
   - `navigation`: Provides navigation guidance

   Deploy using Supabase CLI:
   ```bash
   supabase functions deploy speech-to-text
   supabase functions deploy text-to-speech
   supabase functions deploy scene-understanding
   supabase functions deploy conversational-ai
   supabase functions deploy navigation
   ```

## Running the Application

### Development Mode
```bash
npm run dev
```
The application will be available at `http://localhost:8080`

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## Features

- **Real-Time Vision**: AI-powered scene understanding using camera
- **Voice Input**: Speech-to-text conversion for natural conversation
- **AI Assistant**: Conversational AI that helps navigate and understand surroundings
- **Text-to-Speech**: Audio responses from the AI assistant
- **Smart Navigation**: Turn-by-turn guidance with hazard detection
- **Authentication**: Secure user authentication via Supabase

## Troubleshooting

### Camera/Microphone Access
Make sure to allow camera and microphone permissions in your browser when prompted.

### Supabase Connection Issues
If you see authentication errors:
1. Verify your `.env` file has the correct Supabase credentials
2. Check that your Supabase project is active
3. Ensure Edge Functions are deployed

### Build Errors
If you encounter build errors:
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

## Browser Compatibility

This application requires a modern browser with support for:
- WebRTC (for camera/microphone access)
- MediaRecorder API
- Geolocation API

Recommended browsers:
- Chrome/Edge (v90+)
- Firefox (v88+)
- Safari (v14.1+)

## Security Notes

- Never commit your `.env` file to version control
- Keep your Supabase keys secure
- Use environment-specific credentials for development and production
- The `.env` file is already listed in `.gitignore`

