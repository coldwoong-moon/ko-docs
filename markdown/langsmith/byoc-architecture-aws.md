<!-- 원문: https://docs.langchain.com/langsmith/byoc-architecture-aws | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# AWS의 BYOC 아키텍처

LangSmith BYOC 배포가 LangChain 컨트롤 플레인과 고객의 AWS 계정에 있는 데이터 플레인에 걸쳐 어떻게 구성되는지 설명합니다.

AWS의 BYOC는 고객의 AWS 계정에서 LangSmith 데이터 플레인을 실행하고, 컨트롤 플레인은 LangChain이 `us-east-2`의 자체 클라우드에서 실행합니다. 트레이스 데이터는 고객의 계정에 남습니다. 이 페이지는 각 플레인의 구성 요소, 구성 요소가 통신하는 방식, LangChain이 고객의 계정에 프로비저닝하는 항목을 설명합니다. 다른 클라우드는 [GCP의 BYOC 아키텍처](byoc-architecture-gcp.md)와 [Azure의 BYOC 아키텍처](byoc-architecture-azure.md)를 참고하세요.

데이터 플레인을 설정하려면 [AWS의 BYOC 온보딩](byoc-onboarding-aws.md)을 따르세요.

## 컨트롤 플레인과 데이터 플레인 모델

**컨트롤 플레인**은 LangChain의 클라우드에서 실행되며 인증, 조직 구성, 청구를 처리합니다. 배포를 프로비저닝하고 모니터링하고 오케스트레이션하지만 민감한 애플리케이션 데이터는 보관하지 않습니다.

**데이터 플레인**은 고객의 AWS 계정에서 실행되며 민감한 애플리케이션 데이터를 모두 수집하고 저장하고 쿼리합니다. VPC, EKS 클러스터, 데이터베이스, 기타 리소스가 여기에 있습니다.

다음 표는 구분을 요약한 것입니다.

| 플레인 | 실행 위치 | 보관하는 항목 |
|-------|---------------|---------------|
| **컨트롤 플레인** | LangChain의 클라우드, `us-east-2` | 인증, 조직과 워크스페이스 구성, 청구와 사용량 메타데이터, LangSmith API 키, 정적 프런트엔드 자산 |
| **데이터 플레인** | 고객이 선택한 리전의 고객 AWS 계정 | 트레이스, 프롬프트, 데이터셋, 평가자, 실험, Insights 실행, 주석 대기열, 에이전트 배포, 워크스페이스 시크릿, 기타 애플리케이션 데이터 |

![BYOC 아키텍처 다이어그램. LangSmith UI와 애플리케이션 VPC의 클라이언트 앱이 모두 PrivateLink, VPC 피어링, Tailscale 중 하나를 사용하는 하나의 비공개 연결로 데이터 플레인에 연결하며, 이 연결은 네트워크 로드 밸런서에서 끝납니다. 로드 밸런서는 고객의 AWS 계정에 있는 EKS 클러스터의 Istio 인그레스로 트래픽을 보내고, 인그레스는 백엔드, SmithDB, 샌드박스를 실행하는 LangSmith 서비스로 라우팅하며, 이 서비스들은 S3, RDS, ElastiCache를 읽고 씁니다. LangChain 클라우드 컨트롤 플레인에는 Crossplane, 당직 엔지니어, 알림, LangSmith 컨트롤 플레인 서비스가 있습니다. 컨트롤 플레인은 스케일링과 업그레이드를 위해 PrivateLink로 클러스터에 연결하고, 두 번째 PrivateLink로 인증과 텔레메트리를 돌려받으며, 리소스를 프로비저닝하기 위해 고객 계정의 IAM 역할을 맡습니다.](../../langsmith/img/byoc-architecture.png.webp)

## 프로비저닝되는 리소스

LangChain은 고객의 계정에 다음을 프로비저닝합니다.

