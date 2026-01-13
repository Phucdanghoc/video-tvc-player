export default {
    extends: ['@commitlint/config-conventional'],
    rules: {
        'type-enum': [
            2,
            'always',
            [
                'feat',     // New feature
                'fix',      // Bug fix
                'docs',     // Documentation changes
                'style',    // Code style changes (formatting, etc)
                'refactor', // Code refactoring
                'perf',     // Performance improvements
                'test',     // Adding or updating tests
                'build',    // Build system changes
                'ci',       // CI/CD changes
                'chore',    // Other changes (maintenance, etc)
                'revert'    // Revert previous commit
            ]
        ],
        'subject-case': [0], // Allow any case for subject
        'subject-empty': [2, 'never'],
        'subject-max-length': [2, 'always', 100],
        'type-case': [2, 'always', 'lower-case'],
        'type-empty': [2, 'never']
    }
};
