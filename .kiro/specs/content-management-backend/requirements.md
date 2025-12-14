# Requirements Document

## Introduction

本文档定义了辽河油田管理系统的内容管理和登录后端功能需求。系统需要提供完整的用户认证机制、基于角色的访问控制，以及对各类业务数据（重点情况、问题井、生产指标、报表、论坛帖子）的增删改查管理能力。后端基于 Express + MySQL + JWT 技术栈实现。

## Glossary

- **System**: 辽河油田管理系统后端服务
- **User**: 系统的普通用户，具有基本的数据查看和论坛发帖权限
- **Admin**: 系统管理员，具有完整的数据管理权限
- **JWT**: JSON Web Token，用于用户身份验证的令牌
- **Content**: 系统中的业务数据，包括重点情况、问题井、生产指标、报表等
- **Forum Post**: 论坛帖子，用户可发布的技术交流内容
- **Authentication**: 用户身份验证过程
- **Authorization**: 用户权限验证过程

## Requirements

### Requirement 1

**User Story:** As a user, I want to log in to the system with my credentials, so that I can access protected features and data.

#### Acceptance Criteria

1. WHEN a user submits valid username and password THEN the System SHALL return a JWT token and user profile information
2. WHEN a user submits empty username or password THEN the System SHALL return a 400 error with message "用户名和密码必填"
3. WHEN a user submits incorrect username or password THEN the System SHALL return a 401 error with message "用户名或密码错误"
4. WHEN a user provides a valid JWT token in the Authorization header THEN the System SHALL allow access to protected endpoints
5. WHEN a user provides an expired or invalid JWT token THEN the System SHALL return a 401 error with message "Token无效或已过期"

### Requirement 2

**User Story:** As an admin, I want to register new users, so that I can manage system access.

#### Acceptance Criteria

1. WHEN an admin submits valid registration data THEN the System SHALL create a new user with the specified role
2. WHEN an admin attempts to register a user with an existing username THEN the System SHALL return a 409 error with message "用户名已存在"
3. WHEN a non-admin user attempts to register a new user THEN the System SHALL return a 403 error with message "需要管理员权限"
4. WHEN an admin submits registration data with invalid role THEN the System SHALL return a 400 error with message "角色非法"

### Requirement 3

**User Story:** As a user, I want to view my profile information, so that I can verify my account details.

#### Acceptance Criteria

1. WHEN an authenticated user requests their profile THEN the System SHALL return the user's id, username, and role
2. WHEN an unauthenticated user requests a profile THEN the System SHALL return a 401 error

### Requirement 4

**User Story:** As an admin, I want to manage key situations (重点情况), so that I can track important operational events.

#### Acceptance Criteria

1. WHEN any user requests the situations list THEN the System SHALL return all key situations ordered by date descending
2. WHEN an admin creates a new situation with valid data THEN the System SHALL insert the record and return success message
3. WHEN an admin updates an existing situation THEN the System SHALL modify the record and return success message
4. WHEN an admin deletes a situation THEN the System SHALL remove the record and return success message
5. WHEN a non-admin user attempts to create, update, or delete a situation THEN the System SHALL return a 403 error

### Requirement 5

**User Story:** As an admin, I want to manage problem wells (问题井), so that I can track wells requiring attention.

#### Acceptance Criteria

1. WHEN any user requests the problem wells list THEN the System SHALL return all problem wells ordered by date descending
2. WHEN an admin creates a new problem well with valid data THEN the System SHALL insert the record and return success message
3. WHEN an admin updates an existing problem well THEN the System SHALL modify the record and return success message
4. WHEN an admin deletes a problem well THEN the System SHALL remove the record and return success message
5. WHEN a non-admin user attempts to create, update, or delete a problem well THEN the System SHALL return a 403 error

### Requirement 6

**User Story:** As an admin, I want to manage production indicators (生产指标), so that I can track production metrics over time.

#### Acceptance Criteria

1. WHEN any user requests the production indicators list THEN the System SHALL return all indicators ordered by metric_date descending
2. WHEN an admin creates a new production indicator with valid data THEN the System SHALL insert the record with JSON-serialized extra field
3. WHEN an admin updates an existing production indicator THEN the System SHALL modify the record and return success message
4. WHEN an admin deletes a production indicator THEN the System SHALL remove the record and return success message
5. WHEN a non-admin user attempts to create, update, or delete a production indicator THEN the System SHALL return a 403 error

### Requirement 7

**User Story:** As an admin, I want to manage daily reports (报表), so that I can maintain documentation records.

#### Acceptance Criteria

1. WHEN any user requests the reports list THEN the System SHALL return all reports ordered by created_at descending
2. WHEN an admin creates a new report with valid data THEN the System SHALL insert the record and return success message
3. WHEN an admin updates an existing report THEN the System SHALL modify the record and return success message
4. WHEN an admin deletes a report THEN the System SHALL remove the record and return success message
5. WHEN a non-admin user attempts to create, update, or delete a report THEN the System SHALL return a 403 error

### Requirement 8

**User Story:** As a user, I want to participate in the forum, so that I can share and discuss technical topics.

#### Acceptance Criteria

1. WHEN any user requests the forum posts list THEN the System SHALL return posts with id, title, category, author_id, views, replies, summary, images, and created_at
2. WHEN an authenticated user creates a new post with title and content THEN the System SHALL insert the post with auto-generated summary
3. WHEN a user attempts to create a post without title or content THEN the System SHALL return a 400 error with message "标题和内容必填"
4. WHEN an authenticated user replies to a post THEN the System SHALL insert the reply and increment the post's reply count
5. WHEN a user attempts to reply without content THEN the System SHALL return a 400 error with message "内容必填"

### Requirement 9

**User Story:** As a user, I want to upload files, so that I can attach images and documents to my content.

#### Acceptance Criteria

1. WHEN an authenticated user uploads a file THEN the System SHALL save the file with a unique filename and return the public URL
2. WHEN a user attempts to upload without a file THEN the System SHALL return a 400 error with message "未收到文件"
3. WHEN an unauthenticated user attempts to upload a file THEN the System SHALL return a 401 error

### Requirement 10

**User Story:** As a system administrator, I want the system to auto-create a default admin account on startup, so that initial access is available.

#### Acceptance Criteria

1. WHEN the server starts and no admin user exists THEN the System SHALL create a default admin user with credentials from environment variables
2. WHEN the server starts and an admin user already exists THEN the System SHALL skip admin creation

### Requirement 11

**User Story:** As a developer, I want password security, so that user credentials are protected.

#### Acceptance Criteria

1. WHEN a user is registered THEN the System SHALL store the password as a bcrypt hash with cost factor 10
2. WHEN a user logs in THEN the System SHALL compare the provided password against the stored hash using bcrypt
