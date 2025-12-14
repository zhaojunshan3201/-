# Design Document - Content Management Backend

## Overview

本设计文档描述辽河油田管理系统后端的内容管理和用户认证功能实现方案。系统基于 Express.js + MySQL + JWT 技术栈，提供 RESTful API 接口，支持用户认证、角色权限控制、业务数据管理和论坛功能。

## Architecture

```mermaid
graph TB
    subgraph Client
        FE[Frontend App]
    end
    
    subgraph Server
        API[Express API Server]
        MW[Middleware Layer]
        RT[Route Handlers]
        DB[(MySQL Database)]
    end
    
    FE -->|HTTP/JSON| API
    API --> MW
    MW -->|Auth Check| RT
    RT -->|SQL| DB
    
    subgraph Middleware
        CORS[CORS]
        JSON[JSON Parser]
        AUTH[JWT Auth]
        ADMIN[Admin Check]
    end
    
    subgraph Routes
        AUTH_RT[/api/auth]
        FORUM_RT[/api/forum]
        DATA_RT[/api/data]
        UPLOAD_RT[/api/upload]
    end
```

### 技术栈

- **Runtime**: Node.js + TypeScript
- **Framework**: Express.js
- **Database**: MySQL 8.0
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **File Upload**: multer
- **Database Driver**: mysql2/promise

## Components and Interfaces

### 1. Authentication Module (`/api/auth`)

```typescript
// POST /api/auth/login
interface LoginRequest {
  username: string;
  password: string;
}

interface LoginResponse {
  token: string;
  user: {
    id: number;
    username: string;
    role: 'user' | 'admin';
  };
}

// POST /api/auth/register (Admin only)
interface RegisterRequest {
  username: string;
  password: string;
  role?: 'user' | 'admin';
  phone?: string;
  group_name?: string;
}

// GET /api/auth/profile
interface ProfileResponse {
  user: {
    id: number;
    username: string;
    role: string;
  };
}
```

### 2. Data Management Module (`/api`)

```typescript
// Generic CRUD interfaces for all data types
interface ListResponse<T> {
  items: T[];
}

interface MutationResponse {
  message: string;
}

// Key Situations
interface KeySituation {
  id: number;
  name: string;
  category: string;
  date: string;
  publisher?: string;
  status?: string;
  details?: string;
}

// Problem Wells
interface ProblemWell {
  id: number;
  well_no: string;
  block?: string;
  date?: string;
  reason?: string;
  liquid?: number;
  oil?: number;
  advice?: string;
  predicted_gain?: number;
  normal_dynagraph_url?: string;
  current_dynagraph_url?: string;
}

// Production Indicators
interface ProductionIndicator {
  id: number;
  metric_date: string;
  name: string;
  value: number;
  extra?: Record<string, any>;
}

// Daily Reports
interface DailyReport {
  id: number;
  title: string;
  month?: string;
  file_url: string;
}
```

### 3. Forum Module (`/api/forum`)

```typescript
interface ForumPost {
  id: number;
  title: string;
  content: string;
  category: string;
  author_id: number;
  views: number;
  replies: number;
  summary: string;
  images: string[];
  is_pinned: boolean;
  status: 'published' | 'archived';
  created_at: string;
}

interface ForumReply {
  id: number;
  post_id: number;
  author_id: number;
  content: string;
  created_at: string;
}
```

### 4. Middleware

```typescript
// JWT Payload
interface JwtPayload {
  userId: number;
  username: string;
  role: string;
}

// Auth User (attached to request)
interface AuthUser {
  id: number;
  username: string;
  role: string;
}
```

## Data Models

### Database Schema

```mermaid
erDiagram
    users {
        int id PK
        varchar username UK
        varchar password_hash
        enum role
        varchar phone
        varchar group_name
        timestamp created_at
        timestamp updated_at
    }
    
    forum_posts {
        int id PK
        varchar title
        text content
        varchar category
        int author_id FK
        int views
        int replies
        varchar summary
        json images
        tinyint is_pinned
        enum status
        timestamp created_at
        timestamp updated_at
    }
    
    forum_replies {
        int id PK
        int post_id FK
        int author_id FK
        text content
        timestamp created_at
    }
    
    key_situations {
        int id PK
        varchar name
        varchar category
        date date
        varchar publisher
        varchar status
        text details
        timestamp created_at
        timestamp updated_at
    }
    
    problem_wells {
        int id PK
        varchar well_no
        varchar block
        date date
        varchar reason
        decimal liquid
        decimal oil
        varchar advice
        decimal predicted_gain
        varchar normal_dynagraph_url
        varchar current_dynagraph_url
        timestamp created_at
        timestamp updated_at
    }
    
    daily_reports {
        int id PK
        varchar title
        varchar month
        varchar file_url
        timestamp created_at
    }
    
    production_indicators {
        int id PK
        date metric_date
        varchar name
        decimal value
        json extra
        timestamp created_at
    }
    
    users ||--o{ forum_posts : "authors"
    users ||--o{ forum_replies : "authors"
    forum_posts ||--o{ forum_replies : "has"
```



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid Login Returns Token and User Info
*For any* valid username and password combination in the database, calling the login endpoint SHALL return a response containing a valid JWT token and user object with id, username, and role fields.
**Validates: Requirements 1.1**

