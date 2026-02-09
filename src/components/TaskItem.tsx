import React from 'react';
import type { Task, Priority } from '../types/task';
import styles from './TaskItem.module.css';

interface TaskItemProps {
  task: Task;
  onUpdate: (updates: Partial<Task>) => void;
  onDelete: () => void;
}

export function TaskItem({ task, onUpdate, onDelete }: TaskItemProps) {
  const [isEditing, setIsEditing] = React.useState(false);
  const [editedTask, setEditedTask] = React.useState(task);

  const handleSave = () => {
    onUpdate(editedTask);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedTask(task);
    setIsEditing(false);
  };

  const priorityColors: Record<Priority, string> = {
    P0: '#ef4444',
    P1: '#f97316',
    P2: '#eab308',
    P3: '#3b82f6',
  };

  if (isEditing) {
    return (
      <div className={styles.card}>
        <div className={styles.form}>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Title *</label>
            <input
              type="text"
              value={editedTask.title}
              onChange={(e) => setEditedTask({ ...editedTask, title: e.target.value })}
              className={styles.input}
            />
          </div>
          
          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Assignee</label>
              <input
                type="text"
                value={editedTask.assignee || ''}
                onChange={(e) => setEditedTask({ ...editedTask, assignee: e.target.value || undefined })}
                placeholder="@username"
                className={styles.input}
              />
            </div>
            
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Due Date</label>
              <input
                type="date"
                value={editedTask.dueDate || ''}
                onChange={(e) => setEditedTask({ ...editedTask, dueDate: e.target.value || undefined })}
                className={styles.input}
              />
            </div>
            
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Priority</label>
              <select
                value={editedTask.priority || ''}
                onChange={(e) => setEditedTask({ ...editedTask, priority: (e.target.value || undefined) as Priority | undefined })}
                className={styles.select}
              >
                <option value="">None</option>
                <option value="P0">P0</option>
                <option value="P1">P1</option>
                <option value="P2">P2</option>
                <option value="P3">P3</option>
              </select>
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Notes</label>
            <textarea
              value={editedTask.notes || ''}
              onChange={(e) => setEditedTask({ ...editedTask, notes: e.target.value || undefined })}
              className={styles.textarea}
              rows={2}
            />
          </div>

          <div className={styles.actions}>
            <button onClick={handleSave} className={styles.saveBtn}>
              Save
            </button>
            <button onClick={handleCancel} className={styles.cancelBtn}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.card}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h3 className={styles.title}>{task.title}</h3>
          {task.priority && (
            <span 
              className={styles.badge}
              style={{ backgroundColor: priorityColors[task.priority] }}
            >
              {task.priority}
            </span>
          )}
        </div>
        
        <div className={styles.metadata}>
          {task.assignee && (
            <span className={styles.metaItem}>
              <span className={styles.metaLabel}>Assignee:</span> @{task.assignee}
            </span>
          )}
          {task.dueDate && (
            <span className={styles.metaItem}>
              <span className={styles.metaLabel}>Due:</span> {task.dueDate}
            </span>
          )}
        </div>

        {task.notes && (
          <p className={styles.notes}>{task.notes}</p>
        )}

        <div className={styles.actions}>
          <button onClick={() => setIsEditing(true)} className={styles.editBtn}>
            Edit
          </button>
          <button onClick={onDelete} className={styles.deleteBtn}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
