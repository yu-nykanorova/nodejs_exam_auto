# AutoDeal – Full-Stack Car Marketplace

A full-stack car marketplace application, allowing users to browse, search, filter, and manage car advertisements.

The application provides user authentication, role-based access control, car advertisements management, brands and models management, advertisement moderation, currency conversion, premium seller accounts, and email notifications.

The project is built with React, TypeScript, Node.js, and Express.js. It uses MongoDB Atlas as a cloud database. The frontend and backend are developed as separate applications and can be run locally using Docker Compose or independently.

## Live Demo
***Please Note***: The backend is hosted on Render's free service and the first request may take longer than usual. Please allow some time for the backend to start before retrying.
- **Frontend:** https://auto-deal-gray.vercel.app/
- **Backend API:** https://auto-deal-backend-ygj5.onrender.com
  (The backend is a REST API and does not provide a web interface at its root URL)

## Features

### 1. Authentication, authorization
- Users registration, login, and logout.
- JWT-based authentication using access and refresh tokens.
- Automatic access token refresh.
- Forgot password and password reset functionality.
- Protected routes and role-based access control.
- User account status management.

### 2. User roles
BUYER – browse car advertisements.  
SELLER – create and manage own advertisements.  
MANAGER – manage users, advertisements, and moderation requests.    
ADMIN – create managers, manage users, advertisements, and moderation requests.

### 3. User profile
- View and update profile information.
- Upload and delete profile avatar (using Cloudinary).
- Manage personal account information.
- View own advertisements (for sellers).
- Upgrade account type (for sellers).

### 4. Advertisements
- Browse all available car advertisements.
- View detailed advertisement information.
- Create, edit, and delete advertisements.
- Select car brand and model.
- Specify car details, location, description, and price.
- Support for USD, EUR, and UAH currencies.
- Automatic currency conversion using PrivatBank exchange rates.
- Upload and delete advertisement photos (using Cloudinary).
- Filter advertisements by brand, model, year, price, currency, and location.
- Sorting advertisements by title, year, price and creation date.
- Advertisement status management (ADMIN / MANAGER).

### 5. Brands and models
- Retrieve available car brands and models.
- Filter models by selected brand.
- Submit requests to add missing brands or models.
- Review and manage brand and model requests (ADMIN / MANAGER).
- Create new brands and models.

### 6. Advertisement Moderation
- Automatic profanity checking during advertisement creation and editing.
- Tracking failed moderation attempts.
- Automatic advertisement blocking after exceeding the allowed number of failed attempts.
- Email notifications to managers about moderation issues.

### 7. Premium Seller Accounts and Statistics
- BASIC and PREMIUM seller account types.
- Access to advertisement statistics for PREMIUM sellers.

### 8. Email Notifications and Scheduled Tasks (Cron library)
- Email notifications (using Nodemailer).
- Password recovery emails.
- Moderation-related notifications.
- Scheduled tasks for updating advertisement prices using current exchange rates.
- Cleanup of expired data and old authentication hashes.

## Technologies
### Frontend

- React
- Vite
- TypeScript
- React Redux, Redux Toolkit
- React Router
- React Hook Form
- Axios
- Joi
- Tailwind CSS

### Backend

- Node.js
- Express.js
- TypeScript
- MongoDB Atlas
- Mongoose
- JSON Web Token (JWT)
- bcrypt
- Joi
- Nodemailer
- Cron
- Cloudinary

### Deployment and Tools

- Docker, Docker Compose
- Nginx
- Render
- Vercel
- Postman

## Getting started

There are two ways to run the project locally:  
- Using Docker Compose.   
- Running the frontend and backend independently.

The project uses MongoDB Atlas as a cloud database, so a local MongoDB installation is not required.

### 1) Clone the repository
```bash
git clone git@github.com:yu-nykanorova/nodejs_exam_auto.git
cd nodejs_exam_auto
```
Or download the ZIP archive from the [repository](https://github.com/yu-nykanorova/nodejs_exam_auto)

### 2) Configure Environment Variables
Create the required environment files using the provided .env.example files.    
- backend/.env (or backend/.env.docker for Docker Compose) – backend environment variables.   
- frontend/.env – frontend environment variables.

(backend/.env.docker differs in the FRONT_URL variable value)   

Copy the variables from the corresponding example files and provide the required values.    
**Data for the environment variables can be downloaded [HERE](https://drive.google.com/file/d/19hLoZEA1L54QeFhMKnQ_dCndZh8oj6Or/view?usp=sharing)**

### 3) Run with Docker Compose

Run your Docker Desktop.  
From the project root directory execute:
```bash
docker compose up --build
```
Docker will:
- Build the frontend and backend images.
- Install application dependencies.
- Build the React frontend.
- Start the backend Express server.
- Configure the containers and their communication.
- Connect the backend to MongoDB Atlas.

Once the containers are running, open the application:

Frontend: http://localhost:5555

Backend API: http://localhost:3000

To stop the containers:
```bash
docker compose down
```

### 4) Run without Docker

To run the frontend and backend independently, open two terminals from the project root directory.

**Backend**

```bash
cd backend
npm install
npm run start
```
The API will be available at: http://localhost:3000

**Frontend**

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```
Vite will display the local development URL, usually: http://localhost:5173

## Test Accounts

The provided test database contains predefined accounts with different roles and permissions, including ADMIN, MANAGER, and SELLER accounts.    
Use the following credentials to test the application's functionality:

ADMIN
- Email: admin@test.com
- Password: Superadmin@1

MANAGER
- Email: manager1@test.com
- Password: AAAaaa111@

SELLER (PREMIUM)
- Email: kodenko@test.com
- Password: BBBbbb222@

SELLER (BASIC)
- Email: olimp@test.com
- Password: AAAaaa111@

## Postman
The repository includes a Postman collection and environment for testing the backend API (folder postman in the project root).

Import both files into Postman and select the imported environment before sending requests.

Recommended testing flow:
1. **Authentication** – registration, login, refresh token, logout, password recovery.
2. **Users** – retrieve and update profiles, manage users and account statuses.
3. **Brands and Models** – retrieve available brands and models, submit and process requests, create new brand/model.
4. **Advertisements** – create, retrieve, filter, update, and delete advertisements.
5. **Moderation** – test automatic profanity detection and advertisement blocking.
6. **Statistics** – retrieve advertisement statistics.

## Deployment

The application consists of separately deployed services:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas
- **File Storage:** Cloudinary