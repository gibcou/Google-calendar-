## 1. Architecture design

```mermaid
graph TD
    A[User Browser] --> B[React Frontend Application]
    B --> C[Supabase SDK]
    C --> D[Supabase Authentication]
    C --> E[Supabase Database]
    C --> F[Supabase Storage]

    subgraph "Frontend Layer"
        B
    end

    subgraph "Service Layer (Provided by Supabase)"
        D
        E
        F
    end
```

## 2. Technology Description
- Frontend: React@18 + tailwindcss@3 + vite
- Initialization Tool: vite-init
- Backend: Supabase (Authentication, PostgreSQL Database, Storage)
- Date/Time Management: date-fns, react-calendar
- State Management: React Context API
- UI Components: Headless UI, Heroicons

## 3. Route definitions
| Route | Purpose |
|-------|---------|
| / | Calendar View Page - Main calendar interface |
| /login | Login page - User authentication |
| /register | Registration page - New user signup |
| /event/:id | Event Management Page - Create/edit events |
| /settings | Settings Page - User preferences |
| /share/:calendarId | Share Calendar Page - Calendar sharing |
| /calendar/:view | Calendar View Page with specific view mode (month/week/day/year) |

## 4. API definitions

### 4.1 Core API

User authentication related
```
POST /api/auth/login
```

Request:
| Param Name| Param Type  | isRequired  | Description |
|-----------|-------------|-------------|-------------|
| email     | string      | true        | User email address |
| password  | string      | true        | User password |

Response:
| Param Name| Param Type  | Description |
|-----------|-------------|-------------|
| user      | object      | User object with id, email, name |
| session   | object      | Authentication session token |

Event management related
```
POST /api/events
GET /api/events
PUT /api/events/:id
DELETE /api/events/:id
```

Event Creation Request:
| Param Name| Param Type  | isRequired  | Description |
|-----------|-------------|-------------|-------------|
| title     | string      | true        | Event title |
| description| string     | false       | Event description |
| start_time| timestamp   | true        | Event start time |
| end_time  | timestamp   | true        | Event end time |
| location  | string      | false       | Event location |
| is_recurring| boolean   | false       | Whether event repeats |
| recurrence_rule| string  | false       | Recurrence pattern |
| reminder_minutes| array  | false       | Reminder times in minutes |
| calendar_id| string     | true        | Associated calendar ID |

## 5. Server architecture diagram
Not applicable - Using Supabase as Backend-as-a-Service

## 6. Data model

### 6.1 Data model definition
```mermaid
erDiagram
    USERS ||--o{ CALENDARS : owns
    USERS ||--o{ EVENTS : creates
    CALENDARS ||--o{ EVENTS : contains
    CALENDARS ||--o{ CALENDAR_SHARES : shared_with
    USERS ||--o{ CALENDAR_SHARES : has_access

    USERS {
        uuid id PK
        string email UK
        string password_hash
        string name
        timestamp created_at
        timestamp updated_at
    }
    
    CALENDARS {
        uuid id PK
        uuid user_id FK
        string name
        string color
        boolean is_default
        timestamp created_at
        timestamp updated_at
    }
    
    EVENTS {
        uuid id PK
        uuid calendar_id FK
        uuid user_id FK
        string title
        text description
        timestamp start_time
        timestamp end_time
        string location
        boolean is_recurring
        string recurrence_rule
        array reminder_minutes
        timestamp created_at
        timestamp updated_at
    }
    
    CALENDAR_SHARES {
        uuid id PK
        uuid calendar_id FK
        uuid user_id FK
        string permission_level
        timestamp created_at
    }
```

### 6.2 Data Definition Language

Users Table (users)
```sql
-- create table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create index
CREATE INDEX idx_users_email ON users(email);
```

Calendars Table (calendars)
```sql
-- create table
CREATE TABLE calendars (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    color VARCHAR(7) DEFAULT '#4285F4',
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create index
CREATE INDEX idx_calendars_user_id ON calendars(user_id);
```

Events Table (events)
```sql
-- create table
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    calendar_id UUID NOT NULL REFERENCES calendars(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    location VARCHAR(255),
    is_recurring BOOLEAN DEFAULT false,
    recurrence_rule VARCHAR(100),
    reminder_minutes INTEGER[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create index
CREATE INDEX idx_events_calendar_id ON events(calendar_id);
CREATE INDEX idx_events_user_id ON events(user_id);
CREATE INDEX idx_events_start_time ON events(start_time);
CREATE INDEX idx_events_end_time ON events(end_time);
```

Calendar Shares Table (calendar_shares)
```sql
-- create table
CREATE TABLE calendar_shares (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    calendar_id UUID NOT NULL REFERENCES calendars(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    permission_level VARCHAR(20) NOT NULL CHECK (permission_level IN ('view', 'edit')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(calendar_id, user_id)
);

-- create index
CREATE INDEX idx_calendar_shares_calendar_id ON calendar_shares(calendar_id);
CREATE INDEX idx_calendar_shares_user_id ON calendar_shares(user_id);
```

Supabase Row Level Security (RLS) Policies
```sql
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendars ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_shares ENABLE ROW LEVEL SECURITY;

-- Grant permissions
GRANT SELECT ON users TO anon;
GRANT ALL PRIVILEGES ON users TO authenticated;
GRANT SELECT ON calendars TO anon;
GRANT ALL PRIVILEGES ON calendars TO authenticated;
GRANT SELECT ON events TO anon;
GRANT ALL PRIVILEGES ON events TO authenticated;
GRANT SELECT ON calendar_shares TO anon;
GRANT ALL PRIVILEGES ON calendar_shares TO authenticated;

-- Calendar policies
CREATE POLICY "Users can view their own calendars" ON calendars
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own calendars" ON calendars
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own calendars" ON calendars
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own calendars" ON calendars
    FOR DELETE USING (auth.uid() = user_id);

-- Event policies
CREATE POLICY "Users can view events from their calendars" ON events
    FOR SELECT USING (
        calendar_id IN (
            SELECT id FROM calendars WHERE user_id = auth.uid()
        ) OR
        calendar_id IN (
            SELECT calendar_id FROM calendar_shares WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert events in their calendars" ON events
    FOR INSERT WITH CHECK (
        calendar_id IN (
            SELECT id FROM calendars WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update events in their calendars" ON events
    FOR UPDATE USING (
        calendar_id IN (
            SELECT id FROM calendars WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete events in their calendars" ON events
    FOR DELETE USING (
        calendar_id IN (
            SELECT id FROM calendars WHERE user_id = auth.uid()
        )
    );
```