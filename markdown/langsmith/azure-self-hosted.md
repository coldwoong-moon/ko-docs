<!-- 원문: https://docs.langchain.com/langsmith/azure-self-hosted | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Azure의 셀프 호스팅 LangSmith

[Microsoft Azure](https://azure.microsoft.com/)에서 LangSmith를 실행할 때 [셀프 호스팅](self-hosted.md) 모드는 관측 가능성 기능을 갖춘 완전한 LangSmith 플랫폼을 배포합니다.

이 페이지는 다음을 제공합니다.

- AKS에 배포하고, 관리형 서비스를 구성하고, 인증을 설정하는 [초기 설정 단계](#initial-setup).
- [Azure 전용 아키텍처 패턴](#reference-architecture)과 참조 다이어그램.
- [컴퓨팅과 네트워킹 지침](#compute-and-networking-on-azure)과 모범 사례.
- Azure 배포를 위한 [보안과 접근 제어](#security-and-access-control) 권장 사항.

!!! note

    LangChain은 AKS, Azure Database for PostgreSQL, Azure Managed Redis, Blob Storage, Key Vault를 하나의 워크플로로 프로비저닝하는 프로덕션용 [Azure용 Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/azure)을 게시합니다. Terraform 경로와 Helm 전용 경로 중에서 고르려면 [Terraform으로 배포하기 개요](self-host-terraform.md)부터 시작하세요.

## 초기 설정

1. **Kubernetes에 배포하기**

    [Kubernetes 설치 가이드](kubernetes.md)를 따르세요. LangSmith는 Azure Kubernetes Service(AKS)에서 테스트되었습니다.

    **AKS 관련 참고 사항:**

    - LangSmith는 표준 AKS 클러스터에서 동작합니다
    - 영구 볼륨에는 Azure Disk 스토리지 클래스를 사용하세요

2. **외부 서비스 구성하기**

    프로덕션 배포에서는 다음 Azure 관리형 서비스에 연결하세요.

    - **[Azure Blob Storage](https://docs.langchain.com/langsmith/self-host-blob-storage#azure-blob-storage)**

        트레이스 데이터를 Azure Blob에 저장

    - **[Azure Database](self-host-external-postgres.md#azure-database-for-postgresql)**

        PostgreSQL 데이터베이스

    - **[Azure Cache](self-host-external-redis.md#azure-cache-for-redis)**

        캐싱을 위한 Redis

    - **[ClickHouse Cloud](self-host-external-clickhouse.md)**

        분석 데이터베이스

3. **인증 설정하기**

    LangSmith 파드를 Azure 서비스에 인증하려면 [Azure Workload Identity](https://azure.github.io/azure-workload-identity/docs/introduction.html)를 사용하세요.

    **주요 페이지:**

    - [Azure Blob 관리 ID](https://docs.langchain.com/langsmith/self-host-blob-storage#azure-blob-storage)
    - [Azure Database Entra 인증](self-host-external-postgres.md#iam-authentication)
    - [Azure Cache Entra 인증](self-host-external-redis.md#iam-authentication)

이러한 초기 설정 단계를 마친 뒤 아래에서 전체 Azure 아키텍처와 모범 사례를 살펴볼 수 있습니다.

## 참조 아키텍처

확장 가능하고 안전하며 복원력 있는 플랫폼을 제공하려면 Azure의 관리형 서비스를 사용하는 것이 좋습니다. 다음 아키텍처는 셀프 호스팅 배포와 하이브리드 배포에 모두 적용됩니다.

| | 구성 요소 | 설치 방법 |
|---|---|---|
| **LangSmith Helm 릴리스** | 프런트엔드, 백엔드, 큐, 플랫폼 백엔드, 플레이그라운드, ACE, 그리고 선택적으로 LangSmith Agent Server 컨트롤/데이터 플레인 | [`langchain/langsmith`](https://github.com/langchain-ai/helm/tree/main/charts/langsmith) 차트로 `helm upgrade --install` 한 번 |
| **직접 프로비저닝** | AKS, PostgreSQL, Managed Redis, Blob Storage, Key Vault, 인그레스, ClickHouse | LangSmith를 설치하기 전에 자체 IaC 도구(Terraform, ARM 템플릿 또는 Azure 포털) 사용 |

![LangSmith 서비스와 Azure의 관계를 보여 주는 아키텍처 다이어그램](../../langsmith/img/azure-architecture-self-hosted.png.webp)

**설치 순서:** Azure 인프라 프로비저닝 → ClickHouse 프로비저닝 또는 구독 → Entra ID와 Workload Identity 구성 → `helm upgrade --install` 실행. Agent Server 호스팅, Fleet, Insights, [Engine chat](https://docs.langchain.com/langsmith/ask-engine)은 별도로 설치하지 않고 같은 Helm 릴리스로 활성화합니다.

**규정 준수 범위:** LangSmith 차트와 컨테이너 이미지에 대한 애플리케이션 검토 한 번, 그리고 각 관리형 리소스에 대한 표준 Azure 서비스 검토. ClickHouse Cloud를 사용하면 서드 파티 SaaS 검토가 하나 추가됩니다.

- **클라이언트 인터페이스**: 사용자는 웹 브라우저나 LangChain SDK로 LangSmith와 상호 작용합니다. 모든 트래픽은 [Azure Load Balancer](https://azure.microsoft.com/en-us/products/load-balancer/)에서 종료되고 [AKS](https://azure.microsoft.com/en-us/products/kubernetes-service/) 클러스터 안의 프런트엔드(NGINX)로 라우팅된 다음, 필요하면 클러스터 안의 다른 서비스로 라우팅됩니다.
- **스토리지 서비스**: 플랫폼에는 트레이스, 메타데이터, 캐싱을 위한 영구 스토리지가 필요합니다. Azure에서 권장하는 서비스는 다음과 같습니다.

    - 트랜잭션 데이터(예: 실행, 프로젝트)를 위한 **[Azure Database for PostgreSQL (Flexible Server)](https://azure.microsoft.com/en-us/products/postgresql/)**. Azure의 고가용성 옵션은 다른 영역에 대기 레플리카를 프로비저닝하며, 데이터는 주 서버와 대기 서버 모두에 동기적으로 커밋됩니다. LangSmith에는 PostgreSQL 버전 14 이상이 필요합니다.
    - 큐와 캐싱을 위한 **[Azure Managed Redis](https://azure.microsoft.com/en-us/products/managed-redis/)**. 작은 값을 저장하고 큰 객체를 여러 키로 나누기, 파이프라이닝으로 처리량을 최대화하기, 클라이언트와 서버를 같은 리전에 두기가 모범 사례입니다. 단일 인스턴스 모드나 클러스터 모드로 실행되는 [Azure Cache for Redis](https://azure.microsoft.com/en-us/products/cache)를 사용할 수도 있습니다. LangSmith에는 Redis OSS 버전 6.2 이상이 필요합니다.
    - 대용량 트레이스 분석을 위한 **ClickHouse**. [외부 관리형 ClickHouse 솔루션](self-host-external-clickhouse.md)을 사용하는 것이 좋습니다. 보안이나 규정 준수 때문에 불가능하면 오픈 소스 오퍼레이터를 사용해 AKS에 ClickHouse 클러스터를 배포하세요. 내구성을 위해 여러 [가용 영역](https://learn.microsoft.com/en-us/azure/reliability/availability-zones-overview)에 복제되게 하세요. 하이브리드 배포에는 ClickHouse가 필요하지 않습니다.
    - 큰 아티팩트를 위한 **[Azure Blob Storage](https://azure.microsoft.com/en-us/products/storage/blobs/)**. 읽기 접근 지역 중복(RA-GRS)이나 지역 영역 중복(RA-GZRS) 같은 중복 스토리지 구성을 사용하고, 장애가 발생하면 보조 리전에서 읽도록 애플리케이션을 설계하세요.

## Azure의 컴퓨팅과 네트워킹

### Azure Kubernetes Service (AKS)

[AKS](https://azure.microsoft.com/en-us/products/kubernetes-service/)는 프로덕션 배포에 권장되는 컴퓨팅 플랫폼입니다. 이 절에서는 설정을 계획할 때 고려할 핵심 사항을 설명합니다.

#### 네트워크 모델

프로덕션 클러스터에는 [Azure CNI](https://learn.microsoft.com/en-us/azure/aks/configure-azure-cni) 네트워킹을 사용하세요. 이 모델은 클러스터를 기존 가상 네트워크에 통합하고, 각 파드와 노드에 IP 주소를 할당하며, 온프레미스나 다른 Azure 서비스로의 직접 연결을 허용합니다. 서브넷에 노드와 파드를 위한 IP가 충분한지 확인하고, 주소 범위가 겹치지 않게 하며, 스케일 아웃에 대비해 IP 공간을 추가로 할당하세요.

#### 인그레스와 로드 밸런싱

URL 경로에 따라 HTTP/HTTPS 트래픽을 라우팅하고, TLS를 종료하고, 4계층 로드 밸런서보다 공용 IP 주소가 덜 필요한 7계층 인그레스를 사용하세요. LangSmith는 표준 Ingress, Gateway API, Istio Gateway 라우팅을 지원합니다. 각 옵션에 필요한 Helm 값은 [설치용 인그레스 만들기](self-host-ingress.md)를 참고하세요.

AKS에서 Microsoft는 [애플리케이션 라우팅 애드온](https://learn.microsoft.com/en-us/azure/aks/app-routing)의 관리형 NGINX 인그레스를 2026년 11월까지 중요 보안 패치만으로 지원합니다. Microsoft는 자사의 [Gateway API 구현](https://learn.microsoft.com/en-us/azure/aks/app-routing-gateway-api)이나 지원되는 다른 구현으로 옮길 것을 권장합니다.

[LangSmith Azure Terraform 모듈](https://docs.langchain.com/langsmith/self-host-terraform-azure-architecture#ingress-options)이 기본으로 배포하는 Envoy Gateway를 사용하세요. 이 모듈은 DNS와 인증서도 처리합니다. DNS의 경우 Azure DNS 레이블을 할당하거나, 사용자 지정 도메인을 위한 Azure DNS 영역과 A 레코드를 만듭니다. 인증서의 경우 HTTP-01이나 DNS-01로 Let's Encrypt 인증서를 발급하는 cert-manager를 설치합니다. 대신 자체 인증서를 Kubernetes 시크릿으로 제공하고 직접 갱신할 수도 있습니다. 어떤 컨트롤러가 어떤 인증서 옵션을 지원하는지는 모듈 저장소의 [인그레스와 TLS 가이드](https://github.com/langchain-ai/terraform/blob/main/modules/azure/INGRESS_CONTROLLERS.md)를 참고하세요.

Envoy Gateway 경로는 Key Vault에서 인증서를 로드하지 않습니다. 조직에서 Key Vault 인증서를 요구한다면 Microsoft의 관리형 Gateway API를 사용할 수 있습니다. 이는 Azure DNS 레코드와 Key Vault TLS 인증서를 관리하지만, Terraform 모듈이 사용하지 않는 `approuting-istio` 또는 `istio` GatewayClass에서만 동작합니다. 자세한 내용은 [Azure DNS와 TLS 구성하기](https://learn.microsoft.com/en-us/azure/aks/app-routing-gateway-api-dns-tls)를 참고하세요.

#### 웹 애플리케이션 방화벽(WAF)

공격에 대한 추가 보호를 위해 [Azure Application Gateway](https://azure.microsoft.com/en-us/products/application-gateway/) 같은 [WAF](https://learn.microsoft.com/en-us/azure/web-application-firewall/overview)를 배포하세요. WAF는 OWASP 규칙으로 트래픽을 필터링하고 트래픽이 AKS 클러스터에 도달하기 전에 TLS를 종료할 수 있습니다.

#### 네트워크 정책

[Kubernetes 네트워크 정책](https://learn.microsoft.com/en-us/azure/aks/use-network-policies)을 적용해 파드 간 트래픽을 제한하고 침해된 워크로드의 영향을 줄이세요. 클러스터를 만들 때 네트워크 정책 지원을 활성화하고 애플리케이션 연결을 바탕으로 규칙을 설계하세요.

#### 고가용성

여러 [가용 영역](https://learn.microsoft.com/en-us/azure/reliability/availability-zones-overview)에 노드 풀을 구성하고 모든 디플로이먼트에 Pod Disruption Budget(PDB)과 여러 레플리카를 사용하세요. 파드 리소스 요청과 제한을 설정하세요. [AKS 리소스 관리 모범 사례](https://learn.microsoft.com/en-us/azure/aks/developer-best-practices-resource-management)는 파드가 모든 리소스를 소비하지 못하도록 CPU와 메모리 제한을 설정할 것을 권장합니다. [Cluster Autoscaler](https://learn.microsoft.com/en-us/azure/aks/cluster-autoscaler)와 [Vertical Pod Autoscaler](https://learn.microsoft.com/en-us/azure/aks/vertical-pod-autoscaler)를 사용해 노드 풀을 확장하고 파드 리소스를 자동으로 조정하세요.

### 네트워킹과 ID

#### 가상 네트워크 통합

AKS를 자체 [가상 네트워크](https://azure.microsoft.com/en-us/products/virtual-network/)에 배포하고 클러스터, 데이터베이스, Redis, 스토리지 엔드포인트용 서브넷을 따로 만드세요. [Private Link](https://azure.microsoft.com/en-us/products/private-link/)와 [서비스 엔드포인트](https://learn.microsoft.com/en-us/azure/virtual-network/virtual-network-service-endpoints-overview)를 사용해 트래픽을 가상 네트워크 안에 두고 공용 인터넷 노출을 피하세요.

#### 인증

싱글 사인온을 위해 LangSmith를 [Microsoft Entra ID](https://www.microsoft.com/en-us/security/business/identity-access/microsoft-entra-id)(Azure AD)와 통합하세요. 베어러 토큰에 Azure AD OAuth2를 사용하고 역할을 할당해 UI와 API에 대한 접근을 제어하세요.

## 스토리지와 데이터 서비스

### Azure Database for PostgreSQL

#### 고가용성

고가용성 모드로 [Flexible Server](https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/overview)를 사용하세요. Azure는 같은 가용 영역 안(영역)이나 여러 영역에 걸쳐(영역 중복) 대기 레플리카를 프로비저닝합니다. 데이터는 주 서버와 대기 서버 모두에 동기적으로 커밋되므로 커밋된 데이터가 손실되지 않습니다. 영역 중복 구성은 영역 장애에 대비해 대기 서버를 다른 영역에 두지만 쓰기 지연 시간이 늘어날 수 있습니다.

#### 백업과 재해 복구

[자동 백업](https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/concepts-backup-restore)을 활성화하고 리전 전체 장애에 대비해 지역 중복 백업 스토리지를 구성하세요. 중요한 애플리케이션에는 보조 리전에 읽기 레플리카를 만드세요.

#### 확장

워크로드에 맞는 SKU를 고르세요. Flexible Server에서는 컴퓨팅과 스토리지를 독립적으로 확장할 수 있습니다. [Azure Monitor](https://azure.microsoft.com/en-us/products/monitor/)로 지표를 모니터링하고 알림을 구성하세요.

### Azure Managed Redis

#### 영속성과 중복성

복제와 영속성을 제공하는 계층을 고르세요. 내구성을 위해 Redis 영속성이나 데이터 백업을 구성하세요. 고가용성을 위해 계층에 따라 [활성 지역 복제](https://learn.microsoft.com/en-us/azure/redis/how-to-active-geo-replication)나 영역 중복 캐시를 사용하세요.

### Azure의 ClickHouse

ClickHouse는 분석 워크로드(트레이스와 피드백)에 사용됩니다. 외부 관리형 솔루션을 사용할 수 없으면 Helm이나 공식 오퍼레이터로 AKS에 ClickHouse 클러스터를 배포하세요. 복원력을 위해 여러 노드와 가용 영역에 데이터를 복제하세요. 로컬 스토리지로 [Azure Disks](https://azure.microsoft.com/en-us/products/storage/disks/)를 사용하고 StatefulSet으로 마운트하는 것을 고려하세요.

### Azure Blob Storage

#### 중복성

복구 목표에 따라 중복 구성을 고르세요. [읽기 접근 지역 중복(RA-GRS) 또는 지역 영역 중복(RA-GZRS) 스토리지](https://learn.microsoft.com/en-us/azure/storage/common/storage-redundancy)를 사용하고, 주 리전에 장애가 발생하면 읽기를 보조 리전으로 전환하도록 애플리케이션을 설계하세요.

#### 이름 지정과 파티셔닝

파티션 간 부하 분산을 개선하는 이름 지정 규칙을 사용하고 최대 동시 클라이언트 수를 계획하세요. Azure의 확장성 및 용량 목표를 벗어나지 않게 하고, 필요하면 여러 스토리지 계정에 데이터를 분할하세요.

#### 네트워킹

[프라이빗 엔드포인트](https://learn.microsoft.com/en-us/azure/storage/common/storage-private-endpoints)로 Blob 스토리지에 접근하거나, SAS 토큰과 CORS 규칙을 사용해 클라이언트의 직접 접근을 허용하세요.

## 보안과 접근 제어

### Azure Key Vault

#### 애플리케이션과 환경별로 볼트 분리하기

데이터베이스 연결 문자열과 API 키 같은 시크릿을 [Azure Key Vault](https://azure.microsoft.com/en-us/products/key-vault/)에 저장하세요. 보안 침해의 영향을 제한하려면 애플리케이션과 환경(개발, 테스트, 프로덕션)마다 전용 볼트를 사용하세요.

#### 접근 제어

[RBAC 권한 모델](https://learn.microsoft.com/en-us/azure/key-vault/general/rbac-guide)을 사용해 볼트 범위에서 역할을 할당하고 필요한 주체로 접근을 제한하세요. Private Link와 방화벽으로 네트워크 접근을 제한하세요.

#### 데이터 보호와 로깅

실수로 삭제하는 일을 막으려면 [일시 삭제와 제거 보호](https://learn.microsoft.com/en-us/azure/key-vault/general/soft-delete-overview)를 활성화하세요. 로깅을 켜고 Key Vault 접근 이벤트에 대한 알림을 구성하세요.

### 네트워크 보안

#### 인그레스 격리

인그레스 컨트롤러나 WAF로는 프런트엔드 서비스만 노출하세요. 다른 서비스는 내부에 두고 클러스터 네트워킹으로 통신해야 합니다.

#### RBAC와 파드 보안

[Kubernetes RBAC](https://kubernetes.io/docs/reference/access-authn-authz/rbac/)를 사용해 누가 리소스를 배포하고, 수정하고, 읽을 수 있는지 제어하세요. [파드 보안 승인](https://kubernetes.io/docs/concepts/security/pod-security-admission/)을 활성화해 baseline, restricted, privileged 프로필을 적용하세요.

#### 시크릿 관리

[CSI Secret Store](https://learn.microsoft.com/en-us/azure/aks/csi-secrets-store-driver)를 사용해 Key Vault의 시크릿을 파드에 마운트하세요. 환경 변수나 구성 파일에 시크릿을 저장하지 마세요.

## 관측 가능성과 모니터링

Azure 서비스로 모니터링할 수 있도록 LangSmith 인스턴스가 [텔레메트리 데이터를 내보내게](https://docs.langchain.com/langsmith/export-backend) 구성하세요.

### Azure Monitor

지표, 로그, 알림에 [Azure Monitor](https://azure.microsoft.com/en-us/products/monitor/)를 사용하세요. 선제적 모니터링에는 노드 CPU/메모리 사용률, 파드 상태, 서비스 지연 시간 같은 핵심 신호에 대한 알림 구성이 포함됩니다. 미리 정의한 임계값을 초과하면 Azure Monitor 알림이 이를 알려 줍니다.

### 관리형 Prometheus와 Grafana

Kubernetes 지표를 수집하려면 [Azure Monitor 관리형 Prometheus](https://learn.microsoft.com/en-us/azure/azure-monitor/essentials/prometheus-metrics-overview)를 활성화하세요. 시각화를 위해 [Grafana 대시보드](https://azure.microsoft.com/en-us/products/managed-grafana/)와 결합하세요. 서비스 수준 목표(SLO)를 정의하고 그에 맞게 알림을 구성하세요.

### Container Insights

AKS 노드와 파드의 로그와 지표를 수집하려면 [Container Insights](https://learn.microsoft.com/en-us/azure/azure-monitor/containers/container-insights-overview)를 설치하세요. 로그를 쿼리하고 분석하려면 [Azure Log Analytics 워크스페이스](https://learn.microsoft.com/en-us/azure/azure-monitor/logs/log-analytics-overview)를 사용하세요.

### 애플리케이션 로깅

LangSmith 서비스가 stdout/stderr로 로그를 내보내게 하고 [Fluent Bit](https://fluentbit.io/)나 Azure Monitor 에이전트로 전달하세요.

## 지속적 통합

- [Agent Server](agent-server.md)를 관리하는 권장 방법은 Agent Server 이미지를 빌드해 [Azure Container Registry](https://azure.microsoft.com/en-us/products/container-registry)에 푸시하는 CI 프로세스를 만드는 것입니다. PR이 병합되어 스테이징이나 프로덕션에 새 리비전을 배포하기 전에 풀 리퀘스트용 테스트 배포를 만드세요.
