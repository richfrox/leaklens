# ✅ Deployment Checklist - LeakLens Web Chatbot

Gunakan checklist ini untuk memastikan semua komponen chatbot web sudah tersetting dengan benar.

## Pre-Deployment Verification

### Environment & Dependencies
- [ ] Python 3.8+ installed and accessible
- [ ] pip package manager working
- [ ] Node.js & npm installed (for frontend)
- [ ] PostgreSQL running and accessible
- [ ] pgvector extension installed in PostgreSQL
- [ ] Google Gemini API account active
- [ ] Valid Gemini API key obtained

### File Setup
- [ ] `leaklens_chatbot_api.py` exists in `/home/misp/webportal_leaklens/backend/`
- [ ] `requirements-chatbot.txt` exists in backend folder
- [ ] `Chatbot-new.tsx` exists in `/home/misp/webportal_leaklens/src/pages/`
- [ ] `setup-chatbot-api.sh` exists and is executable
- [ ] `start-chatbot-api.sh` exists and is executable
- [ ] `test-chatbot-api.py` exists and is executable
- [ ] `.env` file exists with template values

### Configuration (.env file)
- [ ] `GEMINI_API_KEY` is set (not placeholder)
- [ ] `DB_HOST` is correct (test with `psql`)
- [ ] `DB_NAME` is set to `leaklens`
- [ ] `DB_USER` is set with valid credentials
- [ ] `DB_PASSWORD` is set with correct password
- [ ] `DB_PORT` is set (usually 5432)
- [ ] `CHATBOT_API_PORT` is set to 9998 (or preferred port)

### Python Environment
```bash
# Run these commands to verify
cd /home/misp/webportal_leaklens/backend

# Check setup
bash setup-chatbot-api.sh

# Expected: Successful installation of all packages
```
- [ ] Setup script completed without errors
- [ ] All Python dependencies installed
- [ ] No module import errors when running setup

## Startup Verification

### Start Service
```bash
# Choose one method:
# Option 1: Direct Python
python leaklens_chatbot_api.py

# Option 2: Using setup script
bash start-chatbot-api.sh

# Option 3: Using PM2
pm2 start leaklens_chatbot_api.py --name "leaklens-chatbot-api" --interpreter python3
```

- [ ] Server starts without errors
- [ ] No port conflict (port 9998 available)
- [ ] Server shows "running on 0.0.0.0:9998"
- [ ] Logs show initialization complete

### Health Check
```bash
curl http://localhost:9998/api/health
```
- [ ] Returns `{"status":"ok","service":"LeakLens Chatbot API"}`
- [ ] HTTP status code is 200

### Create Session
```bash
curl -X POST http://localhost:9998/api/new-session
```
- [ ] Returns JSON with `sessionId` field
- [ ] sessionId is a valid UUID
- [ ] No error messages in logs

## Functional Testing

### Run Test Suite
```bash
python test-chatbot-api.py
```
- [ ] All tests pass (or 80%+ pass rate)
- [ ] No critical failures reported
- [ ] Greeting test passes
- [ ] Chat test passes
- [ ] Health check test passes

### Manual Testing
```bash
# Test greeting
curl -X POST http://localhost:9998/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [{"role": "user", "content": "Halo"}],
    "sessionId": "test-session"
  }'
```
- [ ] Receives valid JSON response
- [ ] Response contains "content" field
- [ ] Response is not empty
- [ ] No error messages in response

### Database Testing
```bash
# Check database connection
psql -h localhost -U your_user -d leaklens -c "SELECT COUNT(*) FROM leak_reports;"
```
- [ ] Can connect to database
- [ ] Can query leak_reports table
- [ ] Table has data (or intentionally empty)
- [ ] pgvector column exists (embedding_vector)

## Frontend Integration

### Update Frontend Component
```bash
cd /home/misp/webportal_leaklens/src/pages

# Backup original
[ -f Chatbot.tsx ] && mv Chatbot.tsx Chatbot-original.tsx

# Use new version
[ -f Chatbot-new.tsx ] && mv -n Chatbot-new.tsx Chatbot.tsx || echo "Chatbot-new.tsx not found"
```
- [ ] Original Chatbot.tsx backed up
- [ ] New Chatbot.tsx in place
- [ ] Component compiles without errors
- [ ] No TypeScript errors in IDE

### Frontend Testing
```bash
# Start development server
cd /home/misp/webportal_leaklens
npm run dev
```
- [ ] Frontend starts on http://localhost:5173 (or configured port)
- [ ] Chat page loads without errors
- [ ] Chat interface renders correctly
- [ ] Input field is visible and functional
- [ ] Send button is clickable

### Web Chat Testing
Open browser: `http://localhost:5173/chat`

- [ ] Page loads with MbokDeSiti intro message
- [ ] Can type messages in input field
- [ ] Send button works
- [ ] Bot responds to "Halo"
- [ ] Bot responds to general questions
- [ ] Response time shown at bottom
- [ ] Messages scroll down automatically
- [ ] Markdown formatting works (bold, lists, etc)

## Logging & Monitoring

