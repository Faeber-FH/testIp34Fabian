# Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

# Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

# Git Conventions

To ensure consistency and clarity in our version control process, we follow specific Git conventions. These conventions help us maintain a clean and understandable project history, making collaboration easier and more efficient for all team members. They stem from best practices we use in our companies.

## Commit Messages
The commit messages always start with an octothorpe (#), followed by a whitespace and the prefix that fits the commit best. The prefix is concluded with a colon and another whitespace. After that, the description of the commit is composed in the imperative form.

**Format:** `#<issue-number> <prefix>: <imperative sentence with what it does>`

**Example:** `#12 feat: add user authentication`

### Prefixes

- `feat`: A new feature or an addition to a feature
- `fix`: A bug fix
- `docs`: Changes or additions to the documentation
- `style`: Changes that do not affect the meaning of the code (white-space, formatting, missing semi-colons, etc.)
- `test`: Adding, correcting or extending existing tests
- `chore`: Maintenance or non-functional changes

## Branch Naming
The branch starts with the prefix and is followed by a slash and the description of the branch in camelCase.

**Format:** `<prefix>/<descriptionOfWhatTheBranchDoes>`

**Example:** `feat/add-user-authentication`

### Prefixes

- `feat`: A new feature or an addition to a feature
- `fix`: A bug fix
- `docs`: Changes or additions to the documentation
- `style`: Changes that do not affect the meaning of the code (white-space, formatting, missing semi-colons, etc.)
- `test`: Adding, correcting or extending existing tests
- `chore`: Maintenance or non-functional changes

## Merge Request Naming
The Merge Request consits of two parts: The title and the description.

### Title 
**Format:** `#<issue-number> <short informative summary of the merge request>`

**Example:** `#99 User Management`
### Description
The description is only needed if the linked issue is not sufficient enough for describing the Merge Request

**Format:** `<more detailed explanatory text describing the PR for the reviewer>`

**Example:** `We want to add a User Management where we can add, edit and delete users.`