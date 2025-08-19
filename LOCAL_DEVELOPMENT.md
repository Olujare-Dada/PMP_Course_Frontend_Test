# 🚀 Local Development Setup for PMPTrackr Frontend

This guide will help you set up the PMPTrackr frontend to run locally and connect to your local backend at `http://127.0.0.1:8000`.

## ✨ New: Automatic API URL Detection!

The frontend now **automatically detects** whether you're running locally or in production:

- **Local Development**: When you run `npm run dev` on `localhost:3000`, it automatically connects to `http://127.0.0.1:8000`
- **Production**: Automatically connects to the production backend
- **No environment files needed!** 🎉

## 📋 Prerequisites

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Local Backend** running at `http://127.0.0.1:8000`
- **Git** (for cloning the repository)

## 🛠️ Quick Setup

### Option 1: Super Simple (Recommended)

1. **Start your backend** at `http://127.0.0.1:8000`
2. **Start the frontend**:
   ```bash
   npm run dev
   ```
3. **Open** `http://localhost:3000` in your browser

That's it! The frontend will automatically detect it's running locally and connect to your local backend.

### Option 2: Manual Environment Override

If you want to override the automatic detection, you can still use environment variables:

```bash
# Override to use local backend
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000 npm run dev

# Override to use production backend
NEXT_PUBLIC_API_BASE_URL=https://pmp-course-backend.onrender.com npm run dev
```

## 🚀 Starting Local Development

### Start Frontend (Automatic Detection)
```bash
npm run dev
```

The frontend will be available at: **http://localhost:3000**

**How it works:**
1. Frontend starts on `localhost:3000`
2. Automatically detects `localhost` hostname
3. Connects to `http://127.0.0.1:8000` (local backend)
4. Shows console logs confirming the connection

## 🔧 Configuration

### Automatic Detection Logic

| Frontend URL | Backend URL | Detection Method |
|--------------|-------------|------------------|
| `localhost:3000` | `http://127.0.0.1:8000` | Hostname detection |
| `yourdomain.com` | `https://pmp-course-backend.onrender.com` | Production fallback |
| Custom URL | `NEXT_PUBLIC_API_BASE_URL` | Environment variable override |

### Environment Variables (Optional)

| Variable | Value | Description |
|----------|-------|-------------|
| `NEXT_PUBLIC_API_BASE_URL` | `http://127.0.0.1:8000` | Override automatic detection |
| `NODE_ENV` | `development` | Development mode (auto-detected) |

## 🧪 Testing Local Setup

### 1. Check Backend Connectivity
```bash
# Test if backend is accessible
curl http://127.0.0.1:8000/health
```

### 2. Verify Frontend Configuration
- Open browser console at `http://localhost:3000`
- Look for these console logs:
  ```
  🌐 API Base URL: http://127.0.0.1:8000
  🔍 Environment: development
  🏠 Frontend Hostname: localhost
  ```
- Check for API calls to `127.0.0.1:8000`
- Look for any CORS or connection errors

### 3. Test Authentication
- Try to login/signup
- Check if JWT tokens are received
- Verify dashboard data loads

## 🐛 Troubleshooting

### Common Issues

#### 1. Backend Not Accessible
```
Error: Failed to fetch from http://127.0.0.1:8000
```
**Solution**: Ensure your backend is running and accessible at `http://127.0.0.1:8000`

#### 2. CORS Errors
```
Access to fetch at 'http://127.0.0.1:8000' from origin 'http://localhost:3000' has been blocked by CORS policy
```
**Solution**: Your backend needs to allow CORS from `http://localhost:3000`

#### 3. Wrong Backend URL
```
API calls going to production instead of local
```
**Solution**: 
- Check browser console for the detected API URL
- Ensure you're running on `localhost:3000`
- Restart the development server

#### 4. Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3000
```
**Solution**: 
```bash
# Kill process on port 3000
npx kill-port 3000
# Or use a different port
npm run dev -- -p 3001
```

## 🔄 Switching Between Environments

### Local Development (Automatic)
```bash
npm run dev
# Frontend on localhost:3000 → Backend on 127.0.0.1:8000
```

### Production (Automatic)
```bash
npm run build
npm start
# Frontend on your domain → Backend on production
```

### Manual Override
```bash
# Force local backend
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000 npm run dev

# Force production backend
NEXT_PUBLIC_API_BASE_URL=https://pmp-course-backend.onrender.com npm run dev
```

## 📁 Project Structure

```
main_frontend/
├── src/
│   ├── app/                   # Next.js app router
│   ├── components/            # React components
│   ├── hooks/                 # Custom React hooks
│   └── utils/
│       └── api.js            # Smart API configuration
├── next.config.mjs           # Next.js configuration
└── package.json              # Dependencies and scripts
```

## 🚀 Development Workflow

1. **Start Backend**: Ensure your backend is running at `http://127.0.0.1:8000`
2. **Start Frontend**: Run `npm run dev`
3. **Open Browser**: Navigate to `http://localhost:3000`
4. **Verify Connection**: Check console for API URL detection logs
5. **Make Changes**: Edit files in `src/` directory
6. **Hot Reload**: Changes automatically refresh in browser
7. **Test API**: Use browser dev tools to monitor API calls

## 🔍 Monitoring and Debugging

### Browser Dev Tools
- **Console**: Look for API URL detection logs
- **Network Tab**: Monitor API calls to `127.0.0.1:8000`
- **Application**: Verify cookies and local storage

### API Testing
```bash
# Test backend endpoints directly
curl -H "Authorization: Bearer YOUR_TOKEN" http://127.0.0.1:8000/dashboard/summary
```

## 📚 Additional Resources

- **Next.js Documentation**: https://nextjs.org/docs
- **React Documentation**: https://react.dev/
- **Tailwind CSS**: https://tailwindcss.com/docs
- **Backend API Docs**: Check your backend documentation

## 🆘 Getting Help

If you encounter issues:

1. Check the troubleshooting section above
2. Verify backend is running and accessible
3. Check browser console for API URL detection logs
4. Ensure you're running on `localhost:3000`
5. Restart the development server

---

**🎉 No more environment files needed! The frontend automatically knows where to connect!**
