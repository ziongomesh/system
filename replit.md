# Overview

This is a CNH (Brazilian National Driving License) Generation System - a full-stack web application that creates digital versions of Brazilian driving licenses and other identification documents. The system manages administrators, handles credit-based document generation, processes payments via PIX, and includes additional services for student ID cards and digital RG (identity documents). The application features a modern React frontend with shadcn/ui components and an Express.js backend using TypeScript.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The client-side application is built with React and TypeScript, using modern tooling and component libraries:

- **Framework**: React with TypeScript for type safety and maintainable code
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent, accessible UI components
- **State Management**: React Query (TanStack Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod for validation and type safety
- **Canvas Operations**: HTML5 Canvas API for document generation and image manipulation
- **File Handling**: Sharp for server-side image processing, Uppy for client-side file uploads

The frontend follows a component-based architecture with reusable UI components from shadcn/ui, custom business logic components, and clear separation of concerns between data fetching, state management, and presentation.

## Backend Architecture

The server-side application uses Express.js with TypeScript and follows a layered architecture:

- **API Layer**: Express.js routes handling HTTP requests and responses
- **Business Logic**: Service layer for document generation, payment processing, and admin management
- **Data Access**: Abstracted storage layer with repository pattern for database operations
- **Database**: Drizzle ORM for type-safe database operations with support for both MySQL and PostgreSQL
- **File Storage**: Local file system storage for uploaded images and generated documents

The backend supports dual database configurations - MySQL for local development (XAMPP) and PostgreSQL for production, with automatic environment detection and configuration switching.

## Data Storage Solutions

The system uses a hybrid approach for data persistence:

- **Primary Database**: MySQL (localhost/development) or PostgreSQL (production) for storing user data, admin information, document records, and payment transactions
- **File Storage**: Local filesystem storage for uploaded photos, signatures, generated documents, and template assets
- **Session Management**: In-memory session tokens with database persistence for admin authentication
- **Configuration**: Environment-based configuration with automatic detection of local vs production environments

Database schema includes tables for users (CNH registrations), admins, news, PIX payments, student ID cards, and digital RG documents, all managed through Drizzle ORM with type-safe queries.

## Authentication and Authorization

The system implements a custom authentication mechanism:

- **Admin-based Authentication**: Role-based access control with different admin levels (owner, regular admin)
- **Session Management**: Secure session tokens generated using crypto.randomBytes and stored in database
- **Credit System**: Credit-based document generation with automatic deduction per generated document
- **IP Tracking**: IP address logging and encryption for security auditing
- **Password Security**: Plain text passwords (legacy system requirement)

Authentication is handled through session tokens rather than JWT, with tokens validated on each request and admin status tracked for online presence indicators.

# External Dependencies

## Payment Processing
- **VizzionPay Gateway**: PIX payment processing for credit purchases with webhook support for payment status updates
- **QR Code Generation**: qrcode library for generating PIX payment QR codes and document verification codes

## Image and Document Processing
- **Sharp**: Server-side image processing for resizing, format conversion, and optimization
- **Canvas API**: HTML5 Canvas for client-side document generation and preview
- **PDFKit**: PDF document generation for downloadable CNH documents
- **Google Cloud Storage**: File storage integration (configured but may not be actively used)

## UI and Styling
- **shadcn/ui**: Modern React component library built on Radix UI primitives
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Radix UI**: Accessible, unstyled UI primitives for complex components
- **Lucide React**: Icon library for consistent iconography

## Development and Build Tools
- **Vite**: Fast development server and build tool for the frontend
- **ESBuild**: Fast JavaScript bundler for server-side TypeScript compilation
- **Drizzle Kit**: Database migration and schema management tool
- **PM2**: Production process manager for Node.js applications

The system is configured for both development (localhost with XAMPP/MySQL) and production environments with automatic environment detection and appropriate configuration loading.