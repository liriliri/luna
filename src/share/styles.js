import components from '../../index.json'

// The stylesheet of every built component, they are loaded on demand.
const styles = require.context('../../dist', true, /\.css$/)

function collectDependencies(name, result, visited) {
  const config = components[name]
  if (!config || !config.dependencies) {
    return
  }

  config.dependencies.forEach((dependency) => {
    if (visited.indexOf(dependency) > -1) {
      return
    }

    visited.push(dependency)
    collectDependencies(dependency, result, visited)
    result.push(dependency)
  })
}

/**
 * Load the stylesheet of a component and of the components it depends on,
 * so that no story has to import any stylesheet.
 */
export function loadStyles(name) {
  const names = []
  collectDependencies(name, names, [])

  // the stylesheet of the component is loaded last, so that it always wins
  // over the stylesheets of its dependencies
  names.push(name)

  const keys = styles.keys()
  names.forEach((component) => {
    const key = `./${component}/luna-${component}.css`
    if (keys.indexOf(key) > -1) {
      styles(key)
    }
  })
}
