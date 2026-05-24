# 🛡️ Phishing Detection System

## 📌 Project Overview

The **Phishing Detection System** is a web-based cybersecurity application designed to help users identify phishing URLs and suspicious email content. The system analyzes user input using rule-based and heuristic detection techniques and classifies the result as **Safe**, **Suspicious**, or **Dangerous** along with a risk percentage score.

The project aims to improve cybersecurity awareness and help users make safer decisions while browsing the internet.

---

## 🎯 Objectives

- Detect phishing websites and malicious URLs
- Analyze suspicious email content
- Generate risk percentage scores
- Classify results as Safe, Suspicious, or Dangerous
- Store scan history for future reference
- Provide visual analytics based on scan history
- Improve cybersecurity awareness among users

---

## 🚀 Features

### 🔍 URL Scanning
Analyze website URLs for phishing indicators.

### 📧 Email Content Analysis
Scan suspicious email content for phishing patterns.

### 📊 Risk Percentage Generation
Generate a risk score based on detected threats.

### 🚨 Threat Classification
Results are classified into:

- 🟢 Safe
- 🟡 Suspicious
- 🔴 Dangerous

### 📜 Scan History
Store previous scan records with timestamps.

### 📈 Analytics Dashboard
Generate graphs and charts from scan history data.

### 🎨 User-Friendly Interface
Simple and responsive web interface.

### ⚡ Real-Time Analysis
Instant phishing detection and result generation.

---

## 🛠️ Technology Stack

| Category | Technologies |
|-----------|-------------|
| Frontend | HTML, CSS, JavaScript |
| Backend | Spring Boot (Java) |
| Database | Oracle SQL |
| IDE | IntelliJ IDEA, VS Code |
| Database Tool | SQL Plus |

---

## 🏗️ System Architecture

```text
User
 │
 ▼
Frontend (HTML, CSS, JavaScript)
 │
 ▼
REST API Communication
 │
 ▼
Spring Boot Backend
 │
 ▼
Phishing Detection Logic
 │
 ▼
Oracle SQL Database
 │
 ▼
Result Display & Analytics
```

---

## ⚙️ Project Workflow

1. User enters a URL or email content.
2. Frontend sends data to the backend using REST APIs.
3. Spring Boot processes the input.
4. Detection rules analyze suspicious patterns.
5. Risk score is generated.
6. Result is classified as:
   - Safe
   - Suspicious
   - Dangerous
7. Data is stored in Oracle SQL.
8. Analytics and scan history are updated.
9. Result is displayed to the user.

---

## 📊 Risk Classification

| Risk Score | Status |
|------------|---------|
| 0% - 30% | 🟢 Safe |
| 31% - 69% | 🟡 Suspicious |
| 70% - 100% | 🔴 Dangerous |

---

## 🗄️ Database Structure

### History Table

| Field | Type |
|---------|---------|
| id | NUMBER |
| input_text | VARCHAR2(500) |
| risk_percentage | NUMBER |
| status | VARCHAR2(20) |
| scan_date | TIMESTAMP |

---

## 🧪 Testing

### Unit Testing

- URL Scanner
- Risk Calculator
- Result Module
- History Module

### Integration Testing

Tested communication between:

- Frontend
- Backend
- Database

---

## 📈 Analytics Module

The Analytics Module generates graphs and charts based on stored scan history data.

### Analytics Includes

- Safe scan statistics
- Suspicious scan statistics
- Dangerous scan statistics
- Trend analysis over time

---

## 🔐 Cybersecurity Benefits

- Reduces phishing risks
- Helps users identify suspicious links
- Improves cybersecurity awareness
- Provides instant risk assessment

---
## 👩‍💻 Author

**Rutika Khaire**  


