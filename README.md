Here’s an updated `README.md` section to reflect your new features: **filters, pagination, sorting, validation, and error handling** for both Notes and Tasks.

You can copy and paste this into your `README.md`, replacing or updating the relevant sections.

---

```markdown
# Notes & Tasks API (with MongoDB, JWT Auth, Validation, Filters, Pagination, Sorting)

A full-featured API for managing notes and tasks, with user authentication, MongoDB storage, validation, filtering, pagination, and sorting.

---

## Features

- User registration and login (with bcrypt password hashing)
- JWT authentication for protected routes
- CRUD for notes and tasks (Create, Read, Update, Delete)
- Input validation with express-validator
- Filtering, pagination, and sorting for listing endpoints
- Error handling for invalid input and server errors

---

## Endpoints

### Auth

| Method | Endpoint    | Description                                 |
|--------|-------------|---------------------------------------------|
| POST   | /register   | Register a new user (`username`, `password`)|
| POST   | /login      | Login and receive a JWT token               |

### Notes (Protected)

| Method | Endpoint        | Description                                      |
|--------|----------------|--------------------------------------------------|
| POST   | /notes         | Create a note (`title`, `content`)               |
| GET    | /notes         | Get all notes (with filters, pagination, sorting)|
| GET    | /notes/:id     | Get a single note by ID                          |
| PUT    | /notes/:id     | Update a note                                    |
| DELETE | /notes/:id     | Delete a note                                    |

### Tasks (Protected)

| Method | Endpoint        | Description                                      |
|--------|----------------|--------------------------------------------------|
| POST   | /tasks         | Create a task (`title`, `description`)           |
| GET    | /tasks         | Get all tasks (with filters, pagination, sorting)|
| GET    | /tasks/:id     | Get a single task by ID                          |
| PUT    | /tasks/:id     | Update a task                                    |
| DELETE | /tasks/:id     | Delete a task                                    |

---

## Listing: Filters, Pagination, Sorting

### Query Parameters (for `/notes` and `/tasks`)

- `title` — Filter by title (partial match, case-insensitive)
- `completed` — (tasks only) Filter by completion status (`true` or `false`)
- `limit` — Number of results per page (default: 10, max: 100)
- `skip` — Number of results to skip (for pagination)
- `sort` — Sort by field and order, e.g. `sort=createdAt:desc` or `sort=title:asc`

**Examples:**
- `/notes?title=meeting&limit=5&skip=10&sort=title:desc`
- `/tasks?completed=true&sort=createdAt:desc`

---

## Validation & Error Handling

- All create/update endpoints validate required fields (e.g., `title` for tasks/notes).
- Pagination and sorting parameters are validated.
- On validation error, response is:
  ```json
  {
    "errors": [
      { "msg": "Title is required", "param": "title", ... }
    ]
  }
  ```
- On server error, response is:
  ```json
  { "error": "Something went wrong!" }
  ```

---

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

3. **Use JWT for Notes/Tasks Endpoints:**  
   Add header to all `/notes` and `/tasks` requests:  
   ```
   Authorization: Bearer <token>
   ```

---


## License

MIT
```