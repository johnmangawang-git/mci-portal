-- Seed departments
INSERT INTO departments (name, description, location) VALUES
  ('Leadership', 'Executive leadership team', 'New York'),
  ('Engineering', 'Software development and engineering', 'San Francisco'),
  ('Marketing', 'Marketing and communications', 'New York'),
  ('HR', 'Human resources', 'New York'),
  ('IT', 'Information technology', 'Remote');

-- Seed users
INSERT INTO users (email, full_name, avatar_url, role, department_id) VALUES
  ('john.doe@company.com', 'John Doe', '', 'admin', (SELECT id FROM departments WHERE name = 'Leadership')),
  ('jane.smith@company.com', 'Jane Smith', '', 'contributor', (SELECT id FROM departments WHERE name = 'Marketing')),
  ('david.rodriguez@company.com', 'David Rodriguez', '', 'contributor', (SELECT id FROM departments WHERE name = 'Engineering')),
  ('mike.roberts@company.com', 'Mike Roberts', '', 'contributor', (SELECT id FROM departments WHERE name = 'HR')),
  ('tina.lee@company.com', 'Tina Lee', '', 'contributor', (SELECT id FROM departments WHERE name = 'IT')),
  ('sarah.johnson@company.com', 'Sarah Johnson', '', 'contributor', (SELECT id FROM departments WHERE name = 'Marketing')),
  ('alex.chen@company.com', 'Alex Chen', '', 'viewer', (SELECT id FROM departments WHERE name = 'Engineering')),
  ('taylor.kim@company.com', 'Taylor Kim', '', 'viewer', (SELECT id FROM departments WHERE name = 'Engineering')),
  ('jordan.patel@company.com', 'Jordan Patel', '', 'viewer', (SELECT id FROM departments WHERE name = 'Engineering')),
  ('casey.morgan@company.com', 'Casey Morgan', '', 'viewer', (SELECT id FROM departments WHERE name = 'Engineering')),
  ('riley.carter@company.com', 'Riley Carter', '', 'viewer', (SELECT id FROM departments WHERE name = 'Engineering'));

-- Seed posts
INSERT INTO posts (title, content, category, pinned, author_id) VALUES
  ('Q3 Financial Results Announcement', 'We''re excited to share our strong Q3 performance with record revenue and expanded market share. Full details will be shared in the all-hands meeting tomorrow.', 'company-news', false, (SELECT id FROM users WHERE email = 'jane.smith@company.com')),
  ('Community Service Day - Sign Up Now!', 'Join us on October 15th for our annual Community Service Day. We''ll be partnering with local organizations to make a difference. Sign up by Friday to reserve your spot.', 'events', true, (SELECT id FROM users WHERE email = 'mike.roberts@company.com')),
  ('New Project Management Tools Available', 'We''ve rolled out Asana and Miro for all teams. Training sessions will be held next week. Check the resource hub for documentation and video tutorials.', 'resources', false, (SELECT id FROM users WHERE email = 'tina.lee@company.com')),
  ('Engineering Team Expansion', 'We''re thrilled to welcome 5 new engineers to our product team! Please join us in welcoming Alex, Sam, Jordan, Taylor, and Casey to the engineering department.', 'team-updates', false, (SELECT id FROM users WHERE email = 'david.rodriguez@company.com')),
  ('New Office Policy: Flexible Work Hours', 'Starting next month, we''re implementing a flexible work schedule policy. Employees can now choose their core working hours between 7am-6pm, with at least 6 hours of overlap with team members.', 'company-news', false, (SELECT id FROM users WHERE email = 'jane.smith@company.com')),
  ('Wellness Program Launch', 'Our new employee wellness program begins next week with free yoga classes, mental health resources, and fitness challenges. Sign up in the HR portal.', 'resources', false, (SELECT id FROM users WHERE email = 'tina.lee@company.com')),
  ('Quarterly Town Hall Meeting', 'Join us on October 12th at 10 AM in the main conference room for our Q3 town hall. CEO will share company updates and answer your questions.', 'company-news', true, (SELECT id FROM users WHERE email = 'jane.smith@company.com')),
  ('Security Awareness Training', 'All employees must complete the new security awareness training by October 30th. Access the training module through the HR portal.', 'it', false, (SELECT id FROM users WHERE email = 'david.rodriguez@company.com'));

