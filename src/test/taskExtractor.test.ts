import { describe, it, expect } from 'vitest';
import { extractTasks } from '../utils/taskExtractor';

describe('taskExtractor', () => {
  it('extracts simple bullet point tasks', () => {
    const text = `
- Implement user authentication
- Create dashboard UI
- Fix bug in payment flow
    `;
    const tasks = extractTasks(text);
    expect(tasks).toHaveLength(3);
    expect(tasks[0].title).toBe('Implement user authentication');
    expect(tasks[1].title).toBe('Create dashboard UI');
    expect(tasks[2].title).toBe('Fix bug in payment flow');
  });

  it('extracts tasks with @mentions as assignees', () => {
    const text = `
- Update documentation @alice
- Review PR @bob
- Deploy to staging @charlie
    `;
    const tasks = extractTasks(text);
    expect(tasks).toHaveLength(3);
    expect(tasks[0].assignee).toBe('alice');
    expect(tasks[1].assignee).toBe('bob');
    expect(tasks[2].assignee).toBe('charlie');
  });

  it('extracts tasks with ISO dates', () => {
    const text = `
- Launch marketing campaign 2026-03-15
- Complete Q1 review 2026-04-01
    `;
    const tasks = extractTasks(text);
    expect(tasks).toHaveLength(2);
    expect(tasks[0].dueDate).toBe('2026-03-15');
    expect(tasks[1].dueDate).toBe('2026-04-01');
  });

  it('extracts tasks with priority levels', () => {
    const text = `
- Fix production outage [P0]
- Update logging system (P1)
- Refactor old code P2
- Update README priority: P3
    `;
    const tasks = extractTasks(text);
    expect(tasks).toHaveLength(4);
    expect(tasks[0].priority).toBe('P0');
    expect(tasks[1].priority).toBe('P1');
    expect(tasks[2].priority).toBe('P2');
    expect(tasks[3].priority).toBe('P3');
  });

  it('extracts tasks with mixed formats - messy example 1', () => {
    const text = `
TODO: Implement search feature @david 2026-02-20 P1
ACTION: Review security audit
* Update dependencies - assignee: emily by 2/28
    `;
    const tasks = extractTasks(text);
    expect(tasks).toHaveLength(3);
    expect(tasks[0].title).toContain('Implement search feature');
    expect(tasks[0].assignee).toBe('david');
    expect(tasks[0].dueDate).toBe('2026-02-20');
    expect(tasks[0].priority).toBe('P1');
    expect(tasks[1].title).toContain('Review security audit');
    expect(tasks[2].assignee).toBe('emily');
  });

  it('handles numbered lists - messy example 2', () => {
    const text = `
Meeting Notes - Sprint Planning

1. Complete API integration @frank 03/15/2026 [P0]
2. Design new landing page
3. Test mobile responsiveness - due 2026-03-10
    `;
    const tasks = extractTasks(text);
    expect(tasks).toHaveLength(3);
    expect(tasks[0].title).toContain('Complete API integration');
    expect(tasks[0].assignee).toBe('frank');
    expect(tasks[0].dueDate).toBe('2026-03-15');
    expect(tasks[0].priority).toBe('P0');
    expect(tasks[2].dueDate).toBe('2026-03-10');
  });

  it('handles tasks with checkbox syntax - messy example 3', () => {
    const text = `
Project Backlog:
[ ] Implement user settings page @grace P2
[ ] Create unit tests for auth module
[ ] Update API documentation (assignee: henry) 2026-02-25
    `;
    const tasks = extractTasks(text);
    expect(tasks).toHaveLength(3);
    expect(tasks[0].title).toContain('Implement user settings page');
    expect(tasks[0].assignee).toBe('grace');
    expect(tasks[0].priority).toBe('P2');
    expect(tasks[2].assignee).toBe('henry');
    expect(tasks[2].dueDate).toBe('2026-02-25');
  });

  it('handles mixed punctuation and formats - messy example 4', () => {
    const text = `
URGENT TASKS!!!
- Fix critical bug in checkout flow!!! @ivan [P0] 2026-02-10
* Prepare quarterly report... due: 3/1
• Schedule team meeting @julia
    `;
    const tasks = extractTasks(text);
    expect(tasks).toHaveLength(3);
    expect(tasks[0].assignee).toBe('ivan');
    expect(tasks[0].priority).toBe('P0');
    expect(tasks[0].dueDate).toBe('2026-02-10');
    expect(tasks[2].assignee).toBe('julia');
  });

  it('handles tasks with additional context - messy example 5', () => {
    const text = `
Action Items:
- Implement password reset flow @kate
  Need to use email service
  Should support 2FA
- Review code changes priority: 1
  Focus on security vulnerabilities
    `;
    const tasks = extractTasks(text);
    expect(tasks.length).toBeGreaterThanOrEqual(2);
    const kateTask = tasks.find(t => t.assignee === 'kate');
    expect(kateTask).toBeDefined();
    if (kateTask?.notes) {
      expect(kateTask.notes).toContain('email service');
      expect(kateTask.notes).toContain('2FA');
    }
    const reviewTask = tasks.find(t => t.priority === 'P1');
    expect(reviewTask).toBeDefined();
    if (reviewTask?.notes) {
      expect(reviewTask.notes).toContain('security');
    }
  });

  it('handles inconsistent spacing and capitalization - messy example 6', () => {
    const text = `
action items from standup:
-Update   mobile   app    @leo   p3
-   CREATE database migration   2026-02-18
  -FIX broken links   (assignee:   mike  )
    `;
    const tasks = extractTasks(text);
    expect(tasks.length).toBeGreaterThanOrEqual(2);
    const leoTask = tasks.find(t => t.assignee === 'leo');
    expect(leoTask).toBeDefined();
    expect(leoTask!.title).toContain('mobile app');
    expect(leoTask!.priority).toBe('P3');
    const migrTask = tasks.find(t => t.dueDate === '2026-02-18');
    expect(migrTask).toBeDefined();
    const mikeTask = tasks.find(t => t.assignee === 'mike');
    expect(mikeTask).toBeDefined();
  });

  it('handles tasks with multiple metadata patterns - messy example 7', () => {
    const text = `
Weekly Goals:
TODO: Implement search with filters @nina by 2/29 priority: P0
TASK: Send invites to conference 03/05/2026 (P2) @oliver
ACTION: Update team wiki - assignee: paula - 2026-03-01
    `;
    const tasks = extractTasks(text);
    expect(tasks).toHaveLength(3);
    expect(tasks[0].title).toContain('Implement search with filters');
    expect(tasks[0].assignee).toBe('nina');
    expect(tasks[0].priority).toBe('P0');
    expect(tasks[1].assignee).toBe('oliver');
    expect(tasks[1].dueDate).toBe('2026-03-05');
    expect(tasks[1].priority).toBe('P2');
    expect(tasks[2].assignee).toBe('paula');
    expect(tasks[2].dueDate).toBe('2026-03-01');
  });

  it('handles real meeting minutes format - messy example 8', () => {
    const text = `
Engineering Team Meeting - Feb 9, 2026

Attendees: Alice, Bob, Charlie, Diana

Discussion Points:
- Sprint retrospective went well
- Need to improve test coverage

Action Items:
1. Create integration tests @alice P1 2026-02-15
2. Update deployment scripts
   Charlie will handle this by end of week
3. Review architecture docs - Diana - due 2/20

Next meeting: Feb 16, 2026
    `;
    const tasks = extractTasks(text);
    expect(tasks.length).toBeGreaterThanOrEqual(3);
    const aliceTask = tasks.find(t => t.assignee === 'alice');
    expect(aliceTask).toBeDefined();
    expect(aliceTask!.title).toContain('integration tests');
    expect(aliceTask!.priority).toBe('P1');
    expect(aliceTask!.dueDate).toBe('2026-02-15');
    expect(tasks.some(t => t.title.toLowerCase().includes('deployment'))).toBe(true);
    expect(tasks.some(t => t.title.toLowerCase().includes('architecture'))).toBe(true);
  });

  it('handles tasks embedded in prose - messy example 9', () => {
    const text = `
We discussed the new feature launch. 

Key decisions:
Implement OAuth integration @quinn by 3/10 [P0]
The team agreed we need better error handling.
Create monitoring dashboard @ryan P2
We should also schedule a design review.
    `;
    const tasks = extractTasks(text);
    expect(tasks.length).toBeGreaterThanOrEqual(2);
    const quinnTask = tasks.find(t => t.assignee === 'quinn');
    expect(quinnTask).toBeDefined();
    expect(quinnTask!.title).toContain('OAuth integration');
    expect(quinnTask!.dueDate).toBe('2026-03-10');
    expect(quinnTask!.priority).toBe('P0');
    const ryanTask = tasks.find(t => t.assignee === 'ryan');
    expect(ryanTask).toBeDefined();
    expect(ryanTask!.title).toContain('monitoring dashboard');
    expect(ryanTask!.priority).toBe('P2');
  });

  it('handles edge case with minimal info - messy example 10', () => {
    const text = `
Quick notes:
- @sam needs to test something
- Deploy tomorrow
- Review and approve
    `;
    const tasks = extractTasks(text);
    expect(tasks).toHaveLength(3);
    expect(tasks[0].assignee).toBe('sam');
    expect(tasks[1].title).toContain('Deploy tomorrow');
    expect(tasks[2].title).toContain('Review and approve');
  });

  it('handles complex real-world scenario - messy example 11', () => {
    const text = `
PRODUCT TEAM SYNC - FEB 9

Discussed user feedback and roadmap priorities

HIGH PRIORITY ITEMS:
* Fix mobile app crash on iOS [P0] @taylor 2026-02-11
  Users reporting this after latest update
  Need hotfix ASAP
* Implement dark mode feature (assignee: uma) due: 2/28 priority: P1

MEDIUM PRIORITY:
TODO: Add export to CSV functionality @victor P2
ACTION: Update privacy policy 2026-03-15

LOW PRIORITY:
- Improve onboarding flow
  Should include tutorial videos
  @wendy will design mockups
    `;
    const tasks = extractTasks(text);
    expect(tasks.length).toBeGreaterThanOrEqual(5);
    const taylorTask = tasks.find(t => t.assignee === 'taylor');
    expect(taylorTask).toBeDefined();
    expect(taylorTask!.priority).toBe('P0');
    expect(taylorTask!.dueDate).toBe('2026-02-11');
    const umaTask = tasks.find(t => t.assignee === 'uma');
    expect(umaTask).toBeDefined();
    expect(umaTask!.priority).toBe('P1');
    const victorTask = tasks.find(t => t.assignee === 'victor');
    expect(victorTask).toBeDefined();
    expect(victorTask!.priority).toBe('P2');
    expect(tasks.some(t => t.dueDate === '2026-03-15')).toBe(true);
    const wendyTask = tasks.find(t => t.assignee === 'wendy');
    expect(wendyTask).toBeDefined();
  });

  it('handles empty and whitespace-only input - messy example 12', () => {
    const text = `
    
    
    
    `;
    const tasks = extractTasks(text);
    expect(tasks).toHaveLength(0);
  });

  it('extracts action verbs in natural language', () => {
    const text = `
We need to finish the API documentation by next week.
Update the user guide with new screenshots @xander
Someone should contact the design team about the mockups.
    `;
    const tasks = extractTasks(text);
    expect(tasks.length).toBeGreaterThan(0);
    expect(tasks.some(t => t.assignee === 'xander')).toBe(true);
  });
});
