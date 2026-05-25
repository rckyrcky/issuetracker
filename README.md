# 📌 IssueTracker - Web App for Project Management Focused on Issue Tracking and Team Collaboration

![Gambar](ss/issuetracker.png)

## 📑 Table of Contents

- [Live Demo](README.md#-live-demo)
- [Description](README.md#-description)
- [Main Features](README.md#-main-features)
- [Technical Highlights](README.md#️-technical-highlights)
- [Architecture](README.md#️-architecture)
- [Installation](README.md#-installation)
- [Screenshots](README.md#-screenshots)
- [License](README.md#-license)

## 🌐 Live Demo

- [IssueTracker Live Demo on Vercel](https://issuetrackerbyricky.vercel.app/)

## ✨ Description

IssueTracker is a web app for project management focused on issue tracking and team collaboration.
Users can create projects, manage issues with different statuses and priorities, invite team members, and collaborate through comments.

## 🚀 Main Features

- Authentication (sign up / sign in)

- Project creation and management

- Team collaboration via project invitations

- Issue tracking with status and priority

- Comments for discussion on each issue

- Issue history (activity log) to track updates

- Notifications for issue comments and project invitations

- User profile management

## ⚙️ Technical Highlights

- JWT-based authentication with HTTP-only cookies

- Project-level authorization and access control

- Rate limiting using Upstash Redis

- Data fetching and caching with TanStack Query

- Cursor-based pagination

- Schema validation (Zod), testing (Jest), and logging (Winston)

## 🛠️ Architecture

| Component | Technology |
| --------- | ---------- |
| Language  | TypeScript |
| Framework | Next.js    |
| Database  | PostgreSQL |

## 📦 Installation

1.  Clone repository

    ```bash
    git clone https://github.com/rckyrcky/issuetracker
    ```

2.  Go to project folder

    ```bash
    cd issuetracker
    ```

3.  Install dependencies

    ```bash
    npm install
    ```

4.  Set up environment variables

    Create an .env file based on .env.example and fill in the required values.

5.  Run the migration and seeder

    ```bash
    npm run migrate:up
    npm run seeder
    ```

6.  Run the development server

    ```bash
    npm run dev
    ```

7.  Open the app in your browser

    Visit http://localhost:3000

## 📸 Screenshots

<table>
  <tr>
    <td><img src="ss/issuetracker.png"></td>
    <td><img src="ss/project.png"></td>
  </tr>
  <tr>
    <td><img src="ss/issue.png"></td>
    <td><img src="ss/comment.png"></td>
  </tr>
  <tr>
    <td><img src="ss/collaboration.png"></td>
    <td><img src="ss/issue-history.png"></td>
  </tr>
  <tr>
    <td><img src="ss/notification.png"></td>
    <td><img src="ss/restore.png"></td>
  </tr>
  <tr>
    <td><img src="ss/profile.png"></td>
  </tr>
</table>

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

[Back to top](README.md#-issuetracker---web-app-for-project-management-focused-on-issue-tracking-and-team-collaboration)

© 2026 ricky | [ricky.rf.gd](https://ricky.rf.gd)
