import type { Task, Priority } from '../types/task';

export function extractTasks(text: string): Task[] {
  const tasks: Task[] = [];
  const lines = text.split('\n');
  
  let currentTask: Partial<Task> | null = null;
  let taskCounter = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Check if this line starts a new task
    const taskMatch = matchTaskLine(line);
    
    if (taskMatch) {
      // Save previous task if exists
      if (currentTask && currentTask.title) {
        tasks.push(finalizeTask(currentTask, ++taskCounter));
      }
      
      // Start new task
      currentTask = {
        title: taskMatch.title,
        assignee: taskMatch.assignee,
        dueDate: taskMatch.dueDate,
        priority: taskMatch.priority,
        notes: taskMatch.notes,
      };
    } else if (currentTask) {
      // Check if this is additional context for the current task
      const assigneeMatch = extractAssignee(line);
      const dateMatch = extractDate(line);
      const priorityMatch = extractPriority(line);
      
      if (assigneeMatch && !currentTask.assignee) {
        currentTask.assignee = assigneeMatch;
      }
      if (dateMatch && !currentTask.dueDate) {
        currentTask.dueDate = dateMatch;
      }
      if (priorityMatch && !currentTask.priority) {
        currentTask.priority = priorityMatch;
      }
      
      // Add as notes if it's relevant context
      if (!assigneeMatch && !dateMatch && !priorityMatch && line.length > 5) {
        currentTask.notes = currentTask.notes 
          ? `${currentTask.notes} ${line}`
          : line;
      }
    }
  }

  // Save last task
  if (currentTask && currentTask.title) {
    tasks.push(finalizeTask(currentTask, ++taskCounter));
  }

  return tasks;
}

function matchTaskLine(line: string): Partial<Task> | null {
  // Pattern 1: Bullet points (-, *, •, -, TODO:, ACTION:, [ ])
  const bulletPatterns = [
    /^[-*•]\s*(.+)$/,  // Allow optional space after bullet
    /^\[\s*\]\s+(.+)$/,
    /^TODO:\s*(.+)$/i,
    /^ACTION:\s*(.+)$/i,
    /^TASK:\s*(.+)$/i,
    /^\d+\.\s+(.+)$/,
  ];

  for (const pattern of bulletPatterns) {
    const match = line.match(pattern);
    if (match) {
      return parseTaskDetails(match[1]);
    }
  }

  // Pattern 2: Standalone lines that look like tasks
  if (line.length > 10 && /^[A-Z]/.test(line) && !line.endsWith(':')) {
    const lowerLine = line.toLowerCase();
    const taskKeywords = ['implement', 'create', 'update', 'fix', 'review', 'send', 'schedule', 'prepare', 'complete', 'finish', 'add', 'remove', 'test', 'deploy', 'follow up', 'contact', 'email'];
    
    if (taskKeywords.some(keyword => lowerLine.includes(keyword))) {
      return parseTaskDetails(line);
    }
  }

  return null;
}

function parseTaskDetails(titleText: string): Partial<Task> {
  let title = titleText;
  let assignee: string | undefined;
  let dueDate: string | undefined;
  let priority: Priority | undefined;
  let notes: string | undefined;

  // Extract assignee (patterns: @name, (assignee: name), - assignee: name)
  const assigneeMatch = extractAssignee(title);
  if (assigneeMatch) {
    assignee = assigneeMatch;
    title = title.replace(/@\w+/g, '').replace(/\(?\s*assignee:\s*\w+\s*\)?/gi, '').replace(/-\s*assignee:\s*\w+/gi, '');
  }

  // Extract date
  const dateMatch = extractDate(title);
  if (dateMatch) {
    dueDate = dateMatch;
    title = title.replace(/\d{4}-\d{2}-\d{2}/, '').replace(/\d{1,2}\/\d{1,2}\/\d{4}/, '').replace(/\d{1,2}\/\d{1,2}/, '');
    title = title.replace(/by\s+\d{1,2}\/\d{1,2}/gi, '').replace(/due\s*:?\s*\d{1,2}\/\d{1,2}/gi, '');
  }

  // Extract priority
  const priorityMatch = extractPriority(title);
  if (priorityMatch) {
    priority = priorityMatch;
    title = title.replace(/\[?P[0-3]\]?/gi, '').replace(/\(P[0-3]\)/gi, '').replace(/priority\s*:?\s*P?[0-3]/gi, '');
  }

  // Clean up title
  title = title.replace(/\s+/g, ' ').replace(/^[-:\s]+|[-:\s]+$/g, '').trim();

  return { title, assignee, dueDate, priority, notes };
}

function extractAssignee(text: string): string | undefined {
  // Pattern 1: @username
  const atMatch = text.match(/@(\w+)/);
  if (atMatch) return atMatch[1];

  // Pattern 2: assignee: name or (assignee: name)
  const assigneeMatch = text.match(/\(?\s*assignee:\s*(\w+)\s*\)?/i);
  if (assigneeMatch) return assigneeMatch[1];

  // Pattern 3: - assignee: name
  const dashAssignee = text.match(/-\s*assignee:\s*(\w+)/i);
  if (dashAssignee) return dashAssignee[1];

  return undefined;
}

function extractDate(text: string): string | undefined {
  // Pattern 1: YYYY-MM-DD
  const isoMatch = text.match(/(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) return isoMatch[1];

  // Pattern 2: MM/DD/YYYY -> convert to YYYY-MM-DD
  const usDateMatch = text.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (usDateMatch) {
    const month = usDateMatch[1].padStart(2, '0');
    const day = usDateMatch[2].padStart(2, '0');
    const year = usDateMatch[3];
    return `${year}-${month}-${day}`;
  }

  // Pattern 3: MM/DD (assume current or next year)
  const shortDateMatch = text.match(/(?:by|due)\s*:?\s*(\d{1,2})\/(\d{1,2})/i);
  if (shortDateMatch) {
    const month = shortDateMatch[1].padStart(2, '0');
    const day = shortDateMatch[2].padStart(2, '0');
    const year = new Date().getFullYear();
    return `${year}-${month}-${day}`;
  }

  return undefined;
}

function extractPriority(text: string): Priority | undefined {
  // Pattern: P0, P1, P2, P3, [P0], (P1), priority: P2, etc.
  const priorityMatch = text.match(/\[?P([0-3])\]?|\(P([0-3])\)|priority\s*:?\s*P?([0-3])/i);
  if (priorityMatch) {
    const level = priorityMatch[1] || priorityMatch[2] || priorityMatch[3];
    return `P${level}` as Priority;
  }
  return undefined;
}

function finalizeTask(task: Partial<Task>, counter: number): Task {
  return {
    id: `task-${counter}-${Date.now()}`,
    title: task.title || 'Untitled Task',
    assignee: task.assignee,
    dueDate: task.dueDate,
    priority: task.priority,
    notes: task.notes,
  };
}
