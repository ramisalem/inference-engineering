# Study plan: CKAD → CKA → AI infra

**Goal:** a Kubernetes job in KSA, then MLOps / AI infrastructure.
**Main course:** KodeKloud *CKA Certification Course*, starting at the **Scheduling** module (Core Concepts already done).
CKAD-only topics come from the KodeKloud *CKAD* course.
**Time:** 1.5 h/day, Sun–Thu (7.5 h/week). Fri/Sat off.
**CKAD exam:** book a PSI slot for Wed 24 or Thu 25 Feb 2027.
**Calendar:** every session is in Google Calendar, 07:00–08:30 Sun–Thu, titled "CKAD W<n>: …".

Why the CKA course: about 70% of it is also on the CKAD exam, and the CKA-only parts are deferred to after CKAD.
Nothing is studied twice.

Rule for every module: **do the labs without AI first.** Ask only after you are stuck or have finished.

---

## Phase 1: CKAD (29 Nov 2026 → 25 Feb 2027)

Daily routine (weeks 2–8): Sun–Tue 1 h videos + labs and 30 min timed redo of yesterday's lab with no hints. Wed: finish labs + timed redo of the whole week. Thu: weak spots + random tasks from earlier weeks.

| Week | Dates | Focus | AI-infra link |
|---|---|---|---|
| 1 | 29 Nov–3 Dec | ✅ Core concepts + kubectl speed (done) | — |
| 2 | 6–10 Dec | **CKA course → Scheduling:** manual scheduling, labels & selectors, taints & tolerations, node selectors, node affinity, resource requests & limits, DaemonSets, static pods, priority classes | GPU nodes are tainted; ML pods use tolerations + affinity + `nvidia.com/gpu` limits. The NVIDIA device plugin is a DaemonSet. |
| 3 | 13–17 Dec | **Logging & Monitoring** (short) + **Application Lifecycle Management:** rolling updates & rollbacks, commands & args, env vars, ConfigMaps, Secrets, multi-container & init containers, HPA / VPA | HPA autoscales model-serving pods. Init containers often download model weights. |
| 4 | 20–24 Dec | **Security, part 1:** KubeConfig, API groups, RBAC, ServiceAccounts, image security, SecurityContexts. Skip TLS & certificates (CKA-only). | Per-team access to a shared GPU cluster. |
| 5 | 27–31 Dec | **Security, part 2:** Network Policies, admission controllers, CRDs / operators | KServe, Kubeflow and the GPU Operator are all CRDs + operators. |
| 6 | 3–7 Jan | **Storage:** volumes, PVs, PVCs, StorageClasses. **Networking (CKAD parts):** Services, Ingress, Gateway API. Skip CNI / DNS internals. | Model weights and datasets live on PVCs. Inference endpoints sit behind Ingress / Gateway. |
| 7 | 10–14 Jan | **Helm basics + Kustomize basics** | Most ML tools install with Helm. |
| 8 | 17–21 Jan | **CKAD-only gaps (CKAD course):** probes, logs & debugging, Jobs & CronJobs, blue/green & canary, Dockerfile images, API deprecations, ResourceQuota / LimitRange. Skip any the CKA course already covered. | Training runs are Jobs. Canary = rolling out a new model version safely. |
| 9 | 24–28 Jan | **CKAD Lightning Labs** + redo every missed lab. Speed drills. | — |
| 10 | 31 Jan–4 Feb | **Ultimate CKAD Mock Exam Series:** mocks 1–2, timed. Start a weak-topics list. | — |
| 11 | 7–11 Feb | **Mocks 3–5** + drill the weak topics | — |
| 12 | 14–18 Feb | Gap review before killer.sh | — |
| — | Sat 20 Feb | **killer.sh session 1** (07:00–09:00) | — |
| — | Sun 21 Feb | **killer.sh session 2** (07:00–09:00) | — |
| 13 | 22–23 Feb | Light review only. No new material. | — |
| — | Wed 24 / Thu 25 Feb | **CKAD exam** (2 h, ~15–20 tasks, 66% to pass, one free retake) | — |

### Exam-speed checklist (practise from week 1)
- `alias k=kubectl` and `export do="--dry-run=client -o yaml"`. Then `k create deploy x --image=nginx $do > x.yaml`.
- Use `k explain pod.spec.containers --recursive | less` for field names instead of guessing.
- Switch namespace / context at the start of **every** task (the task states it).
- Typos cost the most time: `--dry-run`, `client`, `yaml`, a space before each flag. Selectors go flat under a Service, and `matchLabels` belongs only in Deployments.

---

## Phase 2: CKA (Mar → May 2027, ~10 weeks)

Finish the CKA course parts deferred above, then its mock exams:

| Weeks | Topics |
|---|---|
| 1–2 | **Cluster Maintenance:** OS upgrades / drain / cordon, cluster upgrade with kubeadm, etcd backup & restore |
| 3 | **Security, part 3:** TLS, certificates, the Certificates API |
| 4 | **Networking internals:** Linux networking, CNI, cluster DNS, CoreDNS, kube-proxy |
| 5–6 | **Design & install a cluster** + **install with kubeadm** (build one yourself on VMs or EC2) |
| 7 | **Troubleshooting:** app, control plane, worker node, networking. **JSONPath.** |
| 8–9 | CKA Lightning Labs + mock exams |
| 10 | killer.sh (CKA) ×2 → **CKA exam** |

Start applying for Kubernetes / DevOps / Platform roles once CKAD is passed. Don't wait for CKA.

---

## Phase 3: AI infra on Kubernetes (from ~Jun 2027)

1. **GPU nodes:** NVIDIA GPU Operator, device plugin, time-slicing / MIG, GPU taints and quotas.
2. **Model serving:** vLLM on Kubernetes, then KServe. Autoscale on request load.
3. **Observability:** Prometheus + Grafana, GPU metrics (DCGM exporter).
4. **Pipelines & training:** Kubeflow or Ray on Kubernetes.
5. **Portfolio project:** a small open-source LLM served on K8s with vLLM / KServe, autoscaling, monitoring and GitOps (Argo CD), all in a public repo.

The stopped Inference Engineering course fits here as the serving / optimisation layer.
