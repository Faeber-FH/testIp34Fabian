import {State} from './state.model';
import {Category} from './category.model';
import {FocusTopic} from './focus-topic.model';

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

export type WorkItemType = 'task' | 'deferred-topic' | 'initiative';
