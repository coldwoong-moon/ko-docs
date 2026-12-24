<!-- 원문: https://docs.langchain.com/langsmith/self-host-terraform-azure-architecture | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Azure Terraform 아키텍처

AKS의 셀프 호스팅 LangSmith를 위한 플랫폼 계층, 서비스, Workload Identity, 네트워킹, 인그레스 옵션, 모듈 의존성을 설명합니다.

[Azure Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/azure)이 무엇을 프로비저닝하고 각 부분이 어떻게 맞물리는지 이해해, `make apply`를 실행하기 전에 LangSmith 배포의 크기를 정하고, 보호하고, 사용자 지정할 수 있도록 합니다.

설치할 준비가 되었다면 [배포 안내](self-host-terraform-azure-deploy.md)부터 시작하세요.

## 플랫폼 계층

Azure의 LangSmith는 단계적으로 배포됩니다. 각 단계는 이전 단계 위에 기능 계층을 추가합니다. 모든 계층은 같은 AKS 클러스터와 `langsmith` 네임스페이스를 공유합니다.

![Azure의 LangSmith 서비스 레이아웃](../../langsmith/img/azure-architecture.png.webp)

| 단계 | 계층 | 추가되는 항목 |
|---|---|---|
| 인프라 | Azure 인프라 | VNet, AKS, Postgres, Redis, Blob, Key Vault, cert-manager, KEDA, 인그레스 컨트롤러, 선택적 SmithDB 메타스토어 |
| 애플리케이션 | LangSmith 기본 | frontend, backend, platform-backend, queue, ingest-queue, ace-backend, clickhouse, playground |
| Agent Server 호스팅 애드온 | Agent Server 호스팅 | host-backend, listener, operator + 배포별 파드 |
| Fleet 애드온 | Fleet | fleet-tool-server, fleet-trigger-server, 클러스터 내 Fleet Redis |
| Insights + Engine chat 애드온 | Insights + Engine chat | Insights 분석(ClickHouse 기반), [Engine chat](https://docs.langchain.com/langsmith/ask-engine) 에이전트(정적 `standalone-polly` 파드) |
| LLM Gateway 애드온 | LLM Gateway(베타) | agent-gateway, PII 마스킹 사용 시 presidio-analyzer 추가 |

Terraform은 `make apply`로 인프라 계층을 프로비저닝합니다. 애플리케이션과 애드온 계층은 `make init-values`와 `make deploy`를 사용해 Helm으로 배포합니다.

## 배포 계층

각 티어는 `infra/`의 템플릿에서 시작하며, 각 템플릿은 일치하는 `sizing_profile`을 설정합니다.

| 템플릿 | 티어 | `sizing_profile` |
|---|---|---|
| `terraform.tfvars.minimum` | 경량 배포, 모두 클러스터 내 | `minimum` |
| `terraform.tfvars.dev` | 외부 Postgres와 Redis, 더 작은 노드 풀 | `dev` |
| `terraform.tfvars.production` | 프로덕션, 외부 관리형 서비스 | `production` |

### 경량 배포(모두 클러스터 내)

```text
AKS Cluster
├── langsmith namespace
│   ├── frontend, backend, platform-backend, playground, queue, ace-backend
│   ├── clickhouse (in-cluster pod)
│   ├── postgres   (in-cluster pod)
│   └── redis      (in-cluster pod)
├── Envoy Gateway (Azure Load Balancer → Envoy)
└── cert-manager  (Let's Encrypt TLS)

Azure
├── Azure Blob Storage  (trace payloads, always external)
└── Azure Key Vault     (secrets)
```

`terraform.tfvars.minimum`은 다음을 설정합니다.

```hcl
postgres_source   = "in-cluster"
redis_source      = "in-cluster"
clickhouse_source = "in-cluster"
```

### 프로덕션(외부 관리형 서비스)

```text
AKS Cluster
├── langsmith namespace
│   ├── frontend, backend, platform-backend, playground, queue, ingest-queue, ace-backend
│   └── clickhouse (in-cluster; use LangChain Managed for production scale)
└── Envoy Gateway + cert-manager

Azure Managed Services
├── Azure DB for PostgreSQL Flexible Server (private VNet)
├── Azure Managed Redis (private VNet)
├── Azure Blob Storage (Workload Identity, no static keys)
└── Azure Key Vault
```

## 네트워킹

### 경량 배포

모든 템플릿이 설정하는 `unique_resource_names = true`이면 VNet의 이름은 `ls-vnet-<name_prefix>`입니다. 각 서브넷 이름은 VNet 이름으로 시작합니다.

```text
ls-vnet-<name_prefix>
└── subnet-0    (AKS nodes only)
    No Postgres/Redis subnets; chart-managed pods handle both
```

### 프로덕션

```text
ls-vnet-<name_prefix>
├── subnet-0              (AKS nodes)
├── subnet-postgres       (Azure DB for PostgreSQL Flexible Server, SmithDB metastore)
└── subnet-redis          (Azure Managed Redis)
```

Terraform은 `enable_smithdb = true`이면 `subnet-postgres`를, `create_bastion = true`이면 `subnet-bastion`을, `ingress_controller = "agic"`이면 `subnet-agic`도 만듭니다. 배스천과 AGIC 서브넷은 Terraform이 만드는 VNet에만 만들어집니다. `create_vnet = false`이면 `bastion_subnet_id`와 `agic_subnet_id`를 제공하세요. 네트워크 보안 그룹은 `enable_subnet_nsgs = true`일 때만 서브넷에 연결됩니다.

AKS 노드에는 공인 IP가 없습니다. 기본적으로 AKS 관리형 로드 밸런서의 아웃바운드 공인 IP를 통해 이그레스합니다. 자체 방화벽이나 NAT 게이트웨이를 통해 이그레스를 보내려면 AKS 서브넷을 제공하고 `aks_outbound_type`을 설정하세요([네트워킹 변수](https://docs.langchain.com/langsmith/self-host-terraform-azure-variables#networking) 참고). 모듈 README의 "Egress through your network" 절에는 이그레스 경로가 허용해야 하는 대상이 나열되어 있습니다. `aks_authorized_ip_ranges`로 제한하거나 `aks_private_cluster_enabled`로 비공개로 설정하지 않으면 AKS API 서버에 공개적으로 접근할 수 있습니다. Postgres와 Redis에는 공개 엔드포인트가 없으며, 둘 다 프라이빗 DNS 확인을 통해 VNet 안에서만 접근할 수 있습니다. Terraform은 배포 리소스 그룹에 프라이빗 DNS 영역을 만들고 VNet에 연결합니다. 허브 앤 스포크 네트워크에서는 `postgres_private_dns_zone_id`, `storage_private_dns_zone_id`, `keyvault_private_dns_zone_id`로 중앙 영역을 제공하면 영역 소유자가 이를 연결합니다.

## 애플리케이션 핵심 서비스

| 서비스 | 용도 | 포트 | HPA | Workload Identity |
|---|---|---|---|---|
| `langsmith-frontend` | React UI | 3000 | 2~10 | 아니요 |
| `langsmith-backend` | 메인 API(트레이스, 실행, 프로젝트, API 키, 피드백) | 1984 | 3~10 | 예(Blob) |
| `langsmith-platform-backend` | 조직과 사용자 관리, 인증, 청구, 설정 | 1986 | 2~10 | 예(Blob) |
| `langsmith-playground` | LLM 프롬프트 플레이그라운드 UI | 3001 | 1~5 | 아니요 |
| `langsmith-queue` | 트레이스 수집 워커(Redis → ClickHouse + Blob) | 없음 | 3~10 + KEDA | 예 |
| `langsmith-ingest-queue` | 전용 고처리량 수집 워커 | 없음 | 3~10 + KEDA | 예 |
| `langsmith-ace-backend` | 비동기 컴퓨팅(데이터셋 실행, 평가, 백그라운드 작업) | 없음 | 1~5 | 아니요 |
| `langsmith-clickhouse` | 열 지향 저장소(트레이스 스팬, 실행 메타데이터, 평가 결과) | 8123, 9000 | StatefulSet, 단일 레플리카, 500Gi PVC | 아니요 |

!!! warning

    클러스터 내 ClickHouse는 개발/POC 전용입니다(단일 파드, 복제 없음, 백업 없음). 프로덕션에서는 [LangChain Managed ClickHouse](https://docs.langchain.com/langsmith/langsmith-managed-clickhouse) 또는 자체 관리형 외부 클러스터를 사용하세요.

!!! note

    [SmithDB](https://www.langchain.com/blog/introducing-smithdb?utm_source=docs)는 LangSmith를 위해 특별히 만든 관측 백엔드로, Azure의 셀프 호스팅 LangSmith에서는 버전 0.17부터 사용할 수 있습니다([SmithDB 버전 요구 사항](https://docs.langchain.com/langsmith/self-host-smithdb#cloud-support) 참고). 이 Terraform 모듈은 기본적으로 ClickHouse를 프로비저닝하므로 이전 절의 안내가 대부분의 배포에 적용됩니다. SmithDB 인프라인 전용 PostgreSQL 18 메타스토어, 스토리지 계정과 Blob 컨테이너, Workload Identity, Premium SSD v2 캐시 볼륨을 추가하려면 `enable_smithdb = true`를 설정하세요. Azure의 SmithDB에는 `v0.17.*` 모듈 태그가 배포하는 LangSmith Helm 차트 0.17 계열의 안정 릴리스가 필요합니다. `v0.16.*` 계열에서는 모듈 태그 v0.16.56 이상과 `langsmith_helm_chart_version = "~0.17.0"`이 필요합니다.

### 일회성 작업

| 작업 | 용도 |
|---|---|
| `langsmith-backend-migrations` | PostgreSQL 스키마 마이그레이션 |
| `langsmith-backend-ch-migrations` | ClickHouse 스키마 마이그레이션 |
| `langsmith-backend-auth-bootstrap` | `langsmith-config-secret`의 `initial_org_admin_password`로 최초 조직과 관리자 계정 생성 |

## Agent Server 호스팅 애드온 {#langsmith-deployment-add-on}

| 서비스 | 용도 | Workload Identity |
|---|---|---|
| `langsmith-host-backend` | Agent Server 컨트롤 플레인 API. 배포 수명 주기를 관리하고 배포 메타데이터를 제공합니다. | 예 |
| `langsmith-listener` | host-backend에서 상태 변경을 감시하고 `LangGraphPlatform` CRD를 만들고 업데이트합니다. | 예 |
| `langsmith-operator` | Kubernetes 오퍼레이터. Azure 전용 동작: 모든 에이전트 파드가 Workload Identity로 Blob Storage에 접근하도록 `azure.workload.identity/use: "true"` + `langsmith-ksa`를 주입합니다. | 아니요 |

## Fleet 애드온

Fleet은 레거시 Agent Builder 애드온을 대체합니다. `enable_fleet = true`를 설정하세요. `enable_deployments = true`와 `postgres_source = "external"`이 필요합니다. `enable_fleet`과 `enable_agent_builder`는 함께 사용할 수 없습니다.

| 파드 | 유형 | 역할 | Workload Identity |
|---|---|---|---|
| `langsmith-fleet-tool-server` | 정적 | MCP 도구 실행 서버 | 예 |
| `langsmith-fleet-trigger-server` | 정적 | 웹훅 수신기와 예약 트리거 엔진(단일 레플리카) | 예 |
| `langsmith-standalone-fleet-redis` | StatefulSet | 차트가 번들로 제공하는 Fleet의 클러스터 내 Redis | 아니요 |

Fleet은 Azure PostgreSQL 서버의 전용 `langsmith_fleet` 데이터베이스에 데이터를 저장합니다. Terraform이 데이터베이스와 `langsmith-fleet-postgres` Kubernetes 시크릿을 만듭니다.

<a id="insights-and-polly-add-on"></a>

<a id="insights-and-ask-engine-add-on"></a>

## Insights와 Engine chat 애드온

**Insights**: 정적 `standalone-insights` api-server와 큐 파드로 실행됩니다. `langsmith-config-secret`에서 `insights_encryption_key`를 읽습니다. 이 키를 절대 교체하지 마세요. 기존 Insights 데이터를 영구적으로 읽을 수 없게 됩니다.

**Engine chat**(이전 명칭 LangSmith Chat 및 Polly): 정적 `standalone-polly` api-server와 큐 파드로 실행되며 `enable_deployments = true`가 필요합니다. `langsmith-config-secret`에서 `polly_encryption_key`를 읽습니다. 교체에 관한 경고는 Insights와 같습니다.

## Azure 관리형 서비스

`postgres_source = "external"`이고 `redis_source = "external"`(권장 프로덕션 설정)이면 Terraform이 다음을 프로비저닝합니다.

### Azure DB for PostgreSQL Flexible Server

- 조직, 사용자, 프로젝트, API 키, 설정을 보관합니다.
- PostgreSQL 14 이상이 필요합니다. `postgres_version`의 기본값은 `16`입니다.
- `postgres` 모듈이 자동으로 활성화하는 확장: `btree_gin`, `btree_gist`, `pgcrypto`, `citext`, `pg_trgm`, `ltree`.
- 프라이빗 VNet 전용(`subnet-postgres`), SSL 포트 5432.
- 시크릿: `k8s-bootstrap` Terraform 모듈이 만드는 `langsmith-postgres-secret`.

### Azure Managed Redis

- 트레이스 수집 큐, pub/sub, 단기 캐시.
- Azure Managed Redis가 엔진 버전을 관리하므로 설정할 버전 변수가 없습니다.
- 각 LangSmith 설치는 자체 전용 Redis를 사용해야 합니다. 인스턴스를 공유하면 배포 작업이 잘못 라우팅됩니다.
- 프라이빗 VNet 전용(`subnet-redis`), TLS 포트 10000.
- 시크릿: `k8s-bootstrap` Terraform 모듈이 만드는 `langsmith-redis-secret`.

### Azure Blob Storage

- 트레이스 페이로드: 큰 입력과 출력, 첨부 파일.
- `k8s-app-identity` 관리 ID를 통한 Workload Identity(정적 키 없음).
- 항상 필요합니다. 블롭 스토리지를 비활성화하면 큰 페이로드에서 클러스터가 고장 납니다.
- 접두사: `ttl_s/`(14일 TTL), `ttl_l/`(400일 TTL).

### Azure Key Vault

- 모든 LangSmith 시크릿을 위한 중앙 집중식 시크릿 저장소.
- 기본적으로 볼트 방화벽 뒤의 공개 엔드포인트입니다. `keyvault_private_endpoint_enabled = true`는 볼트를 프라이빗 엔드포인트로 옮기고 공개 접근을 끄므로 Terraform과 시크릿 스크립트를 네트워크 안에서 실행해야 합니다.
- 시크릿 흐름: `make seed-secrets`가 앱 시크릿을 Key Vault에 기록한 다음 `make k8s-secrets`가 이를 사용해 `langsmith-config-secret`을 만듭니다. [시크릿 흐름](#secret-flow)을 참고하세요.

## Workload Identity

Microsoft Entra ID 토큰 교환은 AKS OIDC 발급자를 통해 이루어집니다. 파드는 정적 키 없이 Blob Storage에 접근합니다.

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 25, 'rankSpacing': 30}}}%%
graph TB
    OIDC["AKS OIDC issuer"]
    Fed["Federated credential<br/>k8s-app-identity<br/>(one per ServiceAccount)"]
    SA["ServiceAccount<br/>azure.workload.identity/client-id"]
    Pod["Pod<br/>azure.workload.identity/use: true"]
    Token["Short-lived Entra ID token<br/>no storage keys"]
    OIDC --> Fed --> SA --> Pod --> Token

    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33

    class OIDC,Fed,SA neutral
    class Pod process
    class Token output
```

Workload Identity는 관리 ID 및 OIDC 발급자와 함께 `infra/modules/k8s-cluster/`에 중앙 집중화되어 있어 순환 의존성을 피하고 새 ServiceAccount를 쉽게 추가할 수 있습니다.

### Workload Identity가 필요한 파드

블롭 스토리지 환경 변수를 읽는 모든 파드에는 다음이 있어야 합니다.

1. Terraform에 등록된 페더레이션 자격 증명(`infra/modules/k8s-cluster/main.tf`).
2. Deployment의 `azure.workload.identity/use: "true"` 레이블.
3. ServiceAccount의 `azure.workload.identity/client-id` 어노테이션.

| 파드 | 단계 | WI 필요 |
|---|---|---|
| `langsmith-backend` | 애플리케이션 | 예 |
| `langsmith-platform-backend` | 애플리케이션 | 예 |
| `langsmith-queue` | 애플리케이션 | 예 |
| `langsmith-ingest-queue` | 애플리케이션 | 예 |
| `langsmith-host-backend` | Agent Server 호스팅 애드온 | 예 |
| `langsmith-listener` | Agent Server 호스팅 애드온 | 예 |
| `langsmith-fleet-tool-server` | Fleet 애드온 | 예 |
| `langsmith-fleet-trigger-server` | Fleet 애드온 | 예 |
| `langsmith-agent-gateway` | LLM Gateway 애드온 | 예 |
| `langsmith-presidio-analyzer` | LLM Gateway PII 마스킹 | 예 |
| `langsmith-frontend` | 애플리케이션 | 아니요 |
| `langsmith-playground` | 애플리케이션 | 아니요 |
| `langsmith-ace-backend` | 애플리케이션 | 아니요 |
| `langsmith-clickhouse` | 애플리케이션 | 아니요 |
| `langsmith-operator` | Agent Server 호스팅 애드온 | 아니요 |

모든 페더레이션 자격 증명은 `infra/modules/k8s-cluster/main.tf`의 `service_accounts_for_workload_identity` 아래에 등록됩니다. 각 이름은 `<release>-<component>`이며, `<release>`는 차트의 전체 이름(기본값 `langsmith`)입니다. Terraform은 `enable_llm_gateway` 설정 여부와 관계없이 LLM Gateway 자격 증명 두 개를 등록합니다. `v0.16.*` 모듈 태그는 이 두 자격 증명을 제외한 모든 자격 증명을 등록합니다. SmithDB는 자체 ServiceAccount와 ID를 사용합니다. 블롭 스토리지에 접근하는 새 파드를 추가하려면 해당 ServiceAccount 이름을 이 목록에 추가하고 `make apply`를 실행해야 합니다.

파드의 ServiceAccount에 등록된 페더레이션 자격 증명이 없으면 Microsoft Entra ID가 토큰 교환을 거부하고 파드가 시작할 때 패닉을 일으킵니다.

```text
panic: blob-storage health-check failed: get container properties failed:
DefaultAzureCredential: failed to acquire a token.
WorkloadIdentityCredential authentication failed.
  AADSTS700213: No matching federated identity record found for presented assertion subject
```

## 시크릿 흐름

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 25, 'rankSpacing': 30}}}%%
graph TB
    subgraph stage1["Set up infrastructure"]
        direction LR
        Start["make setup-env<br/>secrets.auto.tfvars"]
        TF["make apply<br/>(3 stages)"]
        KV["Azure Key Vault<br/>postgres-admin-password<br/>langsmith-license-key"]
        Seed["make seed-secrets<br/>app secrets to Key Vault"]
        Start --> TF --> KV --> Seed
    end
    subgraph stage2["Deploy the application"]
        direction LR
        Kube["make kubeconfig"]
        Secrets["make k8s-secrets<br/>Key Vault to<br/>langsmith-config-secret"]
        Deploy["make init-values<br/>make deploy"]
        Running["LangSmith running<br/>reads langsmith-config-secret"]
        Kube --> Secrets --> Deploy --> Running
    end
    stage1 --> stage2

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33

    class Start trigger
    class TF,Seed,Kube,Secrets,Deploy process
    class KV neutral
    class Running output

    style stage1 fill:none,stroke:#40668D,stroke-width:1px
    style stage2 fill:none,stroke:#40668D,stroke-width:1px
```

시크릿 흐름은 다음 순서로 실행됩니다. `make deploy-all`은 2단계부터 5단계까지 실행하고, `secrets.auto.tfvars`가 없으면 `make apply`가 먼저 `make setup-env`를 실행합니다.

1. `make setup-env`는 gitignore 대상이며 Terraform이 자동으로 읽는 `secrets.auto.tfvars`를 작성합니다. PostgreSQL 관리자 비밀번호, 라이선스 키, 최초 조직 관리자 이메일의 입력을 요청합니다. 프롬프트를 건너뛰려면 `LANGSMITH_PG_PASSWORD`, `LANGSMITH_LICENSE_KEY`, `LANGSMITH_ADMIN_EMAIL`을 설정하세요. Key Vault에는 절대 기록하지 않습니다.
1. `make apply`는 Key Vault를 만듭니다. Terraform은 `keyvault_manage_secrets = true`(기본값)일 때만 `postgres-admin-password`와 `langsmith-license-key`만 기록합니다. `k8s-bootstrap` 모듈은 `langsmith-license`를 만들고, 외부 Postgres와 Redis용으로 `langsmith-postgres-secret`과 `langsmith-redis-secret`도 만듭니다.
1. `make seed-secrets`는 앱 시크릿인 관리자 비밀번호(입력 요청 또는 `LANGSMITH_ADMIN_PASSWORD`), API 키 솔트, JWT 시크릿, Fernet 암호화 키 네 개를 Key Vault에 직접 기록합니다. `keyvault_manage_secrets = false`이면 Terraform이 건너뛴 두 시크릿도 기록합니다.
1. `make kubeconfig`는 AKS 자격 증명을 가져옵니다. 그런 다음 `make k8s-secrets`가 Key Vault를 읽어 여덟 개의 키가 모두 있는 `langsmith-config-secret`을 만들고, Key Vault에 `langsmith-oauth-*` 시크릿이 있으면 `oauth_client_id`, `oauth_client_secret`, `oauth_issuer_url`도 추가합니다.
1. `make init-values`와 `make deploy`는 `config.existingSecretName = "langsmith-config-secret"`으로 차트를 설치합니다. 어떤 값 파일에도 시크릿이 직접 나타나지 않습니다.

**핵심 규칙:** `secrets.auto.tfvars`는 절대 커밋하지 않습니다. 복원하려면 어느 머신에서든 `make setup-env`를 다시 실행하세요. 앱 시크릿은 Terraform 상태를 거치지 않습니다. 새 API 키 솔트, JWT 시크릿, Fernet 키는 실행 중인 배포를 고장 내므로 `make seed-secrets`는 기존 시크릿을 절대 덮어쓰지 않습니다. 시크릿은 `make keyvault`로 의도적으로 교체하세요.

## 인그레스 옵션

| 컨트롤러 | 변수 | DNS 레이블 지원 | 참고 |
|---|---|---|---|
| `nginx` | `ingress_controller = "nginx"` | 예 | Helm을 통한 NGINX, 표준 Kubernetes Ingress. |
| `istio-addon` | `ingress_controller = "istio-addon"` | 예 | AKS 관리형 Istio 서비스 메시. 리비전을 고정하려면 `istio_addon_revision`을 사용하세요. |
| `istio` | `ingress_controller = "istio"` | 예 | Helm을 통한 자체 관리형 Istio. 리비전과 구성을 완전히 제어합니다. |
| `agic` | `ingress_controller = "agic"` | 예 | Azure Application Gateway v2 + AKS 관리형 `ingress_application_gateway` 애드온. 게이트웨이는 `Standard_v2`를 실행하며, `create_waf = true`이면 `WAF_v2`로 옮기고 WAF 정책을 연결합니다. HTTP 전용, 사용자 지정 도메인을 사용하는 `dns01`, 자체 인증서를 사용하는 `existing`. |
| `envoy-gateway` _(기본값)_ | `ingress_controller = "envoy-gateway"` | 예 | Gateway API 네이티브. `envoyproxy/gateway-helm`을 사용합니다. |
| `none` | `ingress_controller = "none"` | 아니요 | 자체 인그레스를 사용하세요. |

Azure 공인 IP DNS 레이블(`dns_label`)은 `none`을 제외한 모든 컨트롤러에서 동작합니다. `nginx`, `istio`, `istio-addon`에서는 `deploy.sh`가 컨트롤러의 LoadBalancer 서비스에 `service.beta.kubernetes.io/azure-dns-label-name` 어노테이션을 적용합니다. `envoy-gateway`에서는 EnvoyProxy 리소스에 레이블이 있습니다. `agic`에서는 Terraform이 Application Gateway 공인 IP에 레이블을 설정합니다.

전체 TLS 호환성 매트릭스와 컨트롤러별 설정은 [Azure 모듈 저장소](https://github.com/langchain-ai/terraform/blob/main/modules/azure/INGRESS_CONTROLLERS.md)의 `INGRESS_CONTROLLERS.md`를 참고하세요.

## 리소스 크기 조정

네 가지 크기 조정 프로필을 사용할 수 있습니다.

| 프로필 | 사용 사례 | 설정 방법 |
|---|---|---|
| `minimum` | 비용 절감용 유지, CI 스모크 테스트, 단일 사용자 데모 | `terraform.tfvars`의 `sizing_profile = "minimum"` |
| `dev` | 개발자 사용, 통합 테스트, POC | `sizing_profile = "dev"` |
| `production` | 실제 트래픽, 다중 레플리카 + HPA | `sizing_profile = "production"` _(권장)_ |
| `production-large` | 사용자 약 50명, 초당 트레이스 약 1000개 | `sizing_profile = "production-large"` |

### AKS 노드 풀

| 풀 | VM 크기 | vCPU | RAM | 최소 | 최대 | 용도 |
|---|---|---|---|---|---|---|
| default | `Standard_D8s_v5` | 8 | 32 GB | 1 | 10 | 핵심 LangSmith, 시스템 파드(프로덕션에서는 최소 3으로 설정) |
| large | `Standard_D16s_v5` | 16 | 64 GB | 0 | 2 | ClickHouse(클러스터 내), Agent Server 파드 |

!!! note

    ClickHouse(클러스터 내인 경우)는 프로필에 따라 1~4 CPU와 2~16 GB RAM을 요청합니다. [LangChain Managed ClickHouse](https://docs.langchain.com/langsmith/langsmith-managed-clickhouse)를 사용하면 `large` 풀은 Agent Server 오퍼레이터가 생성하는 에이전트 파드에만 필요합니다.

## 선택적 모듈

각 모듈은 count로 제어됩니다(`0` 비활성화, `1` 활성화). 원하는 조합으로 활성화할 수 있으며, 핵심 배포는 이 모듈 없이도 동작합니다.

| 모듈 | 변수 | 사용 사례 |
|---|---|---|
| `waf` | `create_waf = true` | Azure WAF 정책(OWASP 3.2 + 봇 보호), 기본적으로 `Detection` 모드(`waf_mode`). `ingress_controller = "agic"`이면 Terraform이 Application Gateway에 연결합니다. 다른 컨트롤러에서는 직접 소유한 Application Gateway가 참조할 때까지 정책이 연결되지 않은 상태로 남습니다. Azure Front Door는 이 정책 유형을 사용할 수 없습니다. |
| `diagnostics` | `create_diagnostics = true` | Log Analytics 작업 영역 + AKS, Key Vault, PostgreSQL, 그리고 `ingress_controller = "agic"`일 때 Application Gateway의 진단 설정. 프로덕션 관측에 권장합니다. |
| `bastion` | `create_bastion = true` | `az ssh vm`과 Entra ID SSH를 통해 비공개 AKS에 접근하기 위한 정적 공인 IP가 있는 점프 VM. |
| `dns` | `create_dns_zone = true` | Azure DNS 영역 + A 레코드. 사용자 지정 도메인의 DNS-01 인증서 발급에 필요합니다. |
| `smithdb` | `enable_smithdb = true` | SmithDB 인프라: PostgreSQL 18 메타스토어, 스토리지 계정과 Blob 컨테이너, Workload Identity. 차트 0.17 계열이 필요합니다. |
