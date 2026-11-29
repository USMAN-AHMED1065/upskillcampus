# BlogCMS

A blog content management system where the owner designs pages by dragging
and dropping blocks, writes blog posts in a text editor, and publishes them
for visitors. Built for the Upskill Campus / UCT full stack internship.

## Tech stack
- Java 17, Spring Boot 3 (REST API)
- MySQL with Spring Data JPA
- BCrypt password hashing and JWT login tokens
- jsoup to clean the html of blog posts and text blocks
- React front end with drag and drop (coming in later steps)

## Run it
1. Install Java 17, Maven and MySQL.
2. Copy `src/main/resources/application.properties.example` to `application.properties`
   and put your MySQL password and a long random `jwt.secret`.
3. Run `mvn spring-boot:run`
4. Open http://localhost:8080/api/status - you should see `"running": true`.

## API
| Method | Url | What it does | Login needed |
|--------|-----|--------------|--------------|
| GET | /api/status | checks the server and database | no |
| POST | /api/auth/register | create an account, returns a token | no |
| POST | /api/auth/login | log in, returns a token | no |
| GET | /api/admin/me | shows the logged in user | yes |
| GET | /api/admin/posts | all my posts (drafts and published) | yes |
| GET | /api/admin/posts/{id} | one of my posts | yes |
| POST | /api/admin/posts | create a post | yes |
| PUT | /api/admin/posts/{id} | edit a post | yes |
| PUT | /api/admin/posts/{id}/publish | publish a post | yes |
| PUT | /api/admin/posts/{id}/unpublish | move a post back to draft | yes |
| DELETE | /api/admin/posts/{id} | delete a post | yes |
| GET | /api/admin/pages | my pages | yes |
| GET | /api/admin/pages/{id} | one page with its blocks | yes |
| POST | /api/admin/pages | create a page | yes |
| PUT | /api/admin/pages/{id} | save the page layout (title, published, blocks in order) | yes |
| DELETE | /api/admin/pages/{id} | delete a page | yes |
| GET | /api/posts | published posts for visitors | no |
| GET | /api/posts/{slug} | one published post | no |
| GET | /api/pages | published pages (for the site menu) | no |
| GET | /api/pages/{slug} | one published page with its blocks | no |

## Page blocks
A page is a list of blocks. The order of the list is the order on the page.

| Block type | Content |
|------------|---------|
| HEADING | plain text |
| TEXT | html from the editor (cleaned) |
| IMAGE | link of the image (http or https) |
| POST_LIST | how many latest posts to show, for example `5` |
| DIVIDER | nothing |

## Database tables
`users`, `posts`, `pages`, `page_blocks` - see `docs/database.sql`.

## Progress
- [x] Step 1: project setup and database design
- [x] Step 2: login and owner account
- [x] Step 3: blog posts (create, edit, publish)
- [ ] Step 4: drag and drop page designer (API done, React designer next)
- [ ] Step 5: public blog for visitors
- [ ] Step 6: polish, deployment, demo
