import type { Node } from "@babel/types";
import type NodePath from "./path/index.ts";
import type Scope from "./scope/index.ts";

let pathsCache = new WeakMap<Node, Map<Node, NodePath>>();
export { pathsCache as path };
/**
 * @deprecated Babel no longer caches scopes by node: a path keeps its scope in
 * `path.scope`. This map stays empty.
 */
export let scope = new WeakMap<Node, Scope>();
/**
 * Incremented by `clearScope()`. A path reuses its scope only if the scope was
 * created in the current generation.
 */
export let scopeGeneration = 0;

export function clear() {
  clearPath();
  clearScope();
}

export function clearPath() {
  pathsCache = new WeakMap();
}

export function clearScope() {
  scope = new WeakMap();
  scopeGeneration++;
}

export function getCachedPaths(
  path: NodePath<Node | null>,
): Map<Node, NodePath> | null | undefined {
  const { parent, parentPath } = path;
  return parentPath ? parentPath._store : pathsCache.get(parent);
}

export function getOrCreateCachedPaths(
  node: Node,
  parentPath?: NodePath | null,
) {
  if (parentPath) {
    return (parentPath._store ||= new Map());
  }

  let paths = pathsCache.get(node);
  if (!paths) pathsCache.set(node, (paths = new Map()));

  return paths;
}
