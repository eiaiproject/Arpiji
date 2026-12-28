import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { appVersion } from '../../src/version'

const read = (name: string) => readFileSync(new URL('../../' + name, import.meta.url), 'utf8')

it('keeps one semantic version across code, UI, README and Sonar settings', () => {
  const pkg = JSON.parse(read('package.json')) as { version: string }
  const lock = JSON.parse(read('package-lock.json')) as {
    version: string
    packages: Record<string, { version?: string }>
  }
  expect(pkg.version).toMatch(/^\d+\.\d+\.\d+$/)
  expect(appVersion).toBe(pkg.version)
  expect(lock.version).toBe(pkg.version)
  expect(lock.packages[''].version).toBe(pkg.version)
  expect(read('sonar-project.properties')).toContain('sonar.projectVersion=' + pkg.version)
  const readme = read('README.md')
  expect(readme).toContain('# Arpiji v' + pkg.version)
  expect(readme).toContain('Version ' + pkg.version)
})
