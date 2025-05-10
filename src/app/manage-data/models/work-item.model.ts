import {ActionField} from './action-field.model';
import {State} from './state.model';
import {Category} from './category.model';

export interface WorkItem {
  idWorkItem: number;
  identifier: string;
  name: string;
  description: string;
  owner: string;
  progress: number;
  points: number;
  state: State;
  actionField: ActionField;
  category: Category;
}
