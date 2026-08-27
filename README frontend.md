# Donation & Reuse Platform — Frontend

React frontend for connecting donors with verified NGOs.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 (Create React App) |
| Routing | React Router v6 |
| HTTP Client | Axios |
| Auth | JWT (localStorage) |
| Styling | Inline CSS + global index.css |

---

## Project Structure

```
donation-platform-frontend/
├── public/
├── src/
│   ├── api/
│   │   └── axios.js           # Axios instance + interceptors
│   ├── components/
│   │   ├── Navbar.jsx         # Top navbar + notification bell
│   │   ├── ProtectedRoute.jsx # Role-based route guard
│   │   └── RatingModal.jsx    # Star rating popup
│   ├── context/
│   │   └── AuthContext.jsx    # Global auth state
│   ├── pages/
│   │   ├── Login.jsx          # Login page
│   │   ├── Register.jsx       # Registration page
│   │   ├── Dashboard.jsx      # Donor dashboard
│   │   ├── CreateDonation.jsx # Create donation form
│   │   ├── MyDonations.jsx    # Donor donation history
│   │   ├── NGODashboard.jsx   # NGO requests + status updates
│   │   ├── NGOProfile.jsx     # NGO profile management
│   │   ├── AdminDashboard.jsx # Admin panel (5 tabs)
│   │   ├── KPIDashboard.jsx   # KPI metrics page
│   │   ├── Complaints.jsx     # Raise/view complaints
│   │   ├── ImpactPage.jsx     # Sustainability impact
│   │   └── NotFound.jsx       # 404 page
│   ├── App.js                 # Routes + layout
│   ├── index.js               # Entry point
│   └── index.css              # Global responsive CSS
├── .env                       # Environment variables
├── .env.example
└── README.md
```

---

## Setup & Installation

### 1. Install dependencies
```bash
cd donation-platform-frontend
npm install
```

### 2. Create `.env` file
```bash
copy .env.example .env      # Windows
cp .env.example .env        # Mac/Linux
```

Fill in:
```
REACT_APP_API_URL=http://127.0.0.1:8000
```

### 3. Run the app
```bash
npm start
```

App runs at: `http://localhost:3000`

---

## Pages & Routes

| Route | Page | Role |
|---|---|---|
| /login | Login | Public |
| /register | Register | Public |
| /dashboard/donor | Donor Dashboard | Donor |
| /create-donation | Create Donation | Donor |
| /my-donations | My Donations | Donor |
| /dashboard/ngo | NGO Dashboard | NGO |
| /ngo/profile | NGO Profile | NGO |
| /dashboard/admin | Admin Dashboard | Admin |
| /admin/kpis | KPI Dashboard | Admin |
| /complaints | Complaints | Donor/NGO |
| /impact | Impact Page | All |
| * | 404 Not Found | All |

---

## Features by Role

### Donor
- Register/Login
- Create donations with multiple items
- Filter NGOs by city and category
- Schedule pickup with date/time
- Track donation status with history
- Rate completed donations (1-5 stars)
- View sustainability impact
- Raise complaints
- "Donate Again" quick button

### NGO
- Register/Login (pending verification)
- Create/update organization profile
- View incoming donation requests
- Accept, schedule, collect, complete donations
- View stats (total/pending/completed)
- Raise complaints

### Admin
- Verify/reject NGOs
- Monitor all donations
- Resolve complaints
- Manage item categories
- Export CSV reports (donations/donors/NGOs)
- View KPI dashboard
- Real-time platform stats

---

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| REACT_APP_API_URL | Backend API URL | http://127.0.0.1:8000 |