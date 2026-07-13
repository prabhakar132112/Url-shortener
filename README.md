# 🔗 Snip — Full-Stack URL Shortener

A modern, full-stack URL shortening application built with **Node.js**, **Express**, **SQLite**, and **Vanilla JavaScript**. The application provides fast URL shortening, custom short codes, redirect handling, click analytics, and link management through a clean, responsive interface.

Designed as a lightweight portfolio project, Snip demonstrates REST API development, database integration, and frontend-backend communication without relying on frontend frameworks.

---

## ✨ Features

* 🔗 Shorten long URLs instantly
* 🎯 Create custom short codes
* 🚀 Automatic redirection using short links
* 📊 Track click counts for every URL
* 🗑️ Delete shortened links
* 📅 Store creation timestamps
* 💾 SQLite database with automatic schema creation
* 📱 Responsive, modern user interface
* ⚡ Single Express server serves both the frontend and backend

---

## 🛠️ Tech Stack

| Layer         | Technology                      |
| ------------- | ------------------------------- |
| Frontend      | HTML5, CSS3, Vanilla JavaScript |
| Backend       | Node.js, Express.js             |
| Database      | SQLite (`better-sqlite3`)       |
| ID Generation | Nano ID                         |

---

## 📁 Project Structure

```text
url-shortener/
├── backend/
│   ├── server.js          # Express server and API routes
│   ├── db.js              # SQLite connection and schema initialization
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── index.html         # User interface
    ├── style.css          # Application styling
    └── script.js          # Frontend logic and API communication
```

The Express server hosts both the REST API and the frontend, allowing the entire application to run from a single server instance.

---

## 🚀 API Endpoints

### Create a Short URL

```http
POST /api/shorten
```

**Request Body**

```json
{
  "url": "https://example.com",
  "customCode": "my-link"
}
```

**Description**

* Validates the submitted URL.
* Generates a unique 7-character code using Nano ID.
* Accepts an optional custom short code.
* Stores the URL in the SQLite database.
* Returns the generated short URL.

---

### Redirect

```http
GET /:code
```

Redirects the user to the original URL while automatically:

* Incrementing the click count
* Updating the last accessed timestamp

---

### Get All URLs

```http
GET /api/urls
```

Returns all shortened URLs ordered by newest first.

---

### Get URL Statistics

```http
GET /api/stats/:code
```

Returns analytics for a specific shortened URL.

---

### Delete URL

```http
DELETE /api/urls/:code
```

Deletes a shortened URL from the database.

---

## 🗄️ Database Schema

```sql
CREATE TABLE urls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    original_url TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    clicks INTEGER NOT NULL DEFAULT 0,
    last_clicked TEXT
);
```

---

## ⚙️ Installation

### Prerequisites

* Node.js 18 or later
* npm

SQLite is bundled through `better-sqlite3`, so no separate SQLite installation is required.

### Clone the Repository

```bash
git clone https://github.com/<your-username>/url-shortener.git
cd url-shortener/backend
```

### Install Dependencies

```bash
npm install
```

### Configure Environment Variables

Copy the example environment file:

**Linux/macOS**

```bash
cp .env.example .env
```

**Windows Command Prompt**

```cmd
copy .env.example .env
```

Update the values inside `.env` if needed.

### Start the Application

```bash
npm start
```

Open your browser and visit:

```text
http://localhost:3000
```

---

## 💻 Development Mode

Run the server with automatic restart during development:

```bash
npm run dev
```

---

## 📖 Usage

1. Enter a valid URL.
2. (Optional) Specify a custom short code.
3. Click **Shorten**.
4. Receive a shortened URL.
5. Open the generated link to be redirected.
6. Monitor click statistics from the dashboard.
7. Delete links whenever needed.

---

## 📸 Screenshots

Add screenshots of your application here.

```
assets/
├── home.png
├── dashboard.png
└── stats.png
```

Example:

```markdown
![Home Page](assets/home.png)
```

---

## 🌟 Future Improvements

* User authentication
* QR code generation
* URL expiration dates
* Password-protected links
* Rate limiting
* Custom domains
* Analytics dashboard with charts
* Docker support
* PostgreSQL/MySQL support
* Link search and filtering

---

## 🚀 Production Considerations

Before deploying to production, consider implementing:

* Configure `BASE_URL` with your production domain.
* Enable HTTPS.
* Add API rate limiting.
* Implement authentication and authorization.
* Replace SQLite with PostgreSQL or MySQL for higher concurrency.
* Add request logging and monitoring.
* Configure automated backups.
* Secure environment variables.
* Deploy behind a reverse proxy such as Nginx.

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push your branch.
5. Open a Pull Request.

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**Prabhakar Reddy**

* GitHub: https://github.com/prabhakar132112
* LinkedIn: *(Add your LinkedIn profile here)*

If you found this project helpful, consider giving it a ⭐ on GitHub.
