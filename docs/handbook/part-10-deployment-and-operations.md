<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Part X — Deployment and Operations

## X.1 Environments
|**Environment**|**Purpose**|**Data**|**Deployment**|
|---|---|---|---|
|Local|Development|Synthetic seed|`docker compose up`,`make setup`|
|Test (CI)|Automated verification|Ephemeral|Created and destroyed per pipeline|
||||run|
|Staging|Production-like validation, UAT, demos|Synthetic or anonymised|Automatic on merge to`main`|
|Production|Customers|Real|Approved release through pipeline|


Staging mirrors production topology at smaller scale; configuration differs only by values, never by code path. 

## X.2 Containerisation
One image per deployable (api, worker, scheduler, web, landing), built from pinned base images, non-root, minimal, scanned and signed. The same image is promoted from staging to production; configuration is injected at runtime. Health, readiness and liveness endpoints on every service; graceful shutdown that finishes or safely re-queues in-flight jobs. 

## X.3 Cloud deployment
Managed container runtime for stateless services, managed PostgreSQL with automated backups and point-intime recovery, managed Redis, object storage with versioning, secret manager, private networking with only the load balancer public, WAF and DDoS protection at the edge. Autoscaling on request and queue depth. Exact services depend on D-003. Landing site is static and served through a CDN. 

## X.4 Database migrations
Expand and contract pattern: (1) add new structures compatibly, (2) deploy code that writes both and reads new, (3) backfill in batches, (4) switch reads, (5) remove old structures in a later release. No destructive migration in the same release as the code that stops using the structure. Large operations run as background jobs. Every migration has a tested rollback or an explicit forward-fix plan approved in review. Production migrations run in the pipeline with an approval step and a pre-migration backup marker. 

## X.5 Backups
|**Asset**|**Method**|**Proposed objective (ASSUMPTION)**|
|---|---|---|
|PostgreSQL|Continuous WAL archiving, daily snapshots, point-<br>in-time recovery|Recovery point objective 15 minutes|
|Object storage|Versioning plus cross-region replication for<br>production|Recovery point near zero for committed<br>objects|
|Secrets and configuration|Stored in infrastructure code and secret manager<br>with backup|Rebuildable|
|Audit log|Replicated to a separate write-once store|Never lost for the retention period|
|Vector indexes|Rebuildable from source documents and the<br>database|Rebuild within recovery time objective|


Backups are encrypted and access-controlled. Deleted-tenant data is purged from backups according to a documented retention cycle (D-006). 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


## X.6 Rollback
Application: redeploy the previous signed image (target under 10 minutes). Configuration and prompts: revert the version pin. Features: disable the feature flag. Data: forward-fix by default; restore from point-in-time recovery only for data corruption, following the runbook. Each release records its rollback procedure before it ships. 

## X.7 Monitoring and alerting
|**Signal**|**Examples**|**Alert on**|
|---|---|---|
|Availability and latency|Request success, p95 and p99 latency, queue lag|SLO burn rate|
|Errors|Exceptions, failed jobs, dead-letter depth|Rate and new error types|
|Security|Permission denials, login anomalies, key misuse,<br>isolation test failure in production canary|Any isolation anomaly (page immediately)|
|Policy (D-001)|Approval requests, rejections, expiries; any approval-<br>required Action without an approval record|Any approval-required Action executed<br>without approval (page immediately)|
|AI quality|Groundedness sample scores, schema failure rate,<br>human correction rate, approval rejection rate|Drift beyond tolerance|
|AI cost|Tokens and cost per Run, per Organisation, per day|Budget thresholds and spikes|
|Agent behaviour|Actions per hour by duty, blocked Actions, kill-switch<br>and revocation use|Unusual volume or repeated blocked<br>attempts|
|Business health|Active assessments, tasks overdue, API usage|Reported, not paged|


Status page for customers; on-call rota with runbooks linked from alerts. 

## X.8 Disaster recovery
Proposed targets (ASSUMPTION, confirm with commercial commitments): recovery time objective 4 hours, recovery point objective 15 minutes for the primary database. Infrastructure is code, so a region or account loss is handled by applying Terraform in a secondary region and restoring data from replicated backups. Restore drills run quarterly and results are recorded. Provider outages are handled by the model router fallback chain; connector outages queue Actions and notify the Principal. A kill-switch runbook describes how to halt all autonomous execution platform-wide in minutes. After any recovery, pending approvals are re-validated and nothing executes on an expired approval. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
