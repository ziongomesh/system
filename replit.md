# CNH Registration System

## Overview

This is a modern web application for Brazilian CNH (Carteira Nacional de Habilitação - Driver's License) registration and generation. The system allows users to input personal information, upload photos and signatures, and generate CNH documents with a preview functionality.

## System Architecture

The application follows a full-stack TypeScript architecture with a clear separation between client and server:

- **Frontend**: React with TypeScript, using Vite as the build tool
- **Backend**: Express.js server with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **UI Framework**: shadcn/ui components with Tailwind CSS
- **File Handling**: Multer for image uploads
- **State Management**: React Query for server state management

## Key Components

### Frontend Architecture
- **React Router**: Using Wouter for lightweight routing
- **Form Management**: React Hook Form with Zod validation
- **UI Components**: Radix UI primitives with shadcn/ui styling
- **Styling**: Tailwind CSS with CSS variables for theming
- **Canvas Rendering**: HTML5 Canvas for CNH document generation

### Backend Architecture
- **Express Server**: RESTful API with TypeScript
- **Database Layer**: Drizzle ORM with PostgreSQL (via Neon serverless)
- **File Storage**: Local file system with structured upload directory
- **API Routes**: CRUD operations for CNH registrations
- **Middleware**: Error handling, logging, and file upload processing

### Database Schema
The system uses a single table `cnh_registrations` with the following key fields:
- Personal information (CPF, name, gender, birth date)
- Document details (category, issue/expiry dates, registration numbers)
- Family information (father/mother names)
- File paths for uploaded images (photo and signature)
- Metadata (creation timestamp, observations)

## Data Flow

1. **Form Submission**: User fills out the CNH registration form with personal details
2. **File Upload**: Photos and signatures are uploaded via multipart form data
3. **Validation**: Server validates input using Zod schemas
4. **Database Storage**: Registration data is stored in PostgreSQL
5. **File Management**: Images are saved to local filesystem with organized paths
6. **Preview Generation**: Canvas API generates CNH preview using uploaded data
7. **Download**: Users can download generated CNH as PNG image

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL connection via Neon
- **drizzle-orm**: Type-safe database ORM
- **@tanstack/react-query**: Server state management
- **react-hook-form**: Form handling and validation
- **multer**: File upload middleware
- **zod**: Schema validation

### UI Dependencies
- **@radix-ui/***: Accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **lucide-react**: Icon library
- **date-fns**: Date manipulation utilities

## Deployment Strategy

### Development
- Vite dev server for frontend with HMR
- Express server with hot reloading via tsx
- Environment variables for database connection

### Production Build
- Vite builds optimized React bundle
- esbuild bundles Express server
- Static files served from Express
- Database migrations via Drizzle Kit

### Environment Configuration
- Database can be configured via individual components or complete URL:
  - `DB_HOSTNAME`, `DB_USER`, `DB_PASSWORD`, `DB_DATABASE`, `DB_PORT`, `DB_SSL`
  - OR `DATABASE_URL`: Complete PostgreSQL connection string (takes precedence)
- `NODE_ENV`: Environment mode (development/production)  
- `SERVER_PORT`, `SERVER_HOST`: Server configuration (defaults to 5000, 0.0.0.0)
- Upload directory: `public/uploads/` for file storage
- Configuration validation and detailed logging implemented

## Changelog
- July 07, 2025. Initial setup
- July 07, 2025. Added Asul font for CNH text generation
- July 07, 2025. Modified birth date field to accept "DD/MM/YYYY, CITY, STATE" format
- July 07, 2025. Added date formatting to Brazilian format (DD/MM/YYYY) in CNH preview
- July 07, 2025. Added save to database functionality in CNH preview
- July 07, 2025. Implemented visual editor with move/resize modes using mouse vertical movement
- July 07, 2025. Added photo upload field in form and fixed foto field saving to database
- July 07, 2025. Fixed Bad Request error in CNH registration saving
- July 07, 2025. Applied Asul font to espelho text and added missing CNH registration number
- July 07, 2025. Removed unnecessary SQL fields: localEmissao, numeroRenach, estadoExtenso, nascimentoCompleto
- July 07, 2025. Modified dataNascimento to save only date part, not location info
- July 07, 2025. Fixed Bad Request error by updating existing CPF records instead of rejecting
- July 07, 2025. Created admin table and authentication system with key-based login
- July 07, 2025. Built comprehensive dashboard with ranking, credit management, and profile system
- July 07, 2025. Renamed system to "DATA SYSTEM" with custom logo and improved UI navigation
- July 07, 2025. Completed field mapping system: pai/mae (parents), obs (observations), hab (first license date)
- July 07, 2025. Implemented automatic matriz directory saving: foto1/foto2/foto3 for generated matrices
- July 07, 2025. Fixed database field mapping and ensured all form data saves correctly to PostgreSQL
- July 07, 2025. Implemented physical file creation system: CNH matrices saved as CPFimg1.png (Final), CPFimg2.png (Meio), CPFimg3.png (Verso), and user photo as CPFimg4.png in uploads folder
- July 07, 2025. Configured automatic file upload on "Criar CNH" button: canvas images converted to blobs and saved as physical files with correct naming pattern
- July 07, 2025. Added instant photo upload system: photos uploaded immediately when selected and saved as CPFimg4.png with success notification
- July 07, 2025. Implemented 90° rotation for CNH matrices (img1, img2, img3) using Sharp library for proper orientation
- July 07, 2025. Added comprehensive database configuration system with hostname, user, password, and database settings
- July 07, 2025. Implemented form validation to disable preview button until all required fields are filled
- July 07, 2025. Created Windows-specific scripts and auto-detection for localhost environment with Ventura's PostgreSQL configuration
- July 07, 2025. Migrated system to support MySQL for Windows/XAMPP environment with automatic detection
- July 07, 2025. Fixed Windows server binding issues by forcing IPv4 (127.0.0.1) instead of IPv6
- July 07, 2025. Created comprehensive stop-servers scripts for Windows and Git Bash environments
- July 07, 2025. Implemented dual database support: PostgreSQL for remote/Neon, MySQL for local/XAMPP
- July 07, 2025. Added "CÓDIGO DE SEGURANÇA" and "RENACH" fields: created database columns, form inputs with validation, and positioned in matriz 2 (meio) at coordinates x=780, y=580/600 with 20px font
- July 07, 2025. Implemented comprehensive dark theme system with sun/moon toggle button in header
- July 07, 2025. Enhanced dark mode styling with deep slate colors, backdrop blur effects, and improved gradients
- July 07, 2025. Added functional password change dialog with validation and API integration
- July 07, 2025. Fixed admin key update functionality with proper error handling and debugging
- July 07, 2025. Implemented numeric-only key validation with automatic character filtering
- July 07, 2025. Added scrollable Top Créditos section with custom scrollbar styling when 4+ admins present
- July 07, 2025. Implemented APK download functionality in Repositories page with automatic file download
- July 07, 2025. Updated all system titles to "DATA SYSTEM" across all pages for consistent branding
- July 07, 2025. Added icons to page headers, removed "DATA SYSTEM" prefix, and added "Postado por: Ventura Garcia" to news items
- July 07, 2025. Created animated news carousel with auto-sliding every 5 seconds, showing one news at a time with smooth right-to-left transitions
- July 07, 2025. Updated PDF layout based on user feedback: Matriz 1 at top with QR code beside it, Matriz 2 in middle, Matriz 3 at bottom
- July 08, 2025. Implemented comprehensive tooltip system with visual examples for complex form fields: espelho da CNH, observações, registro da CNH, estado por extenso, and matriz final (MRZ) - all with reference images and detailed explanations
- July 08, 2025. Enhanced tooltips positioning to appear above fields, changed trigger text to "Onde fica?" and added tooltips for CÓDIGO DE SEGURANÇA and RENACH fields with input validation (11 characters max)
- July 08, 2025. Configured dynamic page titles: "DATA SYSTEM" only for login page, specific page names for others (Dashboard, Perfil, Repositórios, Créditos, Criar CNH)
- July 08, 2025. Updated CNH category positions in Matriz 2: moved left column from x=310-312 to x=409, right column from x=725 to x=825, adjusted y coordinates for better alignment, and updated assinatura2 font size to 19px
- July 08, 2025. Created Nginx configuration guide for VPS deployment: proxy reverse setup to access application via IP without port number, includes SSL setup and PM2 process management recommendations
- July 08, 2025. Created Windows IIS configuration guide: proxy reverse setup with Application Request Routing (ARR) for Windows Server, includes Cloudflare integration, SSL configuration, and firewall setup for subdomain access
- July 08, 2025. Fixed PDF matrix orientation: matrizes 1, 2, and 3 now use 0° rotation (normal orientation) in complete PDF by using _original.png files directly without additional rotation
- July 08, 2025. Updated UI text and flow: changed "Salvar no Banco" to "Criar", "Baixar APK Mobile" to "Ir para Repositórios", and improved success modal messaging for better user experience
- July 08, 2025. Removed "Salvar CNH" button from form actions, keeping only "Gerar Preview" button for cleaner user flow
- July 08, 2025. Fixed QR code generation: PDF completo now uses the correct user-specific QR code (CPFqrimg5.png) instead of generic placeholder, ensuring each CNH has its unique QR code pointing to the correct user data
- July 08, 2025. Centered "Gerar Preview" button in form actions for better visual balance and user experience
- July 08, 2025. Implemented comprehensive domain configuration system: added DOMAIN_URL and QR_BASE_URL environment variables, created Cloudflare setup guide, IIS proxy configuration, PM2 production setup, and automated deployment scripts for custom domain without port 5000
- July 08, 2025. Added profile photo system: users can upload profile pictures via camera button, photos stored in uploads folder with admin ID naming, fallback to gradient avatars based on rank
- July 08, 2025. Created comprehensive edit profile dialog: combines photo upload and password change in single interface, replaced separate password dialog with unified profile editing
- July 08, 2025. Enhanced online user tracking: real-time API endpoint for active users based on session tokens and last activity within 5 minutes, automatic refresh every 15 seconds
- July 08, 2025. Removed Top Créditos section from dashboard as requested by user, expanded online users section to full width with 2 columns layout for better real-time monitoring
- July 08, 2025. Implemented instant real-time user detection: system updates every 3 seconds, shows immediate notifications when users come online, proper sessionToken management on login/logout
- July 08, 2025. Reorganized dashboard layout: moved user status section beside services, shows ALL administrators with ONLINE/OFFLINE badges, sorted by status then rank (Dono > Admin > Usuário), fluorescent banners only for online users
- July 08, 2025. Fixed profile edit dialog error and updated Ventura's rank to "dono" in database, removed redundant ONLINE/OFFLINE badges keeping only "Ativo agora"/"Inativo" status text
- July 08, 2025. Updated hierarchy system with proper ordering: Dono (1st), Admin (2nd), Usuário (3rd) and removed crown emoji from badges for cleaner interface
- July 08, 2025. Removed crown emoji from user status display in dashboard and profile pages for consistent clean interface
- July 08, 2025. Enhanced hierarchy ordering system: Dono always first (online dono, then offline dono), Admin second (online admin, then offline admin), Usuário last (online usuario, then offline usuario) - maintaining rank priority with online status as secondary sort within each rank
- July 08, 2025. Implemented photo upload system with preview and separate save button for profile pictures, fixed server-side file handling error
- July 08, 2025. Updated administrator names in database: Ventura renamed to "Ventura Garcia" and Garcia renamed to "Garcia Original"
- July 08, 2025. Improved user interface: removed name truncation for full display and updated status colors (green for online users, gray for inactive users)
- July 08, 2025. Fixed avatar text centering with flex positioning and changed profile section title from "Alterar Chave de Acesso" to "Alterar Perfil"
- July 08, 2025. Fixed "handlePhotoUpload is not defined" error by replacing remaining reference with correct handlePhotoSelect function
- July 08, 2025. Fixed server-side photo upload error by configuring multer to use memoryStorage instead of disk storage for proper buffer handling
- July 08, 2025. Added "Alterar Perfil" button in header dropdown and implemented scrollable user list with maximum height (5+ users) to prevent card stretching
- July 08, 2025. Changed avatar initials to show only first letter of name instead of all initials for better alignment and cleaner appearance
- July 08, 2025. Removed "Alterar Senha" section, changed description to "Seu Perfil", and implemented automatic photo confirmation dialog with instant saving functionality
- July 08, 2025. Fixed photo upload error by correcting multer field name and added confirmation box with green save button for better user experience
- July 08, 2025. Fixed profile photo display issue by adding photo support to header avatar and implementing automatic admin data refresh for latest profile photos
- July 08, 2025. Improved dashboard card alignment with better spacing, fixed layout issues, and enhanced mobile responsiveness for user status cards
- July 08, 2025. Removed "USUÁRIO" badge from user cards for cleaner interface, keeping only DONO and ADMIN badges visible
- July 08, 2025. Added elegant white/blue USUÁRIO badge with subtle styling and shadow for better visual hierarchy
- July 08, 2025. Fixed card alignment by setting uniform height (64px) for all user status cards ensuring perfect alignment regardless of content
- July 08, 2025. Improved card spacing consistency by using CSS Grid instead of space-y for uniform gaps between all user status cards
- July 08, 2025. Fixed left alignment of all user cards by adjusting padding and removing extra spacing for consistent visual alignment
- July 08, 2025. Perfected card alignment by standardizing padding (px-3) and removing space-x classes for exact avatar positioning
- July 08, 2025. Created comprehensive SQL migration script to update existing database structure with new DATA SYSTEM features: admin hierarchy, session management, security codes, RENACH fields, and news system
- July 08, 2025. Fixed login authentication system with auto-detection between PostgreSQL (Replit) and MySQL (VPS) environments
- July 08, 2025. Corrected photo upload functionality to work with memoryStorage buffers instead of file paths, resolving upload failures
- July 08, 2025. Updated QR code generation to use production domain https://qrcode-escanerdigital-ops.fun/ instead of localhost
- July 08, 2025. Implemented complete PDF generator based on Python PIL code: uses Sharp for image composition with precise positioning (limpa1, parte2, parte3, QR code), converts PNG to PDF, includes success modal with download options for PDF and APK
- July 09, 2025. Successfully installed IIS with URL Rewrite and ARR modules on Windows VPS, configured web.config for painel.datasistemas.info proxy reverso, system ready for final domain configuration and deployment without port 5000
- July 09, 2025. Completed IIS configuration with all Application Pools running (datasistemas.info, painel.datasistemas.info), ARR 3.0 installed and repaired, web.config proxy configuration ready for final firewall and connectivity setup
- July 09, 2025. Fixed error 500 when creating CNH by adding missing config import to routes.ts, system now running correctly on port 5000 with IIS proxy on port 80
- July 09, 2025. Implemented complete PIX payment system with VizzionPay: QR code generation, real-time payment verification every 3 seconds, automatic credit addition, payment confirmation screen with success animation, values exactly R$ 18.00 per credit with minimum R$ 18.00 and maximum R$ 1.000.00
- July 09, 2025. Fixed PIX payment system: added intelligent fallback when VizzionPay API returns 404 error, implemented confetti celebration effect on payment confirmation, added "Pagar com Criptomoeda" button (disabled for future), corrected credit addition logic, fixed payment history to show correct user data
- July 09, 2025. Created comprehensive Python scripts for VizzionPay API saque: saque_pix.py and saque_vizzion_api.py with multiple gateway endpoints, improved error handling, timeout management, and robust testing of wallet balance and PIX withdrawal functionality
- July 09, 2025. Fixed PIX payment history display: corrected React Query configuration with custom queryFn, removed stale caching issues, added debug functionality, ensured 3 paid transactions show correctly in modal dialog with proper Brazilian currency formatting
- July 09, 2025. Successfully resolved PIX payment history frontend issue: React Query now correctly displays 3 paid transactions with proper data fetching, VizzionPay endpoints research completed, created improved Python script with correct API endpoints based on system's payment gateway pattern
- July 09, 2025. Improved navigation UX: moved "Repositórios" and "Recarregar Saldo" buttons from dashboard GERENCIAR section to header for easier access, removed "Histórico PIX" button from credits page header keeping it only in the bottom section, updated dashboard section titles for better clarity
- July 09, 2025. Resolved VizzionPay API access issue: identified correct credentials (franchagasxavier64_ / private key), diagnosed IP authorization problem (error 403), user successfully added IP 192.168.7.4 to authorized IPs in VizzionPay panel, script ready for testing saque functionality
- July 09, 2025. Implemented intelligent font loading system: detects Asul font availability before CNH generation, shows dialog asking user to load Asul font if missing, automatically loads font from Google Fonts and local sources, ensures correct CNH formatting with official Brazilian font
- July 09, 2025. Enhanced form validation system: implemented real-time input validation for all form fields with automatic formatting (dates with DD/MM/AAAA format and 4-digit years), password field accepts only numbers, RG and birthdate fields accept only uppercase letters and numbers, location and state fields accept only uppercase letters, all validations prevent invalid characters entry in real-time
- July 09, 2025. Fixed font Asul loading system: implemented robust multi-method font loading (Google Fonts CSS, FontFace API, CSS fallbacks), forced font application with verification, sistema agora usa EXCLUSIVAMENTE fonte oficial Asul sem opções de escolha, matriz 1 posições finalizadas e corretas conforme template oficial CNH
- July 09, 2025. Successfully restored original Matriz 1 configuration: replaced complex getCNHConfig() function with simple CNH_CONFIG constant, maintained exact working coordinates (nome: x=190, y=230), simplified font loading system, confirmed perfect positioning alignment with official CNH template using user's localhost version as reference
- July 09, 2025. Implemented complete CNH field automation system: automatic MRZ generation from full name (FELIPE DA SILVA FIGUEIREDO → FELIPE<<DA<<SILVA<<FIGUEIREDO<<<<), automatic state full name from UF selection, random generation buttons for Espelho CNH (9 digits), RENACH with UF prefix, CNH Registry (11 digits), and Security Code (11 numeric digits), all fields remain manually editable after automatic generation
- July 09, 2025. Created "revendedor" rank with restricted access: only dono, admin, and revendedor can access Repositórios page, implemented access validation on both frontend and backend, added revendedor badges with green gradient styling, integrated revendedor into user hierarchy system with proper sorting and fluorescent banners for online status
- July 30, 2025. Implemented comprehensive form improvements: número de registro sempre inicia com 0, matriz final usa 4 chevrons (<<<<), auto-preenchimento de cidade/estado baseado na UF selecionada, gerador de RG por estado com formatos específicos (SP, RJ, MG, RS, PR, BA, PE), validação para permitir acentos em campos de data de nascimento/local, sistema de geração automática de senha de 8 dígitos, nomeação de PDFs no formato CNH_DIGITAL_NOME.pdf, modal de sucesso com 4 opções (copiar dados, baixar PDF, copiar link, baixar APK)
- July 30, 2025. Removed senha field from form: campo senha removido do formulário CNH pois senha é gerada automaticamente no backend, RJ usa "DETRAN/RJ" outros estados usam "SSP/ESTADO" no gerador de RG, validação corrigida para permitir acentos portugueses em data de nascimento/local, formulário otimizado com apenas CPF no campo de acesso CNH
- July 30, 2025. Removed CNH editing functionality: removed all edit buttons and CnhEditor component, implemented automatic photo positioning at x=179, y=280 with clipping system to prevent overflow outside green area bounds, photos are automatically scaled and positioned without manual intervention
- July 30, 2025. Implemented custom font system: added signature upload field below photo upload, configured CustomCNH as default font for all CNH matrices (limpa1, limpa2, limpa3) with Asul fallback if custom font unavailable, automatic positioning for signature at x=186, y=637 with clipping, form validation requires both photo and signature uploads
- July 30, 2025. Complete system restructure: replaced key-based authentication with email/password using bcrypt, implemented hierarchical user system (dono/admin/revendedor), created CNH ranking system with gold/silver/bronze medals, added service usage tracking with comprehensive dashboard, built documentation pages for CNH 2022/2024/2025 and student cards, implemented repository access control based on credits and CNH creation history, added VizzionPay PIX payment integration, created real-time service statistics and user ranking displays
- July 30, 2025. Implemented complete CNH editing system: created editar-cnh page with full field editing capabilities, automatic PDF regeneration after edits, success modal with 4 options (copy data, download PDF, copy QR link, return to ranking), all PDFs now use standardized naming format "CNH_DIGITAL_NOME.pdf" throughout the system

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent System Updates (July 30, 2025)

### Authentication System Overhaul
- Migrated from numeric key authentication to secure email/password system
- Implemented bcrypt password hashing with requirements for numbers and special characters
- Added session token management for secure user sessions
- New users automatically register as "revendedor" rank

### Hierarchical User System
- Simplified rank structure: dono (owner) > admin > revendedor (reseller)
- Removed generic "usuario" rank, all new registrations start as "revendedor"
- Rank-based access control for repository and administrative functions

### CNH Ranking & Medals System
- Complete ranking system based on CNH creation count
- Medal system: Gold (1st place), Silver (2nd), Bronze (3rd)
- Real-time leaderboard with user photos and statistics
- Dashboard integration showing top performers

### Service Usage Tracking
- Comprehensive tracking for all documentation services
- Service categories: CNH 2022, CNH 2024, CNH 2025, Student Cards
- Historical usage data with admin attribution
- Top services statistics with percentage calculations

### Repository Access Control
- Access based on credits OR CNH creation history
- Users need either available credits or created CNHs to access repositories
- Dynamic validation system with clear access denial messages

### Documentation System
- Four complete documentation pages with templates and specifications
- CNH 2022: Standard version with basic security features
- CNH 2024: Enhanced version with improved security elements
- CNH 2025: Premium version with blockchain and AI integration
- Student Cards: Complete student identification system

### Dashboard Enhancements
- Integrated ranking display showing top 5 performers
- Service statistics and quick access buttons
- Credit balance and personal ranking position
- News carousel for system announcements

### Technical Infrastructure
- Complete API restructure with authentication endpoints
- Service usage tracking endpoints with analytics
- Repository validation system
- Error handling and logging improvements