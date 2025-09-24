# Notes API (In-Memory)

A simple CRUD Notes API built with Node.js and Express, using in-memory storage.

## Features

- Create, Read, Update, Delete notes
- Input validation with express-validator
- Error handling for invalid input and missing resources

## Endpoints

| Method | Endpoint        | Description                                      |
|--------|----------------|--------------------------------------------------|
| POST   | /notes         | Create a note (expects `{ title, content }`)     |
| GET    | /notes         | Get all notes                                    |
| GET    | /notes/:id     | Get a single note by ID                          |
| PUT    | /notes/:id     | Update a note (title/content)                    |
| DELETE | /notes/:id     | Delete a note                                    |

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
