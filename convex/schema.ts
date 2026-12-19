import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { portfolioContent } from './portfolioModel';

// Retain the original table validators and indexes for archived data.

const automationPhase = v.union(
  v.literal("queued"), v.literal("generating"), v.literal("review"),
  v.literal("revision_queued"), v.literal("revising"), v.literal("complete"), v.literal("failed"),
);
const jobStatus = v.union(v.literal("queued"), v.literal("running"), v.literal("succeeded"), v.literal("failed"));
const workStage = v.union(v.literal("designing"), v.literal("checking"), v.literal("publishing"));
const jobKind = v.union(v.literal("initial"), v.literal("revision"));
const demoId = v.union(v.literal("1"), v.literal("2"), v.literal("3"));
const demoOption = v.object({ id: demoId, title: v.string(), demoUrl: v.string() });
const sourceVariant = v.object({ id: demoId, storageId: v.id("_storage") });
const clientEvent = v.union(
  v.literal("source_purchase_requested"),
  v.literal("offer_purchase_requested"), v.literal("demo_selected"),
  v.literal("viewed"), v.literal("opened_pdf"), v.literal("opened_demo"),
  v.literal("revision_requested"), v.literal("accepted"), v.literal("development_requested"),
  v.literal("checkout_started"), v.literal("payment_succeeded"), v.literal("source_downloaded"),
  v.literal("request_received"), v.literal("generation_started"),
  v.literal("result_ready"), v.literal("generation_failed"),
  v.literal("client_notification_reminder"),
  v.literal("delivery_failed"), v.literal("messenger_connected"),
  v.literal("planning_survey_completed"),
);

