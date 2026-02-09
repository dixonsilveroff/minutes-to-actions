import React from 'react';
import type { Task } from '../types/task';
import { TaskItem } from './TaskItem';
import styles from './TaskList.module.css';

interface TaskListProps {
  tasks: Task[];
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
  onExportPDF: () => void;
}

export function TaskList({ tasks, onUpdateTask, onDeleteTask, onExportPDF }: TaskListProps) {
  if (tasks.length === 0) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Extracted Tasks ({tasks.length})</h2>
        <button onClick={onExportPDF} className={styles.exportBtn}>
          Export to PDF
        </button>
      </div>
      <div className={styles.list}>
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onUpdate={(updates) => onUpdateTask(task.id, updates)}
            onDelete={() => onDeleteTask(task.id)}
          />
        ))}
      </div>
    </div>
  );
}
