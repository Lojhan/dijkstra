import { describe, it, assert } from "poku";
import {
  createGraph,
  addNode,
  addEdge,
  dijkstra,
  aStar,
} from "../src/index.ts";

describe("dijkstra", () => {
  it("should find shortest path in a simple graph", () => {
    const graph = createGraph<string>();

    addEdge(graph, "A", "B", 4);
    addEdge(graph, "A", "C", 2);
    addEdge(graph, "B", "C", 1);
    addEdge(graph, "B", "D", 5);
    addEdge(graph, "C", "D", 8);
    addEdge(graph, "C", "E", 10);
    addEdge(graph, "D", "E", 2);

    const result = dijkstra(graph, "A", "E");

    assert.notDeepStrictEqual(result, null, "Result should not be null");
    assert.deepStrictEqual(result!.path, ["A", "B", "D", "E"], "Path should match");
    assert.strictEqual(result!.distance, 11, "Distance should be 11");
  });

  it("should return direct path when shorter", () => {
    const graph = createGraph<string>();

    addEdge(graph, "A", "B", 10);
    addEdge(graph, "A", "C", 1);
    addEdge(graph, "C", "B", 1);

    const result = dijkstra(graph, "A", "B");

    assert.notDeepStrictEqual(result, null, "Result should not be null");
    assert.deepStrictEqual(result!.path, ["A", "C", "B"], "Path should match");
    assert.strictEqual(result!.distance, 2, "Distance should be 2");
  });

  it("should return null for disconnected nodes", () => {
    const graph = createGraph<string>();

    addNode(graph, "A");
    addNode(graph, "B");

    const result = dijkstra(graph, "A", "B");

    assert.strictEqual(result, null, "Result should be null for disconnected nodes");
  });

  it("should handle single node", () => {
    const graph = createGraph<string>();
    addNode(graph, "A");

    const result = dijkstra(graph, "A", "A");

    assert.notDeepStrictEqual(result, null, "Result should not be null");
    assert.deepStrictEqual(result!.path, ["A"], "Path should be just the node");
    assert.strictEqual(result!.distance, 0, "Distance should be 0");
  });

  it("should handle weighted edges", () => {
    const graph = createGraph<number>();

    addEdge(graph, 1, 2, 5);
    addEdge(graph, 1, 3, 10);
    addEdge(graph, 2, 3, 2);
    addEdge(graph, 2, 4, 1);
    addEdge(graph, 3, 4, 4);

    const result = dijkstra(graph, 1, 4);

    assert.notDeepStrictEqual(result, null, "Result should not be null");
    assert.strictEqual(result!.distance, 6, "Distance should be 6");
  });
});

describe("aStar", () => {
  it("should find shortest path using heuristic", () => {
    const graph = createGraph<string>();

    addEdge(graph, "A", "B", 4);
    addEdge(graph, "A", "C", 2);
    addEdge(graph, "B", "C", 1);
    addEdge(graph, "B", "D", 5);
    addEdge(graph, "C", "D", 8);
    addEdge(graph, "C", "E", 10);
    addEdge(graph, "D", "E", 2);

    const heuristic = (node: string): number => {
      const distances: Record<string, number> = { A: 6, B: 4, C: 5, D: 2, E: 0 };
      return distances[node] ?? 0;
    };

    const result = aStar(graph, "A", "E", heuristic);

    assert.notDeepStrictEqual(result, null, "Result should not be null");
    assert.deepStrictEqual(result!.path, ["A", "B", "D", "E"], "Path should match");
    assert.strictEqual(result!.distance, 11, "Distance should be 11");
  });

  it("should return null for disconnected nodes", () => {
    const graph = createGraph<string>();
    addNode(graph, "A");
    addNode(graph, "B");

    const result = aStar(graph, "A", "B", () => 1);

    assert.strictEqual(result, null, "Result should be null for disconnected nodes");
  });

  it("should handle single node", () => {
    const graph = createGraph<string>();
    addNode(graph, "A");

    const result = aStar(graph, "A", "A", () => 0);

    assert.notDeepStrictEqual(result, null, "Result should not be null");
    assert.deepStrictEqual(result!.path, ["A"], "Path should be just the node");
    assert.strictEqual(result!.distance, 0, "Distance should be 0");
  });
});

describe("dijkstra vs aStar comparison", () => {
  it("both should find same shortest path", () => {
    const graph = createGraph<string>();

    addEdge(graph, "A", "B", 4);
    addEdge(graph, "A", "C", 2);
    addEdge(graph, "B", "C", 1);
    addEdge(graph, "B", "D", 5);
    addEdge(graph, "C", "D", 8);
    addEdge(graph, "C", "E", 10);
    addEdge(graph, "D", "E", 2);

    const heuristic = (node: string): number => {
      const distances: Record<string, number> = { A: 6, B: 4, C: 5, D: 2, E: 0 };
      return distances[node] ?? 0;
    };

    const dijkstraResult = dijkstra(graph, "A", "E");
    const aStarResult = aStar(graph, "A", "E", heuristic);

    assert.notDeepStrictEqual(dijkstraResult, null, "Dijkstra should find path");
    assert.notDeepStrictEqual(aStarResult, null, "A* should find path");
    assert.strictEqual(dijkstraResult!.distance, aStarResult!.distance, "Both should have same distance");
  });
});