export default defineSchema({
  portfolioAccess: defineTable({slug:v.string(),epoch:v.number(),keyHash:v.string()}).index('by_slug',['slug']),
  portfolioHistory: defineTable({slug:v.string(),event:v.string(),createdAt:v.number(),version:v.optional(v.number()),content:v.optional(portfolioContent)}).index('by_slug',['slug']).index('by_slug_version',['slug','version']),
  portfolios: defineTable({ slug: v.string(), content: portfolioContent, version: v.number() }).index('by_slug', ['slug']),
  portfolioAssets: defineTable({ slug: v.string(), storageId: v.id('_storage'), type: v.string(), size: v.number() }).index('by_slug', ['slug']).index('by_storage', ['storageId']),
  // Historical records only. No handlers read or write these tables.
  mvpRequests: defineTable({
    requestId: v.string(),
    idea: v.string(),
    contactMethod: v.union(v.literal("telegram"), v.literal("email"), v.literal("max"), v.literal("none")),
    contact: v.string(),
    source: v.object({
      utmSource: v.string(),
      utmMedium: v.optional(v.string()),
      utmCampaign: v.string(),
      utmContent: v.string(),
      utmTerm: v.string(),
      referrer: v.string(),
    }),
    receivedAt: v.number(),
    requestType: v.optional(v.union(v.literal("mvp"), v.literal("crm"), v.literal("mobile"))),
    accessTokenHash: v.optional(v.string()),
    adminTokenHash: v.optional(v.string()),
    deliveryTokenCiphertext: v.optional(v.string()),
    telegramChatId: v.optional(v.string()),
    maxUserId: v.optional(v.string()),
    clientNotificationJobId: v.optional(v.id("requestJobs")),
    clientNotifiedAt: v.optional(v.number()),
    planningSurvey: v.optional(v.object({
      hosting: v.union(v.literal("needs_help"), v.literal("advice"), v.literal("confident")),
      promotion: v.union(v.literal("needs_help"), v.literal("advice"), v.literal("confident")),
      budget: v.union(v.literal("free_no_plan"), v.literal("free_with_plan"), v.literal("budget_no_plan"), v.literal("budget_with_plan")),
    })),
    planningSurveySubmittedAt: v.optional(v.number()),
    status: v.optional(
      v.union(
        v.literal("received"),
        v.literal("in_progress"),
        v.literal("ready"),
        v.literal("failed"),
        v.literal("closed"),
      ),
    ),
    updatedAt: v.optional(v.number()),
  })
    .index("by_request_id", ["requestId"])
    .index("by_access_token_hash", ["accessTokenHash"])
    .index("by_admin_token_hash", ["adminTokenHash"]),

  requestAutomations: defineTable({
    requestId: v.string(),
    phase: automationPhase,
    revisionUsed: v.boolean(),
    revisionCount: v.optional(v.number()),
    accepted: v.boolean(),
    paid: v.boolean(),
    developmentRequested: v.boolean(),
    sourcePurchaseRequested: v.optional(v.boolean()),
    offerRequestKeys: v.optional(v.array(v.string())),
    demoOptions: v.optional(v.array(demoOption)),
    sourceVariants: v.optional(v.array(sourceVariant)),
    selectedDemoId: v.optional(demoId),
    sourceStorageId: v.optional(v.id("_storage")),
    pdfStorageId: v.optional(v.id("_storage")),
    demoUrl: v.optional(v.string()),
    updatedAt: v.number(),
  }).index("by_request_id", ["requestId"]),

  requestJobs: defineTable({
    requestId: v.string(),
    kind: jobKind,
    status: jobStatus,
    instructions: v.string(),
    targetDemoId: v.optional(demoId),
    baseDemoId: v.optional(demoId),
    attempts: v.number(),
    availableAt: v.number(),
    startedAt: v.optional(v.number()),
    heartbeatAt: v.optional(v.number()),
    stage: v.optional(workStage),
    leaseToken: v.optional(v.string()),
    leaseUntil: v.optional(v.number()),
    error: v.optional(v.string()),
    completedAt: v.optional(v.number()),
    dispatchAttempts: v.optional(v.number()),
  }).index("by_status_and_available_at", ["status", "availableAt"])
    .index("by_status_and_lease_until", ["status", "leaseUntil"])
    .index("by_request_id", ["requestId"]),

  requestJobAttempts: defineTable({
    requestId: v.string(),
    jobId: v.id("requestJobs"),
    attempt: v.number(),
    stage: v.optional(workStage),
    error: v.string(),
    failedAt: v.number(),
  }).index("by_job_id", ["jobId"])
    .index("by_request_id", ["requestId"]),

  requestEvents: defineTable({
    requestId: v.string(),
    kind: clientEvent,
    dedupeKey: v.string(),
    text: v.string(),
    createdAt: v.number(),
    notifiedAt: v.optional(v.number()),
    attempts: v.number(),
  }).index("by_dedupe_key", ["dedupeKey"]),

  sourcePayments: defineTable({
    requestId: v.string(),
    receiptEmail: v.string(),
    status: v.union(v.literal("creating"), v.literal("pending"), v.literal("succeeded"), v.literal("canceled")),
    paymentId: v.optional(v.string()),
    confirmationUrl: v.optional(v.string()),
    createdAt: v.number(),
    paidAt: v.optional(v.number()),
  }).index("by_request_id", ["requestId"]).index("by_payment_id", ["paymentId"]),

  requestDeliveries: defineTable({
    requestId: v.string(),
    jobId: v.id("requestJobs"),
    kind: v.optional(v.union(v.literal("started"), v.literal("result"))),
    status: v.union(v.literal("pending"), v.literal("sending"), v.literal("sent"), v.literal("failed"), v.literal("cancelled")),
    attempts: v.number(),
    leaseUntil: v.optional(v.number()),
    sentAt: v.optional(v.number()),
  }).index("by_request_id", ["requestId"]),

  mvpRequestMessages: defineTable({
    requestId: v.string(),
    sender: v.union(v.literal("system"), v.literal("visitor"), v.literal("owner")),
    text: v.string(),
    pdfStorageId: v.optional(v.id("_storage")),
    pdfUrl: v.optional(v.string()),
    demoUrl: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_request_id", ["requestId"]),
});
