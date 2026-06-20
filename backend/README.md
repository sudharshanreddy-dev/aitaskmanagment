# AI-Powered Task Management Backend API

An Express and TypeScript backend API equipped with Gemini AI for automated scheduling and smart task prioritization.

## Technology Stack
- **Runtime**: Node.js with TypeScript
- **Web Framework**: Express
- **Database**: PostgreSQL (Supabase) via Prisma ORM
- **Cache & Rate Limiting**: Upstash Redis (per-user global limits and custom AI endpoints limits)
- **AI Engine**: Google Gemini API (`gemini-1.5-flash`)
- **Email Delivery**: Resend

---

## Installation & Setup

### 1. Install Dependencies
Navigate to the `backend` directory and run:
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Fill in the configuration variables in `.env`:
* `DATABASE_URL`: Transaction pooler URL (Supabase port 6543)
* `DIRECT_URL`: Session pooler URL (Supabase port 5432)
* `JWT_SECRET`: A secure signing key of at least 32 characters
* `GEMINI_API_KEY`: Your Google Gemini API Key
* `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`: Upstash Redis connection details
* `RESEND_API_KEY` & `FROM_EMAIL`: Resend credentials for transactional emails

### 3. Database Migration & Client Generation
Push schema changes to your Supabase PostgreSQL instance and generate the Prisma client:
```bash
npm run db:migrate --name init
npm run db:generate
```

### 4. Running the Project
* **Development mode** (auto-reload via tsx):
  ```bash
  npm run dev
  ```
* **Build** the production assets:
  ```bash
  npm run build
  ```
* **Start** compiled production server:
  ```bash
  npm run start
  ```

---

## API Endpoints

### Health Check
* **`GET /health`**
  - **Description**: Verifies service status.
  - **Response (200)**:
    ```json
    {
      "status": "ok",
      "timestamp": "2026-06-20T12:00:00.000Z"
    }
    ```

---

### Authentication Module (`/api/auth`)

* **`POST /api/auth/register`**
  - **Description**: Registers a new user.
  - **Request Body**:
    ```json
    {
      "email": "user@example.com",
      "password": "securepassword123",
      "fullName": "John Doe"
    }
    ```
  - **Response (201)**:
    ```json
    {
      "user": {
        "id": "uuid-string",
        "email": "user@example.com",
        "fullName": "John Doe",
        "createdAt": "2026-06-20T12:00:00.000Z"
      },
      "token": "jwt-bearer-token"
    }
    ```

* **`POST /api/auth/login`**
  - **Description**: Authenticates a user and returns a token.
  - **Request Body**:
    ```json
    {
      "email": "user@example.com",
      "password": "securepassword123"
    }
    ```
  - **Response (200)**:
    ```json
    {
      "user": {
        "id": "uuid-string",
        "email": "user@example.com",
        "fullName": "John Doe",
        "createdAt": "2026-06-20T12:00:00.000Z"
      },
      "token": "jwt-bearer-token"
    }
    ```

* **`POST /api/auth/forgot-password`**
  - **Description**: Initiates the password recovery flow. Sends an email containing a secure token.
  - **Request Body**:
    ```json
    {
      "email": "user@example.com"
    }
    ```
  - **Response (200)**:
    ```json
    {
      "message": "If an account exists with this email, a reset link has been sent."
    }
    ```

* **`POST /api/auth/reset-password`**
  - **Description**: Validates the recovery token and sets a new password.
  - **Request Body**:
    ```json
    {
      "token": "raw-hex-token-from-email",
      "newPassword": "new-secure-password"
    }
    ```
  - **Response (200)**:
    ```json
    {
      "message": "Password reset successfully"
    }
    ```

* **`GET /api/auth/me`** *(Requires Auth)*
  - **Description**: Gets the current authenticated user's profile details.
  - **Headers**: `Authorization: Bearer <token>`
  - **Response (200)**:
    ```json
    {
      "user": {
        "id": "uuid-string",
        "email": "user@example.com",
        "fullName": "John Doe",
        "latestInsight": "Review your High priority tasks.",
        "createdAt": "2026-06-20T12:00:00.000Z",
        "updatedAt": "2026-06-20T12:05:00.000Z"
      }
    }
    ```

---

### Projects Module (`/api/projects`)

