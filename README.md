# BlogCMS

A blog content management system where the owner designs pages by dragging
and dropping blocks, writes blog posts in a text editor, and publishes them
for visitors. Built for the Upskill Campus / UCT full stack internship.

## Tech stack
- Java 17, Spring Boot 3 (REST API)
- MySQL with Spring Data JPA
- BCrypt password hashing and JWT login tokens
- React front end with drag and drop (coming in later steps)

## Run it
1. Install Java 17, Maven and MySQL.
2. Open `src/main/resources/application.properties` and put your MySQL password.
3. Run `mvn spring-boot:run`
4. Open http://localhost:8080/api/status - you should see `"running": true`.

## API so far
| Method | Url | What it does | Login needed |
|--------|-----|--------------|--------------|
| GET | /api/status | checks the server and database | no |
| POST | /api/auth/register | create an account, returns a token | no |
| POST | /api/auth/login | log in, returns a token | no |
| GET | /api/admin/me | shows the logged in user | yes |

## Database tables
`users`, `posts`, `pages`, `page_blocks` - see `docs/database.sql`.

## Progress
- [x] Step 1: project setup and database design
- [x] Step 2: login and owner account
- [ ] Step 3: blog posts (create, edit, publish)
- [ ] Step 4: drag and drop page designer
- [ ] Step 5: public blog for visitors
- [ ] Step 6: polish, deployment, demo
