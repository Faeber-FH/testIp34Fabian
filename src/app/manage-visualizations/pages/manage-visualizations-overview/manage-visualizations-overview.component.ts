import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FocusTopic } from '../../../models/focus-topic.model';
import { FocusTopicService } from '../../../services/focus-topic/focus-topic.service';
import { Project } from '../../../models/project.model';
import { ProjectService } from '../../../services/project/project.service';
import { AppState } from '../../../models/app-state.model';
import { AddVisualizationComponent } from '../../components/add-visualization/add-visualization.component';


@Component({
  selector: 'app-manage-visualizations-overview',
  templateUrl: './manage-visualizations-overview.component.html',
  styleUrls: ['./manage-visualizations-overview.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    AddVisualizationComponent
  ]
})
export class ManageVisualizationsOverviewComponent implements OnInit, OnDestroy {
  private readonly focusTopicService = inject(FocusTopicService);
  private readonly projectService = inject(ProjectService);
  private readonly fb = inject(FormBuilder);
  private readonly destroy$ = new Subject<void>();

  visualizationForm!: FormGroup;
  focusTopics: FocusTopic[] = [];

  appState: AppState = AppState.Initializing;
  currentScreen: 'selection' | 'visualization' = 'selection';
  selectedFocusTopic: FocusTopic | null = null;
  filteredProjects: Project[] = [];
  isLoadingProjects = false;

  /**
   * Initializes the component, form, and loads initial data.
   */
  ngOnInit(): void {
    this.appState = AppState.Loading;
    this.visualizationForm = this.fb.group({
      selectedFocusTopic: [null, Validators.required]
    });

    this.loadFocusTopics();
  }

  /**
   * Loads focus topics from the FocusTopicService.
   */
  loadFocusTopics(): void {
    this.appState = AppState.Loading;
    this.focusTopicService.getFocusTopics()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: FocusTopic[]) => {
          this.focusTopics = data;
          this.appState = AppState.Ready;
        },
        error: () => {
          this.appState = AppState.Error;
        }
      });
  }

  /**
   * Handles the Add Visualization button click.
   */
  onAddVisualization(): void {
    const selectedFocusTopicId = this.visualizationForm.get('selectedFocusTopic')?.value;
    if (selectedFocusTopicId) {
      this.selectedFocusTopic = this.focusTopics.find(topic => topic.idFocusTopic === selectedFocusTopicId) || null;
      this.currentScreen = 'visualization';
      this.loadProjectsForFocusTopic(selectedFocusTopicId);
    }
  }

  /**
   * Handles the cancel event from the add visualization component.
   */
  onCancelVisualization(): void {
    this.currentScreen = 'selection';
    this.selectedFocusTopic = null;
    this.filteredProjects = [];
    this.isLoadingProjects = false;
  }

  /**
   * Loads projects for the selected focus topic.
   * @param focusTopicId - The ID of the selected focus topic.
   */
  private loadProjectsForFocusTopic(focusTopicId: number): void {
    this.isLoadingProjects = true;
    this.filteredProjects = [];

    this.projectService.getProjects().pipe(takeUntil(this.destroy$)).subscribe({
      next: (allProjects: Project[]) => {
        this.filteredProjects = allProjects.filter(p =>
          p.focusTopic && p.focusTopic.idFocusTopic === focusTopicId
        );
        this.isLoadingProjects = false;
      },
      error: () => {
        this.filteredProjects = [];
        this.isLoadingProjects = false;
      }
    });
  }

  /**
   * Cleans up subscriptions when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Gets the name of the currently selected focus topic.
   * @returns The name of the selected focus topic or null if none selected.
   */
  getSelectedFocusTopicName(): string | null {
    if (this.selectedFocusTopic) {
      return this.selectedFocusTopic.name;
    }
    const selectedId = this.visualizationForm.get('selectedFocusTopic')?.value;
    if (selectedId) {
      const selectedTopic = this.focusTopics.find(topic => topic.idFocusTopic === selectedId);
      return selectedTopic ? selectedTopic.name : null;
    }
    return null;
  }

  protected readonly AppState = AppState;
}