* **`GET /api/projects`** *(Requires Auth)*
  - **Description**: Returns all projects owned by the user, with completed/total tasks counts.
  - **Response (200)**:
    ```json
    {
      "projects": [
        {
          "id": "project-uuid-1",
          "name": "Work Tasks",
          "description": "Office assignments",
          "color": "#3B82F6",
          "taskCount": 5,
          "completedCount": 2,
          "createdAt": "2026-06-20T12:00:00.000Z",
          "updatedAt": "2026-06-20T12:00:00.000Z"
        }
      ]
    }
    ```

* **`POST /api/projects`** *(Requires Auth)*
  - **Description**: Creates a new project.
  - **Request Body**:
    ```json
    {
      "name": "Personal Growth",
      "description": "Self-learning goals",
      "color": "#10B981"
    }
    ```
  - **Response (201)**:
    ```json
    {
      "project": {
        "id": "project-uuid-2",
        "name": "Personal Growth",
        "description": "Self-learning goals",
        "color": "#10B981",
        "userId": "user-uuid",
        "createdAt": "2026-06-20T12:10:00.000Z",
        "updatedAt": "2026-06-20T12:10:00.000Z"
      }
    }
    ```

* **`GET /api/projects/:id`** *(Requires Auth)*
  - **Description**: Retrieves a single project detail with its tasks nested inside.
  - **Response (200)**:
    ```json
    {
      "project": {
        "id": "project-uuid-1",
        "name": "Work Tasks",
        "description": "Office assignments",
        "color": "#3B82F6",
        "userId": "user-uuid",
        "createdAt": "2026-06-20T12:00:00.000Z",
        "updatedAt": "2026-06-20T12:00:00.000Z",
        "tasks": [
          {
            "id": "task-uuid-1",
            "title": "Complete Q2 slides",
            "status": "PENDING",
            "priority": "HIGH"
          }
        ],
        "_count": {
          "tasks": 1
        }
      }
    }
    ```

* **`PUT /api/projects/:id`** *(Requires Auth)*
  - **Description**: Updates project information.
  - **Request Body**:
    ```json
    {
      "name": "Urgent Work Tasks",
      "color": "#EF4444"
    }
    ```
  - **Response (200)**:
    ```json
    {
      "project": {
        "id": "project-uuid-1",
        "name": "Urgent Work Tasks",
        "description": "Office assignments",
        "color": "#EF4444",
        "userId": "user-uuid",
        "createdAt": "2026-06-20T12:00:00.000Z",
        "updatedAt": "2026-06-20T12:20:00.000Z"
      }
    }
    ```

* **`DELETE /api/projects/:id`** *(Requires Auth)*
  - **Description**: Deletes a project. All tasks under this project are deleted (cascade).
  - **Response (200)**:
    ```json
    {
      "message": "Project deleted successfully"
    }
    ```

---

### Tasks Module (Project-Nested)

* **`GET /api/projects/:projectId/tasks`** *(Requires Auth)*
  - **Description**: Returns all tasks nested inside a project, sorted by AI priority, due date, and creation date.
  - **Query Params**: `status` (Optional: `"PENDING" | "IN_PROGRESS" | "COMPLETED"`)
  - **Response (200)**:
    ```json
    {
      "tasks": [
        {
          "id": "task-uuid-1",
          "title": "Write report",
          "description": "Weekly progress report",
          "dueDate": "2026-06-25T17:00:00.000Z",
          "priority": "HIGH",
          "status": "PENDING",
          "estimatedMinutes": 60,
          "aiPriorityScore": 8.5,
          "aiScheduledDate": "2026-06-21T09:00:00.000Z",
          "aiSuggestedTime": "2026-06-21T09:00:00.000Z - 2026-06-21T10:00:00.000Z",
          "projectId": "project-uuid-1",
          "userId": "user-uuid",
          "createdAt": "2026-06-20T12:00:00.000Z",
          "updatedAt": "2026-06-20T12:00:00.000Z"
        }
      ]
    }
    ```

* **`POST /api/projects/:projectId/tasks`** *(Requires Auth)*
  - **Description**: Creates a task under the specified project. Invalidates the AI recommendations cache.
  - **Request Body**:
    ```json
    {
      "title": "Code review",
      "description": "Review PR #45",
      "dueDate": "2026-06-22T10:00:00.000Z",
      "priority": "MEDIUM",
      "estimatedMinutes": 30
    }
    ```
  - **Response (201)**:
    ```json
    {
      "task": {
        "id": "task-uuid-2",
        "title": "Code review",
        "description": "Review PR #45",
        "dueDate": "2026-06-22T10:00:00.000Z",
        "priority": "MEDIUM",
        "status": "PENDING",
        "estimatedMinutes": 30,
        "projectId": "project-uuid-1",
        "userId": "user-uuid",
        "createdAt": "2026-06-20T12:30:00.000Z",
        "updatedAt": "2026-06-20T12:30:00.000Z"
      }
    }
    ```

