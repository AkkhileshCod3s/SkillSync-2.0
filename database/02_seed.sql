-- =====================================================================
--  SkillSync | Supabase | SCRIPT 2 : demo data (run AFTER script 1)
-- =====================================================================
INSERT INTO users (user_id, name, email, college, bio, skill_level, availability) VALUES
(1, 'Aarav Sharma',   'aarav@chitkara.edu.in',    'Chitkara University', 'Frontend dev who loves sketching interfaces before opening the editor.', 'Intermediate', 'Weekends'),
(2, 'Ishita Verma',   'ishita@chitkara.edu.in',   'Chitkara University', 'Data nerd by day, home cook by night. Happy to trade either.',            'Advanced',     'Weekday evenings'),
(3, 'Simran Kaur',    'simran@chitkara.edu.in',   'Chitkara University', 'Design student collecting skills like stickers. Ask me about typography.', 'Beginner',     'Flexible'),
(4, 'Gurpreet Singh', 'gurpreet@chitkara.edu.in', 'Chitkara University', 'Native Punjabi speaker learning to speak in front of crowds.',              'Intermediate', 'Weekends'),
(5, 'Ananya Iyer',    'ananya@chitkara.edu.in',   'Chitkara University', 'Guitarist, photographer, and serial workshop attendee.',                   'Advanced',     'Weekday evenings'),
(6, 'Rohan Mehta',    'rohan@chitkara.edu.in',    'Chitkara University', 'English major who will proofread anything once you show me Excel tricks.', 'Beginner',     'Flexible'),
(7, 'Kavya Reddy',    'kavya@chitkara.edu.in',    'Chitkara University', 'Yoga instructor trading stretches for spreadsheets.',                      'Intermediate', 'Weekends'),
(8, 'Arjun Malhotra', 'arjun@chitkara.edu.in',    'Chitkara University', 'Filmmaking student. I edit, color, and over-caffeinate.',                  'Intermediate', 'Weekday evenings');

INSERT INTO skills (skill_id, name) VALUES
(1,'JavaScript'),(2,'Python'),(3,'UI Design'),(4,'Public Speaking'),
(5,'Punjabi'),(6,'Guitar'),(7,'Photography'),(8,'Creative Writing'),
(9,'Yoga'),(10,'Data Analysis'),(11,'Cooking'),(12,'Video Editing');

INSERT INTO user_skills (user_id, skill_id, skill_type) VALUES
(1,1,'teach'),(1,3,'teach'),(1,2,'learn'),(1,10,'learn'),
(2,10,'teach'),(2,2,'teach'),(2,1,'learn'),(2,3,'learn'),
(3,3,'teach'),(3,8,'teach'),(3,9,'learn'),(3,5,'learn'),
(4,5,'teach'),(4,11,'teach'),(4,4,'learn'),(4,1,'learn'),
(5,6,'teach'),(5,7,'teach'),(5,12,'learn'),(5,4,'learn'),
(6,8,'teach'),(6,12,'learn'),(6,10,'learn'),
(7,9,'teach'),(7,10,'learn'),(7,7,'learn'),
(8,12,'teach'),(8,7,'teach'),(8,3,'learn'),(8,1,'learn');

INSERT INTO requests (request_id, requester_id, receiver_id, status, created_at) VALUES
(1,1,2,'accepted','2026-09-01'),
(2,1,4,'accepted','2026-09-05'),
(3,3,1,'pending', '2026-09-12'),
(4,1,5,'pending', '2026-09-14'),
(5,6,2,'pending', '2026-09-16'),
(6,7,8,'accepted','2026-09-08');

-- meeting_link is filled automatically by the trigger
INSERT INTO sessions (session_id, request_id, skill_id, scheduled_at, status) VALUES
(1,1,10,'2027-01-05 18:00:00','upcoming'),
(2,2, 5,'2027-01-10 10:30:00','upcoming'),
(3,1, 1,'2026-09-10 17:00:00','completed'),
(4,6, 7,'2026-09-20 15:00:00','completed');

INSERT INTO reviews (session_id, reviewer_id, reviewee_id, rating, review_text, created_at) VALUES
(3,1,2,5,'Ishita explained regression in 20 minutes better than my textbook did in 20 pages.','2026-09-10'),
(3,2,1,4,'Great intro to React hooks. Would swap again.','2026-09-10'),
(4,7,8,5,'Arjun gave a full Lightroom walkthrough. Super patient teacher.','2026-09-20');

INSERT INTO learning_plans (plan_id, user_id, title, created_at) VALUES (1,1,'Data skills plan','2026-09-02');

INSERT INTO milestones (plan_id, milestone_text, is_done, step_no) VALUES
(1,'Finish Python basics course',TRUE,1),
(1,'Build a small analysis project with Ishita',FALSE,2),
(1,'Learn pivot tables + charts',FALSE,3),
(1,'Present findings to a study group',FALSE,4);

-- explicit ids were used, so move the auto-number counters forward
SELECT setval(pg_get_serial_sequence('users','user_id'),          (SELECT MAX(user_id) FROM users));
SELECT setval(pg_get_serial_sequence('skills','skill_id'),        (SELECT MAX(skill_id) FROM skills));
SELECT setval(pg_get_serial_sequence('requests','request_id'),    (SELECT MAX(request_id) FROM requests));
SELECT setval(pg_get_serial_sequence('sessions','session_id'),    (SELECT MAX(session_id) FROM sessions));
SELECT setval(pg_get_serial_sequence('learning_plans','plan_id'), (SELECT MAX(plan_id) FROM learning_plans));

-- seeding fired the notification triggers; start with an empty bell
DELETE FROM notifications;