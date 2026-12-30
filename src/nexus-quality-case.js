const STATES = new Set(["OPEN","TRIAGED","INVESTIGATING","RESOLVED","CLOSED","REOPENED"]);
const CATEGORIES = new Set(["service_quality","safety","provider_conduct","customer_conduct"]);

function evaluate(input) {
  try {
    if (!input || typeof input !== "object" || Array.isArray(input) || Object.getPrototypeOf(input) !== Object.prototype) {
      return { ok:false, reason:"INVALID_INPUT" };
    }
    if (input.environment !== "preview") return { ok:false, reason:"PRODUCTION_BLOCKED" };
    if (typeof input.tenantId !== "string" || !input.tenantId) return { ok:false, reason:"TENANT_REQUIRED" };
    if (typeof input.caseId !== "string" || !input.caseId) return { ok:false, reason:"CASE_ID_REQUIRED" };
    if (!STATES.has(input.currentState) || !STATES.has(input.requestedState)) return { ok:false, reason:"INVALID_STATE" };
    if (!CATEGORIES.has(input.category)) return { ok:false, reason:"INVALID_CATEGORY" };
    if (!Array.isArray(input.relatedIncidentIds) || new Set(input.relatedIncidentIds).size !== input.relatedIncidentIds.length) {
      return { ok:false, reason:"DUPLICATE_REFERENCE" };
    }
    if (!Array.isArray(input.evidenceIds)) return { ok:false, reason:"EVIDENCE_REQUIRED" };
    if (input.requestedState === input.currentState) return { ok:false, reason:"NO_OP" };

    const humanRequiredCategories = new Set(["safety","provider_conduct","customer_conduct"]);
    if (humanRequiredCategories.has(input.category) && input.humanActor !== true) {
      return { ok:false, reason:"HUMAN_REVIEW_REQUIRED" };
    }

    if (["TRIAGED","INVESTIGATING","RESOLVED","CLOSED","REOPENED"].includes(input.requestedState) &&
        (typeof input.ownerId !== "string" || !input.ownerId)) {
      return { ok:false, reason:"OWNER_REQUIRED" };
    }
    if (input.requestedState === "REOPENED" && input.humanActor !== true) {
      return { ok:false, reason:"HUMAN_REVIEW_REQUIRED" };
    }

    if (input.requestedState === "RESOLVED" && input.evidenceIds.length === 0) {
      return { ok:false, reason:"EVIDENCE_REQUIRED" };
    }
    if (input.requestedState === "CLOSED" && input.currentState !== "RESOLVED") {
      return { ok:false, reason:"TRANSITION_NOT_ALLOWED" };
    }
    if (input.requestedState === "REOPENED" && input.currentState !== "CLOSED") {
      return { ok:false, reason:"TRANSITION_NOT_ALLOWED" };
    }
    if (input.requestedState === "TRIAGED" && input.currentState !== "OPEN") {
      return { ok:false, reason:"TRANSITION_NOT_ALLOWED" };
    }
    if (input.requestedState === "INVESTIGATING" && !["OPEN","TRIAGED"].includes(input.currentState)) {
      return { ok:false, reason:"TRANSITION_NOT_ALLOWED" };
    }

    return {
      ok:true,
      ownerAssigned: typeof input.ownerId === "string" && input.ownerId.length > 0,
      executionAllowed:false,
      state:input.requestedState
    };
  } catch {
    return { ok:false, reason:"INVALID_INPUT" };
  }
}

globalThis.ProcheliaNexusQualityCase = { evaluate };
