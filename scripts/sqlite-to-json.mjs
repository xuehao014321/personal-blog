#!/usr/bin/env node
/**
 * Local SQLite <-> Static JSON sync utility for the portfolio blog.
 * Requires Node.js >= 22.5 (uses built-in `node:sqlite` with zero npm deps).
 *
 * Usage:
 *   node scripts/sqlite-to-json.mjs --init [--db ./blog.sqlite]
 *   node scripts/sqlite-to-json.mjs --export [--db ./blog.sqlite]
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT_DIR = path.resolve(__dirname, '..')
const DATA_DIR = path.join(ROOT_DIR, 'src', 'data')

function parseArgs(argv) {
  let mode = null
  let dbPath = path.join(ROOT_DIR, 'blog.sqlite')

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--init' || arg === '--export') {
      mode = arg.slice(2)
    } else if (arg === '--db' && argv[i + 1]) {
      dbPath = path.resolve(ROOT_DIR, argv[i + 1])
      i += 1
    } else if (arg === '--help' || arg === '-h') {
      mode = 'help'
    }
  }

  return { mode, dbPath }
}

function readJson(filename) {
  const fullPath = path.join(DATA_DIR, filename)
  return JSON.parse(fs.readFileSync(fullPath, 'utf-8'))
}

function writeJson(filename, data) {
  const fullPath = path.join(DATA_DIR, filename)
  fs.writeFileSync(fullPath, `${JSON.stringify(data, null, 2)}\n`, 'utf-8')
}

function ensureSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS about_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      section TEXT NOT NULL CHECK (section IN ('bio', 'edu', 'skills')),
      tag TEXT NOT NULL,
      subtitle TEXT,
      description_json TEXT NOT NULL,
      stats_json TEXT,
      links_json TEXT,
      order_number INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      project_number TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('HW', 'FS', 'AI')),
      tags_json TEXT NOT NULL,
      description_json TEXT NOT NULL,
      highlights_json TEXT NOT NULL,
      github_link TEXT,
      demo_link TEXT,
      report_link TEXT
    );

    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      tags_json TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      read_time INTEGER,
      year INTEGER NOT NULL,
      published_at TEXT,
      link TEXT
    );
  `)
}

function initFromJson(db) {
  const aboutItems = readJson('about.json')
  const projects = readJson('projects.json')
  const posts = readJson('posts.json')

  db.exec('BEGIN')
  try {
    db.exec('DELETE FROM about_items; DELETE FROM projects; DELETE FROM posts;')

    const insertAbout = db.prepare(`
      INSERT INTO about_items (
        title, section, tag, subtitle, description_json, stats_json, links_json, order_number
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    for (const item of aboutItems) {
      insertAbout.run(
        item.title,
        item.section,
        item.tag,
        item.subtitle ?? null,
        JSON.stringify(item.description || []),
        item.stats ? JSON.stringify(item.stats) : null,
        item.links ? JSON.stringify(item.links) : null,
        item.orderNumber ?? 0
      )
    }

    const insertProject = db.prepare(`
      INSERT INTO projects (
        title, project_number, category, tags_json, description_json, highlights_json,
        github_link, demo_link, report_link
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    for (const proj of projects) {
      insertProject.run(
        proj.title,
        proj.projectNumber,
        proj.category,
        JSON.stringify(proj.tags || []),
        JSON.stringify(proj.description || []),
        JSON.stringify(proj.highlights || []),
        proj.githubLink ?? null,
        proj.demoLink ?? null,
        proj.reportLink ?? null
      )
    }

    const insertPost = db.prepare(`
      INSERT INTO posts (
        title, slug, tags_json, excerpt, read_time, year, published_at, link
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    for (const post of posts) {
      insertPost.run(
        post.title,
        post.slug,
        JSON.stringify(post.tags || []),
        post.excerpt || '',
        post.readTime ?? null,
        post.year,
        post.publishedAt ?? null,
        post.link ?? null
      )
    }

    db.exec('COMMIT')
    console.log(
      `[sqlite-to-json] Initialized SQLite with ${aboutItems.length} about items, ${projects.length} projects, ${posts.length} posts.`
    )
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}

function exportToJson(db) {
  const aboutRows = db
    .prepare('SELECT * FROM about_items ORDER BY section ASC, order_number ASC, id ASC')
    .all()
  const aboutItems = aboutRows.map(row => {
    const obj = {
      title: row.title,
      section: row.section,
      tag: row.tag,
    }
    if (row.subtitle) obj.subtitle = row.subtitle
    obj.description = JSON.parse(row.description_json)
    if (row.stats_json) obj.stats = JSON.parse(row.stats_json)
    if (row.links_json) obj.links = JSON.parse(row.links_json)
    obj.orderNumber = row.order_number
    return obj
  })

  const projectRows = db.prepare('SELECT * FROM projects ORDER BY id ASC').all()
  const projects = projectRows
    .map(row => {
      const obj = {
        title: row.title,
        projectNumber: row.project_number,
        category: row.category,
        tags: JSON.parse(row.tags_json),
        description: JSON.parse(row.description_json),
        highlights: JSON.parse(row.highlights_json),
      }
      if (row.github_link) obj.githubLink = row.github_link
      if (row.demo_link) obj.demoLink = row.demo_link
      if (row.report_link) obj.reportLink = row.report_link
      return obj
    })
    .sort((a, b) =>
      String(a.projectNumber || '').localeCompare(String(b.projectNumber || ''), undefined, {
        numeric: true,
      })
    )

  const postRows = db
    .prepare('SELECT * FROM posts ORDER BY year ASC, published_at ASC, id ASC')
    .all()
  const posts = postRows.map(row => {
    const obj = {
      title: row.title,
      slug: row.slug,
      tags: JSON.parse(row.tags_json),
      excerpt: row.excerpt,
    }
    if (row.read_time !== null && row.read_time !== undefined) obj.readTime = row.read_time
    obj.year = row.year
    if (row.published_at) obj.publishedAt = row.published_at
    if (row.link) obj.link = row.link
    return obj
  })

  writeJson('about.json', aboutItems)
  writeJson('projects.json', projects)
  writeJson('posts.json', posts)

  console.log(
    `[sqlite-to-json] Exported ${aboutItems.length} about items, ${projects.length} projects, ${posts.length} posts to src/data/*.json.`
  )
}

function main() {
  const { mode, dbPath } = parseArgs(process.argv.slice(2))
  if (!mode || mode === 'help') {
    console.log(
      'Usage:\n' +
        '  node scripts/sqlite-to-json.mjs --init [--db ./blog.sqlite]\n' +
        '  node scripts/sqlite-to-json.mjs --export [--db ./blog.sqlite]'
    )
    process.exit(mode === 'help' ? 0 : 1)
  }

  const db = new DatabaseSync(dbPath)
  try {
    ensureSchema(db)
    if (mode === 'init') {
      initFromJson(db)
    } else if (mode === 'export') {
      exportToJson(db)
    }
  } finally {
    db.close()
  }
}

main()
