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

-- Calendar shares policies
CREATE POLICY "Users can view calendar shares" ON calendar_shares
    FOR SELECT USING (
        calendar_id IN (
            SELECT id FROM calendars WHERE user_id = auth.uid()
        ) OR
        user_id = auth.uid()
    );

CREATE POLICY "Users can share their calendars" ON calendar_shares
    FOR INSERT WITH CHECK (
        calendar_id IN (
            SELECT id FROM calendars WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update calendar shares" ON calendar_shares
    FOR UPDATE USING (
        calendar_id IN (
            SELECT id FROM calendars WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete calendar shares" ON calendar_shares
    FOR DELETE USING (
        calendar_id IN (
            SELECT id FROM calendars WHERE user_id = auth.uid()
        )
    );