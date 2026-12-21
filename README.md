# Decision Hook

Atlassian Forge app for Jira that captures team decisions, flags issues that conflict with active decisions, and lists project decisions through a Rovo agent.

## Prerequisites

- Node.js `>=24.22.1`
- `@forge/cli` (`npm install -g @forge/cli@latest`)
- An Atlassian developer account and Jira development site

## Local setup and checks

1. Clone the repository and move into the app directory:

   ```bash
   cd app
   npm ci
   ```

2. Run the unit tests, linter, and Forge manifest check:

   ```bash
   npm test
   npm run lint
   forge lint
   ```

## Deploy to a development site

1. Sign in to the Forge CLI:

   ```bash
   forge login
   ```

2. Deploy to the `development` environment from `app/`:

   ```bash
   cd app
   forge deploy -e development
   ```

3. Install the app on your Jira site (first time only):

   ```bash
   forge install -e development
   ```

   Open an issue: the **Decision Hook** panel is in the right-hand column, under the other fields. No extra click is needed.

## Repository layout

- `app/`: Forge app (`manifest.yml`, `src/domain/`, `src/handlers/`, `src/resolvers/`, `src/frontend/`, `test/`).
- `GLOSSARY.md`: Project domain vocabulary.
- `CLAUDE.md` and `docs/agents/`: Coding rules, issue tracker conventions, and PR workflow.
