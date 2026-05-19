# Password Manager

A simple full-stack password manager project built with Node.js, Express, SQLite, HTML, CSS, and JavaScript. This project focuses on authentication, encrypted password storage, and basic password vault management.

## Features

- User registration
- User login
- Password hashing with bcrypt
- JWT-based authentication
- Encrypted password storage
- Add saved passwords
- View saved passwords
- Delete saved passwords
- Password generator
- Protected dashboard

## Tech Stack

- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- SQLite
- bcrypt
- JSON Web Tokens
- Node crypto module

## Project Structure

```text
Password-Manager/
│
├── server.js
├── package.json
├── .gitignore
│
├── database/
│   └── database.js
│
├── middleware/
│   └── authMiddleware.js
│
├── models/
│   ├── userModel.js
│   └── passwordModel.js
│
├── public/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── style.css
│   └── app.js
│
├── routes/
│   ├── authRoutes.js
│   └── passwordRoutes.js
│
└── utils/
    ├── encryption.js
    └── passwordGenerator.js
