export const DEPLOYMENT_COUNT_EVENT = "deployments-count-updated";

export function isValidDeploymentCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export function parseDeploymentCount(event: Event): number | null {
  const detail = event instanceof CustomEvent ? event.detail : undefined;
  return isValidDeploymentCount(detail) ? detail : null;
}
