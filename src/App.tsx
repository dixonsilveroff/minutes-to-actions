import React from 'react';
import { TaskInput } from './components/TaskInput';
import { TaskList } from './components/TaskList';
import { extractTasks } from './utils/taskExtractor';
import { exportTasksToPDF } from './utils/pdfExport';
import type { Task } from './types/task';
import './App.css';

function App() {
  const [tasks, setTasks] = React.useState<Task[]>([]);

  const handleExtract = (text: string) => {
    const extractedTasks = extractTasks(text);
    setTasks(extractedTasks);
  };

  const handleUpdateTask = (id: string, updates: Partial<Task>) => {
    setTasks(prev => 
      prev.map(task => 
        task.id === id ? { ...task, ...updates } : task
      )
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  };

  const handleExportPDF = async () => {
    if (tasks.length > 0) {
      await exportTasksToPDF(tasks);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Mins2Actions</h1>
        <p className="app-subtitle">Extract action items from meeting minutes</p>
      </header>

      <main className="app-main">
        <TaskInput onExtract={handleExtract} />
        <TaskList 
          tasks={tasks}
          onUpdateTask={handleUpdateTask}
          onDeleteTask={handleDeleteTask}
          onExportPDF={handleExportPDF}
        />
      </main>
    </div>
  );
}

export default App;

