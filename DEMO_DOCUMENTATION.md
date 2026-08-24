# Vynqe Demo Flow Documentation

## Overview
The Vynqe demo is an **interactive, guided journey** that shows how Vynqe enables businesses to understand user engagement signals and drive conversions. Users input their details, then experience a personalized walkthrough demonstrating real-world use cases across different industries.

---

## Demo Flow: Start to End

### 🔵 Stage 1: Book Demo Form (`/bookdemo`)

**Entry Point:** User clicks "Request Demo" on homepage

**User Inputs:**
- Full Name *
- Work Email *
- Company *
- Job Title/Role *
- Industry (dropdown: 10+ options)
- Account Type (Enterprise/SMB/Startup)
- Message (optional)

**What Happens:**
1. Form submission → Session storage via `setBookDemoData()`
2. **User ID Created** → Unique identifier generated and stored locally
3. **Google Sheets Logging** → Demo request logged for sales tracking via `logBookDemo()`
4. **Navigation** → Redirects to `/demo?uid={userId}`

**Output:**
- User session initialized
- Unique tracking ID assigned
- Lead data captured for follow-up

---

### 🟠 Stage 2: Interactive Demo (`/demo`)

The demo is divided into 4 interactive sections that progressively reveal insights:

#### **Section 1: Hero + Steps**
- Title: "Turn Conversations into Guided Journeys"
- Subheading: "The signals were always there. Now you can see them."
- **Input:** User scrolls to see signal indicators
- **Output:** Sets context for the demo journey

---

#### **Section 2: Personalisation 1 - "Engagement Tracking"**
**Purpose:** Show how to detect what users are engaging with

- **Inputs:** 
  - Industry selection (Microsites or E-commerce)
  - 6 product cards per industry displayed
  - User hovers/clicks cards to expand
  
- **Real-Time Tracking:**
  - `tracker.logInteraction()` captures:
    - Which product user hovered over
    - Time spent on each product (seconds)
    - Click events
  
- **Outputs:**
  - Hover Map: `{ productId: timeSpent }`
  - Top 3 Products: Most engaged items
  - Selected Product ID: Primary focus
  
- **Visual Feedback:**
  - Cards expand on hover
  - Show "Level 2" details (HOW IT WORKS, OUTCOMES, WHAT YOU STOP DOING)
  - Engagement metrics displayed in real-time

---

#### **Section 3: Personalisation 2 - "Engagement Analysis"**
**Purpose:** Synthesize engagement data into actionable insights

- **Inputs:**
  - Top 3 products from Section 2
  - Read depth (how far user scrolled)
  - Play/pause interactions on videos
  - Audio on/off toggles
  
- **Processing:**
  - Determines **best product** (most engaged)
  - Calculates engagement score
  - Identifies intent signals
  
- **Outputs:**
  - Best Product Card highlighted
  - Engagement narrative displayed
  - Scroll depth metric

**Visual Design:**
- Large hero card with selected product
- Expandable details with video/animations
- Engagement metrics sidebar

---

#### **Section 4: Personalisation 3 - "Guided Outcome + Phone CTA"**
**Purpose:** Show personalized recommendation and capture callback request

- **Inputs:**
  - Best product ID from Section 3
  - All interaction history
  - User's form data (name, company, role, industry)
  
- **Processing:**
  - Generate personalized outcome message
  - AI/Model integration (optional - if API available)
  - Session ID created for callback tracking
  
- **Outputs:**
  - Personalized message: "Based on your engagement with [Product], here's what's possible..."
  - Phone input field for callback request
  - Submit button: "Get a Call"

**Phone Submission Handling:**
1. Captures phone number
2. Logs all session data:
   - Full name, email, company, job title
   - Industry, account type
   - Engagement metrics (top products, time spent)
   - Session ID
3. Sends to **Formspree** for lead management
4. Shows confirmation: "We'll call you shortly"
5. Option to return home

---

## Data Flow Architecture

### Session Storage (`utils/session.js`)

```
User Session Object:
├── userId (unique ID, generated on form submit)
├── sessionId (created when model responds)
├── User Info
│   ├── fullName
│   ├── email
│   ├── company
│   ├── jobTitle
│   ├── industry
│   ├── accountType
│   └── message
├── Engagement Data
│   ├── hoverMap (productId → timeSpent)
│   ├── top3Ids (most engaged products)
│   ├── bestProductId (primary focus)
│   ├── timeSpentSeconds (total)
│   └── scrollDepth
└── Contact Data
    └── phone (captured at end)
```

### Event Tracking (`utils/engagementTracker.js`)

**Captured Events:**
- `HOVER_CARD` → Product ID, Duration, Timestamp
- `CLICK_CARD` → Product ID, Section
- `PLAY_VIDEO` → Product ID, Duration
- `SCROLL` → Scroll depth percentage
- `READ_TIME` → Time spent per section
- `STEP_CHANGE` → Navigation events

---

## Outputs & Lead Management

### What Gets Captured:
1. **User Profile:**
   - Name, Email, Company, Job Title, Industry
   - Account Type, Message

