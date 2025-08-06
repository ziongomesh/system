# CNH Registration System

## Overview
This project is a modern web application for Brazilian CNH (Carteira Nacional de Habilitação - Driver's License) registration and generation. Its main purpose is to allow users to input personal information, upload photos and signatures, and generate CNH documents with a preview functionality. The system aims to streamline the CNH registration process, offering a user-friendly interface for document creation and management.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture
The application utilizes a full-stack TypeScript architecture, ensuring clear separation between client and server components.

**Frontend:**
-   **Framework:** React with TypeScript.
-   **Build Tool:** Vite.
-   **Routing:** Wouter for lightweight client-side routing.
-   **Form Management:** React Hook Form with Zod for robust form handling and validation.
-   **UI Components:** shadcn/ui built on Radix UI primitives, styled with Tailwind CSS and custom CSS variables for theming.
-   **State Management:** React Query for efficient server state management.
-   **Document Generation:** HTML5 Canvas API is used for real-time CNH document preview and generation.
-   **Styling:** Comprehensive dark theme system with toggle functionality.

**Backend:**
-   **Framework:** Express.js server with TypeScript.
-   **API Style:** RESTful API for CRUD operations related to CNH registrations.
-   **Database ORM:** Drizzle ORM for type-safe interaction with PostgreSQL.
-   **File Handling:** Multer for efficient multipart file uploads (photos, signatures).
-   **Image Processing:** Sharp library for image manipulation, including rotation and composition for CNH matrices.
-   **PDF Generation:** Python PIL code logic integrated for generating complete CNH PDFs with precise image positioning.

**Database:**
-   **Type:** PostgreSQL (with support for Neon serverless) and MySQL (for local/XAMPP environments, with automatic detection).
-   **Schema:** A single `cnh_registrations` table stores all registration details, including personal information, document specifics, family details, and file paths for uploaded images.

**Core Features & Technical Implementations:**
-   **CNH Preview & Generation:** Users can generate and preview CNH documents using the Canvas API.
-   **Automated Field Generation:** Automatic MRZ (Machine Readable Zone) generation, state full name from UF, and random generation buttons for Espelho CNH, RENACH, CNH Registry, and Security Code, all editable.
-   **File Management:** Uploaded images and generated CNH matrices (front, middle, back) are saved to the local filesystem with structured naming conventions (e.g., `CPFimg1.png`).
-   **Smart PDF Management:** PDFs are stored using CPF-based naming (`CNH_DIGITAL_{CPF}.pdf`) to avoid conflicts between users with same names, but downloaded with user-friendly first name (`{FirstName}.pdf`).
-   **Automatic PDF Regeneration:** PDFs are automatically regenerated with current data whenever CNH records are edited, ensuring downloads always contain up-to-date information.
-   **Real-time CNH Creation Loading:** Advanced loading system with step-by-step progress tracking and file verification during CNH creation.
-   **Enhanced Category System:** Extended category options (A, B, AB, AC, C, AD, D, AE, E) with intelligent category progression display in CNH matrix 2. New categories include:
    - **AC:** Shows A, B, C progression
    - **AD:** Shows A, B, C, D progression  
    - **AE:** Shows A, B, C, D, E progression
-   **User Authentication & Authorization:** Admin authentication with email/password login, comprehensive dashboard with ranking, credit management, and profile system.
-   **User Hierarchy:** `dono`, `admin`, and `revendedor` ranks with restricted access, proper sorting, and online status indicators.
-   **Profile Management:** Users can upload profile pictures, change passwords via a unified profile editing dialog.
-   **Real-time User Tracking:** Displays online/offline status of administrators with real-time updates.
-   **Credit-Based Access Control:** Repository access requires active credits - users without credits cannot access repository links or APK downloads.
-   **Smart Credit System:** Credits are only deducted for creating NEW CNHs (via CnhPreview component). Editing existing CNHs does NOT charge credits (via CnhForm updateMutation).
-   **PIX Payment System Integration:** Allows users to purchase credits via PIX, with real-time payment verification and automatic credit addition.
-   **Font Handling:** Intelligent font loading system ensures the official Asul font is used for CNH generation.
-   **Form Validation:** Real-time input validation with automatic formatting and character restrictions for all fields.

## External Dependencies

-   **@neondatabase/serverless**: For PostgreSQL database connections via Neon.
-   **drizzle-orm**: Type-safe ORM for database interactions.
-   **@tanstack/react-query**: For server state management in the frontend.
-   **react-hook-form**: For efficient form handling and validation.
-   **multer**: Middleware for handling `multipart/form-data`, primarily for file uploads.
-   **zod**: For schema validation of both frontend forms and backend API requests.
-   **@radix-ui/**: Accessible UI primitives used by shadcn/ui.
-   **tailwindcss**: Utility-first CSS framework for styling.
-   **lucide-react**: Icon library.
-   **date-fns**: For date manipulation utilities.
-   **Sharp**: For high-performance image processing (resizing, rotating, compositing).
-   **VizzionPay**: For PIX payment gateway integration and real-time payment verification.

## PIX Payment System Implementation

The system now includes a complete PIX payment integration with the following features:

**API Endpoints:**
-   `POST /api/create-pix-payment`: Creates new PIX payment with VizzionPay
-   `GET /api/check-payment-status/:transactionId`: Checks payment status and updates credits
-   `POST /api/vizzionpay-webhook`: Receives payment confirmations from VizzionPay
-   `GET /api/pix-payments/:adminId`: Gets payment history for specific admin

**Database Schema:**
-   `pixPayments` table stores payment transactions with status tracking
-   Automatic credit addition upon payment confirmation
-   Payment history with timestamps and transaction IDs

**Key Features:**
-   Real-time payment verification via VizzionPay API
-   Automatic credit addition to admin accounts upon payment confirmation
-   Webhook support for instant payment notifications
-   **Development Mode**: Automatic PIX simulation when VizzionPay credentials are invalid
-   **Mock Payment Testing**: Simulated payments confirm automatically after 5 seconds
-   Fallback payment status checking via database
-   Complete payment history tracking per admin
-   Secure payment processing with encrypted transaction data
-   **Fixed Pricing**: R$ 20,00 per credit for all users

**Security:**
-   **Input Validation:** Strict type checking and range validation for all payment parameters
-   **SQL Injection Protection:** Parameterized queries with Drizzle ORM and input sanitization  
-   **Data Sanitization:** All user inputs sanitized using regex patterns and length limits
-   **Admin Verification:** Database verification of admin existence before processing payments
-   **Transaction Validation:** Duplicate transaction ID prevention and database verification
-   **Rate Limiting:** Value limits preventing oversized payments and credit amounts
-   **Data Leak Prevention:** Sensitive data (transactionId, adminName) excluded from API responses
-   **Integer Overflow Protection:** Maximum credit limits to prevent numeric overflow
-   **Error Handling:** Comprehensive try-catch blocks with sanitized error messages
-   **Environment Security:** VizzionPay credentials stored as environment variables only