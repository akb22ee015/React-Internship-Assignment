# Art Institute of Chicago - Artwork Gallery

A modern React application that allows users to browse and explore artworks from The Art Institute of Chicago. Built with React, TypeScript, and Vite, featuring a responsive design and rich filtering capabilities.

## Implementation Requirements

### Core Requirements

1. ✅ Created with Vite
2. ✅ Uses TypeScript (JavaScript not accepted)
3. ✅ Implements PrimeReact DataTable
4. ✅ Server-side pagination
5. ✅ Row selection with persistence across pages

### Key Implementation Details

- Initial load fetches first page data only
- Pagination implemented with server-side data fetching
- Custom row selection panel with persistence
- No storing of all rows in memory (memory efficient)
- Fresh API calls on every page change
- Selection/deselection state persists across page navigation

### Important Implementation Notes

- The application does NOT store all fetched rows in memory to prevent memory issues
- Each page change triggers a new API call, even for previously visited pages
- Row selection state is maintained when navigating between pages
- Selection persistence works bidirectionally (select/deselect)

## Features

- 🖼️ Browse artworks from The Art Institute of Chicago
- 🔍 Advanced filtering and search capabilities
- ✨ Modern UI with shadcn/ui components
- 📱 Responsive design for all devices
- 🎨 Rich artwork details and information
- ⚡ Fast performance with Vite
- 🎯 Type-safe development with TypeScript

## Tech Stack

- **Framework:** React
- **Build Tool:** Vite
- **Language:** TypeScript
- **UI Components:**
  - shadcn/ui
  - Radix UI
  - PrimeReact
- **Styling:** Tailwind CSS
- **Form Handling:** react-hook-form
- **Data Fetching:** TanStack Query

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:

```bash
git clone https://github.com/yourusername/artwork-gallery.git
cd artwork-gallery
```

2. Install dependencies:

```bash
npm install
# or
yarn install
```

3. Start the development server:

```bash
npm run dev
# or
yarn dev
```

The application will be available at `http://localhost:8080`

### Building for Production

To create a production build:

```bash
npm run build
# or
yarn build
```

The built files will be in the `dist` directory.

## Project Structure

```
src/
├── components/      # React components
│   ├── ui/         # UI components from shadcn/ui
│   └── ArtworkTable.tsx  # Main data table component
├── hooks/          # Custom React hooks
├── lib/            # Utility functions
├── pages/          # Page components
└── types/          # TypeScript type definitions
    └── artwork.ts  # Artwork type definitions
```

## Implementation Steps

1. **Project Setup**

   - Create React app using Vite
   - Configure TypeScript
   - Install required dependencies

2. **PrimeReact Integration**

   - Add PrimeReact DataTable component
   - Configure basic table structure
   - Style table components

3. **Data Fetching**

   - Implement initial page data fetch
   - Add server-side pagination
   - Ensure fresh data fetch on page change

4. **Row Selection**

   - Add checkbox selection functionality
   - Implement "Select All" feature
   - Create custom selection panel
   - Implement selection persistence across pages

5. **Memory Management**
   - Ensure no storage of complete dataset
   - Implement efficient page data management
   - Validate memory usage patterns

## Deployment

This project is configured for easy deployment on Netlify. The `netlify.toml` file includes all necessary configuration for deployment.

To deploy:

1. Push your code to GitHub
2. Connect your repository to Netlify
3. Netlify will automatically build and deploy your site

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Create production build
- `npm run build:dev` - Create development build
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the [MIT License](LICENSE).
