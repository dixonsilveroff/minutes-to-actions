import React from 'react';
import type { Task } from '../types/task';
import styles from './TaskInput.module.css';

interface TaskInputProps {
  onExtract: (text: string) => void;
}

export function TaskInput({ onExtract }: TaskInputProps) {
  const [text, setText] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onExtract(text);
    }
  };

  const handleClear = () => {
    setText('');
  };

  const exampleText = `Engineering Team Meeting - Feb 9, 2026

Action Items:
- Implement user authentication @alice P0 2026-02-15
- Create dashboard UI @bob by 2/20
- Fix payment bug priority: P1
- Review pull requests @charlie`;

  const loadExample = () => {
    setText(exampleText);
  };

  return (
    <div className={styles.container}>
      <form onSubmit={handleSubmit} className={styles.form}>
        <label htmlFor="minutes" className={styles.label}>
          Paste Meeting Minutes
        </label>
        <textarea
          id="minutes"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your meeting minutes here...

Supports formats like:
- Task description @assignee 2026-02-15 P0
• TODO: Task description
1. Task description (assignee: name)
"
          className={styles.textarea}
          rows={15}
        />
        <div className={styles.actions}>
          <button type="submit" className={styles.primaryBtn} disabled={!text.trim()}>
            Extract Tasks
          </button>
          <button type="button" onClick={loadExample} className={styles.secondaryBtn}>
            Load Example
          </button>
          <button type="button" onClick={handleClear} className={styles.secondaryBtn} disabled={!text.trim()}>
            Clear
          </button>
        </div>
      </form>
    </div>
  );
}