### Check Logs
```bash
# Direct Python
# Check terminal output where python process runs

# PM2
pm2 logs leaklens-chatbot-api
pm2 monit
```
- [ ] No error messages in logs
- [ ] Requests are being logged
- [ ] DB queries are executing
- [ ] API responses are tracked

### Monitor Performance
```bash
# Check resource usage
ps aux | grep leaklens_chatbot_api

# Check if port is listening
lsof -i :9998
```
- [ ] Process running with acceptable memory (< 200MB)
- [ ] CPU usage is reasonable (< 10% idle)
- [ ] Port 9998 is listening
- [ ] Process can be killed and restarted

## Backup & Documentation

### Backup Critical Files
```bash
# Backup .env (contains credentials)
cd /home/misp/webportal_leaklens/backend
cp .env .env.backup

# Backup original Chatbot component
cp /home/misp/webportal_leaklens/src/pages/Chatbot.tsx Chatbot-working.tsx
```
- [ ] `.env.backup` created
- [ ] Original Chatbot component backed up
- [ ] Backups are in safe location
- [ ] Document backup locations

### Documentation Review
- [ ] Read CHATBOT_QUICK_START.md
- [ ] Read CHATBOT_API_README.md
- [ ] Review IMPLEMENTATION_SUMMARY.md
- [ ] Check CHATBOT_COMPARISON.md
- [ ] Understand architecture diagram

## Security Checklist

### Credentials & Keys
- [ ] API key is not in version control
- [ ] `.env` file is in `.gitignore`
- [ ] Database password is strong
- [ ] No credentials in commit history
- [ ] API key has appropriate scopes

### Access Control
- [ ] Database user has minimal required permissions
- [ ] API is behind firewall (if applicable)
- [ ] CORS is configured (currently allowing all)
- [ ] Rate limiting considered for production
- [ ] Authentication planned (if needed)

### Data Protection
- [ ] Database has regular backups
- [ ] Conversation history is not persisted long-term
- [ ] Sensitive data is not logged
- [ ] Error messages don't expose internals
- [ ] HTTPS considered for production

## Production Readiness

### Before Going Live
- [ ] Load testing completed (or planned)
- [ ] Error handling tested
- [ ] Database performance verified
- [ ] API response times acceptable
- [ ] Fallback mechanisms in place

### Monitoring Setup
- [ ] Error alerts configured
- [ ] Performance metrics tracked
- [ ] Logs are centralized
- [ ] Backup strategy documented
- [ ] Recovery procedure documented

### Documentation & Training
- [ ] Team trained on deployment
- [ ] Troubleshooting guide created
- [ ] Emergency contacts listed
- [ ] Escalation procedure documented

## Rollback Plan

### In Case of Issues
```bash
# Stop current version
pm2 stop leaklens-chatbot-api
# or: pkill -f leaklens_chatbot_api

# Restore previous component
mv /home/misp/webportal_leaklens/src/pages/Chatbot-original.tsx Chatbot.tsx

# Restore backend
git checkout leaklens_chatbot_api.py
# or restore from backup

# Restart
pm2 start leaklens_chatbot_api.py
```

- [ ] Rollback procedure documented
- [ ] Backups available
- [ ] Team knows how to execute rollback
- [ ] Testing procedures defined

## Post-Deployment

### Verify Live Deployment
- [ ] Users can access chatbot
- [ ] Chat responses working
- [ ] Database queries functioning
- [ ] No errors in logs
- [ ] Performance is acceptable
- [ ] No unusual resource usage

### Ongoing Maintenance
- [ ] Daily log review
- [ ] Weekly performance check
- [ ] Monthly security audit
- [ ] Database maintenance scheduled
- [ ] API key rotation planned

## Troubleshooting Checklist

### If service doesn't start
- [ ] Check .env file formatting
- [ ] Verify port 9998 not in use
- [ ] Check Python path in shebang
- [ ] Run `python leaklens_chatbot_api.py` directly
- [ ] Check Flask installation

### If database queries fail
- [ ] Test PostgreSQL connection: `psql -h localhost -U user -d leaklens`
- [ ] Verify pgvector installed: `CREATE EXTENSION IF NOT EXISTS vector;`
- [ ] Check .env DB credentials
- [ ] Verify leaked_reports table exists

### If AI responses are slow
- [ ] Check Gemini API status
- [ ] Verify API key is valid
- [ ] Monitor API rate limits
- [ ] Check network connectivity
- [ ] Consider implementing caching

### If CORS errors
- [ ] Verify Flask-CORS installed
- [ ] Check CORS configuration in code
- [ ] Verify frontend URL whitelist
- [ ] Check browser console for exact CORS error

## Final Sign-Off

- [ ] All checklist items completed
- [ ] Team confirmed system working
- [ ] Documentation approved
- [ ] Security review passed
- [ ] Performance acceptable
- [ ] Ready for production deployment

---

**Deployment Date**: _______________
**Deployed By**: _______________
**Status**: ✅ Ready / ⚠️ Needs Review / ❌ Not Ready

**Notes & Issues**:
```
_____________________________________________
_____________________________________________
_____________________________________________
```

**Next Review Date**: _______________

---

Gunakan checklist ini setiap kali deployment atau update untuk memastikan kualitas dan stabilitas sistem.