- **VPC**: 기본적으로 리전의 가용 영역에 걸친 전용 VPC이며 비공개 인그레스를 사용합니다. AWS 서비스와의 비공개 통신에는 VPC 엔드포인트를, 데이터 플레인과 컨트롤 플레인 간 통신에는 PrivateLink를 사용합니다. [BYOVPC](byoc-byovpc-aws.md)를 사용하면 대신 고객이 VPC와 기본 네트워크 리소스를 만들고 관리합니다.
- **관리형 데이터베이스**: 관계형 워크로드와 SmithDB 메타스토어용 RDS, 캐싱용 ElastiCache.
- **스토리지**: 트레이스 데이터를 담는 Blob 저장소, SmithDB 객체 저장소, VPC 흐름 로그용 S3 버킷.
- **EKS**: 관리형 추가 기능이 있는 비공개 EKS 클러스터.
- **컴퓨팅**: 플랫폼 워크로드용 시스템 노드 그룹과 Karpenter를 통한 애플리케이션 노드 그룹.
- **클러스터 내부 리소스**: LangSmith Helm 차트와 차트가 의존하는 [지원 구성 요소](#supporting-in-cluster-components).
- **IAM 역할**: Kubernetes 리소스에 필요한 역할과 권한.

!!! note

    2026년 10월 21일 이후에 만든 데이터 플레인은 [SmithDB](https://docs.langchain.com/langsmith/self-host-smithdb)에서만 트레이스를 저장하고 쿼리합니다. ClickHouse는 사용 중단되었으며 LangSmith v0.19에서 지원이 끝납니다. ClickHouse로 만든 데이터 플레인은 SmithDB로 마이그레이션할 때까지 ClickHouse와 그 S3 백업을 유지합니다.

## 클러스터 내부 지원 구성 요소

LangChain은 LangSmith Helm 차트 외에도 다음 오픈 소스 구성 요소를 EKS 클러스터에 설치하고 업그레이드합니다. 각 구성 요소는 자체 Helm 릴리스로 실행됩니다.

- **Istio**: `istio/base`, `istiod`, `istio/gateway` 릴리스입니다. Istio 인그레스 게이트웨이가 모든 데이터 플레인 트래픽을 받아 LangSmith 서비스로 라우팅합니다.
- **AWS Load Balancer Controller**: Istio 인그레스 게이트웨이 앞에 로드 밸런서를 만듭니다. 기본적으로 이름이 `-sm-istio`로 끝나는 네트워크 로드 밸런서입니다. [ALB 데이터 플레인](byoc-shared-responsibility.md#platform-and-infrastructure)은 이름이 `-sm-alb`로 끝나는 애플리케이션 로드 밸런서를 사용합니다.
- **External Secrets Operator**: ClusterSecretStore를 통해 AWS Secrets Manager의 데이터 플레인 시크릿을 Kubernetes 시크릿으로 동기화합니다.
- **Karpenter**: 파드 수요 변화에 따라 애플리케이션 워커 노드를 프로비저닝하고 제거합니다.
- **cert-manager**: 클러스터 내부 TLS 인증서를 발급하고 갱신합니다. 다른 구성 요소가 이 구성 요소의 사용자 지정 리소스와 웹훅에 의존합니다.
- **KEDA**: LangSmith 서비스를 오토스케일링합니다.

AWS API를 호출하는 각 구성 요소는 자체 IAM 역할을 사용합니다. [BYOIAM](byoc-byoiam-aws.md)을 사용하면 이 역할을 직접 만듭니다. 이 구성 요소들의 업그레이드 주기는 [운영](byoc-operations-aws.md)을 참고하세요.

## 교차 계정 IAM 권한

LangChain이 고객의 AWS 계정 안에서 리소스를 프로비저닝하고 관리하려면 교차 계정 IAM 권한이 필요합니다. 이 권한으로 LangChain은 다음을 수행합니다.

- **인프라 프로비저닝**: VPC, 서브넷, 보안 그룹, 기타 네트워킹 구성 요소를 만들고 구성합니다. BYOVPC에서는 고객이 기본 네트워크를 관리하고, 역할은 워크로드 네트워킹 권한을 유지합니다.
- **Kubernetes 클러스터 관리**: EKS 클러스터, 노드 그룹, 클러스터 추가 기능을 배포하고 유지 관리합니다.
- **스토리지 리소스 생성**: 애플리케이션 데이터와 백업에 쓰는 RDS, ElastiCache, S3 버킷을 프로비저닝합니다.
- **IAM 역할 생성**: Kubernetes 서비스 계정과 지원 서비스가 사용하는 역할을 만들고 구성합니다.
- **지원 서비스 운영**: 인그레스와 오토스케일링을 배포하고 관리하며, LangSmith 워크로드를 스케일링하고 업그레이드합니다.

권한은 온보딩 중에 [`langsmith-byoc-role` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/langsmith-byoc-role)을 적용해 고객이 만드는 하나의 교차 계정 IAM 역할로 부여됩니다.

BYOVPC에서는 기본 VPC 생성 권한을 비활성화하고 보안 그룹 생성 범위를 제공한 VPC ID로 제한하세요. [권한이 축소된 IAM 역할 만들기](byoc-byovpc-aws.md#create-the-reduced-permission-iam-role)를 참고하세요.

역할의 신뢰 정책에 사용하는 외부 ID는 LangChain이 제공합니다. **Settings > Data Planes**에서 **Data Planes** 헤더 옆의 버튼으로 복사해 모듈을 적용할 때 사용하세요. 역할의 `ExternalId` 조건은 이 값과 일치해야 합니다.

### 최소 권한을 적용하는 방식

역할의 범위는 BYOC 운영에 필요한 것으로만 제한됩니다.

- **LangSmith 소유 리소스로 범위 제한**: AWS가 리소스 수준 범위 지정을 지원하는 곳에서는 특정 태그와 이름 접두사를 가진 리소스로 권한이 제한되므로, 역할은 계정의 관련 없는 리소스에 작업할 수 없습니다.
- **데이터가 아닌 인프라로 범위 제한**: 역할은 데이터를 담는 리소스를 관리할 수 있지만 AWS 데이터 API로 데이터 자체를 읽을 수는 없습니다. 트레이스 버킷에 대한 `s3:GetObject`, PostgreSQL에 대한 `rds-db:connect`, Redis에 대한 `elasticache:Connect`가 없습니다.

## 네트워킹

### 데이터 트래픽

민감한 데이터는 고객의 VPC를 벗어나지 않으며 LangChain의 VPC를 거치지 않습니다.

1. 사용자가 `aws.smith.langchain.com`을 열면 브라우저가 LangChain의 클라우드에서 HTML, JavaScript, CSS, 이미지로 이루어진 LangSmith UI 번들을 가져옵니다. 이 자산은 모든 BYOC 테넌트와 클라우드 테넌트가 실행하는 것과 같은 코드이며 고객 데이터를 포함하지 않습니다.
1. 로드되면 애플리케이션이 선택한 워크스페이스의 데이터 플레인 엔드포인트를 확인하고, 민감한 데이터에 대한 모든 요청을 고객의 VPC로 라우팅합니다.

프로그래밍 방식으로 데이터를 수집하거나 쿼리하려면 클라이언트가 데이터 플레인을 직접 가리키게 하세요. 데이터 흐름은 항상 `browser or client → data plane → back to client`입니다.

![데이터 트래픽 다이어그램. 자신의 컴퓨터, VPC, 네트워크에 있는 사용자가 브라우저에서 aws.smith.langchain.com을 엽니다. 브라우저는 두 가지 요청을 보냅니다. 먼저 LangChain 클라우드의 정적 자산에서 HTML, CSS, JavaScript로 이루어진 UI 번들을 가져오며, 여기에는 고객 데이터가 없습니다. 다음으로 고객의 BYOC VPC에 있는 네트워크 로드 밸런서로 데이터 플레인 API 요청을 보내고, 로드 밸런서는 LangSmith를 실행하는 EKS 클러스터와 이어서 S3, RDS, 캐시로 라우팅합니다.](../../langsmith/img/byoc-data-flow.png.webp)

### 연결

컨트롤 플레인과 데이터 플레인 간의 모든 통신은 양방향 모두 AWS PrivateLink로 이루어집니다. LangChain은 공용 인터넷으로 고객의 환경에 연결하지 않습니다. BYOC는 두 개의 PrivateLink 연결을 설정합니다.

- **컨트롤 플레인에서 데이터 플레인으로(관리 경로)**: 클러스터의 Kubernetes API 서버만 노출하며, LangChain은 이를 사용해 LangSmith 구성 요소를 설치하고 조정합니다. 이 연결로는 고객의 데이터에 접근할 수 없습니다.
- **데이터 플레인에서 컨트롤 플레인으로(런타임 경로)**: 데이터 플레인은 컨트롤 플레인을 호출해 요청을 인증하고, API 키를 검증하고, 역할과 권한을 확인하고, 조직과 워크스페이스 구성을 로드합니다.

컨테이너 이미지는 VPC 엔드포인트를 통해 LangChain 컨트롤 플레인의 ECR 저장소에서 읽기 전용으로 가져옵니다.

BYOVPC에서는 고객 측 AWS 서비스 엔드포인트와 데이터 플레인에서 컨트롤 플레인으로 가는 PrivateLink 엔드포인트를 고객이 구성합니다. 클러스터 관리 경로의 엔드포인트 서비스는 LangChain이 관리합니다. [연결 구성하기](byoc-byovpc-aws.md#configure-connectivity)를 참고하세요.

### DNS와 인그레스

트래픽은 AWS NLB가 앞에 있는 Istio 인그레스를 통해 LangSmith에 도달하며, [ALB 데이터 플레인](byoc-shared-responsibility.md#platform-and-infrastructure)에서는 ALB가 앞에 있습니다. 데이터 플레인 호스트 이름은 Route 53이 확인합니다. 데이터 플레인이 생성되면 LangSmith UI의 **Settings > Data Planes**에 API URL이 표시됩니다. [사용자 지정 도메인](byoc-onboarding-aws.md#use-a-custom-domain)을 사용하면 호스트 이름, ACM 인증서, 공개 DNS 레코드를 고객이 제공합니다.

## 함께 보기

- [BYOC 개요](byoc.md)
- [운영](byoc-operations-aws.md)
- [청구 및 운영 텔레메트리용 이그레스](self-host-egress.md)
