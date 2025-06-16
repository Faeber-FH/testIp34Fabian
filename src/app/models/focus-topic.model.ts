import {ActionField} from './action-field.model';

/**
 * Represents a focus topic with its basic details.
 */
export interface FocusTopic {
  idFocusTopic: number;
  name: string;
  actionField: ActionField;
}
