# ITStrategyControlling-frontend

Frontend application for IT Strategy Controlling. This project provides the user interface to manage, track, and report on IT strategies and their implementation.

-----

## Features

- **Single page web application** for IT strategy management
- **Interactive dashboards** for strategy visualization and tracking
- **Form validation** for data integrity
- **REST API integration** with backend services
- **Modern UI/UX** with Angular components

-----

## Prerequisites

- Node.js 22.x or higher
- npm 10.x or higher
- Angular CLI
- Modern web browser (Chrome, Firefox, Edge recommended)

-----

## Quick Start

### Local Development Setup

1. Clone the repository:

   ```bash
   git clone https://gitlab.fhnw.ch/ip34-25bb/ip34-25bb_itstrategycontrolling/itstrategycontrolling-frontend.git
   cd itstrategycontrolling-frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

   Note: Playwright browsers will be automatically installed after npm install completes.

3. Start the development server:

   ```bash
   npm start
   ```

4. Open your browser and navigate to:

   ```text
   http://localhost:4200/
   ```

The application will automatically reload whenever you modify any of the source files.

-----

## Building

To build the project, run:

```bash
npm run build
```

This will compile your project and store the build artifacts in the dist directory. By default, the production build optimizes your application for performance and speed.

-----

## Project Structure

```text
cypress
├── e2e/                   #Contains the end to end tests
│
public/                    #Contains the favicon
│
src/
├── app/
│   ├── commons/           # Components used by multiple other components
│   ├── dashboard/         # Components for displaying the saved dashboard
│   ├── error-handling/    # Components for errror handling
│   ├── manage-dashboards/ # Components for the screens for creating a dashboard
│   ├── manage-data/       # Components for the manage-data screens
│   ├── models/            # TypeScript interfaces/models
│   ├── navigation/        # Nav bar components and layout
│   ├── services/          # Data and business logic services
│   ├── track-progress/    # Components for the track-progress screens
│   └── utils/             # Util functions
├── assets/                # Static assets
└── environments/          # Environment configurations
```

-----

## Development Guidelines

- Follow Angular best practices for component architecture
- Write unit tests and if feasible E2E tests for new features and components
- Use type safety with TypeScript
- Document component APIs and complex logic
- Use feature branches and merge requests

-----

## Testing

To run the unit tests:

```bash
npm run test:single-run
```

To run the unit tests with code coverage:

```bash
npm run test:code-coverage
```

Note: Playwright browsers are automatically installed via the postinstall script when running `npm install`.

To run the end-to-end tests, use the following command:

```bash
npx cypress install
npx cypress run
```

These two commands will set up cypress and execute the tests. Of course, the frontend and backend must first be running. It is important that the backend is started with the **local** profile. More on that can be found in the backend README.

## Git Conventions

To ensure consistency and clarity in our version control process, we follow specific Git conventions. These conventions help us maintain a clean and understandable project history, making collaboration easier and more efficient for all team members. They stem from best practices we use in our companies.

### Commit Messages

The commit messages always start with an octothorpe (#), followed by a whitespace and the prefix that fits the commit best. The prefix is concluded with a colon and another whitespace. After that, the description of the commit is composed in the imperative form.

**Format:** `#<issue-number> <prefix>: <imperative sentence with what it does>`

**Example:** `#12 feat: add user authentication`

#### Prefixes

- `feat`: A new feature or an addition to a feature
- `fix`: A bug fix
- `docs`: Changes or additions to the documentation
- `style`: Changes that do not affect the meaning of the code (white-space, formatting, missing semi-colons, etc.)
- `test`: Adding, correcting or extending existing tests
- `chore`: Maintenance or non-functional changes

### Branch Naming

The branch starts with the prefix and is followed by a slash and the description of the branch in camelCase.

**Format:** `<prefix>/<descriptionOfWhatTheBranchDoes>`

**Example:** `feat/add-user-authentication`

### Merge Request Naming

The Merge Request consits of two parts: The title and the description.

#### Title

**Format:** `#<issue-number> <short informative summary of the merge request>`

**Example:** `#99 User Management`

#### Description

The description is only needed if the linked issue is not sufficient enough for describing the Merge Request

**Format:** `<more detailed explanatory text describing the PR for the reviewer>`

**Example:** `We want to add a User Management where we can add, edit and delete users.`

-----

## CI/CD Pipeline

The project includes a GitLab CI/CD pipeline with:

- Build validation
- Unit tests
- Code quality checks
- Docker image building
- Automated deployment

-----

## Contributing

1. Create a feature branch
2. Commit your changes
3. Push to the branch
4. Create a merge request
5. Request review

-----

## Support

For support and questions:

- Create an issue in GitLab
- Contact the development team
- Check the project documentation

-----

## Project Status

Active development - Part of FHNW IP34-25bb project

-----

## Authors

- Development Team IP34-25bb
