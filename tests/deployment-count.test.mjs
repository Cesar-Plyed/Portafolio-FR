import assert from "node:assert/strict";
import test from "node:test";

test("deployment count events accept non-negative integers only", async () => {
  const module = await import("../src/shared/deploymentCount.ts").catch(() => ({}));

  assert.equal(typeof module.parseDeploymentCount, "function");
  assert.equal(typeof module.isValidDeploymentCount, "function");

  const parseDeploymentCount = module.parseDeploymentCount;
  const isValidDeploymentCount = module.isValidDeploymentCount;

  assert.equal(
    parseDeploymentCount(new CustomEvent("deployments-count-updated", { detail: 0 })),
    0,
  );
  assert.equal(
    parseDeploymentCount(new CustomEvent("deployments-count-updated", { detail: 4 })),
    4,
  );
  assert.equal(
    parseDeploymentCount(new CustomEvent("deployments-count-updated", { detail: -1 })),
    null,
  );
  assert.equal(
    parseDeploymentCount(new CustomEvent("deployments-count-updated", { detail: "4" })),
    null,
  );
  assert.equal(isValidDeploymentCount(0), true);
  assert.equal(isValidDeploymentCount(undefined), false);
  assert.equal(isValidDeploymentCount(1.5), false);
});
