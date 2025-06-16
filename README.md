# PharmaStock

PharmaStock is a smart inventory and expiry management system for small and medium-sized pharmacies. This project is built as part of a senior engineering design course.

## 📁 Project Structure

```
pharmastock/
├── client/         # React.js frontend
│   └── src/        # Components and pages
├── server/         # Node.js backend with Express
│   ├── routes/     # API routes
│   ├── models/     # MongoDB schemas (Mongoose)
│   ├── config/     # DB config, middleware
│   └── controllers/# API logic
├── .env            # Environment variables (excluded from git)
├── .gitignore      # Ignores node_modules, .env, etc.
└── README.md
```

## 🛠 Tech Stack

- **Frontend:** React.js, Bootstrap, Chart.js, Axios
- **Backend:** Node.js, Express.js, JWT, bcrypt
- **Database:** MongoDB with Mongoose
- **AI Forecasting (Optional):** Python, scikit-learn, Flask
- **Version Control:** Git + GitHub
- **Project Management:** Jira

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/your-username/pharmastock.git
cd pharmastock
```

### 2. Install dependencies
#### Backend
```bash
cd server
npm install
```

#### Frontend
```bash
cd ../client
npm install
```

### 3. Setup environment variables
Create a `.env` file in the root folder with:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/pharmastock
```

### 4. Run the app
#### Backend (from /server)
```bash
npm start
```

#### Frontend (from /client)
```bash
npm start
```

## 👥 Contributors
- Jenil Shah
- Manan Patel
- Akash Sharma

---

This project is built for academic purposes and community pharmacy support.