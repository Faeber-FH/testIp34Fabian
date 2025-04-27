export interface Project {
  idProject: number;
  name: string;
  owner: string;
  startDate: string;
  endDate: string;
  strategic: boolean;
  effortDay: number;
  dayCost: number;
  budget: number;
  points: number;
  progress: number;
  stateId: number;
  phaseId: number;
  focusTopicId: number;
  programId: number;
  classId: number;
  providerId: number;
  projectTypeId: number;
  colorId: number;
  scheduleTypeId: number;
}
