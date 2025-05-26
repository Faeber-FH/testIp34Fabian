import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { Subject } from 'rxjs';
import { takeUntil, startWith } from 'rxjs/operators';
import { FocusTopic } from '../../../models/focus-topic.model';
import { FocusTopicService } from '../../../services/focus-topic.service';
import { Project } from '../../../models/project.model';
import { ProjectService } from '../../../services/project.service';
import { AppState } from '../../../models/app-state.model';
import { PieChartComponent } from '../../components/pie-chart/pie-chart.component';
import { StringListComponent } from '../../components/string-list/string-list.component';
import { BarChartComponent } from '../../components/bar-chart/bar-chart.component';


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
    PieChartComponent,
    StringListComponent,
    BarChartComponent
  ]
})
export class ManageVisualizationsOverviewComponent implements OnInit, OnDestroy {
  private readonly focusTopicService = inject(FocusTopicService);
  private readonly projectService = inject(ProjectService);
  private readonly fb = inject(FormBuilder);
  private readonly destroy$ = new Subject<void>();

  visualizationForm!: FormGroup;
  focusTopics: FocusTopic[] = [];
  projectAttributes: string[] = [
    'name', 'owner', 'strategic', 'effortDay', 'dayCost', 'budget', 'points', 'progress', 'state', 'phase', 'program', 'projectClass', 'projectType'
  ];
  chartTypes: string[] = ['Pie Chart', 'Bar Chart', 'List'];

  appState: AppState = AppState.Initializing;

  chartLabels: string[] = [];
  chartValues: number[] = [];
  showPieChart = false;
  showList = false;
  listItems: string[] = [];
  showBarChart = false;
  barChartLabels: string[] = [];
  barChartValues: number[] = [];
  barChartXAxisLabel = '';
  barChartYAxisLabel = '';
  isLoadingChartData = false;

  /**
   * Initializes the component, form, and loads initial data.
   */
  ngOnInit(): void {
    this.appState = AppState.Loading;
    this.visualizationForm = this.fb.group({
      selectedFocusTopic: [null, Validators.required],
      selectedProjectAttribute: [null, Validators.required],
      selectedChartType: [{ value: null, disabled: true }, Validators.required]
    });

    this.loadFocusTopics();
    this.setupConditionalDropdownLogic();
  }

