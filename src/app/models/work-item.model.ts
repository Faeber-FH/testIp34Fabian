import {State} from './state.model';
import {Category} from './category.model';
import {FocusTopic} from './focus-topic.model';

/**
 * Represents a work item with its basic details.
 */
export interface WorkItem {
  idWorkItem: number;
  identifier: string;
  name: string;
  description: string;
  owner: string;
  progress: number;
  points: number;
  state: State;
  focusTopic: FocusTopic;
  category: Category;
}

/**
 * Represents the form values for a work item.
 */
export interface WorkItemFormValues {
  identifier: string;
  name: string;
  description: string;
  owner: string;
  progress: number;
  points: number;
  state: number;
  focusTopic: number;
  category: number;
}

/**
 * Represents the type of a work item.
 */
export type WorkItemType = 'task' | 'deferred-topic' | 'initiative';

/**
 * Represents the attributes of a work item.
 */
export const workItemAttributes: string[] = [
  'identifier', 'name', 'description', 'owner', 'progress', 'points',
  'state', 'focusTopic', 'category'
];