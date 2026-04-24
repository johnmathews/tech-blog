# Remove stale yarn.lock to fix Vercel deployment warnings

**Date:** 2026-04-24

## Problem

Vercel deployment logs showed several warnings:

1. Vercel was using Yarn (`yarn install v1.22.19`) instead of npm, despite the project being configured for npm
2. Yarn warned about finding `package-lock.json` alongside `yarn.lock`
3. `react-table` peer dependency warnings for React 19 were not suppressed (`.npmrc` `legacy-peer-deps=true` is ignored by Yarn)
4. `url.parse()` deprecation warning from Yarn internals

## Root cause

A stale `yarn.lock` file existed in the repo alongside `package-lock.json`. Vercel prefers Yarn when it finds `yarn.lock`, so it was installing dependencies with Yarn instead of npm. This meant the `.npmrc` configuration (including `legacy-peer-deps=true`) was being ignored.

## Fix

Deleted `yarn.lock`. With only `package-lock.json` remaining, Vercel will use npm, which:

- Respects `.npmrc` settings
- Matches the local development setup
- Suppresses the peer dependency warnings via `legacy-peer-deps=true`
- Eliminates the `url.parse()` deprecation (which came from Yarn internals)
