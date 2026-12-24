<!-- 원문: https://docs.langchain.com/langsmith/self-host-terraform | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Terraform으로 LangSmith 배포하기

LangChain의 프로덕션용 Terraform 모듈을 사용해 AWS, Azure 또는 GCP에 셀프 호스팅 LangSmith를 프로비저닝합니다.

!!! info

    셀프 호스팅 LangSmith는 LangChain의 가장 크고 보안에 가장 민감한 고객을 위해 설계된 Enterprise 요금제의 추가 기능입니다. 자세한 내용은 [요금](https://www.langchain.com/pricing)을 참고하거나, [LangChain 영업팀에 문의](https://www.langchain.com/contact-sales)해 평가판 라이선스 키를 요청하세요.

LangChain은 [셀프 호스팅 LangSmith](self-hosted.md)를 위한 프로덕션용 Terraform 모듈을 [github.com/langchain-ai/terraform](https://github.com/langchain-ai/terraform)에 게시합니다. 이 모듈은 클라우드 기반(네트워크, 클러스터, 데이터베이스, 캐시, 객체 스토리지, 시크릿, DNS)을 프로비저닝하고 합리적인 기본값으로 LangSmith Helm 차트를 설치합니다.

처음부터 IaC(infrastructure as code)를 원한다면 이 경로를 사용하세요. 이미 자체 도구로 클라우드 인프라를 관리하고 있고 애플리케이션 설치만 필요하다면 대신 [Helm 설치 가이드](kubernetes.md)를 따르세요.

각 모듈 릴리스 태그는 하나의 Helm 차트 계열을 배포합니다. `v0.17.*` 태그는 차트 0.17을, `v0.16.*` 태그는 차트 0.16을 배포합니다. 모듈을 구성하기 전에 원하는 차트 계열의 태그를 체크아웃하세요.

!!! tip

    **Helm을 선호하나요?** [Kubernetes 설정 가이드](kubernetes.md)는 Terraform 없이 표준을 준수하는 모든 클러스터에 Helm으로 설치하는 과정을 안내합니다. Terraform 경로는 클러스터 프로비저닝, 시크릿 연결, Helm 릴리스를 하나의 워크플로로 묶습니다.

## 제공자 선택하기

- **[AWS (EKS)](https://docs.langchain.com/langsmith/self-host-terraform-aws-deploy)**

    EKS, RDS PostgreSQL, ElastiCache, S3, 네트워킹을 프로비저닝합니다.

- **[Azure (AKS)](https://docs.langchain.com/langsmith/self-host-terraform-azure-deploy)**

    AKS, Azure Database for PostgreSQL, Azure Managed Redis, Blob Storage, Key Vault를 프로비저닝합니다.

- **[GCP (GKE)](https://docs.langchain.com/langsmith/self-host-terraform-gcp-deploy)**

    GKE, Cloud SQL, Memorystore, GCS, Workload Identity를 프로비저닝합니다.

## 사전 준비

모듈을 실행하기 전에 다음 도구를 설치하세요.

| 도구 | 버전 | 용도 |
|---|---|---|
| `terraform` | 1.11 이상 | 모듈 실행 |
| `kubectl` | 1.34 이상 | 프로비저닝 후 클러스터 살펴보기 |
| `helm` | 3.12 이상 | LangSmith 차트 릴리스 관리 |
| 클라우드 CLI | 최신 | 대상 제공자에 맞는 `aws`, `az` 또는 `gcloud` |

다음도 필요합니다.

- LangSmith 라이선스 키. [LangChain 영업팀에 문의](https://www.langchain.com/contact-sales)해 요청하세요.
- 대상 클라우드 계정에서 VPC 또는 VNet 네트워킹, 관리형 Kubernetes 클러스터, 관리형 데이터베이스, 객체 스토리지, 시크릿, IAM 역할을 만들 수 있는 권한.
- LangSmith UI 엔드포인트용으로 등록된 도메인(또는 하위 도메인). GCP에서는 필수이며 `langsmith_domain`으로 설정합니다. 로드 밸런서 호스트 이름으로 LangSmith를 제공할 수 있는 AWS와, `none`을 제외한 모든 인그레스 컨트롤러에서 `dns_label` 호스트 이름으로 제공할 수 있는 Azure에서는 선택 사항입니다. AGIC를 사용하면 `dns_label` 호스트 이름은 HTTP만 제공합니다.

## 배포 계층

각 계층은 `terraform.tfvars` 설정의 조합입니다. `postgres_source`, `redis_source`, `clickhouse_source`는 각 데이터 저장소를 클러스터 안이나 관리형 서비스에 배치하고, `sizing_profile`은 워크로드의 크기를 정합니다.

| 계층 | PostgreSQL | Redis | ClickHouse | 사용 사례 |
|---|---|---|---|---|
| `dev` | 클러스터 내부 | 클러스터 내부 | 클러스터 내부 | 데모, 평가, 단기 POC |
| `production` | 클라우드 관리형(RDS, Cloud SQL, Azure Database for PostgreSQL) | 클라우드 관리형(ElastiCache, Memorystore, Azure Managed Redis) | [LangChain Managed ClickHouse](https://docs.langchain.com/langsmith/langsmith-managed-clickhouse) | 지속적이고 확장 가능한 프로덕션 |
| `production-large` | 클라우드 관리형, 더 큰 인스턴스 클래스 | 클라우드 관리형, 더 큰 인스턴스 클래스 | LangChain Managed ClickHouse | 처리량이 많은 프로덕션 |

AWS와 Azure에서는 `terraform.tfvars.example`, `terraform.tfvars.minimum`, `terraform.tfvars.dev`, `terraform.tfvars.production` 템플릿 중 하나로 시작하세요. GCP에서는 `terraform.tfvars.example`이나 `terraform.tfvars.minimum`으로 시작하세요. 템플릿은 이 계층들과 일대일로 대응하지 않습니다. 모든 템플릿이 ClickHouse를 클러스터 안에 두며, dev 템플릿은 관리형 PostgreSQL과 Redis를 사용합니다. 템플릿을 복사한 뒤 원하는 계층에 맞게 세 개의 `*_source` 값과 `sizing_profile`을 설정하세요.

!!! warning

    클러스터 내부 ClickHouse는 프로덕션이 아니라 개발과 POC에 사용하세요. 프로덕션 배포에서는 반드시 [LangChain Managed ClickHouse](https://docs.langchain.com/langsmith/langsmith-managed-clickhouse)나 직접 관리하는 외부 ClickHouse 클러스터를 사용해야 합니다. 트레이스 페이로드를 ClickHouse에 두어서는 안 되므로 Blob 스토리지는 항상 필요합니다.

## 모듈이 프로비저닝하는 것

- **네트워킹:** 공용 및 비공개 서브넷, NAT, 보안 그룹을 갖춘 VPC 또는 VNet.
- **컴퓨팅:** 계층에 맞는 크기의 오토스케일링 노드 풀을 갖춘 관리형 Kubernetes(EKS, AKS 또는 GKE).
- **데이터 플레인:** 관리형 또는 클러스터 내부 PostgreSQL과 Redis, 그리고 트레이스 페이로드용 Blob 스토리지 버킷.
- **시크릿:** 각 모듈은 애플리케이션 시크릿을 클라우드의 시크릿 저장소에 보관한 다음 각자의 방식으로 Kubernetes에 기록합니다. AWS에서는 [External Secrets Operator](https://external-secrets.io/)가 SSM Parameter Store에서 시크릿을 동기화합니다. GCP에서는 `setup-env.sh`가 시크릿을 Secret Manager에 저장하고, Terraform이 Kubernetes Secret을 기록하며, `make deploy`가 `langsmith-config` Secret을 만듭니다. Azure에서는 `secrets.auto.tfvars`가 Terraform 입력을, Key Vault가 애플리케이션 시크릿을 보관하고, `make k8s-secrets`가 이를 `langsmith-config-secret` Kubernetes Secret으로 복사합니다.
- **인그레스:** 모든 제공자에서 Envoy Gateway(Gateway API)가 기본값입니다. AWS에서는 ALB가 Envoy Gateway로 트래픽을 전달하며, NGINX, Istio 또는 ALB Ingress 단독도 선택할 수 있습니다. Azure에서는 NGINX, 자체 관리 Istio, AKS Istio 애드온, Application Gateway Ingress Controller(AGIC)를 선택할 수 있습니다. GCP에서는 Envoy Gateway가 구현된 유일한 옵션입니다.
- **선택적 보안 강화:** AWS에서는 FQDN 이그레스 허용 목록을 적용한 AWS Network Firewall, WAFv2, CloudTrail, 그리고 SSM 배스천으로 접근하는 비공개 EKS API 엔드포인트. Azure에서는 WAF 정책(OWASP 3.2와 봇 보호, AGIC를 사용할 때 Application Gateway에 연결), Azure Monitor 진단 설정, 점프 VM, Entra 전용 접근을 적용한 비공개 AKS API 서버, Blob Storage와 Key Vault용 프라이빗 엔드포인트. GCP에서는 `gke_master_authorized_cidrs`가 GKE 컨트롤 플레인에 접근할 수 있는 CIDR을 제한합니다.

## 엔터프라이즈 기능 토글

각 모듈은 선택적 LangSmith 추가 기능을 위한 플래그를 제공합니다. `terraform.tfvars`에서 각각 켜고 끄세요. 각 모듈의 배포 스크립트가 플래그를 읽어 그에 맞는 Helm 값을 생성합니다.

- **[Agent Server 호스팅](enable-self-hosted-agent-server.md)**(`enable_deployments`): Agent Server와, 배포된 에이전트를 실행하고 관리하는 host-backend, listener, operator.
- **[Fleet](https://docs.langchain.com/langsmith/fleet)**(`enable_fleet`): 독립형 서비스로 배포되는 에이전트 제작 제품으로, 이전 이름은 Agent Builder입니다.
- **Insights**(`enable_insights`): ClickHouse 기반 분석.
- **[Engine chat](https://docs.langchain.com/langsmith/ask-engine)**(`enable_polly`, 이전 이름은 LangSmith Chat과 Polly): 대화형 트레이스 조사, 평가, 프롬프트 지원.
- **[LLM Gateway](https://docs.langchain.com/langsmith/llm-gateway)**(`enable_llm_gateway`): 조직이 구성한 여러 제공자의 모델을 하나의 LangSmith API 키로 사용하는 기능으로, 베타입니다. `enable_gateway_pii_redaction`은 PII 가리기를 추가합니다.
- **[OIDC를 사용한 SSO](https://docs.langchain.com/langsmith/self-host-sso)**(`enable_sso_oidc`): 기본 인증 대신 표준 OIDC 제공자로 로그인합니다. 이 플래그는 기본 인증을 비활성화하므로, 기본 인증으로 조직 관리자로서 로그인한 뒤에만 활성화하세요.

!!! note

    플래그 변경을 적용하려면 `make init-values && make deploy`를 실행하세요. `enable_fleet`은 Terraform 리소스도 만들므로 먼저 `make apply`를 실행하세요. Fleet은 레거시 `enable_agent_builder` 플래그를 대체하며 사전 준비 사항은 제공자마다 다릅니다. [AWS](https://docs.langchain.com/langsmith/self-host-terraform-aws-deploy#fleet), [GCP](https://docs.langchain.com/langsmith/self-host-terraform-gcp-deploy#fleet) 또는 [Azure](https://docs.langchain.com/langsmith/self-host-terraform-azure-deploy#fleet) 배포 가이드의 Fleet 절을 참고하세요.

    `enable_sso_oidc`는 `v0.17.*` 태그의 세 모듈 모두와 v0.16.83부터의 AWS 모듈에서 사용할 수 있습니다. LLM Gateway 플래그는 `v0.17.*` 태그의 Azure 모듈에서만 사용할 수 있습니다.

## 다음 단계

- 위에서 제공자를 고르고 배포 가이드를 따르세요.
- PostgreSQL, ClickHouse, Redis, Kubernetes의 [필수 의존성 버전](self-host-dependency-versions.md)을 검토하세요.
- [확장 가이드](https://docs.langchain.com/langsmith/self-host-scale)로 용량을 계획하세요.
- 애플리케이션이 실행된 뒤 [Agent Server 호스팅](enable-self-hosted-agent-server.md)을 활성화해 UI에 에이전트 배포와 관리를 추가하세요.
