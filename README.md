
# 🚗 Rent-Vehicles-Server

A robust, role-based, Vehicle Rental Service System's backend API's built with Node.js, Express, TypeScript, and PostgreSQL. Heere we get features like real-time on-demand vehicle rent booking according to need, user profile management, booking status management, rent fare calculations, secure processing of information, and robust data integrity.  
  
🔗 **Live API Base URL:**   
[Live link of the backend server base URL click here..!](https://rent-vehicle-server.vercel.app/)

---

## 🌟 Key Features
- User Authentication with JWT
- Secure password hashing  
- Role-based Authorization (Admin & Customer)  
- Vehicle Management  
- Booking Management  
- PostgreSQL Database Integration  
- Automatic Vehicle Availability Update  
- Protected Routes using auth middleware  
- Error Handling 
- Modular clean architecture  
- RESTful API Design  
- Fully working version of backend deployed on vercel  
---

## 🛠️ Technology Stack

* **Runtime Environment:** Node.js
* **Framework:** Express.js
* **Language:** TypeScript
* **Database:** PostgreSQL (`pg` pool)
* **Authentication & Security:** JSON Web Tokens (JWT), BcryptJS
* **Development Tools:** TSX (TypeScript Execute Watcher), TSC Compiler

---

## ⚙️ Local Setup Instructions

Follow these steps to get your local environment configured and running smoothly:

**1. Clone the Repository**
Open bash terminal and run this following commands.
```bash
git clone https://github.com/Apurbo7t3/Rent-Vehicle-Server.git
cd Rent-Vehicle-Server
 ```
**2. Install Dependencies**
After moving to the directory run the following command to  install all the dependencies.
```bash
npm install
 ```  
 **3. Create Environment Variables**
Create a `.env` file in the root directory of the project and inside in the `.env` file create the following two variable.

    DATABASE_URL=your_postgresql_connection_string
    JWT_SECRET=your_secret_key
  
 **4.Run Development Server**
 For running the project locally run the following command in the terminal
 ```bash
 npm run dev
 ```  
 **5.Build Project**
 For building production deploy ready project run the following command below
 ```bash
 npm run build
 ```

## 📖 API Documentations

### 🔐 Authentication

-   `POST /api/v1/auth/signup` - Register a new account (With name,email,phone,role,password of minimum length of 6).
    
-   `POST /api/v1/auth/login` - Login returning a Bearer < jwt token >.
    
### **👥 User Management**

-   `GET /api/v1/users` _( Admin)_ - Only admin can see all the list of information of user.
    
-   `PUT /api/v1/users/:userId` _(Admin/Customer)_ - Admin can update any user's role or details. Customer can update own profile only.
    
-   `DELETE /api/v1/users/:userId` _(Admin)_ - admin can delete a user (only if no active bookings exist).


### 🚘 Vehicles Management

-   `POST /api/v1/vehicles` _(Admin)_ - Create and add a new vehicle to the system.
    
-   `GET /api/v1/vehicles` _(Public)_ - View all vehicles and their details.
    
-   `PUT /api/v1/vehicles/:id` _(Admin)_ - Dynamically update a vehicle profile details.
    
-   `DELETE /api/v1/vehicles/:id` _(Admin)_ - Removes vehicle safely from the system.
    

### 📅 Bookings

-   `POST /api/v1/bookings` _(Customer, Admin)_ - Book a vehicle by seeing their price need start and ending date information.
    
-   `GET /api/v1/bookings` _(Admin/Customer)_ - Role-based booking viewer. Admins see everything; customers see only their own bookings.
    
-   `PUT /api/v1/bookings/:bookingId` _(Admin/Customer)_ - admin can modify any booking to **returned** state. Customers can **cancel** their booking prior to their booking start date.  

## 📄 License
This project is open-source software licensed under the ISC License.
