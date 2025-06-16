import {State} from './state.model';
import {Phase} from './phase.model';
import {FocusTopic} from './focus-topic.model';
import {Program} from './program.model';
import {ClassEntity} from './class-entity.model';
import {Provider} from './provider.model';
import {ProjectType} from './project-type.model';
import {Color} from './color.model';
import {ScheduleType} from './schedule-type.model';

/**
 * Represents a project with its basic details.
 */
export interface Project {
  idProject: number;
  name: string;
  owner: string;
  created: string;
  id: string;
  startDate: string;
  endDate: string;
  strategic: boolean;
  effortDay: number;
  dayCost: number;
  budget: number;
  points: number;
  progress: number;
  state: State;
  phase: Phase;
  focusTopic: FocusTopic;
  program?: Program;
  projectClass?: ClassEntity;
  provider?: Provider;
  projectType?: ProjectType;
  color?: Color;
  scheduleType?: ScheduleType;
}

/**
 * Represents the attributes of a project.
 */
export const projectAttributes: string[] = [
  'name', 'owner', 'created', 'startDate', 'endDate', 'strategic',
  'effortDay', 'dayCost', 'budget', 'points', 'progress',
  'state', 'phase', 'focusTopic', 'program', 'projectClass', 'provider', 'projectType', 'color', 'scheduleType'
];