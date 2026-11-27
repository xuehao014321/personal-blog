import postsData from './data/posts.json'
import projectsData from './data/projects.json'
import aboutData from './data/about.json'

/**
 * Return blog posts sorted newest year first, then newest publishedAt first.
 */
export async function getBlogPosts() {
  return [...postsData].sort((a, b) => {
    const yearDiff = (b.year || 0) - (a.year || 0)
    if (yearDiff !== 0) return yearDiff
    const timeA = a.publishedAt ? Date.parse(a.publishedAt) : 0
    const timeB = b.publishedAt ? Date.parse(b.publishedAt) : 0
    return timeB - timeA
  })
}

/**
 * Return projects sorted by ascending projectNumber.
 */
export async function getProjects() {
  return [...projectsData].sort((a, b) =>
    String(a.projectNumber || '').localeCompare(String(b.projectNumber || ''), undefined, {
      numeric: true,
    })
  )
}

/**
 * Return about items sorted by ascending orderNumber.
 */
export async function getAboutItems() {
  return [...aboutData].sort((a, b) => (a.orderNumber ?? 0) - (b.orderNumber ?? 0))
}