### Property 2: Invalid Credentials Rejection
*For any* login request with empty username, empty password, non-existent username, or incorrect password, the System SHALL return an appropriate error (400 for empty fields, 401 for wrong credentials) with a descriptive message.
**Validates: Requirements 1.2, 1.3**

### Property 3: JWT Token Validation
*For any* valid JWT token, protected endpoints SHALL accept the request and attach user info to the request context. *For any* invalid or expired token, protected endpoints SHALL reject with 401 status.
**Validates: Requirements 1.4, 1.5**

### Property 4: Admin-Only Operations Authorization
*For any* mutation operation (create, update, delete) on protected resources (users, situations, problem wells, indicators, reports), requests from non-admin users SHALL be rejected with 403 status.
**Validates: Requirements 2.3, 4.5, 5.5, 6.5, 7.5**

### Property 5: User Registration Uniqueness
*For any* username that already exists in the database, attempting to register a new user with that username SHALL return a 409 conflict error.
**Validates: Requirements 2.2**

### Property 6: Role Validation
*For any* registration request with a role value other than 'user' or 'admin', the System SHALL return a 400 error with message "角色非法".
**Validates: Requirements 2.4**

### Property 7: CRUD List Ordering
*For any* list request on data resources (situations, problem wells, indicators, reports), the System SHALL return items ordered by date/created_at descending.
**Validates: Requirements 4.1, 5.1, 6.1, 7.1**

### Property 8: CRUD Create Persistence
*For any* valid create request on data resources, the System SHALL persist the record and it SHALL be retrievable in subsequent list requests.
**Validates: Requirements 4.2, 5.2, 6.2, 7.2**

### Property 9: CRUD Update Persistence
*For any* valid update request on an existing record, the System SHALL persist all field changes and they SHALL be reflected in subsequent reads.
**Validates: Requirements 4.3, 5.3, 6.3, 7.3**

### Property 10: CRUD Delete Removal
*For any* valid delete request on an existing record, the System SHALL remove the record and it SHALL NOT appear in subsequent list requests.
**Validates: Requirements 4.4, 5.4, 6.4, 7.4**

### Property 11: Forum Post Response Structure
*For any* forum posts list request, each returned post SHALL contain all required fields: id, title, category, author_id, views, replies, summary, images, and created_at.
**Validates: Requirements 8.1**

### Property 12: Forum Post Summary Generation
*For any* new post creation with valid title and content, the System SHALL generate a summary from the first 200 characters of content.
**Validates: Requirements 8.2**

### Property 13: Forum Reply Count Increment
*For any* successful reply to a post, the post's reply count SHALL increase by exactly 1.
**Validates: Requirements 8.4**

### Property 14: File Upload Uniqueness
*For any* file upload, the System SHALL generate a unique filename and return a valid public URL path.
**Validates: Requirements 9.1**

### Property 15: Password Hashing
*For any* newly registered user, the stored password_hash SHALL be a valid bcrypt hash (starting with "$2a$" or "$2b$") and SHALL NOT equal the plaintext password.
**Validates: Requirements 11.1**

## Error Handling

### HTTP Status Codes

| Status | Usage |
|--------|-------|
| 200 | Successful GET, PATCH, DELETE |
| 201 | Successful POST (resource created) |
| 400 | Validation error, missing required fields |
| 401 | Authentication failed, invalid/expired token |
| 403 | Authorization failed, insufficient permissions |
| 404 | Resource not found |
| 409 | Conflict (duplicate username) |
| 500 | Internal server error |

### Error Response Format

```typescript
interface ErrorResponse {
  message: string;
}
```

### Error Handling Strategy

1. **Input Validation**: Check required fields before database operations
2. **Authentication Errors**: Return 401 with generic message to prevent user enumeration
3. **Authorization Errors**: Return 403 with clear permission message
4. **Database Errors**: Log internally, return 500 without exposing details
5. **Not Found**: Return 404 when resource doesn't exist

## Testing Strategy

### Unit Testing

使用 Jest 作为测试框架，测试以下内容：

1. **Middleware Tests**
   - JWT token parsing and validation
   - Admin role checking
   - Error handling for missing/invalid tokens

2. **Route Handler Tests**
   - Input validation logic
   - Response format verification
   - Error response codes

3. **Utility Tests**
   - Password hashing and comparison
   - Summary generation

### Property-Based Testing

使用 fast-check 库进行属性测试，验证系统的正确性属性：

1. **Authentication Properties**
   - Valid credentials always return token
   - Invalid credentials always rejected
   - Token validation is consistent

2. **Authorization Properties**
   - Admin operations require admin role
   - Non-admin users always get 403

3. **CRUD Properties**
   - Create operations persist data
   - Update operations modify data
   - Delete operations remove data
   - List operations return correct order

4. **Data Integrity Properties**
   - Passwords are always hashed
   - Usernames are unique
   - Reply counts are accurate

### Test Configuration

```typescript
// jest.config.js
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/*.test.ts', '**/*.property.test.ts'],
  setupFilesAfterEnv: ['./tests/setup.ts'],
};
```

### Property Test Annotation Format

每个属性测试必须包含以下注释格式：
```typescript
/**
 * **Feature: content-management-backend, Property {number}: {property_text}**
 * **Validates: Requirements X.Y**
 */
```
