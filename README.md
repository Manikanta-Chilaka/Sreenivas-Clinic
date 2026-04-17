# 🏥 Sreenivasa Clinic - Patient Management System

A professional, secure, and modern clinic administration dashboard built with **Vanilla JS**, **Supabase**, and **Premium CSS**.

## 🚀 Features
- **Modern Dashboard**: High-end SaaS aesthetic with dark mode support.
- **Patient Management**: Full CRUD (Create, Read, Update, Delete) operations.
- **Smart Search**: Real-time filtering by phone number or name.
- **Automated IDs**: Clinical IDs like `CLINIC0001` generated via PostgreSQL triggers.
- **Secure Backend**: Supabase PostgreSQL with Row Level Security (RLS).
- **CSV Export**: Export all or filtered patient records to Excel-compatible CSV.
- **Responsive Design**: Works seamlessly on mobile and desktop.

---

## 🛠️ Setup Instructions

### 1. Supabase Backend Setup
1. Create a new project at [Supabase](https://supabase.com).
2. Go to the **SQL Editor** in your Supabase dashboard.
3. Copy the contents of `supabase_schema.sql` from this project and run it. This will:
   - Create the `patients` table.
   - Set up the auto-incrementing `CLINICXXXX` ID generator.
   - Enable Row Level Security (RLS).
4. Go to **Project Settings -> API** and copy your `Project URL` and `anon/public` key.

### 2. Frontend Configuration
1. Open `js/env.js`.
2. Replace `YOUR_SUPABASE_URL` and `YOUR_SUPABASE_ANON_KEY` with the keys from step 1.

### 3. Authentication (Admin Access)
1. In Supabase, go to **Authentication -> Users**.
2. Click **Add User** -> **Create new user**.
3. Create an admin account (Email & Password).
4. Use these credentials to log into the application at `index.html`.

---

## 📁 Project Structure
- `index.html`: Admin Login page.
- `dashboard.html`: Main management panel.
- `css/style.css`: Premium design system & tokens.
- `js/services/`: Supabase, Auth, and Patient logic.
- `js/utils/`: Export and helper utilities.
- `supabase_schema.sql`: Database schema and triggers.

---

## 🔒 Security Best Practices
- **Row Level Security (RLS)**: Only authenticated users can access the database.
- **Modular Services**: Logic is separated from UI for clean architecture.
- **Sanitized Inputs**: Handled via Supabase's auto-generated REST API.

## 🚢 Deployment
You can deploy this project instantly to:
- **Vercel**: Just drag and drop the folder.
- **Netlify**: Use the manual upload feature.
- **GitHub Pages**: Ensure you use a secret storage method for API keys if deploying publicly (though the `anon` key is safe for client-side use in Supabase).

---

Developed with ❤️ for Sreenivasa Clinic.
