# Requirements Document

## Introduction

本规范定义辽河油田管理系统的内容管理和用户认证后端功能。系统需要完善现有的用户管理、权限控制、内容审核和数据管理能力，为油田生产管理提供安全可靠的后端支撑。

## Glossary

- **System**: 辽河油田管理系统后端服务
- **User**: 系统注册用户，包含普通用户和管理员两种角色
- **Admin**: 具有管理权限的用户，可执行内容管理和用户管理操作
- **JWT**: JSON Web Token，用于用户身份验证的令牌
- **Content**: 系统中的各类数据，包括论坛帖子、重点情况、问题井、生产指标、报表等
- **Session**: 用户登录会话，通过JWT令牌维护

## Requirements

### Requirement 1

**User Story:** As a user, I want to register and login to the system, so that I can access protected features and maintain my identity.

#### Acceptance Criteria

1. WHEN a user submits valid username and password THEN the System SHALL authenticate the user and return a JWT token with user information
2. WHEN a user submits invalid credentials THEN the System SHALL return a 401 error with a descriptive message
3. WHEN a user provides an expired or invalid JWT token THEN the System SHALL reject the request with a 401 status
4. WHEN a user requests their profile with a valid token THEN the System SHALL return the user's id, username, and role
5. IF a login attempt fails more than 5 times within 15 minutes THEN the System SHALL temporarily lock the account for 15 minutes

### Requirement 2

**User Story:** As an admin, I want to manage user accounts, so that I can control system access and maintain user data.

#### Acceptance Criteria

1. WHEN an admin creates a new user with valid data THEN the System SHALL store the user with a hashed password and return success
2. WHEN an admin attempts to create a user with an existing username THEN the System SHALL return a 409 conflict error
3. WHEN an admin requests the user list THEN the System SHALL return paginated user data excluding password hashes
4. WHEN an admin updates a user's role or information THEN the System SHALL persist the changes and return success
5. WHEN an admin deletes a user THEN the System SHALL remove the user record and associated data
6. WHEN a non-admin user attempts user management operations THEN the System SHALL return a 403 forbidden error

### Requirement 3

**User Story:** As an admin, I want to manage forum content, so that I can moderate discussions and maintain content quality.

#### Acceptance Criteria

1. WHEN an admin requests all forum posts THEN the System SHALL return paginated posts with author information and statistics
2. WHEN an admin updates a post's status to archived THEN the System SHALL hide the post from public listing
3. WHEN an admin pins a post THEN the System SHALL mark the post as pinned and display it at the top of listings
4. WHEN an admin deletes a post THEN the System SHALL remove the post and all associated replies
5. WHEN an admin deletes a reply THEN the System SHALL remove the reply and decrement the post's reply count

### Requirement 4

**User Story:** As a user, I want to view and interact with forum posts, so that I can participate in technical discussions.

#### Acceptance Criteria

1. WHEN a user requests the post list THEN the System SHALL return published posts sorted by creation date with pinned posts first
2. WHEN a user views a specific post THEN the System SHALL increment the view count and return full post content with replies
3. WHEN an authenticated user creates a post THEN the System SHALL store the post with the user as author and return success
4. WHEN an authenticated user replies to a post THEN the System SHALL store the reply and increment the post's reply count
5. WHEN a user requests posts by category THEN the System SHALL return only posts matching the specified category

### Requirement 5

**User Story:** As an admin, I want to manage production data, so that I can maintain accurate operational records.

#### Acceptance Criteria

1. WHEN an admin creates a key situation record THEN the System SHALL validate required fields and store the record
2. WHEN an admin updates a problem well record THEN the System SHALL persist all field changes including optional dynagraph URLs
3. WHEN an admin creates a production indicator THEN the System SHALL store the metric with date, name, value, and optional extra data
4. WHEN an admin uploads a report file THEN the System SHALL store the file and create a report record with the file URL
5. WHEN an admin deletes any content record THEN the System SHALL remove the record and return success confirmation

### Requirement 6

**User Story:** As a system operator, I want the API to validate all inputs, so that data integrity is maintained.

#### Acceptance Criteria

1. WHEN a request contains missing required fields THEN the System SHALL return a 400 error with field-specific messages
2. WHEN a request contains invalid data types THEN the System SHALL return a 400 error describing the validation failure
3. WHEN a request references a non-existent resource THEN the System SHALL return a 404 not found error
4. WHEN a database operation fails THEN the System SHALL return a 500 error without exposing internal details
5. WHEN processing numeric fields THEN the System SHALL validate that values are within acceptable ranges

### Requirement 7

**User Story:** As a developer, I want consistent API responses, so that frontend integration is straightforward.

#### Acceptance Criteria

1. WHEN an API request succeeds THEN the System SHALL return a JSON response with appropriate data and a 2xx status code
2. WHEN an API request fails THEN the System SHALL return a JSON response with a message field describing the error
3. WHEN returning list data THEN the System SHALL include items array and pagination metadata
4. WHEN returning single resource data THEN the System SHALL include the resource object directly
5. WHEN a mutation operation succeeds THEN the System SHALL return a message field confirming the action

### Requirement 8

**User Story:** As a user, I want to change my password, so that I can maintain account security.

#### Acceptance Criteria

1. WHEN an authenticated user submits current password and new password THEN the System SHALL verify the current password and update to the new hashed password
2. WHEN the current password verification fails THEN the System SHALL return a 401 error without updating the password
3. WHEN the new password is shorter than 6 characters THEN the System SHALL return a 400 error with validation message
