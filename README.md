# Terminal Chat

A terminal-style chat application built with React and Supabase that provides real-time global chat functionality with a retro terminal interface.

## Features

- Terminal-style user interface with retro green-on-black aesthetics
- User registration and login system with secure password hashing
- Real-time global chat with live message updates
- Persistent chat history stored in Supabase
- Command-based authentication (register/login commands)
- No local storage - authentication required on each session
- Responsive design that works on desktop and mobile devices

## Prerequisites

- Node.js (version 16 or higher)
- A Supabase account and project

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd terminal-chat
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up your Supabase project:
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to your project dashboard and note your project URL and anon key

4. Configure environment variables:
   - Copy the `.env` file and update it with your Supabase credentials:
     ```
     VITE_SUPABASE_URL=your_supabase_project_url
     VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
     ```

5. Set up the database schema:
   - Go to your Supabase project dashboard
   - Navigate to the SQL Editor
   - Run the SQL commands from the `supabase-schema.sql` file included in this repository

6. Start the development server:
   ```bash
   npm run dev
   ```

7. Open your browser and navigate to `http://localhost:5173`

## Usage

### Authentication

When you first load the website, you'll see a terminal interface with instructions. Use these commands:

**Register a new account:**
```
register <username> <password> <confirm_password>
```

**Login to an existing account:**
```
login <username> <password>
```

### Chat

After successful login, you can:
- Type messages and press Enter to send them to the global chat
- See messages from all connected users in real-time
- View chat history from previous sessions

### Example Usage

```
register john mypassword mypassword
login john mypassword
Hello everyone!
How is everyone doing today?
```

## Database Schema

The application uses two main tables:

- **users**: Stores user account information
- **chat_messages**: Stores chat messages with timestamps

See `supabase-schema.sql` for the complete database schema.

## Security Features

- Passwords are hashed using SHA-256 before storage
- Row Level Security (RLS) policies protect user data
- Authentication state is managed through Supabase Auth
- No sensitive data is stored in local storage

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Project Structure

```
src/
├── components/
│   ├── TerminalChat.tsx    # Main terminal interface component
│   └── TerminalChat.css    # Terminal styling
├── lib/
│   ├── supabase.ts         # Supabase client configuration
│   └── auth.ts             # Authentication utilities
├── App.tsx                 # Main application component
└── main.tsx               # Application entry point
```

## Deployment

To deploy this application:

1. Build the project:
   ```bash
   npm run build
   ```

2. Deploy the `dist` folder to your hosting platform (Netlify, Vercel, etc.)

3. Set up your environment variables in your hosting platform:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

4. Ensure your Supabase database is accessible and the schema has been applied

## Troubleshooting

### Common Issues

1. **"Missing Supabase environment variables" error:**
   - Ensure your `.env` file contains the correct Supabase URL and anon key

2. **Authentication not working:**
   - Check that the database schema has been properly applied in Supabase
   - Verify your Supabase project is active

3. **Real-time updates not working:**
   - Ensure Row Level Security policies are correctly configured
   - Check that the chat_messages table allows read access for all users

4. **Build errors:**
   - Make sure Node.js version 16 or higher is installed
   - Clear node_modules and reinstall: `rm -rf node_modules && npm install`

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## License

This project is licensed under the MIT License.
