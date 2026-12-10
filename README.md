# The Lost & Found Detective

**AI-Powered Intelligent Lost & Found Management Platform**  
*"Lost Something? Let AI Find It."*

## Overview
A full-featured, responsive Lost & Found platform for universities, campuses, and large events. It implements a 7-agent AI workflow for image analysis, semantic & attribute matching, private ownership verification, automated notifications, and staff-confirmed physical recovery.

## Quick Start (Zero-Dependency)
Because this workspace has no Node.js/Python runtime installed, the application is built as a **complete, self-contained browser application** with `localStorage` persistence and a modular simulated AI engine:
1. Open `index.html` directly in any modern web browser (Chrome, Edge, Firefox).
2. Use the **Quick Demo Login** buttons on the Login modal to switch between:
   - **Student / User** (`alex@campus.edu`)
   - **Administrator** (`admin@campus.edu`)
   - **Campus Security / Staff** (`staff@campus.edu`)

## Core Features Implemented
- **7-Agent AI Workflow**:
  1. `Lost Item Agent` — extracts structured attributes from reports.
  2. `Found Item Agent` — analyzes found submissions and hides private details.
  3. `Image Intelligence Agent` — analyzes uploaded images (dominant colors, dimensions, object tags) and computes visual similarity.
  4. `Matching Agent` — combines image, category, text, color, date, and campus location proximity into a 0–100% confidence score with human-readable **AI Match Explanations**.
  5. `Verification Agent` — generates private ownership questions from hidden distinguishing features and scores user answers.
  6. `Notification Agent` — sends real-time in-app alerts.
  7. `Recovery Agent` — tracks the 7-stage recovery lifecycle through staff handover confirmation.
- **Standout Features**:
  - **AI Detective Chatbot**: Type natural language like *"I lost my black wireless headphones near the library yesterday"* to auto-create a lost-item report.
  - **Interactive Campus Map**: Visualizes lost and found item pins across campus buildings.
  - **Role-Based Dashboards**: Dedicated views for Students, Administrators (with analytics & match review), and Campus Security Staff (inventory & handover confirmation).

## Database Schema
See [`schema.sql`](schema.sql) for the full PostgreSQL / Supabase relational schema covering `users`, `lost_items`, `found_items`, `item_images`, `ai_matches`, `verification_questions`, `verification_responses`, `notifications`, `recovery_records`, `agent_logs`, and `admin_actions`.
