# Commit Message Guidelines

This project uses [Conventional Commits](https://www.conventionalcommits.org/) specification.

## Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Type

Must be one of the following:

- **feat**: A new feature
- **fix**: A bug fix
- **docs**: Documentation only changes
- **style**: Changes that do not affect the meaning of the code (white-space, formatting, etc)
- **refactor**: A code change that neither fixes a bug nor adds a feature
- **perf**: A code change that improves performance
- **test**: Adding missing tests or correcting existing tests
- **build**: Changes that affect the build system or external dependencies
- **ci**: Changes to CI configuration files and scripts
- **chore**: Other changes that don't modify src or test files
- **revert**: Reverts a previous commit

### Scope (Optional)

A scope may be provided to give additional context:

```
feat(player): add fullscreen support
fix(controls): resolve toggle button issue
```

### Subject

- Use imperative, present tense: "change" not "changed" nor "changes"
- Don't capitalize first letter
- No period (.) at the end
- Maximum 100 characters

### Body (Optional)

- Use imperative, present tense
- Include motivation for the change and contrast with previous behavior

### Footer (Optional)

- Reference GitHub issues: `Closes #123`
- Breaking changes: `BREAKING CHANGE: description`

## Examples

### Feature
```
feat: add video playlist support

Implement playlist functionality with auto-play next video feature.
Support multiple video formats and seamless transitions.
```

### Bug Fix
```
fix: resolve video loading error on Safari

The video was failing to load on Safari due to CORS issues.
Added proper headers and fallback mechanism.

Closes #42
```

### Breaking Change
```
feat!: change API interface

BREAKING CHANGE: The VideoPlayer constructor now requires
a configuration object instead of individual parameters.

Migration guide:
- Old: new VideoPlayer(container, true, 0.3)
- New: new VideoPlayer(container, { autoPlay: true, transitionTime: 0.3 })
```

## Validation

Commits are automatically validated using commitlint and husky.
Invalid commit messages will be rejected.

To test your commit message:
```bash
echo "feat: test message" | npx commitlint
```
