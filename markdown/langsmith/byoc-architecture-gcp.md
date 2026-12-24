<!-- 원문: https://docs.langchain.com/langsmith/byoc-architecture-gcp | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# GCP의 BYOC 아키텍처

LangSmith BYOC가 GCP 프로젝트에 배포하는 항목, 데이터 플레인이 LangChain 컨트롤 플레인에 연결하는 방식, LangSmith가 프로젝트에서 받는 접근 권한을 설명합니다.

GCP의 BYOC는 고객의 GCP 프로젝트에서 LangSmith 데이터 플레인을 실행하고, 컨트롤 플레인은 LangChain이 `us-central1`의 자체 GCP 환경에서 실행합니다. 트레이스 데이터는 고객의 프로젝트에 남습니다. 이 페이지는 LangSmith가 배포하는 항목, 트래픽이 흐르는 방식, LangSmith가 프로젝트에서 받는 접근 권한을 설명합니다. AWS의 BYOC는 [AWS의 BYOC 아키텍처](byoc-architecture-aws.md)를 참고하세요.

!!! note

    GCP의 BYOC는 [베타](release-stages.md)입니다. 리소스와 권한은 릴리스마다 바뀔 수 있습니다. 이 페이지의 값은 현재 기본값입니다.

데이터 플레인을 설정하려면 [GCP의 BYOC 온보딩](byoc-onboarding-gcp.md)을 따르세요.

![GCP의 BYOC 아키텍처 다이어그램. LangSmith UI와 애플리케이션 VPC의 클라이언트 앱이 VPC 피어링이나 Cloud VPN으로 데이터 플레인에 연결하며, 이 연결은 내부 로드 밸런서에서 끝납니다. 로드 밸런서는 고객의 Google Cloud 프로젝트에 있는 GKE 클러스터의 Istio 인그레스로 트래픽을 보내고, 인그레스는 백엔드, SmithDB, 샌드박스를 실행하는 LangSmith 서비스로 라우팅하며, 이 서비스들은 Cloud Storage, Cloud SQL, Memorystore를 읽고 씁니다. us-central1의 LangChain 클라우드 컨트롤 플레인에는 Crossplane, 당직 엔지니어, 알림, LangSmith 컨트롤 플레인 서비스가 있습니다. Crossplane은 스케일링과 업그레이드를 위해 IAM을 사용해 GKE DNS 엔드포인트로 클러스터에 연결하고, 데이터 플레인은 Private Service Connect로 인증과 텔레메트리를 돌려보내며, 컨트롤 플레인은 고객 프로젝트의 서비스 계정을 가장해 리소스를 프로비저닝합니다.](../../langsmith/img/byoc-architecture-gcp.png.webp)

## 배포되는 항목

LangSmith는 고객의 GCP 프로젝트에 다음을 만듭니다.