-- Seed announcements
INSERT INTO announcements (title, content, category, priority, author_id) VALUES
  ('Office Renovation Update', 'The third floor renovation is complete! New collaborative spaces and quiet rooms are now available. Check the floor plan in the resource section.', 'facilities', 'normal', (SELECT id FROM users WHERE email = 'mike.roberts@company.com')),
  ('Mandatory Security Training', 'All employees must complete the new security awareness training by October 30th. Access the training module through the HR portal.', 'it', 'urgent', (SELECT id FROM users WHERE email = 'david.rodriguez@company.com')),
  ('New Parental Leave Policy', 'We''re excited to announce our enhanced parental leave policy, providing 16 weeks of paid leave for all new parents. Full details available in HR documents.', 'hr', 'high', (SELECT id FROM users WHERE email = 'mike.roberts@company.com')),
  ('Quarterly Town Hall Meeting', 'Join us on October 12th at 10 AM in the main conference room for our Q3 town hall. CEO will share company updates and answer your questions.', 'company', 'normal', (SELECT id FROM users WHERE email = 'jane.smith@company.com')),
  ('New Wellness Program Launch', 'Our new employee wellness program begins next week with free yoga classes, mental health resources, and fitness challenges. Sign up in the HR portal.', 'hr', 'normal', (SELECT id FROM users WHERE email = 'tina.lee@company.com')),
  ('IT System Maintenance', 'Scheduled system maintenance will occur this Saturday from 8 PM to 2 AM. Plan accordingly as some systems may be unavailable during this time.', 'it', 'high', (SELECT id FROM users WHERE email = 'david.rodriguez@company.com'));

-- Seed events
INSERT INTO events (title, description, start_time, end_time, location, category, created_by) VALUES
  ('Q3 All-Hands Meeting', 'CEO will share company updates and answer your questions', '2023-10-12 10:00:00+00', '2023-10-12 11:30:00+00', 'Main Conference Room', 'company', (SELECT id FROM users WHERE email = 'jane.smith@company.com')),
  ('Engineering Sprint Planning', 'Sprint planning for the next development cycle', '2023-10-13 09:00:00+00', '2023-10-13 10:30:00+00', 'Room 305', 'team', (SELECT id FROM users WHERE email = 'david.rodriguez@company.com')),
  ('Community Service Day', 'Volunteer at City Park for community service', '2023-10-15 09:00:00+00', '2023-10-15 15:00:00+00', 'City Park', 'community', (SELECT id FROM users WHERE email = 'mike.roberts@company.com')),
  ('Security Awareness Training', 'Mandatory security training for all employees', '2023-10-18 14:00:00+00', '2023-10-18 15:30:00+00', 'Room 201', 'training', (SELECT id FROM users WHERE email = 'tina.lee@company.com')),
  ('Marketing Strategy Session', 'Q4 marketing strategy planning', '2023-10-19 13:00:00+00', '2023-10-19 15:00:00+00', 'Room 402', 'team', (SELECT id FROM users WHERE email = 'sarah.johnson@company.com')),
  ('New Employee Onboarding', 'Orientation for new hires', '2023-10-20 09:00:00+00', '2023-10-20 12:00:00+00', 'Training Room', 'hr', (SELECT id FROM users WHERE email = 'mike.roberts@company.com'));

-- Seed chat channels
INSERT INTO chat_channels (name, type, created_by) VALUES
  ('#general', 'public', (SELECT id FROM users WHERE email = 'john.doe@company.com')),
  ('#engineering', 'public', (SELECT id FROM users WHERE email = 'david.rodriguez@company.com')),
  ('#marketing', 'public', (SELECT id FROM users WHERE email = 'sarah.johnson@company.com')),
  ('#random', 'public', (SELECT id FROM users WHERE email = 'john.doe@company.com'));

-- Seed channel members
INSERT INTO channel_members (channel_id, user_id) 
SELECT c.id, u.id 
FROM chat_channels c, users u
WHERE c.name IN ('#general', '#random') OR 
      (c.name = '#engineering' AND u.department_id = (SELECT id FROM departments WHERE name = 'Engineering')) OR
      (c.name = '#marketing' AND u.department_id = (SELECT id FROM departments WHERE name = 'Marketing'));

-- Seed chat messages
INSERT INTO chat_messages (channel_id, user_id, content) VALUES
  ((SELECT id FROM chat_channels WHERE name = '#general'), (SELECT id FROM users WHERE email = 'jane.smith@company.com'), 'Has anyone checked the new Q3 results?'),
  ((SELECT id FROM chat_channels WHERE name = '#general'), (SELECT id FROM users WHERE email = 'john.doe@company.com'), 'Yes, they look great! Revenue is up 15% YoY.'),
  ((SELECT id FROM chat_channels WHERE name = '#general'), (SELECT id FROM users WHERE email = 'david.rodriguez@company.com'), 'Agreed! The engineering team''s new features really drove growth.'),
  ((SELECT id FROM chat_channels WHERE name = '#general'), (SELECT id FROM users WHERE email = 'mike.roberts@company.com'), 'We should celebrate with the community service day!'),
  ((SELECT id FROM chat_channels WHERE name = '#engineering'), (SELECT id FROM users WHERE email = 'david.rodriguez@company.com'), 'The API refactor is complete and deployed.'),
  ((SELECT id FROM chat_channels WHERE name = '#engineering'), (SELECT id FROM users WHERE email = 'alex.chen@company.com'), 'Great work! I''ll test it this morning.'),
  ((SELECT id FROM chat_channels WHERE name = '#engineering'), (SELECT id FROM users WHERE email = 'taylor.kim@company.com'), 'I''ve already started implementing the new endpoints.');