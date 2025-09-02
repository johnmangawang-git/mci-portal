-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create tables
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  location TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'contributor', 'viewer')),
  department_id UUID REFERENCES departments(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('company-news', 'team-updates', 'events', 'resources')),
  pinned BOOLEAN DEFAULT false,
  author_id UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('company', 'hr', 'facilities', 'it')),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'high', 'urgent')),
  author_id UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE NOT NULL,
  location TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('company', 'team', 'community', 'training')),
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE chat_channels (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('public', 'private', 'direct')),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  channel_id UUID NOT NULL REFERENCES chat_channels(id),
  user_id UUID NOT NULL REFERENCES users(id),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE channel_members (
  channel_id UUID NOT NULL REFERENCES chat_channels(id),
  user_id UUID NOT NULL REFERENCES users(id),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (channel_id, user_id)
);

-- Enable Row Level Security
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE channel_members ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY select_departments ON departments FOR SELECT USING (true);
CREATE POLICY insert_departments ON departments FOR INSERT WITH CHECK (true);
CREATE POLICY update_departments ON departments FOR UPDATE USING (true);
CREATE POLICY delete_departments ON departments FOR DELETE USING (true);

CREATE POLICY select_users ON users FOR SELECT USING (true);
CREATE POLICY update_users ON users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY select_posts ON posts FOR SELECT USING (true);
CREATE POLICY insert_posts ON posts FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY update_posts ON posts FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY delete_posts ON posts FOR DELETE USING (auth.uid() = author_id);

CREATE POLICY select_announcements ON announcements FOR SELECT USING (true);
CREATE POLICY insert_announcements ON announcements FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY update_announcements ON announcements FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY delete_announcements ON announcements FOR DELETE USING (auth.uid() = author_id);

CREATE POLICY select_events ON events FOR SELECT USING (true);
CREATE POLICY insert_events ON events FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY update_events ON events FOR UPDATE USING (auth.uid() = created_by);
CREATE POLICY delete_events ON events FOR DELETE USING (auth.uid() = created_by);

CREATE POLICY select_chat_channels ON chat_channels FOR SELECT USING (
  EXISTS (SELECT 1 FROM channel_members WHERE channel_id = chat_channels.id AND user_id = auth.uid())
);
CREATE POLICY insert_chat_channels ON chat_channels FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY update_chat_channels ON chat_channels FOR UPDATE USING (auth.uid() = created_by);
CREATE POLICY delete_chat_channels ON chat_channels FOR DELETE USING (auth.uid() = created_by);

CREATE POLICY select_chat_messages ON chat_messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM channel_members WHERE channel_id = chat_messages.channel_id AND user_id = auth.uid())
);
CREATE POLICY insert_chat_messages ON chat_messages FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM channel_members WHERE channel_id = chat_messages.channel_id AND user_id = auth.uid())
);
CREATE POLICY update_chat_messages ON chat_messages FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY delete_chat_messages ON chat_messages FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY select_channel_members ON channel_members FOR SELECT USING (
  user_id = auth.uid() OR EXISTS (SELECT 1 FROM chat_channels WHERE id = channel_id AND created_by = auth.uid())
);
CREATE POLICY insert_channel_members ON channel_members FOR INSERT WITH CHECK (
  auth.uid() = user_id OR EXISTS (SELECT 1 FROM chat_channels WHERE id = channel_id AND created_by = auth.uid())
);