# Notes API (In-Memory) with User Authentication

A simple CRUD Notes API built with Node.js and Express, using in-memory storage and JWT-based user authentication.

## Features

- User registration and login (with bcrypt password hashing)
- JWT authentication for protected routes
- CRUD for notes (Create, Read, Update, Delete)
- Input validation with express-validator

## Auth Endpoints

| Method | Endpoint    | Description                                 |
|--------|-------------|---------------------------------------------|
| POST   | /register   | Register a new user (`username`, `password`)|
| POST   | /login      | Login and receive a JWT token               |

## Notes Endpoints (Protected)

| Method | Endpoint        | Description                                      |
|--------|----------------|--------------------------------------------------|
| POST   | /notes         | Create a note (expects `{ title, content }`)     |
| GET    | /notes         | Get all notes                                    |
| GET    | /notes/:id     | Get a single note by ID                          |
| PUT    | /notes/:id     | Update a note (title/content)                    |
| DELETE | /notes/:id     | Delete a note                                    |

## Usage

1. **Register:**  
   `POST /register`  
   Body:  
   ```json
   { "username": "alice", "password": "yourpassword" }
   ```

2. **Login:**  
   `POST /login`  
   Body:  
   ```json
   { "username": "alice", "password": "yourpassword" }
   ```
   Response:  
   ```json
   { "token": "..." }
   ```

3. **Use JWT for Notes Endpoints:**  
   Add header to all `/notes` requests:  
   ```
   Authorization: Bearer <token>
   ```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/)
- [npm](https://www.npmjs.com/)

### Installation

```bash
git clone https://github.com/YOUR_USERNAME/notes_api_crud.git
cd notes_api_crud
npm install
```

### Running the Server

```bash
node index.js
```

The API will be available at `http://localhost:3000`.

### Testing with Postman

See the endpoint table above.  
Send JSON bodies for POST/PUT requests, e.g.:

```json
{
  "title": "Sample Note",
  "content": "This is a note."
}
```

### Validation

- Both `title` and `content` are required for creating a note.
- `id` must be a positive integer for single note operations.

## License

MIT