  /**
   * Loads focus topics from the FocusTopicService.
   */
  loadFocusTopics(): void {
    this.appState = AppState.Loading;
    this.focusTopicService.getFocusTopics()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.focusTopics = data;
          this.appState = AppState.Ready;
        },
        error: (err) => {
          console.error('Error fetching focus topics:', err);
          this.appState = AppState.Error;
        }
      });
  }

  /**
   * Sets up logic to enable/disable the chart type dropdown based on selections
   * in the focus topic and project attribute dropdowns.
   */
  private setupConditionalDropdownLogic(): void {
    const focusTopicControl = this.visualizationForm.get('selectedFocusTopic');
    const attributeControl = this.visualizationForm.get('selectedProjectAttribute');
    const chartTypeControl = this.visualizationForm.get('selectedChartType');

    if (focusTopicControl && attributeControl && chartTypeControl) {
      const resetVisualizations = () => {
        this.showPieChart = false;
        this.chartLabels = [];
        this.chartValues = [];
        this.showList = false;
        this.listItems = [];
        this.showBarChart = false;
        this.barChartLabels = [];
        this.barChartValues = [];
        this.isLoadingChartData = false;
      };

      focusTopicControl.valueChanges.pipe(
        startWith(focusTopicControl.value),
        takeUntil(this.destroy$)
      ).subscribe((value) => {
        this.toggleChartTypeDropdown(value, attributeControl.value);
        resetVisualizations();
      });

      attributeControl.valueChanges.pipe(
        startWith(attributeControl.value),
        takeUntil(this.destroy$)
      ).subscribe((value) => {
        this.toggleChartTypeDropdown(focusTopicControl.value, value);
        resetVisualizations();
      });

      chartTypeControl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
        resetVisualizations();
      });
    }
  }

  /**
   * Toggles the enabled state of the chart type dropdown.
   * @param focusTopicValue - The current value of the focus topic dropdown.
   * @param attributeValue - The current value of the project attribute dropdown.
   */
  private toggleChartTypeDropdown(focusTopicValue: number | null, attributeValue: string | null): void {
    const chartTypeControl = this.visualizationForm.get('selectedChartType');
    if (chartTypeControl) {
      if (focusTopicValue && attributeValue) {
        chartTypeControl.enable();
      } else {
        chartTypeControl.disable();
        chartTypeControl.reset();
      }
    }
  }

  /**
   * Handles the generate chart action based on form selections.
   */
  onGenerateChart(): void {
    if (!this.visualizationForm.valid) {
      this.visualizationForm.markAllAsTouched();
      console.log('Form is invalid. Cannot generate chart.');
      this.showPieChart = false;
      this.showList = false;
      this.showBarChart = false;
      return;
    }

    const selections = this.visualizationForm.value;
    const { selectedFocusTopic: selectedFocusTopicId, selectedProjectAttribute, selectedChartType } = selections;

    this.showPieChart = false;
    this.chartLabels = [];
    this.chartValues = [];
    this.showList = false;
    this.listItems = [];
    this.showBarChart = false;
    this.barChartLabels = [];
    this.barChartValues = [];
    this.isLoadingChartData = true;

    if (selectedProjectAttribute === 'state' && selectedChartType === 'Pie Chart') {
      this.projectService.getProjects().pipe(takeUntil(this.destroy$)).subscribe({
        next: (allProjects: Project[]) => {
          const filteredProjects = allProjects.filter(p => p.focusTopic && p.focusTopic.idFocusTopic === selectedFocusTopicId);

          if (filteredProjects.length === 0) {
            console.log('No projects found for the selected focus topic to generate Pie Chart.');
            this.isLoadingChartData = false;
            return;
          }

          const groupedByState = filteredProjects.reduce((acc, project) => {
            const stateName = project.state?.name || 'Undefined State'; 
            acc[stateName] = (acc[stateName] || 0) + 1;
            return acc;
          }, {} as Record<string, number>);

          this.chartLabels = Object.keys(groupedByState);
          this.chartValues = Object.values(groupedByState);

          if (this.chartLabels.length > 0) {
            this.showPieChart = true;
          } else {
            console.log('No data for Pie Chart after grouping.');
          }
          this.isLoadingChartData = false;
        },
        error: (err) => {
          console.error('Error fetching projects for Pie Chart:', err);
          this.isLoadingChartData = false;
        }
      });
    } else if (selectedProjectAttribute === 'name' && selectedChartType === 'List') {
      this.projectService.getProjects().pipe(takeUntil(this.destroy$)).subscribe({
        next: (allProjects: Project[]) => {
          const filteredProjects = allProjects.filter(p => p.focusTopic && p.focusTopic.idFocusTopic === selectedFocusTopicId);

          if (filteredProjects.length === 0) {
            console.log('No projects found for the selected focus topic to generate List.');
            this.isLoadingChartData = false;
            return;
          }

          this.listItems = filteredProjects.map(p => p.name);

          if (this.listItems.length > 0) {
            this.showList = true;
          } else {
            console.log('No project names to display in List.');
          }
          this.isLoadingChartData = false;
        },
        error: (err) => {
          console.error('Error fetching projects for List:', err);
          this.isLoadingChartData = false;
        }
      });
    } else if (selectedProjectAttribute === 'budget' && selectedChartType === 'Bar Chart') {
      this.projectService.getProjects().pipe(takeUntil(this.destroy$)).subscribe({
        next: (allProjects: Project[]) => {
          const filteredProjects = allProjects.filter(p => p.focusTopic && p.focusTopic.idFocusTopic === selectedFocusTopicId);

          if (filteredProjects.length === 0) {
            console.log('No projects found for the selected focus topic to generate Bar Chart.');
            this.isLoadingChartData = false;
            return;
          }

          const projectsWithBudget = filteredProjects.filter(p => typeof p.budget === 'number' && p.name);
          this.barChartLabels = projectsWithBudget.map(p => p.name);
          this.barChartValues = projectsWithBudget.map(p => p.budget);
          this.barChartXAxisLabel = 'Project Name';
          this.barChartYAxisLabel = 'Budget';

          if (this.barChartLabels.length > 0) {
            this.showBarChart = true;
          } else {
            console.log('No project data (name & budget) to display in Bar Chart.');
          }
          this.isLoadingChartData = false;
        },
        error: (err) => {
          console.error('Error fetching projects for Bar Chart:', err);
          this.isLoadingChartData = false;
        }
      });
    } else {
      console.log('This visualization combination (Attribute: ' + selectedProjectAttribute + ', Chart: ' + selectedChartType + ') is not yet implemented.');
      this.isLoadingChartData = false;
    }
  }

  /**
   * Cleans up subscriptions when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  viewFocusTopicDetails(focusTopicId: number): void {
    console.log('Navigate to details for focus topic:', focusTopicId);
  }

  getSelectedFocusTopicName(): string | null {
    const selectedId = this.visualizationForm.get('selectedFocusTopic')?.value;
    if (selectedId) {
      const selectedTopic = this.focusTopics.find(topic => topic.idFocusTopic === selectedId);
      return selectedTopic ? selectedTopic.name : null;
    }
    return null;
  }

  protected readonly AppState = AppState;
} 