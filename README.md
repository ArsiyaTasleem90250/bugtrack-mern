# BugTrack

BugTrack is a MERN stack application for reporting, tracking and managing software bugs throughout their resolution lifecycle.

## Features

- Dashboard with real-time issue statistics
- Create, view, update and delete bug reports
- Priority, severity and status management
- Developer assignment
- Search, filtering and sorting
- Input validation and error handling
- Responsive user interface

## Technology Stack

- Frontend: React.js, Vite, Axios, Lucide React
- Backend: Node.js, Express.js
- Database: MongoDB Atlas, Mongoose
- Testing: Node.js Test Runner
- Development Tool: Code0

## Architecture

React Frontend -> Express REST API -> Mongoose -> MongoDB

The backend follows a modular architecture with separate models,
controllers, routes, database configuration and error middleware.

## Installation

Clone the repository and install the dependencies.

Backend:

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` as a reference.
Provide a valid MongoDB connection string.

```bash
npm run dev
```

Frontend:

```bash
cd client
npm install
npm run dev
```

Application: http://localhost:5173

Backend: http://localhost:5000

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Health check |
| GET | /api/bugs | Retrieve bugs |
| GET | /api/bugs/:id | Retrieve a specific bug |
| POST | /api/bugs | Create a bug |
| PATCH | /api/bugs/:id | Update a bug |
| DELETE | /api/bugs/:id | Delete a bug |

## Testing

The backend must be running before executing the integration tests.

```bash
cd server
npm test
```

### Test Results

- 13 individual API test cases passed.
- 14 total reported tests passed, including the parent test.
- Zero failed tests.
- Frontend production build completed successfully.
- ESLint completed without errors.

Testing covers CRUD operations, search, filtering,
input validation, invalid IDs and deleted records.

## Code0 Development Experience

| Activity | Code0 contribution | Independent verification and outcome |
|----------|--------------------|--------------------------------------|
| Database integration | Generated MongoDB connection logic | Verified successful Atlas connection and backend startup |
| Schema design | Generated the Mongoose model and field validations | Verified model exports and validated records through API tests |
| API development | Generated controllers and Express routes | Executed CRUD, search, filter and validation tests |
| Error handling | Generated centralized error middleware | Reviewed backend errors and corrected model integration |
| Frontend development | Generated React components and API integration | Verified production build and ESLint |

Code0-generated implementations were reviewed and refined
during development. The application was tested against a
real MongoDB database rather than mock data.

## Known Limitations

- Authentication and role-based access are not implemented.
- Pagination is not currently available.
- MongoDB Atlas connectivity depends on network access configuration.
- Automated browser-level UI testing is not included.

## Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Create Bug
![Create Bug](screenshots/create-bug.png)

### Bug Details
![Bug Details](screenshots/bug-details.png)

### Automated Test Results
![Test Results](screenshots/test-results.png)

### Code0 Development Usage
![Code0 Usage](screenshots/code0-usage.png)

## Author

Mulla Arsiya Tasleem