2. **Engagement Metrics:**
   - Most viewed products
   - Time spent per product
   - Scroll depth
   - Video interactions
   - Number of clicks

3. **Session Tracking:**
   - User ID (correlate across visits)
   - Session ID (connect all interactions)
   - Timestamps

4. **Contact Method:**
   - Phone number for callback

### Where Data Goes:

#### **Google Sheets** (via `sheetsLogger.js`)
- Book demo form data logged on submission
- Used for sales team dashboard
- Tracks demo requests by industry, company, role

#### **Formspree** (Lead Capture)
- Phone + demo end data sent
- Triggers callback workflow
- Email notification to sales team

#### **Local Session Storage**
- User engagement metrics
- Used for real-time UI updates
- Passed between demo sections
- Cleared on page close

#### **Browser Console** (Development)
- Engagement events logged for debugging
- Session state snapshots

---

## Industry & Product Data

### Industries Supported:
1. **Microsites** (6 products) - Landing pages, lead generation
   - Message to Outcome Visibility
   - High-Intent Conversion Detection
   - Engagement Drop-off Insight
   - ...etc

2. **E-commerce** (6 products) - Shopping & cart abandonment
   - Browse-to-Buy Visibility
   - Cart Abandonment Prevention
   - Post-Purchase Lifecycle
   - ...etc

### Product Card Structure:
Each product has 3 levels of detail:

**Level 1 (Initial):**
- Title
- Subtitle

**Level 2 (Expanded on hover):**
- Full description
- "HOW IT WORKS" section
- "OUTCOMES" section  
- "WHAT YOU STOP DOING" section

**Level 3 (Full View in Personalisation 2/3):**
- Hero image/GIF/Video
- Detailed narrative
- Engagement insights

---

## Performance Metrics

### What Success Looks Like:

**User Engagement Signals:**
- ✅ User scrolls through all 4 sections
- ✅ User hovers/clicks on 2+ product cards
- ✅ User watches product video (if available)
- ✅ User submits phone number at end

**Conversion Tracking:**
- Form submission → Demo page entry
- Phone submission → Lead captured
- Session ID → Can track follow-up conversations

---

## API Integrations

### External Services:

1. **Formspree** (Lead Capture)
   - Endpoint: `VITE_FORMSPREE_DEMO_END` (env var)
   - Method: POST
   - Payload: Phone number + all session data

2. **Google Sheets** (Analytics)
   - Endpoint: `VITE_SHEETS_LOGGER_URL` (env var)
   - Method: POST
   - Payload: User profile + engagement metrics

3. **AI Model** (Optional)
   - Not currently integrated
   - Placeholder for future personalized outcomes

---

## Key Files

| File | Purpose |
|------|---------|
| `/src/pages/Website/bookdemo.jsx` | Form page, user info collection |
| `/src/pages/demo.jsx` | Main demo orchestrator, session initialization |
| `/src/pages/Personalisation.jsx` | Section 2: Engagement tracking UI |
| `/src/pages/Personalisation2.jsx` | Section 3: Engagement analysis UI |
| `/src/pages/Personalisation3.jsx` | Section 4: Outcome + phone CTA |
| `/src/utils/session.js` | Session storage & state management |
| `/src/utils/engagementTracker.js` | Event tracking & analytics |
| `/src/utils/sheetsLogger.js` | Google Sheets integration |
| `/src/utils/democontent.js` | Industry & product data (600+ lines) |

---

## Summary: User Journey Map

```
┌─────────────────────────────────────────────┐
│  Home Page                                   │
│  Click "Request Demo" Button                │
└────────────────┬────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────┐
│  /bookdemo Form Page                         │
│  Input: Name, Email, Company, Role, Industry│
│  Output: userId generated, logged to Sheets │
└────────────────┬────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────┐
│  /demo?uid={userId} - Interactive Demo      │
│                                              │
│  Personalisation 1:                         │
│  Input: Hover/Click on products             │
│  Output: Engagement map, top 3 products     │
│                                              │
│  Personalisation 2:                         │
│  Input: Video watches, scroll depth         │
│  Output: Best product identified            │
│                                              │
│  Personalisation 3:                         │
│  Input: Phone number                        │
│  Output: Lead captured, callback scheduled  │
│                                              │
│  Success Message:                           │
│  "We'll call you within one business day"   │
└─────────────────────────────────────────────┘
```

---

## Configuration (Environment Variables)

```
VITE_FORMSPREE_DEMO_END = [Formspree endpoint for phone/lead capture]
VITE_SHEETS_LOGGER_URL = [Google Sheets API endpoint for analytics]
```

Without these set, the demo still functions—just leads won't be persisted externally.

---

## Notes

- **No database needed** → Pure session-based tracking
- **Privacy-first** → Data not persisted server-side (only via external integrations if configured)
- **Fully responsive** → Works on mobile, tablet, desktop
- **Animation-heavy** → Uses GSAP and Framer Motion for smooth transitions
- **Engagement-focused** → Every interaction tracked and visualized in real-time

