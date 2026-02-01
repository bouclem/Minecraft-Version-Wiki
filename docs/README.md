# Minecraft Version History Wiki

A wiki documenting the complete history of Minecraft Java Edition versions.

## About

This is a static website that displays Minecraft version history using markdown files. Each version has its own page with navigation to previous and next versions.

## Structure

- `index.html` - Homepage with version list
- `version.html` - Template for displaying version pages
- `css/style.css` - Minecraft-themed styling
- `js/main.js` - Handles loading versions and markdown parsing
- `data/versions.json` - Version order and navigation data
- `versions/` - Markdown files for each version

## Adding a Version

1. Create a `.md` file in `/versions/` (e.g., `1.20.md`)
2. Add the version to `data/versions.json` with previous/next links
3. Commit and push to GitHub

## Deployment

Hosted on Netlify via GitHub integration.
