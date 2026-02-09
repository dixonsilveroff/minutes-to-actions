# Mins2Actions

**Extract action items from meeting minutes instantly** – A frontend-only web app that turns messy meeting notes into structured, editable tasks with PDF export.

![Tech Stack](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=fff)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=000)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=fff)

## ✨ Features

- 🎯 **Deterministic Extraction** – Uses regex/heuristics (no external APIs or AI)
- 📝 **Multiple Formats** – Supports bullets (`-`, `*`, `•`), numbered lists, TODO/ACTION items, checkboxes
- 🏷️ **Smart Metadata** – Extracts `@mentions`, dates (ISO/US format), priorities (P0-P3)
- ✏️ **Inline Editing** – Edit tasks directly in the UI before export
- 📄 **PDF Export** – Clean, professional PDF output
- 🚀 **Zero Backend** – Runs entirely in the browser

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

Visit `http://localhost:5173` and start extracting tasks!

## 📋 Usage

1. **Paste meeting minutes** into the textarea
2. Click **"Extract Tasks"** to parse action items
3. **Edit** any tasks as needed (title, assignee, due date, priority, notes)
4. **Export to PDF** for distribution

### Supported Formats

```text
- Task description @alice 2026-02-15 P0
• TODO: Task description by 2/20
1. Task description (assignee: bob) priority: P1
[ ] ACTION: Task description @charlie
```

## 🧪 Testing

The extractor includes **17 comprehensive tests** covering messy real-world scenarios:

```bash
npm test              # Run tests in watch mode
npm test -- --run     # Run tests once
npm run test:coverage # Generate coverage report
```

## 📦 Tech Stack

- **Vite** – Fast build tool and dev server
- **React 19** – UI framework
- **TypeScript** – Type safety
- **Zod** – Schema validation
- **@react-pdf/renderer** – PDF generation
- **Vitest** – Unit testing

## 🏗️ Project Structure

```
src/
├── components/        # React UI components
│   ├── TaskInput.tsx  # Meeting minutes input
│   ├── TaskList.tsx   # List of extracted tasks
│   └── TaskItem.tsx   # Individual task card
├── types/            # TypeScript types & schemas
│   └── task.ts       # Task type definition
├── utils/            # Business logic
│   ├── taskExtractor.ts  # Extraction heuristics
│   └── pdfExport.tsx     # PDF generation
└── test/             # Test files
    └── taskExtractor.test.ts
```

## 📝 Task Schema

```typescript
interface Task {
  id: string;
  title: string;              // Required
  assignee?: string;          // Optional @mention
  dueDate?: string;           // Optional YYYY-MM-DD
  priority?: 'P0'|'P1'|'P2'|'P3';  // Optional
  notes?: string;             // Optional context
}
```

## 🎨 Design Philosophy

- **Minimal & Clean** – No clutter, works immediately
- **No External Dependencies** – All logic is local
- **Judge-Friendly** – Professional output suitable for distribution
- **Mobile-Responsive** – Works on all screen sizes

## 🛠️ Development

```bash
# Lint code
npm run lint

# Preview production build
npm run preview

# Type check
npm run build  # Includes tsc
```

## 📄 License

MIT

---

**Made with ❤️ using Vite + React + TypeScript**
