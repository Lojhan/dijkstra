export interface Edge<T> {
  from: T;
  to: T;
  weight: number;
}

export interface GraphNode<T> {
  value: T;
  edges: Edge<T>[];
}

export type Graph<T> = Map<T, GraphNode<T>>;

export interface PathResult<T> {
  path: T[];
  distance: number;
}

function createGraphNode<T>(value: T): GraphNode<T> {
  return { value, edges: [] };
}

export function createGraph<T>(): Graph<T> {
  return new Map();
}

export function addNode<T>(graph: Graph<T>, value: T): void {
  if (!graph.has(value)) {
    graph.set(value, createGraphNode(value));
  }
}

export function addEdge<T>(graph: Graph<T>, from: T, to: T, weight: number): void {
  addNode(graph, from);
  addNode(graph, to);
  const fromNode = graph.get(from)!;
  const toNode = graph.get(to)!;
  fromNode.edges.push({ from, to, weight });
}

export function dijkstra<T>(
  graph: Graph<T>,
  start: T,
  end: T
): PathResult<T> | null {
  if (!graph.has(start) || !graph.has(end)) {
    return null;
  }

  const distances = new Map<T, number>();
  const previous = new Map<T, T | null>();
  const visited = new Set<T>();
  const pq: Array<{ value: T; priority: number }> = [];

  distances.set(start, 0);
  pq.push({ value: start, priority: 0 });

  while (pq.length > 0) {
    pq.sort((a, b) => a.priority - b.priority);
    const { value: current } = pq.shift()!;

    if (visited.has(current)) continue;
    visited.add(current);

    if (current === end) {
      const path: T[] = [];
      let node: T | null = end;
      while (node !== null) {
        path.unshift(node);
        node = previous.get(node) ?? null;
      }
      return { path, distance: distances.get(end)! };
    }

    const node = graph.get(current)!;
    for (const edge of node.edges) {
      const newDist = distances.get(current)! + edge.weight;
      if (!distances.has(edge.to) || newDist < distances.get(edge.to)!) {
        distances.set(edge.to, newDist);
        previous.set(edge.to, current);
        pq.push({ value: edge.to, priority: newDist });
      }
    }
  }

  return null;
}

export function aStar<T>(
  graph: Graph<T>,
  start: T,
  end: T,
  heuristic: (node: T) => number
): PathResult<T> | null {
  if (!graph.has(start) || !graph.has(end)) {
    return null;
  }

  const gScore = new Map<T, number>();
  const fScore = new Map<T, number>();
  const previous = new Map<T, T | null>();
  const openSet: Array<{ value: T; priority: number }> = [];

  gScore.set(start, 0);
  fScore.set(start, heuristic(start));
  openSet.push({ value: start, priority: heuristic(start) });

  while (openSet.length > 0) {
    openSet.sort((a, b) => a.priority - b.priority);
    const { value: current } = openSet.shift()!;

    if (current === end) {
      const path: T[] = [];
      let node: T | null = end;
      while (node !== null) {
        path.unshift(node);
        node = previous.get(node) ?? null;
      }
      return { path, distance: gScore.get(end)! };
    }

    const node = graph.get(current)!;
    for (const edge of node.edges) {
      const tentativeG = gScore.get(current)! + edge.weight;
      if (!gScore.has(edge.to) || tentativeG < gScore.get(edge.to)!) {
        previous.set(edge.to, current);
        gScore.set(edge.to, tentativeG);
        const f = tentativeG + heuristic(edge.to);
        fScore.set(edge.to, f);
        if (!openSet.some((n) => n.value === edge.to)) {
          openSet.push({ value: edge.to, priority: f });
        }
      }
    }
  }

  return null;
}