# Address Validation Application

A modern React application for validating and managing address data with file upload capabilities and user management. This application helps organizations efficiently process and validate large sets of address data through a user-friendly interface.

## Features

### File Processing
- Support for multiple file formats (.csv, .xlsx, .xls)
- Modern drag-and-drop file upload interface
- Real-time upload progress tracking
- File size display in KB/MB
- Preview capabilities before processing
- Batch processing support
- File validation and error checking
- Progress indicators during processing

### Address Management
- Address validation and verification
- Separate views for valid and invalid addresses
- Pagination for large datasets
- Tabulated view of address components:
  - Street Address
  - City
  - State
  - ZIP Code
  - County
- Export functionality for processed data
- Bulk actions for address management
- Search and filter capabilities
- Sort functionality for all columns

### User Management
- Role-based access control (Admin/User)
- User profile management
- Secure authentication with Supabase
- Email verification
- Password management
- User activity logging
- Profile picture upload
- Account settings customization
- Session management

### UI/UX
- Modern Material-UI components
- Responsive design for all screen sizes
- Interactive data tables
- Progress indicators
- Toast notifications for user feedback
- Dark/Light theme support
- Intuitive navigation
- Keyboard shortcuts
- Loading states and animations
- Error boundaries and fallbacks

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Supabase account
- Modern web browser
- Git

### Installation

1. Clone the repository

```bash
git clone <repository-url>
cd address-validation-app
```

2. Install dependencies

```bash
npm install
# or
yarn install
```

3. Set up environment variables
Create a `.env` file in the root directory:
```env
REACT_APP_SUPABASE_URL=your_supabase_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
REACT_APP_API_URL=your_api_url
REACT_APP_STORAGE_BUCKET=your_storage_bucket
```

4. Start the development server
```bash
npm start
# or
yarn start
```

### Supabase Setup

1. Create a new Supabase project
2. Set up authentication providers
3. Create necessary database tables:
```sql
-- Users table
create table public.user_roles (
  id uuid references auth.users on delete cascade primary key,
  role user_role default 'user'::user_role
);

-- Address table
create table public.addresses (
  id uuid default uuid_generate_v4() primary key,
  street_address text,
  city text,
  state text,
  zip_code text,
  county text,
  validated boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now()),
  user_id uuid references auth.users(id)
);
```

## Usage

### Authentication

1. **Sign Up**
   - Navigate to /signup
   - Fill in required information
   - Verify email address

2. **Login**
   - Use email/password
   - Or use social authentication
   - Two-factor authentication (if enabled)

### File Upload

1. **Upload Process**
   - Drag and drop files or click to browse
   - Supported formats: CSV, Excel
   - File size limit: 10MB
   - Preview before processing

2. **File Processing**
   - Automatic validation
   - Progress tracking
   - Error handling
   - Results preview

### Address Validation

1. **Processing Options**
   - Bulk validation
   - Individual address check
   - Custom validation rules

2. **Results Management**
   - Export to CSV/Excel
   - Filter invalid addresses
   - Edit and revalidate
   - Batch actions

### Admin Features

1. **User Management**
   - Create/Edit users
   - Assign roles
   - Monitor activity
   - Reset passwords

2. **System Settings**
   - Configure validation rules
   - Set file size limits
   - Manage API keys
   - View system logs

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── common/         # Shared components
│   ├── forms/          # Form components
│   └── layout/         # Layout components
├── pages/              # Page components
│   ├── auth/          # Authentication pages
│   ├── dashboard/     # Dashboard pages
│   └── admin/         # Admin pages
├── sections/           # Feature-specific components
│   ├── dashboard/     # Dashboard sections
│   └── settings/      # Settings sections
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
│   ├── api/           # API utilities
│   ├── validation/    # Validation helpers
│   └── formatting/    # Formatting utilities
├── contexts/           # React contexts
├── types/              # TypeScript types
└── api/                # API integration
```

## Built With

- [React](https://reactjs.org/) - Frontend framework
- [TypeScript](https://www.typescriptlang.org/) - Type checking
- [Material-UI](https://mui.com/) - UI component library
- [Supabase](https://supabase.io/) - Backend as a Service
- [React Router](https://reactrouter.com/) - Routing
- [React Hook Form](https://react-hook-form.com/) - Form handling
- [Yup](https://github.com/jquense/yup) - Schema validation
- [date-fns](https://date-fns.org/) - Date manipulation
- [xlsx](https://sheetjs.com/) - Excel file handling

## Development

### Code Style
- ESLint for linting
- Prettier for code formatting
- Husky for pre-commit hooks

### Testing
- Jest for unit testing
- React Testing Library for component testing
- Cypress for E2E testing

### Building
```bash
npm run build
# or
yarn build
```

### Deployment
```bash
npm run deploy
# or
yarn deploy
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Commit Guidelines
- Use conventional commits
- Include issue references
- Keep commits atomic

## License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details

## Support

For support, email support@addressvalidation.com or join our Slack channel.

## Acknowledgments

- Create React App for the initial project setup
- Material-UI for the component library
- Supabase for authentication and backend services
- All contributors who have helped with the project

## Roadmap

- [ ] Add support for international addresses
- [ ] Implement address standardization
- [ ] Add batch processing improvements
- [ ] Enhance validation rules
- [ ] Add more export formats
- [ ] Implement address suggestions