# CNH Registration System

## Overview

This is a modern web application for Brazilian CNH (Carteira Nacional de Habilitação - Driver's License) registration and generation. The system enables users to input personal information, upload photos and signatures, generate CNH documents with preview functionality, and manage user hierarchies and service usage. It also includes an integrated PIX payment system for credits.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

The application follows a full-stack TypeScript architecture with a clear separation between client and server, utilizing a robust component-based UI and a flexible backend:

### Frontend
-   **React with TypeScript**: For a dynamic and type-safe user interface.
-   **Vite**: As the build tool for fast development.
-   **Wouter**: For lightweight client-side routing.
-   **React Hook Form with Zod**: For efficient form management and validation.
-   **shadcn/ui & Radix UI**: For accessible and customizable UI components, styled with Tailwind CSS.
-   **HTML5 Canvas**: For dynamic CNH document generation and image manipulation (positioning, clipping, scaling).
-   **React Query**: For server state management and data fetching.
-   **Asul Font System**: Uses authentic Asul font (sans-serif humanist baroque by Mariela Monsalve, 2010) for CNH matrices to ensure authenticity and official appearance.
-   **Image Handling**: Automatic photo positioning at x=179, y=280 and signature at x=186, y=637 with clipping.

### Backend
-   **Express.js with TypeScript**: Provides a RESTful API.
-   **PostgreSQL with Drizzle ORM**: Primary database, supports Neon serverless.
-   **MySQL**: Alternative database supported for local/XAMPP environments with automatic detection.
-   **Multer**: For handling multipart file uploads (photos, signatures).
-   **Image Processing**: Uses Sharp for image composition and rotation, including 90° rotation for CNH matrices.
-   **Authentication**: Email/password based with bcrypt hashing and session token management.
-   **User Hierarchy**: `dono`, `admin`, `revendedor` ranks with role-based access control.
-   **Service Tracking**: Comprehensive logging and statistics for CNH creation and documentation access.
-   **PIX Payment System**: Real-time payment verification and automatic credit addition via VizzionPay API.
-   **Dynamic Content Generation**: Automatic MRZ generation, state full name from UF, random CNH fields (Espelho, RENACH, Security Code), and password generation.
-   **PDF Generation**: Utilizes Sharp for image composition and PDF conversion, with standardized naming.
-   **CNH Editing System**: Dedicated page for full field editing with automatic PDF regeneration.

### Database Schema
The primary table is `cnh_registrations` storing personal, document, family information, and file paths. Additional tables manage admin users, sessions, news, and payment history.

### System Features
-   **CNH Generation**: Automated generation of CNH documents with preview.
-   **File Management**: Structured storage of uploaded images and generated CNH files.
-   **User Management**: Hierarchical system with `dono`, `admin`, and `revendedor` roles.
-   **Authentication**: Secure email/password login with session management.
-   **Dashboard**: Integrated ranking, service usage statistics, and real-time online user tracking.
-   **Credit System**: PIX-based payment integration for credit top-ups.
-   **Documentation Pages**: Comprehensive documentation for CNH 2022, 2024, 2025, and Student Cards.
-   **Repository Access Control**: Based on credits or CNH creation history.
-   **Dynamic Form Generation**: Automated filling and validation of CNH fields.
-   **Theming**: Dark theme support with toggle.

## External Dependencies

### Core Technologies
-   **@neondatabase/serverless**: PostgreSQL connection.
-   **drizzle-orm**: Type-safe ORM for database interactions.
-   **@tanstack/react-query**: For efficient server state management.
-   **react-hook-form**: For form handling and validation.
-   **multer**: Middleware for handling file uploads.
-   **zod**: Schema validation library.
-   **bcrypt**: For password hashing.
-   **sharp**: For image processing and manipulation.

### UI/Utility Libraries
-   **@radix-ui/***: Accessible UI primitives.
-   **tailwindcss**: Utility-first CSS framework.
-   **lucide-react**: Icon library.
-   **date-fns**: For date manipulation.
-   **VizzionPay API**: For PIX payment processing and verification.
-   **Google Fonts**: For loading the Asul font (and others) to ensure correct CNH formatting.
-   **Wouter**: Lightweight client-side router.