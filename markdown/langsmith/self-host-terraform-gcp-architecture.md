<!-- 원문: https://docs.langchain.com/langsmith/self-host-terraform-gcp-architecture | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# GCP Terraform 아키텍처

GKE의 셀프 호스팅 LangSmith를 위한 플랫폼 계층, 서비스, Workload Identity, 네트워킹, 모듈 의존성을 설명합니다.

[GCP Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/gcp)이 무엇을 프로비저닝하고 각 부분이 어떻게 맞물리는지 이해해, `make apply`를 실행하기 전에 LangSmith 배포의 크기를 정하고, 보호하고, 사용자 지정할 수 있도록 합니다.

롤아웃을 계획하거나 기존 배포의 문제를 해결할 때 이 페이지를 참고 자료로 사용하세요. 다루는 내용은 다음과 같습니다.

- 플랫폼 계층과 배포 티어(경량과 프로덕션).
- 모듈 설명과 의존성.
- 네트워킹, Workload Identity, 트래픽 흐름.
- 애드온: Agent Server 호스팅, Fleet, Insights, [Engine chat](https://docs.langchain.com/langsmith/ask-engine), SmithDB, Sandboxes.
- GCP 관리형 서비스와 Secret Manager 통합.

설치할 준비가 되었다면 [배포 안내](self-host-terraform-gcp-deploy.md)부터 시작하세요.

## 플랫폼 계층

GCP의 LangSmith는 최대 다섯 단계로 배포됩니다. 각 단계는 이전 단계 위에 기능 계층을 추가합니다. 모든 계층은 같은 GKE 클러스터와 `langsmith` 네임스페이스를 공유합니다.

![GCP의 LangSmith 배포 단계와 서비스 레이아웃](../../langsmith/img/gcp-architecture.png.webp)

| 단계 | 계층 | 추가되는 항목 |
|---|---|---|
| 1 | GCP 인프라 | VPC, GKE, Cloud SQL, Memorystore, GCS, K8s 부트스트랩, cert-manager, KEDA, Envoy Gateway |
| 2 | LangSmith 기본 | frontend, backend, platform-backend, queue, ace-backend, clickhouse, playground |
| 3 | Agent Server 호스팅 | host-backend, listener, operator + 배포별 파드 |
| 4 | Fleet | standalone-fleet-api-server, standalone-fleet-queue, fleet-tool-server, fleet-trigger-server |
| 5 | Insights + Engine chat | Insights 분석(ClickHouse 기반), Engine chat 에이전트(`standalone-polly`) |

SmithDB(`enable_smithdb`)와 Sandboxes(`enable_sandboxes`)는 이 단계 외의 선택적 애드온입니다. 각각 같은 클러스터와 네임스페이스에 자체 노드 풀과 관리형 서비스를 추가합니다.

!!! note

    Fleet은 이전에 Agent Builder라고 불리던 기능의 현재 형태입니다. `enable_fleet`으로 활성화하세요. 사용 중단된 `enable_agent_builder` 경로와 달리 Agent Server 호스팅 계층이 필요하지 않습니다. 두 플래그는 함께 사용할 수 없으며 같은 암호화 키를 공유합니다. 배포 안내의 [애드온 활성화하기](self-host-terraform-gcp-deploy.md#enable-add-ons)를 참고하세요.

## 모듈 설명

| 모듈 | 경로 | 용도 |
|---|---|---|
| `networking` | `infra/modules/networking/` | VPC, 보조 범위가 있는 서브넷, Cloud Router, Cloud NAT, Cloud SQL과 Memorystore용 비공개 서비스 연결 |
| `k8s-cluster` | `infra/modules/k8s-cluster/` | GKE Standard 또는 Autopilot 클러스터, 비공개 노드, 자동 확장 노드 풀, Workload Identity 활성화 |
| `postgres` | `infra/modules/postgres/` | Cloud SQL PostgreSQL 인스턴스, 리전 HA 대기 인스턴스, 비공개 IP, 삭제 보호 |
| `redis` | `infra/modules/redis/` | Memorystore Redis STANDARD_HA 티어, VPC 내 비공개 IP |
| `storage` | `infra/modules/storage/` | 버전 관리와 `ttl_s/`(14일) 및 `ttl_l/`(400일) 접두사의 수명 주기 규칙이 있는 GCS 버킷 |
| `k8s-bootstrap` | `infra/modules/k8s-bootstrap/` | `langsmith` 네임스페이스와 `langsmith-ksa` ServiceAccount, Postgres, Redis, 라이선스 키, ClickHouse, TLS용 Kubernetes Secret, 리소스 할당량과 네트워크 정책, cert-manager와 KEDA Helm 릴리스 |
| `ingress` | `infra/modules/ingress/` | Envoy Gateway Helm 릴리스, Gateway API CRD, GatewayClass, Gateway(HTTP 및 선택적 HTTPS 리스너) |
| `iam` | `infra/modules/iam/` | GCS 접근용 GCP 서비스 계정과 Workload Identity 바인딩(기본적으로 연결됨) |
| `dns` | `infra/modules/dns/` | Cloud DNS 관리형 영역과 관리형 인증서(선택 사항, `enable_dns_module`로 활성화) |
| `secrets` | `infra/modules/secrets/` | Secret Manager 시크릿 번들(선택 사항, `enable_secret_manager_module`로 활성화) |
| `smithdb` | `infra/modules/smithdb/` | SmithDB Cloud SQL 메타스토어, GCS 객체 저장소 버킷, Workload Identity 서비스 계정(선택 사항, `enable_smithdb`로 활성화) |
| `smithdb-nodes` | `infra/modules/smithdb-nodes/` | SmithDB용 캐시 및 컴퓨팅 노드 풀(GKE Standard만 해당, `smithdb_sizing = "minimal"`이면 없음). 캐시 풀은 Local SSD를 사용하거나, `smithdb_cache_storage = "network-disk"`이면 Hyperdisk 볼륨이 있는 C3 노드를 사용합니다. 차트 0.16에서는 캐시 풀이 항상 Local SSD를 사용합니다. |

`enable_sandboxes = true`이면 Terraform은 JuiceFS 메타데이터를 보관하는 전용 Memorystore 인스턴스에 `redis` 모듈도 재사용하고, `k8s-cluster` 모듈은 중첩 가상화를 사용하는 sandbox-host 노드 풀을 추가합니다.

## 배포 계층

### 경량 배포(모두 클러스터 내)

```text
VPC
└── subnet (10.0.0.0/20, GKE nodes only)
    No Cloud SQL or Memorystore; chart pods handle both

GKE Cluster
├── langsmith namespace
│   ├── frontend, backend, platform-backend, queue, ace-backend, playground
│   ├── clickhouse (in-cluster)
│   ├── postgres   (in-cluster)
│   └── redis      (in-cluster)
├── cert-manager
├── keda
└── envoy-gateway-system

GCS Bucket (trace payloads, always external)
```

`terraform.tfvars`에서 다음과 같이 설정합니다.

```hcl
postgres_source   = "in-cluster"
redis_source      = "in-cluster"
clickhouse_source = "in-cluster"
```

### 프로덕션(외부 관리형 서비스)

```text
VPC
├── subnet (10.0.0.0/20, GKE nodes, pods, services)
│   └── Secondary ranges: pods 10.4.0.0/14, services 10.8.0.0/20
└── Private service connection (VPC peering to Google managed network)
    ├── Cloud SQL PostgreSQL  (private IP, regional standby)
    └── Memorystore Redis     (private IP, STANDARD_HA tier)

GKE Cluster
├── langsmith namespace
│   ├── frontend, backend, platform-backend, queue, ace-backend, playground
│   └── clickhouse (in-cluster; use LangChain Managed for production scale)
├── cert-manager
├── keda
└── envoy-gateway-system

GCS Bucket (Workload Identity, no static keys)
```

## 애플리케이션 핵심 서비스

| 서비스 | 용도 | 포트 | HPA | Workload Identity | 의존 대상 |
|---|---|---|---|---|---|
| `langsmith-frontend` | React UI | 3000 | 1~10 | 아니요 | `backend`, `platform-backend` |
| `langsmith-backend` | 메인 API(트레이스, 실행, 프로젝트, API 키, 피드백) | 1984 | 3~10 | 예(GCS) | Postgres, Redis, ClickHouse, GCS |
| `langsmith-platform-backend` | 조직과 사용자 관리, 인증, 청구, 설정 | 1986 | 1~10 | 예(GCS) | Postgres, Redis, GCS |
| `langsmith-playground` | LLM 프롬프트 플레이그라운드 UI | 3001 | 1~10 | 아니요 | `backend` |
| `langsmith-queue` | 트레이스 수집 워커(Redis에서 ClickHouse + GCS로) | — | 3~10 + KEDA | 예 | Redis, ClickHouse, GCS |
| `langsmith-ingest-queue` | 전용 고처리량 수집 워커 | — | 3~10 + KEDA | 예 | Redis, GCS |
| `langsmith-ace-backend` | 비동기 컴퓨팅(데이터셋 실행, 평가, 백그라운드 작업) | — | 1~5 | 아니요 | Postgres, Redis |
| `langsmith-clickhouse` | 열 지향 저장소(트레이스 스팬, 실행 메타데이터, 평가 결과) | — | StatefulSet, 단일 레플리카 | 아니요 | 500Gi `premium-rwo` PVC |

!!! warning

    클러스터 내 ClickHouse는 개발/POC 전용입니다(단일 파드, 복제 없음, 백업 없음). 프로덕션에서는 [LangChain Managed ClickHouse](https://docs.langchain.com/langsmith/langsmith-managed-clickhouse) 또는 자체 관리형 외부 클러스터를 사용하세요.

!!! note

    [SmithDB](https://www.langchain.com/blog/introducing-smithdb?utm_source=docs)는 LangSmith를 위해 특별히 만든 관측 백엔드로, 셀프 호스팅에서는 Helm 차트 0.16.14부터 사용할 수 있습니다([SmithDB 버전 요구 사항](https://docs.langchain.com/langsmith/self-host-smithdb#cloud-support) 참고). 메타스토어, 객체 저장소 버킷, 노드 풀을 프로비저닝하려면 `enable_smithdb = true`를 설정하세요. SmithDB는 ClickHouse와 함께 실행되므로 이전 절의 ClickHouse 안내가 계속 적용됩니다. 단계적 롤아웃은 배포 안내의 [SmithDB](self-host-terraform-gcp-deploy.md#smithdb)를 참고하세요.

### 일회성 작업

| 작업 | 용도 |
|---|---|
| `langsmith-backend-migrations` | PostgreSQL 스키마 마이그레이션 |
| `langsmith-backend-ch-migrations` | ClickHouse 스키마 마이그레이션 |
| `langsmith-backend-auth-bootstrap` | 최초 조직과 관리자 계정 생성 |

## Agent Server 호스팅 애드온 {#langsmith-deployment-add-on}

| 서비스 | 용도 | Workload Identity |
|---|---|---|
| `langsmith-host-backend` | LangGraph 컨트롤 플레인 API. 배포 수명 주기를 관리하고 배포 메타데이터를 제공합니다. | 예(GCS) |
| `langsmith-listener` | host-backend에서 상태 변경을 감시하고 `LangGraphPlatform` CRD를 만들고 업데이트합니다. | 예(GCS) |
| `langsmith-operator` | Kubernetes 오퍼레이터. `LangGraphPlatform` CRD를 조정하고 Deployment와 Service를 만들고 삭제합니다. | Deployment와 Service용 RBAC |

UI에서 만드는 각 LangGraph 배포는 `langsmith` 네임스페이스에 Kubernetes Deployment를 생성하며, 파드는 `langsmith-ksa` ServiceAccount로 실행됩니다. 이 ServiceAccount에는 `iam.gke.io/gcp-service-account` 어노테이션이 있어야 하며, `deploy.sh`가 이를 멱등적으로 적용합니다.

## GCP 관리형 서비스

`postgres_source = "external"`이고 `redis_source = "external"`(권장 프로덕션 설정)이면 Terraform이 다음을 프로비저닝합니다.

### Cloud SQL PostgreSQL

- 기본 크기 `db-custom-2-8192`(2 vCPU, 8 GB), 비공개 IP, 포트 5432.
- 자동 장애 조치가 있는 REGIONAL 가용성.
- 조직, 사용자, 프로젝트, API 키, 설정을 보관합니다.
- Terraform이 연결 URL을 `langsmith-postgres-credentials` Kubernetes Secret에 직접 기록합니다.

### Memorystore Redis

- 기본값 5 GB, STANDARD_HA 티어, 비공개 IP, 포트 6379.
- 트레이스 수집 큐, pub/sub, 단기 캐시.
- 인증 토큰이 필요 없습니다. 접근은 VPC 비공개 IP로만 제어됩니다.
- Terraform이 연결 URL을 `langsmith-redis-credentials` Kubernetes Secret에 직접 기록합니다.

### Cloud Storage 버킷

- 트레이스 페이로드: 큰 입력과 출력, 첨부 파일.
- 제공되는 Helm 값은 HMAC 키 없이 Workload Identity로 인증하는 네이티브 GCS 모드(`engine: GCS`, `apiURL: https://storage.googleapis.com`)를 사용합니다.
- S3 호환 모드(`engine: S3`)도 지원되며 `helm/values/examples/langsmith-values.yaml`에 예시가 있습니다. HMAC 키가 필요합니다. **Cloud Storage** > **Settings** > **Interoperability**에서 키를 만들고 `config.blobStorage.accessKey`와 `config.blobStorage.accessKeySecret`을 통해 Helm에 전달하세요.
- 수명 주기 규칙: `ttl_s/` 접두사(기본 14일), `ttl_l/` 접두사(기본 400일).
- GCS 버킷은 티어와 관계없이 항상 필요합니다.

### Secret Manager

- `infra/scripts/setup-env.sh`는 라이선스 키, 비밀번호, 솔트, 암호화 키를 Secret Manager에 `langsmith-<name_prefix>-<environment>-<key>`로 저장하고 `TF_VAR_*` 변수로 내보냅니다.
- 선택적 `secrets` 모듈(`enable_secret_manager_module = true`)은 생성된 LangSmith 시크릿 키와 Postgres 및 Redis 비밀번호가 담긴 별도의 JSON 번들을 추가합니다.
- Kubernetes Secret은 Secret Manager에서 동기화되지 않고 Terraform과 배포 스크립트가 작성합니다. [Secret Manager 통합](#secret-manager-integration)을 참고하세요.

## 클러스터 인프라

| 서비스 | 네임스페이스 | 설치 주체 | 필요한 대상 |
|---|---|---|---|
| Envoy Gateway | `envoy-gateway-system` | `ingress` 모듈(`install_ingress = true`, 기본값) | 모든 인그레스 |
| KEDA | `keda` | `enable_langsmith_deployment = true`일 때 `k8s-bootstrap` 모듈 | Agent Server 호스팅 애드온 이후 |
| cert-manager | `cert-manager` | `tls_certificate_source = "letsencrypt"` 또는 `install_cert_manager = true`일 때 `k8s-bootstrap` 모듈 | Let's Encrypt TLS |

!!! note

    `Gateway` 리소스는 Terraform이 관리하고 `HTTPRoute`는 Helm이 관리합니다. Gateway 리소스를 수동으로 삭제하지 마세요. Gateway가 삭제되면 GCP가 외부 IP를 해제하고 다시 만들 때 새 IP를 발급합니다.

## Workload Identity

GKE 파드는 Workload Identity를 통해 GCS에 접근합니다. Kubernetes ServiceAccount는 IAM 바인딩을 통해 GCP 서비스 계정에 연결되며, 파드는 Secret이나 환경 변수에 정적 키 없이 임시 자격 증명을 받습니다.

```text
GKE pod
  └── Kubernetes ServiceAccount (annotated with iam.gke.io/gcp-service-account)
        └── IAM binding: roles/iam.workloadIdentityUser
              └── GCP Service Account
                    └── roles/storage.objectAdmin on the GCS bucket
```

| 구성 요소 | 어노테이션 | 권한 |
|---|---|---|
| `langsmith-backend` | `iam.gke.io/gcp-service-account: <gsa>` | LangSmith 버킷에 대한 GCS `storage.objectAdmin` |
| `langsmith-platform-backend` | 동일 | GCS `storage.objectAdmin` |
| `langsmith-queue` | 동일 | GCS `storage.objectAdmin` |
| `langsmith-ingest-queue` | 동일 | GCS `storage.objectAdmin` |
| `langsmith-host-backend` | 동일 | GCS `storage.objectAdmin` |
| `langsmith-listener` | 동일 | GCS `storage.objectAdmin` |
| `langsmith-ksa`(오퍼레이터 파드) | 동일 | GCS `storage.objectAdmin` |
| `langsmith-sandbox-host`(juicefs-format Job) | 동일 | GCS `storage.objectAdmin` |
| `juicefs-csi-node-sa` | 동일 | GCS `storage.objectAdmin`. 차트 0.16 JuiceFS CSI 드라이버가 사용합니다. 업그레이드가 드라이버를 제거할 때까지 이전 마운트 파드가 버킷을 읽을 수 있도록 Terraform이 바인딩을 유지합니다. |

sandbox-host는 GKE가 Workload Identity를 제공하지 않는 호스트 네트워크에서 실행됩니다. 샌드박스 노드 서비스 계정으로 JuiceFS 데이터를 읽고 쓰며, Terraform은 이 계정에 버킷의 JuiceFS 접두사로 제한된 `storage.objectAdmin`을 부여합니다.

GSA는 `iam` 모듈에서 정의되고 `workload_identity_annotation`으로 출력됩니다. `init-values.sh`가 이 어노테이션을 `values-overrides.yaml`에 자동으로 작성합니다.

네이티브 GCS 모드(제공되는 기본값)에서는 위의 GSA 바인딩으로 충분합니다. 선택적 S3 호환 모드(`engine: S3`)에는 HMAC 키도 필요합니다. **Cloud Storage** > **Settings** > **Interoperability**에서 키를 만들어 Helm에 전달하세요.

## 네트워크 토폴로지

| 범위 | CIDR | 사용 주체 |
|---|---|---|
| 서브넷 | `10.0.0.0/20` | GKE 노드 |
| 파드 | `10.4.0.0/14` | GKE 파드 IP(보조 범위) |
| 서비스 | `10.8.0.0/20` | GKE ClusterIP 서비스(보조 범위) |
| 비공개 서비스 연결 | Google이 할당한 `/16` | Cloud SQL, Memorystore 비공개 IP |

Cloud SQL과 Memorystore는 비공개 IP로만 접근합니다. 네트워킹 모듈은 `postgres_source = "external"`, `redis_source = "external"`, `enable_sandboxes = true`이거나 SmithDB가 자체 메타스토어를 만드는 경우(`enable_smithdb = true`와 `smithdb_metastore_source = "create"`) 비공개 서비스 연결(Google 관리형 네트워크에 대한 VPC 피어링)을 설정합니다.

## 트래픽 흐름

```text
Internet (HTTPS :443)
  ↓
Envoy Gateway  (envoy-gateway-system, external LoadBalancer IP)
  TLS terminated: cert-manager + Let's Encrypt or existing certificate
  │
  ├── /                     → frontend:80
  ├── /api/*                → backend:1984
  └── /api/v1/deployments/* → host-backend:1985  (Agent Server hosting add-on)

Internal traffic (private IPs, never leaving VPC):
  backend       → Cloud SQL:5432    via private IP
  backend       → Memorystore:6379  via private IP
  backend       → GCS               via Workload Identity (native GCS mode)
  host-backend  → K8s API           reads deployment pod status
  listener      → K8s API           reconciles Deployment CRDs
  operator      → K8s API           creates and manages deployment pods
```

## 구성 요소와 스토리지 매핑

| 구성 요소 | PostgreSQL | Redis | ClickHouse | GCS |
|---|---|---|---|---|
| `backend` | 조직 구성, 실행 메타데이터 | 수집 큐 | — | 트레이스 객체 |
| `platform-backend` | — | — | — | 블롭 라우팅 |
| `queue` | — | 작업 꺼내기 | — | 트레이스 블롭 쓰기 |
| `clickhouse` | — | — | 트레이스 검색 인덱스 | — |
| `host-backend` | 배포 수명 주기 상태 | — | — | — |

## Secret Manager 통합

```text
source setup-env.sh → Secret Manager → TF_VAR_* in your shell
  ├─→ terraform apply → kubernetes_secret (postgres, redis, license, ClickHouse, TLS)
  └─→ make deploy     → langsmith-config Secret (license, salt, JWT, admin, encryption keys)
```

Terraform은 인프라 Kubernetes Secret을 작성하고, `deploy.sh`는 내보낸 `TF_VAR_*` 값과 `LANGSMITH_ADMIN_EMAIL`로 `langsmith-config` Secret을 만듭니다. Secret Manager를 클러스터에 동기화하는 것은 없으므로 GCP에는 External Secrets Operator가 설치되지 않습니다. 새 셸에서는 `make apply`, `make deploy`, `make destroy`를 실행하기 전에 `setup-env.sh`를 다시 소싱하세요.

## Terraform 모듈 그래프

다음 그래프는 주요 의존성 간선만 단순화한 것입니다.

```text
google_project_service (APIs enabled)
  └── module.networking                (private service connection when external services)
        ├── module.cloudsql              (count = postgres_source == "external")
        ├── module.redis                 (count = redis_source    == "external")
        ├── module.sandbox_juicefs_redis (count = enable_sandboxes)
        ├── module.smithdb               (count = enable_smithdb)
        └── module.gke_cluster
              ├── module.smithdb_nodes   (count = enable_smithdb, not Autopilot, not minimal)
              └── time_sleep.wait_for_cluster
                    └── module.k8s_bootstrap   (also waits on module.cloudsql and module.iam)
                          ├── Fleet, Engine chat (polly), Insights, and SmithDB secrets (when enabled)
                          └── module.ingress   (count = install_ingress)

module.storage
  └── module.iam                       (count = enable_gcp_iam_module; k8s_bootstrap waits on it)

module.secrets (count = enable_secret_manager_module), module.dns (count = enable_dns_module)
```

Terraform은 LangSmith 차트를 설치하지 않습니다. `make init-values && make deploy`가 `helm/values/` 아래의 계층화된 값 파일을 사용해 `helm upgrade --install`로 설치합니다.

## 확인 명령

```bash
# Cluster connectivity
gcloud container clusters get-credentials <cluster-name> --region <region> --project <project-id>
kubectl cluster-info
kubectl get nodes -o wide

# All LangSmith pods
kubectl get pods -n langsmith

# Envoy Gateway
kubectl get pods -n envoy-gateway-system
kubectl get svc -n envoy-gateway-system

# cert-manager
kubectl get pods -n cert-manager
kubectl get certificate -n langsmith

# KEDA (Agent Server hosting add-on)
kubectl get pods -n keda

# Cloud SQL connectivity test
kubectl run psql-test --rm -it --image=postgres:15 -n langsmith -- \
  psql "postgresql://langsmith:<password>@<cloud-sql-private-ip>:5432/langsmith" -c "SELECT version();"

# Memorystore connectivity test
kubectl run redis-test --rm -it --image=redis:7 -n langsmith -- \
  redis-cli -h <redis-private-ip> ping

# GCS connectivity test
kubectl run gcs-test --rm -it --image=google/cloud-sdk -n langsmith -- \
  gsutil ls gs://<bucket-name>
```