---

### Standalone Tasks Module (`/api/tasks`)

* **`GET /api/tasks/:id`** *(Requires Auth)*
  - **Description**: Returns detailed information for a single task, including the parent project name.
  - **Response (200)**:
    ```json
    {
      "id": "task-uuid-1",
      "title": "Write report",
      "status": "PENDING",
      "project": {
        "id": "project-uuid-1",
        "name": "Work Tasks"
      }
    }
    ```

* **`PUT /api/tasks/:id`** *(Requires Auth)*
  - **Description**: Updates task specifications. Invalidates AI cache.
  - **Request Body**:
    ```json
    {
      "title": "Updated report title",
      "status": "IN_PROGRESS",
      "priority": "HIGH"
    }
    ```
  - **Response (200)**:
    ```json
    {
      "task": {
        "id": "task-uuid-1",
        "title": "Updated report title",
        "status": "IN_PROGRESS",
        "priority": "HIGH"
      }
    }
    ```

* **`PATCH /api/tasks/:id/complete`** *(Requires Auth)*
  - **Description**: Toggles completion status (`COMPLETED` or `PENDING`). Invalidates AI cache.
  - **Request Body**:
    ```json
    {
      "completed": true
    }
    ```
  - **Response (200)**:
    ```json
    {
      "task": {
        "id": "task-uuid-1",
        "status": "COMPLETED"
      }
    }
    ```

* **`DELETE /api/tasks/:id`** *(Requires Auth)*
  - **Description**: Deletes a task. Invalidates AI cache.
  - **Response (200)**:
    ```json
    {
      "message": "Task deleted successfully"
    }
    ```

---

### AI Recommendation Module (`/api/ai`)

* **`POST /api/ai/recommendations`** *(Requires Auth)*
  - **Description**: Generates AI recommendations and schedule arrangements. Runs on cached data (1 hour expiry) unless task lists change. Employs a strict rate limiter of **10 requests per minute** per user.
  - **Query Params**: `projectId` (Optional)
  - **Response (200)**:
    ```json
    {
      "priorityList": [
        {
          "taskId": "task-uuid-1",
          "priorityScore": 9.5,
          "reason": "Due tomorrow and estimated at 60 mins."
        }
      ],
      "schedule": [
        {
          "taskId": "task-uuid-1",
          "suggestedStart": "2026-06-21T09:00:00.000Z",
          "suggestedEnd": "2026-06-21T10:00:00.000Z"
        }
      ],
      "insight": "Focus on high-leverage work in the morning. Your workload has high urgency tasks.",
      "cached": false,
      "rateLimitRemaining": 9
    }
    ```

---

### User Settings Module (`/api/profile`)

* **`PUT /api/profile`** *(Requires Auth)*
  - **Description**: Updates profile variables (email/fullname).
  - **Request Body**:
    ```json
    {
      "fullName": "Jane Doe",
      "email": "jane@example.com"
    }
    ```
  - **Response (200)**:
    ```json
    {
      "user": {
        "id": "user-uuid",
        "email": "jane@example.com",
        "fullName": "Jane Doe",
        "updatedAt": "2026-06-20T12:45:00.000Z"
      }
    }
    ```

* **`PUT /api/profile/password`** *(Requires Auth)*
  - **Description**: Updates the password.
  - **Request Body**:
    ```json
    {
      "currentPassword": "oldsecurepassword123",
      "newPassword": "brandnewpassword987"
    }
    ```
  - **Response (200)**:
    ```json
    {
      "message": "Password changed successfully"
    }
    ```

---

### Dashboard Module (`/api/dashboard`)

* **`GET /api/dashboard`** *(Requires Auth)*
  - **Description**: Provides aggregated statistics.
  - **Response (200)**:
    ```json
    {
      "totalProjects": 3,
      "totalTasks": 12,
      "completedTasks": 4,
      "overdueTasks": 1,
      "pendingTasks": 8,
      "completionRate": 33,
      "latestInsight": "Focus on high-leverage work in the morning. Your workload has high urgency tasks."
    }
    ```
