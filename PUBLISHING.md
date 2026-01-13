# Publishing to npm

## Prerequisites

1. **Create npm account** (if you don't have one)
   - Visit https://www.npmjs.com/signup
   - Or run: `npm adduser`

2. **Login to npm**
   ```bash
   npm login
   ```
   - Enter your npm username
   - Enter your password
   - Enter your email (must be verified)

## Before Publishing

### 1. Update Author Information

Edit `package.json` and update:
```json
"author": "Your Name <your.email@example.com>"
```

### 2. Build the Package

```bash
npm run build
```

This will create the `dist/` folder with compiled files.

### 3. Test the Package Locally (Optional)

```bash
# Create a tarball
npm pack

# This creates video-player-tvc-0.0.0.tgz
# You can install it locally in another project:
# npm install /path/to/video-player-tvc-0.0.0.tgz
```

### 4. Check Package Contents

```bash
npm publish --dry-run
```

This shows what files will be published without actually publishing.

## Publishing Steps

### First Release (v0.0.0 → v0.1.0)

```bash
# 1. Bump version to 0.1.0 and create changelog
npm run release:minor

# 2. Build the package (automatically runs via prepublishOnly)
# 3. Publish to npm
npm publish

# 4. Push to GitHub
git push --follow-tags origin main
```

### Subsequent Releases

#### Patch Release (Bug fixes: 0.1.0 → 0.1.1)
```bash
npm run release:patch
npm publish
git push --follow-tags origin main
```

#### Minor Release (New features: 0.1.0 → 0.2.0)
```bash
npm run release:minor
npm publish
git push --follow-tags origin main
```

#### Major Release (Breaking changes: 0.1.0 → 1.0.0)
```bash
npm run release:major
npm publish
git push --follow-tags origin main
```

## Post-Publishing

### Verify Package

1. **Check on npm**
   - Visit: https://www.npmjs.com/package/video-player-tvc

2. **Test Installation**
   ```bash
   npm install video-player-tvc
   ```

## Unpublish (Within 72 hours)

If you need to remove a version:
```bash
npm unpublish video-player-tvc@0.1.0
```

**Note:** You can only unpublish within 72 hours of publishing.

## Update Existing Package

```bash
# 1. Make changes and commit
git add .
git commit -m "feat: add new feature"

# 2. Create new version
npm run release:patch  # or :minor or :major

# 3. Publish
npm publish

# 4. Push to GitHub
git push --follow-tags origin main
```

## Scoped Packages (Optional)

If you want to publish under your username/organization:

1. **Update package.json**
   ```json
   "name": "@yourusername/video-player-tvc"
   ```

2. **Publish as public**
   ```bash
   npm publish --access public
   ```

## Troubleshooting

### Package name already exists
- Change the package name in `package.json`
- Or use a scoped package: `@yourusername/video-player-tvc`

### 403 Forbidden
- Make sure you're logged in: `npm whoami`
- Check if you have permission to publish

### Build errors
- Run `npm run build` manually to check for errors
- Make sure TypeScript compiles without errors

## Quick Reference

```bash
# Login
npm login

# Check login status
npm whoami

# Bump version
npm run release:patch    # 0.1.0 → 0.1.1
npm run release:minor    # 0.1.0 → 0.2.0
npm run release:major    # 0.1.0 → 1.0.0

# Publish
npm publish

# View published versions
npm view video-player-tvc versions
```