- **네트워크**: GKE 서브넷이 있는 VPC, 고정 이그레스 IP 주소를 가진 Cloud NAT, Private services access, 그리고 Google API 트래픽을 [Private Google Access](byoc-networking-gcp.md#private-google-access)에 두는 경로와 비공개 DNS 영역.
- **GKE**: Workload Identity와 보안 노드를 사용하는 리전 비공개 GKE Standard 클러스터.
- **Cloud SQL for PostgreSQL**: LangSmith용 인스턴스 하나와 SmithDB 메타스토어용 인스턴스 하나. 비공개 IP 전용이며 고가용성, TLS, IAM 데이터베이스 로그인을 사용하므로 데이터베이스 비밀번호가 존재하지 않습니다.
- **Memorystore for Redis Cluster**: TLS와 IAM 인증을 사용하며 Private Service Connect로 연결합니다.
- **Cloud Storage**: 공개 접근 방지가 적용된 버킷.
- **DNS와 인그레스**: 데이터 플레인 호스트 이름용 Cloud DNS 영역, Let's Encrypt를 사용하는 cert-manager, Secret Manager를 사용하는 External Secrets, Istio 인그레스 게이트웨이.
- **Private Service Connect**: 데이터 플레인이 인터넷 없이 컨트롤 플레인에 연결하도록 하는 LangSmith로의 엔드포인트.

!!! note

    GCP 데이터 플레인은 [SmithDB](https://docs.langchain.com/langsmith/self-host-smithdb)에서 트레이스를 저장하고 쿼리하며 ClickHouse를 실행하지 않습니다.

## 트래픽이 흐르는 방식

1. **사용자에서 데이터 플레인으로**: 사용자는 `https://<first 8 characters of the data plane ID>.gcp.langchain-byoc.com`에 연결합니다. 호스트 이름은 공개 또는 내부 로드 밸런서에 있는 Istio 인그레스 게이트웨이를 가리키며, 어느 쪽을 쓸지는 데이터 플레인을 만들 때 선택합니다.
1. **데이터 플레인에서 컨트롤 플레인으로**: 데이터 플레인은 자신의 VPC에 있는 Private Service Connect 엔드포인트를 통해 `us-central1.p.api.smith.langchain.com`의 LangSmith API에 연결합니다. 이 경로는 하트비트, 로그인 호출과 인증 호출, 텔레메트리를 전달합니다. 인터넷을 사용하지 않습니다.
1. **컨트롤 플레인에서 GCP API로**: 컨트롤 플레인은 하나의 LangChain ID인 `byoc-crossplane@langchain-prod.iam.gserviceaccount.com`으로 동작합니다. 이 ID는 고객의 프로비저너 서비스 계정을 가장하므로, 고객 프로젝트에서 이루어지는 모든 GCP API 호출은 프로비저너로 수행됩니다. LangSmith API가 데이터 플레인 시크릿을 Secret Manager에 쓰고, Crossplane이 그 밖의 리소스를 만들고 업데이트하고 삭제합니다.
1. **컨트롤 플레인에서 GKE로**: Crossplane은 클러스터의 DNS 기반 컨트롤 플레인 엔드포인트를 통해 클러스터 내부 리소스를 설치하고 업데이트합니다. 각 요청에는 클러스터에 접근할 수 있는 ID의 Google 토큰이 필요합니다. Crossplane의 Helm 프로바이더와 Kubernetes 프로바이더는 프로비저너를 가장할 수 없으므로 컨트롤 플레인 서비스 계정 자체가 `roles/container.admin`을 갖습니다. 고객의 Terraform 모듈은 `managed_by: langsmith` 태그가 있는 GKE 클러스터에 대해서만 이 역할을 부여하고, LangSmith는 각 데이터 플레인 클러스터를 만들 때 태그를 지정합니다.
1. **DNS 위임**: 컨트롤 플레인은 LangChain의 상위 영역 `gcp.langchain-byoc.com`에 데이터 플레인 호스트 이름의 NS 위임을 씁니다. 이 레코드는 고객의 프로젝트가 아니라 LangChain의 프로젝트에 있습니다.

## 생성과 삭제의 수명 주기

1. 고객의 Terraform이 프로비저너 서비스 계정과 그 역할을 만들고, `managed_by: langsmith` 태그를 만들고, 컨트롤 플레인 서비스 계정이 프로비저너를 가장할 수 있게 합니다.
1. 고객이 API로 데이터 플레인을 만듭니다.
1. 컨트롤 플레인이 자신의 접근 권한을 확인하고, 데이터 플레인 시크릿을 Secret Manager에 쓰고, 데이터 플레인을 Crossplane에 넘깁니다.
1. Crossplane이 네트워크, GKE, Cloud SQL, Memorystore, Cloud Storage, DNS를 만들고, GKE 클러스터와 Cloud SQL 인스턴스에 `managed_by: langsmith` 태그를 지정한 다음 LangSmith를 설치합니다.
1. 데이터 플레인이 하트비트를 보내고 LangSmith가 데이터 플레인을 `active`로 표시합니다.
1. 고객이 데이터 플레인을 삭제하면 컨트롤 플레인이 삭제 보호를 해제하고, Crossplane이 리소스를 삭제하고, 컨트롤 플레인이 시크릿을 삭제합니다. Cloud Storage 버킷과 Cloud SQL 백업은 남습니다. 자세한 내용은 [해체 후에도 남는 항목](byoc-onboarding-gcp.md#what-teardown-keeps)을 참고하세요.

## 네트워크

LangSmith는 고객이 선택한 `vpc_cidr`에서 나온 사용자 지정 서브넷으로 데이터 플레인용 리전 VPC 하나를 만듭니다. Cloud NAT는 여기에 고정 이그레스 IP 주소 하나를 제공합니다. Private Service Connect는 컨트롤 플레인으로 가는 트래픽을, Private Google Access는 Google API와 Artifact Registry로 가는 트래픽을 전달합니다. 주소 범위, MTU, 고객의 네트워크 연결, DNS와 인그레스, 데이터 플레인에 필요한 이그레스는 [GCP의 BYOC 네트워킹](byoc-networking-gcp.md)을 참고하세요.

## 스토리지

모든 데이터 저장소에는 공개 엔드포인트가 없습니다.

| 저장소 | 구성 |
|-------|---------------|
| Cloud SQL for PostgreSQL | Enterprise 에디션이며, 다른 영역에 대기 인스턴스가 있는 리전 구성이고, 스토리지가 자동으로 늘어납니다. 비공개 IP 전용. TLS 필수. IAM 데이터베이스 로그인을 사용하므로 애플리케이션 비밀번호가 존재하지 않습니다. 자동 백업(7개 보관)과 특정 시점 복구(7일). 삭제 보호 켜짐. 해체할 때 Cloud SQL이 최종 백업을 만들어 365일 동안 보관하고 자동 백업도 유지합니다. 인스턴스는 두 개이며, 하나는 LangSmith 데이터베이스를, 다른 하나는 SmithDB 메타스토어를 담습니다. |
| Memorystore for Redis Cluster | 복제본 하나가 있는 샤드 하나. IAM 인증과 TLS. Private Service Connect 엔드포인트로 연결합니다. 삭제 보호 켜짐. |
| Cloud Storage | LangSmith Blob과 SmithDB 데이터용 리전 버킷 하나. 균일한 버킷 수준 접근을 사용하며 공개 접근 방지가 적용됩니다. 수명 주기 규칙이 TTL 접두사 아래의 객체를 삭제합니다. 해체해도 버킷과 객체는 유지됩니다. |
| Secret Manager | 데이터 플레인 구성과 Postgres용 리전 시크릿, 그리고 샌드박스가 활성화된 경우 샌드박스용 시크릿 하나. 데이터 플레인 ID로 레이블이 지정됩니다. 컨트롤 플레인이 생성할 때 쓰고 해체할 때 삭제합니다. |

## GKE와 컴퓨팅

- **클러스터**: `REGULAR` 릴리스 채널의 리전 GKE Standard 클러스터입니다. 노드는 자동으로 복구되고 업그레이드됩니다.
- **비공개 클러스터**: 비공개 노드와 비공개 IP 엔드포인트이며, VPC 안에서 전역 접근이 가능합니다.
- **DNS 기반 컨트롤 플레인 엔드포인트**: 외부 트래픽을 받으며 IAM이 필요합니다. `container.clusters.connect`가 있는 Google 토큰을 확인하고, 이어서 Kubernetes RBAC를 적용합니다. LangSmith가 보관하는 kubeconfig에는 자격 증명이 없습니다.
- **Workload Identity**: 모든 노드 풀에서 GKE 메타데이터 서버와 함께 활성화되므로 파드는 노드 자격 증명을 볼 수 없습니다.
- **Dataplane V2**: Kubernetes NetworkPolicy를 적용합니다.
- **보안 노드**: 모든 풀에서 보안 부팅과 무결성 모니터링을 사용하며 kubelet 읽기 전용 포트는 없습니다.
- **보안 상태**: 기본 이미지 취약점 검사를 사용합니다. 시스템 지표만 수집하며 Managed Service for Prometheus는 꺼져 있습니다.
- **삭제 보호**: 켜져 있습니다. 해체할 때 먼저 해제합니다.
- **노드 서비스 계정**: GKE의 기본 노드 풀은 제거되며, 프로젝트의 기본 Compute Engine 서비스 계정으로 실행되는 풀은 없습니다.

클러스터는 플랫폼 워크로드용 시스템 노드 풀과 애플리케이션용 노드 자동 프로비저닝을 실행합니다. `sandboxes_enabled`를 사용하면 중첩 가상화를 지원하는 샌드박스 노드 풀도 실행하며, 이 풀은 샌드박스 호스트 전용으로 테인트가 지정되고 자체 노드 서비스 계정을 갖습니다. 샌드박스는 메타데이터 서버에 연결할 수 없습니다.

기본적으로 켜져 있지 않은 항목은 고객의 Cloud KMS 키를 사용한 애플리케이션 계층 시크릿 암호화, Binary Authorization, Confidential GKE Nodes입니다.

## 클러스터 내부 리소스

- **LangSmith**: SmithDB를 포함한 LangSmith Helm 차트입니다. 모든 LangSmith 파드는 Workload Identity를 통해 워크로드 서비스 계정으로 실행됩니다. SmithDB는 Cloud SQL Auth Proxy 사이드카를 통해 메타스토어 인스턴스에 연결합니다.
- **KEDA**: LangSmith 서비스를 오토스케일링합니다.
- **External Secrets Operator**: Secret Manager에 대한 ClusterSecretStore이며 LangSmith 네임스페이스에서만 사용할 수 있습니다. 데이터 플레인 시크릿을 매시간 동기화합니다.
- **cert-manager와 trust-manager**: cert-manager는 데이터 플레인 영역에서만 DNS-01 챌린지를 사용하는 Let's Encrypt 발급자를 사용합니다. trust-manager는 공개 CA와 Cloud SQL 및 Memorystore CA로 하나의 CA 번들을 만듭니다.
- **Istio**: Base, istiod, 인그레스 게이트웨이입니다.
- **Postgres 설정 작업**: 데이터베이스와 IAM 데이터베이스 사용자를 만들고 그 사용자에게 데이터베이스 소유자 역할을 부여합니다. 비밀번호를 보관하지 않습니다.

## 접근과 권한

### Terraform 모듈 리소스

[`langsmith-byoc-service-account` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/gcp/langsmith-byoc-service-account)은 고객의 프로젝트에 다음을 만듭니다.

| 리소스 | 역할 |
|----------|--------------|
| `langsmith-byoc-provisioner` 서비스 계정 | LangSmith가 프로비저닝할 때 사용하는 서비스 계정입니다. 설명은 고객의 외부 ID입니다. |
| 프로비저너에 대한 Token Creator | `byoc-crossplane@langchain-prod.iam.gserviceaccount.com`이 프로비저너를 가장할 수 있게 합니다. 다른 LangChain ID는 신뢰하지 않습니다. |
| `langsmithByocProvisioner` 사용자 지정 역할 | 데이터 플레인 리소스를 만들고 업데이트하고 삭제하는 권한 중 이름 조건으로 제한할 수 없는 것으로, 프로젝트에 바인딩됩니다. |
| `langsmithByocNamed<Kind>` 사용자 지정 역할 | 리소스 종류마다 역할이 하나씩 있습니다. Cloud SQL 인스턴스, GKE 클러스터, 네트워크, 서브넷, 경로, Cloud Router, 네트워크 방화벽 정책(릴리스 v0.17.91 이상), 주소, 전달 규칙, Memorystore for Redis 클러스터, 서비스 연결 정책, Cloud Storage, Secret Manager입니다. 각각 리소스 이름에 대한 IAM 조건과 함께 바인딩되므로, 프로비저너는 이름이 `langsmith-`로 시작하는 리소스와 ID가 `ls-`로 시작하는 시크릿만 만들고 변경하고 삭제할 수 있습니다. |
| `managed_by: langsmith` 태그 | 프로젝트 태그입니다. 프로비저너는 이름이 `langsmith-`로 시작하는 GKE 클러스터와 Cloud SQL 인스턴스에만 이 태그를 바인딩할 수 있습니다. |
| 컨트롤 플레인을 위한 `roles/container.admin` | 클러스터에 `managed_by: langsmith` 태그가 있다는 조건으로 `byoc-crossplane@langchain-prod.iam.gserviceaccount.com`에 부여됩니다. GKE API와 Kubernetes API를 포함합니다. |
| `langsmithByocClusterConnect` 사용자 지정 역할 | 컨트롤 플레인 서비스 계정을 위한 `container.clusters.connect`이며, 이름이 `langsmith-`로 시작하는 클러스터로 제한됩니다. DNS 기반 엔드포인트는 클러스터의 태그 없이 이를 확인합니다. 연결한다고 해서 클러스터 안에 접근할 수 있는 것은 아닙니다. |
| `langsmithByocProjectIamGranter` 사용자 지정 역할 | `resourcemanager.projects.getIamPolicy`와 `setIamPolicy`입니다. IAM 조건에 따라 프로비저너는 `artifactregistry.reader`, `cloudsql.admin`, `cloudsql.client`, `cloudsql.instanceUser`, `container.defaultNodeServiceAccount`, `redis.dbConnectionUser`, `secretmanager.secretAccessor` 프로젝트 역할만 추가하거나 제거할 수 있습니다. 이 조건은 어떤 역할인지를 제한하며, 누구에게 부여하는지는 제한하지 않습니다. |
| `langsmithByocServiceAccountUser` 사용자 지정 역할 | GKE 노드와 워크로드가 데이터 플레인 서비스 계정으로 실행될 수 있게 하는 `iam.serviceAccounts.actAs`입니다. IAM은 `actAs`에 대한 조건을 평가하지 않으므로 이 바인딩에는 조건이 없습니다. |
| 프로젝트 API | `enable_apis`(기본값 `true`)를 사용하면 Compute Engine, GKE, Cloud DNS, IAM, IAM Service Account Credentials, Network Connectivity, Memorystore for Redis, Secret Manager, Service Directory, Service Networking, Cloud SQL Admin을 활성화합니다. |

사용자 지정 역할 ID 접두사는 기본적으로 `langsmithByoc`입니다. 프로젝트에 이미 그런 ID의 역할이 있으면 `custom_role_id_prefix`를 설정하세요. 모듈은 프로젝트의 `managed_by` 태그 키를 만들므로 프로젝트마다 하나만 적용하세요. 각 역할의 전체 권한 목록은 모듈의 [README](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/gcp/langsmith-byoc-service-account)와 소스를 참고하세요.

### 생성할 때의 확인

다음 확인 중 하나라도 실패하면 컨트롤 플레인이 생성을 중단합니다.

- 컨트롤 플레인이 프로비저너를 가장할 수 있고, 프로비저너가 프로젝트에 대한 `resourcemanager.projects.get`, `secretmanager.secrets.create`, `secretmanager.secrets.delete`를 갖고 있습니다. 삭제하기 전에도 같은 확인을 실행합니다.
- 프로비저너가 데이터 플레인 프로젝트에 있습니다.
- 프로비저너의 설명이 조직의 외부 ID입니다. 모든 고객의 프로비저너가 같은 컨트롤 플레인 서비스 계정을 신뢰하므로, 이 확인은 다른 LangSmith 조직이 고객의 프로비저너를 사용하지 못하게 합니다.
- `byoiam_enabled`를 사용하는 경우 [데이터 플레인 서비스 계정](#data-plane-service-accounts)에 나열된 서비스 계정 6개가 프로젝트에 있습니다.

### 데이터 플레인 서비스 계정

Crossplane은 데이터 플레인마다 워크로드 종류별로 Google 서비스 계정을 하나씩 만들고, Workload Identity(`roles/iam.workloadIdentityUser`)로 해당 Kubernetes 서비스 계정에 바인딩합니다. `byo_iam`을 사용하면 고객의 Terraform이 고정된 ID로 이를 만들고, 프로젝트의 모든 데이터 플레인이 공유합니다.

| 서비스 계정(기본값 / `byo_iam`) | 사용 주체 | 역할 |
|---------------------------------------|---------|-------|
| `lsa-<hash>` / `langsmith-workload` | LangSmith 애플리케이션과 SmithDB | 프로젝트: `redis.dbConnectionUser`, `cloudsql.client`, `cloudsql.instanceUser`. 버킷: `storage.objectAdmin`. Cloud Storage URL에 서명하기 위한 자기 자신에 대한 Token Creator. |
| `lse-<hash>` / `langsmith-external-secrets` | External Secrets Operator | 데이터 플레인의 각 시크릿 ID에 대한 조건이 있는 `secretmanager.secretAccessor`. `byo_iam`을 사용하면 ID가 `ls-`로 시작하는 시크릿. |
| `lsc-<hash>` / `langsmith-cert-manager` | cert-manager | 데이터 플레인의 DNS 영역에만 `dns.admin`. 프로젝트에는 부여하지 않습니다. |
| `lsp-<hash>` / `langsmith-postgres-setup` | Postgres 설정 작업 | 프로젝트: `managed_by: langsmith` 태그가 있는 Cloud SQL 인스턴스에만 `cloudsql.admin`. `byo_iam`을 사용하면 태그가 있는 인스턴스에 `cloudsql.users.create`, `list`, `update`(사용자 지정 역할 `langsmithByocPostgresSetup`), 이름이 `langsmith-`로 시작하는 인스턴스에 `cloudsql.viewer`. |
| `lsn-<hash>` / `langsmith-node` | GKE 노드 | 프로젝트: `container.defaultNodeServiceAccount`, `artifactregistry.reader`. |
| `lsh-<hash>` / `langsmith-sandbox-host` | 샌드박스가 활성화된 경우 샌드박스 노드 | 프로젝트: `container.defaultNodeServiceAccount`, `artifactregistry.reader`, `redis.dbConnectionUser`. 버킷: `smithbox/` 관리형 폴더에만 `storage.objectAdmin`. |

고객의 Terraform 모듈은 `byo_iam` 사용 여부와 관계없이 태그가 있는 클러스터에 대해서만 `byoc-crossplane@langchain-prod.iam.gserviceaccount.com`에 `roles/container.admin`을 부여합니다. Crossplane은 이 계정에 아무 권한도 부여하지 않습니다.

`byo_iam`을 사용한다면 프로젝트에 있는 고객의 시크릿에 `ls-`로 시작하는 ID를 지정하지 마세요. 그러면 External Secrets가 이를 읽을 수 있습니다.

### 자체 IAM 사용하기

프로젝트에 데이터 플레인을 만들기 전에 모듈에서 `byo_iam = true`를 설정하고, `byoiam_enabled`를 `true`로 설정해 데이터 플레인을 만듭니다. 프로젝트에 LangSmith의 것이 아닌 리소스도 있을 때 사용하세요. 데이터 플레인이 있는 동안에는 `byo_iam`을 변경하지 마세요. `byo_iam`을 사용하면 다음과 같습니다.

- 고객의 Terraform이 서비스 계정 6개와 그 프로젝트 역할을 만듭니다.
- 프로비저너 역할에서 `iam.serviceAccounts.create`, `delete`, `update`, `setIamPolicy`가 빠집니다. `get`, `list`, `getIamPolicy`는 유지됩니다.
- 모듈이 `ProjectIamGranter`나 `ServiceAccountUser` 역할을 만들지 않으므로 프로비저너가 프로젝트 IAM 정책을 바꿀 수 없습니다.
- 프로비저너는 Workload Identity 바인딩을 추가할 수 있도록 그 6개 계정에 대해서만 `iam.serviceAccounts.getIamPolicy`와 `setIamPolicy`(사용자 지정 역할 `langsmithByocServiceAccountIamManager`)를 받습니다. `roles/iam.serviceAccountUser`는 `langsmith-node`와 `langsmith-sandbox-host`에 대해서만 받습니다.
- 데이터 플레인 영역은 데이터 플레인보다 먼저 존재할 수 없으므로, 그 영역에 대한 `dns.admin`은 여전히 LangSmith가 `langsmith-cert-manager`에 부여합니다.

### LangChain이 접근할 수 있는 것과 없는 것

- **할 수 있는 것**: 프로비저너를 통해 데이터 플레인 리소스를 만들고 변경하고 삭제합니다. 대부분의 종류에서 이는 이름이 `langsmith-`로 시작하는 리소스를 뜻합니다. 프로젝트의 IAM 정책과 서비스 계정을 읽습니다. `container.admin`을 통해 `managed_by: langsmith` 태그가 있는 GKE 클러스터에서 클러스터 관리자로 동작합니다. LangSmith는 이 방식으로 애플리케이션을 설치하고 업그레이드합니다.
- **역할상 할 수 없는 것**: 프로비저너에는 `storage.objects.get`이 없으므로 버킷의 객체를 읽을 수 없습니다. 객체를 나열하고 삭제할 수는 있습니다. `secretmanager.versions.access`가 없으므로 시크릿을 읽을 수 없습니다. Cloud SQL 데이터베이스나 사용자에 대한 권한, 데이터베이스 로그인 권한, 프로젝트 밖의 권한이 없습니다. Postgres 설정 계정의 Cloud SQL 권한은 LangSmith가 `managed_by: langsmith` 태그를 지정하는 데이터 플레인의 인스턴스에만 적용되므로, 고객의 다른 Cloud SQL 인스턴스에서 사용자나 설정을 관리할 수 없습니다.

이는 거부 정책이 아니라 프로비저너 역할의 한계입니다. 프로비저너는 여전히 `langsmith-` 버킷, 프로젝트의 모든 DNS 영역과 Artifact Registry 저장소, 그리고 `byo_iam`을 사용하지 않으면 서비스 계정에 IAM 정책을 설정할 수 있습니다.

!!! warning

    LangSmith 리소스만 있는 프로젝트를 사용하세요. 이름 조건은 대부분의 종류에서 프로비저너를 `langsmith-` 리소스로 제한하지만 모든 곳에서 그런 것은 아닙니다. 프로젝트에 다른 리소스도 있다면 `byo_iam`은 아래의 서비스 계정 접근과 프로젝트 역할 부여 접근은 제거하지만 나머지는 제거하지 않습니다.

    - **서비스 계정**: IAM은 서비스 계정을 숫자로 된 고유 ID로 확인하므로, 조건으로 계정 이름에 따라 서비스 계정 권한을 제한할 수 없습니다. `byo_iam`이 없으면 프로비저너의 `setIamPolicy`와 `actAs`가 프로젝트의 모든 서비스 계정에 적용되므로 그중 어느 계정으로든 동작할 수 있습니다.
    - **프로젝트 역할 부여**: `byo_iam`이 없으면 프로비저너는 위에 나열된 프로젝트 역할을 자신을 포함한 어떤 주체에게든 부여할 수 있습니다. `cloudsql.admin`이나 `secretmanager.secretAccessor`를 부여하면 프로젝트의 모든 Cloud SQL 인스턴스나 시크릿에 접근할 수 있습니다.
    - **DNS 영역과 Artifact Registry 저장소**: 프로비저너는 프로젝트의 모든 DNS 영역과 그 레코드, 모든 Artifact Registry 저장소를 변경하고 삭제하고 IAM 정책을 설정할 수 있습니다.
    - **고객의 `langsmith-` 리소스**: 고객 리소스의 이름도 `langsmith-`로 시작하면 이름 조건으로는 LangSmith의 리소스와 구분할 수 없습니다.

### 접근 권한 제거하기

고객 프로젝트에 대한 LangChain의 접근 권한을 제거하려면 다음 중 하나를 수행합니다.

- **권장**: LangSmith에서 데이터 플레인을 삭제합니다. 사라질 때까지 기다린 다음, 프로젝트를 사용하는 다른 데이터 플레인이 없으면 `terraform destroy`를 실행합니다.
- **즉시**: LangChain에 부여한 권한을 제거합니다. 프로비저너에 대한 Token Creator 바인딩(또는 프로비저너 자체)과, `byoc-crossplane@langchain-prod.iam.gserviceaccount.com`에 부여된 태그 조건부 `roles/container.admin` 및 `langsmithByocClusterConnect` 권한입니다. 그러면 LangSmith는 데이터 플레인을 변경하거나 삭제할 수 없습니다. 리소스는 남으므로 직접 삭제해야 합니다.

## 함께 보기

- [GCP의 BYOC 온보딩](byoc-onboarding-gcp.md)
- [GCP의 BYOC 네트워킹](byoc-networking-gcp.md)
- [BYOC 개요](byoc.md)
- [BYOC 공동 책임 모델](byoc-shared-responsibility.md)
