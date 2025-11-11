# 🌿 GreenSync - Sri Lanka's Smart Energy & Water Tracker

![GreenSync Banner](https://img.shields.io/badge/GreenSync-Sustainability-10b981?style=for-the-badge)
![React](https://img.shields.io/badge/React-18.2.0-61dafb?style=flat-square&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js)
![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?style=flat-square&logo=mysql)

## 📋 Overview

**GreenSync** is a comprehensive sustainability-focused web platform designed specifically for Sri Lankan households to monitor, predict, and reduce their monthly electricity and water consumption. The platform uses official **CEB**, **LECO**, and **NWSDB** tariff rates to provide accurate billing calculations in Sri Lankan Rupees, helping users understand how their daily habits impact both costs and the environment.

### ✨ Key Features

- 📊 **Consumption Tracking**: Log and visualize monthly electricity and water usage
- 💰 **Accurate Bill Calculation**: Real-time calculations using official Sri Lankan tariff rates
- 🔮 **AI-Powered Predictions**: Forecast next month's consumption and bills using linear regression
- 📈 **Interactive Charts**: Beautiful visualizations powered by Chart.js
- 🏆 **Leaderboard System**: District and national rankings based on efficiency scores
- 💡 **Smart Recommendations**: Personalized tips to reduce consumption and save money
- 🌍 **Environmental Impact**: Track your sustainability journey and carbon footprint
- 📱 **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

---

## 🚀 Tech Stack

### Frontend
- **React** 18.2.0 - Modern UI library
- **React Router** - Client-side routing
- **Chart.js** & **react-chartjs-2** - Data visualization
- **Axios** - HTTP client
- **Lucide React** - Beautiful icons

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Relational database
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### Utilities
- **Linear Regression** - Consumption prediction algorithm
- **Tariff Calculator** - CEB, LECO, NWSDB rate calculations
- **Efficiency Scorer** - Performance benchmarking system

---

## 📁 Project Structure

```
GreenSync/
├── backend/
│   ├── config/
│   │   ├── database.js          # MySQL connection
│   │   └── schema.sql            # Database schema & tariff data
│   ├── middleware/
│   │   └── auth.js               # JWT authentication
│   ├── routes/
│   │   ├── auth.js               # Login & registration
│   │   ├── consumption.js        # Consumption tracking
│   │   ├── predictions.js        # Forecasting
│   │   ├── leaderboard.js        # Rankings
│   │   └── tips.js               # Sustainability tips
│   ├── utils/
│   │   ├── tariffCalculator.js   # Bill calculations
│   │   ├── predictionEngine.js   # ML predictions
│   │   ├── efficiencyScorer.js   # Scoring system
│   │   └── sustainabilityTips.js # Recommendations
│   ├── server.js                 # Express server
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js          # API configuration
│   │   ├── components/
│   │   │   ├── Auth/             # Login & Register
│   │   │   ├── Dashboard/        # Main dashboard
│   │   │   ├── Consumption/      # Add consumption data
│   │   │   ├── Predictions/      # Forecasts
│   │   │   ├── Leaderboard/      # Rankings
│   │   │   ├── Tips/             # Sustainability tips
│   │   │   └── Layout/           # Navbar
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
│
└── README.md
```

---

## 🛠️ Installation & Setup

### Prerequisites
- **Node.js** (v14 or higher)
- **MySQL** (v8 or higher)
- **npm** or **yarn**

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd GreenSync
```

### Step 2: Database Setup

1. **Create MySQL Database**:
```bash
mysql -u root -p
```

2. **Run the schema**:
```sql
source backend/config/schema.sql
```

This will create:
- Database: `greensync`
- Tables: users, electricity_consumption, water_consumption, tariff tables, efficiency_scores
- Pre-populated tariff data for CEB, LECO, and NWSDB

### Step 3: Backend Setup

1. **Navigate to backend**:
```bash
cd backend
```

2. **Install dependencies**:
```bash
npm install
```

3. **Create environment file**:
```bash
cp .env.example .env
```

4. **Configure `.env`**:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=greensync
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

5. **Start the backend server**:
```bash
npm start
# or for development with auto-reload
npm run dev
```

Backend will run on `http://localhost:5000`

### Step 4: Frontend Setup

1. **Navigate to frontend** (in a new terminal):
```bash
cd frontend
```

2. **Install dependencies**:
```bash
npm install
```

3. **Create `.env` file** (optional):
```env
REACT_APP_API_URL=http://localhost:5000/api
```

4. **Start the React app**:
```bash
npm start
```

Frontend will run on `http://localhost:3000`

---

## 🎯 Usage Guide

### 1. **Register an Account**
- Navigate to `http://localhost:3000`
- Click "Register" and fill in your details
- Select your district and electricity provider (CEB/LECO)
- Enter household size for accurate efficiency scoring

### 2. **Add Consumption Data**
- Go to "Add Data" in the navigation
- Enter your monthly electricity units (from your bill)
- Enter your monthly water consumption in cubic meters
- System automatically calculates bills using official tariffs

### 3. **View Dashboard**
- See current month's consumption and bills
- View 6-month spending totals
- Check your efficiency score
- Analyze consumption trends with interactive charts

### 4. **Get Predictions**
- After adding 2+ months of data, view predictions
- See forecasted consumption and bills for next month
- Understand trends (increasing/decreasing/stable)
- Check prediction confidence levels

### 5. **Check Leaderboard**
- View your district and national rankings
- Compare your efficiency score with others
- Get motivated by top performers

### 6. **Get Sustainability Tips**
- Receive personalized recommendations based on your usage
- Learn appliance-specific energy-saving techniques
- Access seasonal tips for Sri Lankan climate
- Discover potential savings

---

## 💡 Key Features Explained

### Tariff Calculation
GreenSync uses **official 2024 tariff rates** for accurate billing:

**CEB/LECO Electricity Tariffs** (Domestic):
- 0-30 units: LKR 7.85/unit (CEB), LKR 8.00/unit (LECO)
- 31-60 units: LKR 15.00/unit (CEB), LKR 15.50/unit (LECO)
- 61-90 units: LKR 27.75/unit (CEB), LKR 28.00/unit (LECO)
- 91-120 units: LKR 32.00/unit (CEB), LKR 32.50/unit (LECO)
- 121-180 units: LKR 42.00/unit (CEB), LKR 42.50/unit (LECO)
- 181+ units: LKR 50.00/unit (CEB), LKR 51.00/unit (LECO)

**NWSDB Water Tariffs** (Domestic):
- 0-10 m³: LKR 25/m³ + LKR 100 fixed
- 11-20 m³: LKR 45/m³
- 21-30 m³: LKR 65/m³
- 31-40 m³: LKR 90/m³
- 41+ m³: LKR 110/m³

### Efficiency Scoring
- **Score Range**: 0-100 (higher is better)
- **Calculation**: Based on per-capita consumption vs. benchmarks
- **Ratings**: Excellent (85+), Good (70-84), Average (50-69), Poor (<50)
- **Factors**: Household size, consumption patterns, seasonal variations

### Prediction Algorithm
- **Method**: Linear regression on historical data
- **Data Required**: Minimum 2 months, optimal 6+ months
- **Confidence Levels**: 
  - High: Consistent consumption patterns
  - Medium: Some variation
  - Low: Highly variable patterns
- **Accuracy**: Improves with more data points

---

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Consumption
- `POST /api/consumption/electricity` - Add electricity data
- `POST /api/consumption/water` - Add water data
- `GET /api/consumption/history` - Get consumption history
- `GET /api/consumption/summary` - Get dashboard summary

### Predictions
- `GET /api/predictions/next-month` - Get next month forecasts

### Leaderboard
- `GET /api/leaderboard/district/:district` - District rankings
- `GET /api/leaderboard/national` - National rankings
- `GET /api/leaderboard/my-score` - User's efficiency scores

### Tips
- `GET /api/tips/personalized` - Personalized recommendations
- `GET /api/tips/appliances` - Appliance-specific tips

---

## 🌟 Impact & Benefits

### For Users
- **Save Money**: Identify wasteful habits and reduce bills by 15-30%
- **Environmental Awareness**: Understand your carbon footprint
- **Behavioral Change**: Gamification through leaderboards motivates conservation
- **Informed Decisions**: Data-driven insights for appliance purchases

### For Sri Lanka
- **National Conservation**: Collective reduction in energy/water demand
- **Grid Stability**: Reduced peak load through awareness
- **Water Security**: Better management of limited water resources
- **Sustainability Culture**: Promotes eco-friendly lifestyle

---

## 🚧 Future Enhancements

- [ ] Mobile app (React Native)
- [ ] Real-time meter integration (IoT)
- [ ] Solar panel ROI calculator
- [ ] Community challenges and rewards
- [ ] Carbon footprint tracking
- [ ] Bill payment integration
- [ ] SMS/Email alerts for high usage
- [ ] Multi-language support (Sinhala, Tamil)
- [ ] Advanced ML models (LSTM, Prophet)
- [ ] Appliance-level breakdown

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Developer

Built with ❤️ for a sustainable Sri Lanka

**Portfolio Project**: Demonstrates full-stack development, data analysis, API design, and real-world problem-solving skills.

---

## 📞 Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Email: support@greensync.lk (example)

---

## 🙏 Acknowledgments

- **Ceylon Electricity Board (CEB)** - Tariff data
- **Lanka Electricity Company (LECO)** - Tariff data
- **National Water Supply & Drainage Board (NWSDB)** - Tariff data
- Sri Lankan households committed to sustainability

---

**GreenSync** - *Track. Predict. Conserve. Together for a greener Sri Lanka.* 🌿🇱🇰
