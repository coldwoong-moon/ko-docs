<!-- 원문: https://docs.langchain.com/langsmith/self-host-terraform-aws-architecture | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# AWS Terraform 아키텍처

AWS EKS의 셀프 호스팅 LangSmith를 위한 플랫폼 계층, 서비스, IRSA 역할, 네트워킹, 모듈 의존성을 설명합니다.

[AWS Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/aws)이 무엇을 프로비저닝하고 각 부분이 어떻게 맞물리는지 이해해, `make apply`를 실행하기 전에 LangSmith 배포의 크기를 정하고, 보호하고, 사용자 지정할 수 있도록 합니다.

롤아웃을 계획하거나 기존 배포의 문제를 해결할 때 이 페이지를 참고 자료로 사용하세요. 다루는 내용은 다음과 같습니다.

- 플랫폼 계층과 애플리케이션 핵심 서비스.
- AWS 관리형 서비스, IRSA 역할, 클러스터 인프라.
- 네트워크 토폴로지, 인그레스 옵션, TLS/DNS 전략.
- Agent Server 호스팅 애드온.
- 모듈 의존성 그래프와 선택적 보안 모듈.

설치할 준비가 되었다면 [배포 안내](self-host-terraform-aws-deploy.md)부터 시작하세요.

## 플랫폼 계층

AWS의 LangSmith는 두 단계와 하나의 선택적 애드온으로 배포됩니다. 인프라 단계는 클라우드 기반을 프로비저닝합니다. 애플리케이션 단계는 LangSmith Helm 차트를 설치합니다. Agent Server 호스팅 애드온은 선택 사항이며, UI에서 LangGraph 애플리케이션을 관리하기 위한 host-backend, listener, operator 서비스를 추가합니다.

![AWS의 LangSmith 서비스 레이아웃](../../langsmith/img/aws-architecture.png.webp)

| 단계 | 계층 | 추가되는 항목 |
|---|---|---|
| 인프라 | AWS 인프라 | VPC + 프라이빗/퍼블릭 서브넷 + 단일 NAT 게이트웨이, EKS 클러스터 + 관리형 노드 그룹 + 클러스터 오토스케일러, RDS PostgreSQL, ElastiCache Redis, S3 버킷 + VPC Gateway Endpoint, ALB + ALB 컨트롤러 + EBS CSI 드라이버 + metrics server, k8s-bootstrap(KEDA, ESO, 기본적으로 Envoy Gateway). 선택 사항: Network Firewall, WAF, CloudTrail, ALB 액세스 로그, SmithDB, 샌드박스. |
| 애플리케이션 | LangSmith 애플리케이션 | backend, frontend, playground, queue, ace-backend, clickhouse. 스토리지: RDS PostgreSQL(메타데이터) + S3(VPC 엔드포인트를 통한 트레이스 블롭). 인그레스: Terraform ALB가 Envoy Gateway(기본값), Istio 또는 NGINX로 전달합니다. `enable_envoy_gateway = false`이면 ALB 컨트롤러가 Ingress용 자체 ALB를 프로비저닝합니다. |
| 애드온(`enable_deployments = true`) | Agent Server 호스팅 | host-backend, listener, operator. 배포된 그래프별: api-server, queue, redis, postgres(오퍼레이터가 관리). KEDA가 필요합니다(k8s-bootstrap을 통해 인프라와 함께 설치). |

## 구성 요소와 스토리지 매핑

| 구성 요소 | 스토리지 백엔드 | 접근 방법 |
|---|---|---|
| `backend` | RDS PostgreSQL | 프라이빗 서브넷, 보안 그룹 |
| `backend` | S3 버킷 | IRSA + VPC Gateway Endpoint |
| `clickhouse` | EBS 볼륨(GP3, EKS PVC) | 로컬 |
| `redis` | ElastiCache 또는 클러스터 내 | 프라이빗 서브넷, 보안 그룹 |
| LGP 오퍼레이터 | RDS PostgreSQL(공유) | 프라이빗 서브넷, 보안 그룹 |

## 애플리케이션 핵심 서비스

다음 파드는 모든 배포에서 실행됩니다. 모두 로그와 메트릭을 기록하며, 더 바쁜 구성 요소(backend, queue, ingest-queue)는 수평으로 확장됩니다.

| 서비스 | 용도 | 포트 | HPA | IRSA | 의존 대상 |
|---|---|---|---|---|---|
| `langsmith-frontend` | React UI | 3000 | 1~10 | 아니요 | `backend`, `platform-backend` |
| `langsmith-backend` | 메인 API(트레이스, 실행, 프로젝트, API 키, 피드백) | 1984 | 3~10 | 예(S3) | Postgres, Redis, ClickHouse, S3 |
| `langsmith-platform-backend` | 조직과 사용자 관리, 인증, 청구, 설정 | 1986 | 1~10 | 예(S3) | Postgres, Redis, S3 |
| `langsmith-playground` | LLM 프롬프트 플레이그라운드 UI | 3001 | 1~10 | 예(Bedrock, `enable_bedrock_access = true`일 때) | `backend` |
| `langsmith-queue` | 트레이스 수집 워커(Redis에서 ClickHouse + S3로) | 없음 | 3~10 + KEDA | 예 | Redis, ClickHouse, S3 |
| `langsmith-ingest-queue` | 전용 고처리량 수집 워커 | 없음 | 3~10 + KEDA | 예 | Redis, S3 |
| `langsmith-ace-backend` | 비동기 컴퓨팅(데이터셋 실행, 평가, 백그라운드 작업) | 없음 | 1~5 | 아니요 | Postgres, Redis |
| `langsmith-clickhouse` | 열 지향 저장소(트레이스 스팬, 실행 메타데이터, 평가 결과) | 없음 | StatefulSet, 단일 레플리카 | 아니요 | EBS GP3 PVC |

!!! warning

    클러스터 내 ClickHouse는 개발/POC 전용입니다(단일 파드, 복제 없음, 백업 없음). 프로덕션에서는 [LangChain Managed ClickHouse](https://docs.langchain.com/langsmith/langsmith-managed-clickhouse) 또는 자체 관리형 외부 클러스터를 사용하세요.

!!! note

    [SmithDB](https://www.langchain.com/blog/introducing-smithdb?utm_source=docs)는 LangSmith를 위해 특별히 만든 관측 백엔드로, 셀프 호스팅에서는 차트 v16부터 사용할 수 있습니다([SmithDB 버전 요구 사항](https://docs.langchain.com/langsmith/self-host-smithdb#cloud-support) 참고). AWS 모듈은 기본적으로 ClickHouse를 프로비저닝합니다. `enable_smithdb = true`를 설정하면 SmithDB의 의존성도 프로비저닝합니다. 여기에는 전용 메타스토어 RDS PostgreSQL 인스턴스(기본값인 `smithdb_metastore_source = "create"` 사용 시), S3 객체 저장소 버킷, IRSA 역할, NVMe 인스턴스 스토어 노드용 Karpenter NodePool이 포함됩니다. 차트 v16과 v17에서는 ClickHouse가 활성화된 상태로 유지됩니다. 배포 안내의 [SmithDB](self-host-terraform-aws-deploy.md#smithdb)를 참고하세요.

### 일회성 작업

Helm 차트는 설치와 업그레이드 시점에 세 가지 작업을 실행합니다.

| 작업 | 용도 |
|---|---|
| `langsmith-backend-migrations` | PostgreSQL 스키마 마이그레이션 |
| `langsmith-backend-ch-migrations` | ClickHouse 스키마 마이그레이션 |
| `langsmith-backend-auth-bootstrap` | `langsmith-config`의 `initial_org_admin_password`로 최초 조직과 관리자 계정 생성 |

## Agent Server 호스팅 애드온 {#langsmith-deployment-add-on}

`enable_deployments = true`이면 세 가지 추가 서비스가 설치되고 `LangGraphPlatform` CRD가 등록됩니다. 사용자가 LangSmith UI에서 만드는 각 배포는 `langsmith` 네임스페이스에 Kubernetes Deployment를 생성하며 오퍼레이터가 관리합니다.

| 서비스 | 용도 |
|---|---|
| `langsmith-host-backend` | LangGraph 컨트롤 플레인 API. 배포 수명 주기를 관리하고 배포 메타데이터를 제공합니다. S3 접근용 IRSA. |
| `langsmith-listener` | host-backend에서 배포 상태 변경을 감시하고 `LangGraphPlatform` CRD를 만들고 업데이트합니다. S3 접근용 IRSA. |
| `langsmith-operator` | Kubernetes 오퍼레이터. `LangGraphPlatform` CRD를 조정하고 각 에이전트의 Deployment와 Service를 만들고 삭제합니다. |

## AWS 관리형 서비스

`postgres_source = "external"`이고 `redis_source = "external"`(권장 프로덕션 설정)이면 Terraform이 다음 AWS 관리형 서비스를 프로비저닝합니다.

Fleet, [Engine chat](https://docs.langchain.com/langsmith/ask-engine), Insights가 외부 스토리지를 사용하면 RDS 인스턴스와 Redis 클러스터를 공유합니다. 클러스터 내 Job이 각 기능의 논리 데이터베이스를 만들고, 각 기능은 자체 Redis DB 인덱스를 받습니다. Fleet은 1, Engine chat은 2, Insights는 3입니다. DB 0은 메인 설치에 속합니다.

### RDS PostgreSQL

- 기본 크기: `db.t3.large`, 프라이빗 서브넷, 포트 5432.
- 기본값: PostgreSQL 16, 스토리지 암호화, 10GB에서 100GB까지 자동 확장, 7일 백업, 삭제 보호 켜짐, IAM 데이터베이스 인증 활성화.
- 조직, 사용자, 프로젝트, API 키, 설정을 보관합니다.
- 시크릿 흐름: `setup-env.sh`가 비밀번호를 SSM `/langsmith/{base_name}/postgres-password`에 저장하고 Terraform에 전달하면, Terraform이 이를 인스턴스에 설정하고 `langsmith-postgres` Kubernetes Secret에 `connection_url`을 기록합니다.

### ElastiCache Redis

- 기본 크기: `cache.m6g.xlarge`, 프라이빗 서브넷, TLS 포트 6379.
- Redis 7.1, 단일 캐시 노드, 저장 및 전송 중 암호화.
- 트레이스 수집 큐, pub/sub, 단기 캐시.
- 시크릿 흐름: `setup-env.sh`가 인증 토큰을 SSM `/langsmith/{base_name}/redis-auth-token`에 저장하고 Terraform에 전달하면, Terraform이 이를 복제 그룹에 설정하고 `langsmith-redis` Kubernetes Secret에 `connection_url`을 기록합니다.

### 샌드박스 JuiceFS Redis

`enable_sandboxes = true`이면 Terraform이 JuiceFS 샌드박스 파일 시스템용으로 두 번째 전용 ElastiCache Redis(`{base_name}-jfs-redis`, 기본값 `cache.m6g.large`, `noeviction` 매개변수 그룹, 7일 스냅샷)를 프로비저닝합니다. 또한 `sandbox-host` 관리형 노드 그룹(기본값 `m5d.metal`, `sandbox.langsmith.com/host` 테인트 적용)을 추가합니다.

### S3 버킷

- 트레이스 페이로드: 큰 입력과 출력, 첨부 파일.
- `langsmith_irsa_role`을 통한 IRSA(정적 키 없음). VPC Gateway Endpoint 사용, 공용 인터넷 미사용.
- SSE-S3로 암호화하며, `s3_kms_key_arn`이 설정되면 SSE-KMS로 암호화합니다. 공개 접근은 차단되고, 버킷 정책은 VPC 엔드포인트를 통한 LangSmith IRSA 역할의 접근을 허용합니다.
- 접두사: `ttl_s/`(짧은 TTL)와 `ttl_l/`(긴 TTL).
- S3 버킷은 티어와 관계없이 항상 필요합니다. 블롭 스토리지를 비활성화하면 큰 페이로드에서 클러스터가 고장 납니다.

### SSM Parameter Store

- 모든 LangSmith 시크릿을 위한 중앙 집중식 시크릿 저장소.
- 흐름: `source infra/scripts/setup-env.sh`가 시크릿을 SSM에 기록합니다. ESO `ClusterSecretStore`가 이를 읽고 Helm 차트가 `config.existingSecretName`을 통해 마운트하는 `langsmith-config` Kubernetes Secret으로 투영합니다.
- 접두사: `/langsmith/{name_prefix}-{environment}/`.

## 클러스터 인프라

두 개의 Terraform 모듈이 LangSmith가 의존하는 클러스터 수준 서비스를 설치합니다. `eks` 모듈은 `eks-blueprints-addons`를 통해 AWS 통합 컨트롤러를, EKS 애드온으로 EBS CSI 드라이버를 설치합니다. `k8s-bootstrap` 모듈은 워크로드 의존성과 인그레스 게이트웨이를 설치합니다([인그레스 옵션](#ingress-options) 참고).

| 서비스 | 설치 모듈 | 네임스페이스 | IRSA | 용도 |
|---|---|---|---|---|
| `aws-load-balancer-controller` | `eks` | `kube-system` | 예 | `TargetGroupBinding`을 통해 파드를 Terraform 관리 ALB에 등록하고, ALB Ingress 모드에서는 Kubernetes Ingress 객체로부터 ALB를 프로비저닝합니다. |
| `cluster-autoscaler` | `eks` | `kube-system` | 예 | 파드 스케줄링 압력에 따라 EC2 노드 그룹을 확장합니다. |
| `ebs-csi-driver` | `eks` | `kube-system` | 예 | PersistentVolumeClaim용 EBS 볼륨을 프로비저닝합니다(ClickHouse에서 사용). |
| Karpenter | `eks` | `karpenter` | 예 | SmithDB의 NVMe 인스턴스 스토어 노드와 컴퓨팅 노드를 프로비저닝합니다. `enable_smithdb = true`일 때만 설치됩니다. |
| KEDA | `k8s-bootstrap` | `keda` | 아니요 | Kubernetes Event-driven Autoscaling. Redis 큐 깊이에 따라 `queue`와 `ingest-queue`를 확장합니다. Agent Server 호스팅 애드온에 필요합니다. |
| Envoy Gateway | `k8s-bootstrap` | `envoy-gateway-system` | 아니요 | ALB 뒤의 기본 인그레스 게이트웨이. Istio, NGINX, ALB Ingress를 선택하면 건너뜁니다. |
| cert-manager | `k8s-bootstrap` | `cert-manager` | 선택 사항 | TLS 인증서 발급을 자동화합니다. `tls_certificate_source = letsencrypt`이면 ALB를 통한 HTTP-01 발급자를 사용하며 IRSA가 필요 없습니다. `create_cert_manager_irsa = true`이면 IRSA 역할로 Route 53을 통한 DNS-01을 사용합니다. 이 두 경우에만 설치됩니다. |
| External Secrets Operator | `k8s-bootstrap` | `external-secrets` | 예 | SSM 매개변수를 `langsmith-config` Kubernetes Secret에 동기화합니다. |

## IRSA 역할

IRSA는 정적 자격 증명을 대체합니다. IAM은 EKS 클러스터의 OIDC 발급자를 신뢰합니다. `langsmith`, `kube-system`, `external-secrets`, `cert-manager`, 그리고 (SmithDB 사용 시) `karpenter`의 서비스 계정에는 역할 ARN 어노테이션이 붙으며, 파드는 EKS 토큰 웹훅을 통해 임시 자격 증명을 받습니다.

| 역할 | 정의 위치 | 사용 주체 | 권한 |
|---|---|---|---|
| `langsmith_irsa_role`(`{cluster_name}-irsa-role`) | `modules/eks` | LangSmith 네임스페이스의 모든 서비스 계정: `backend`, `platform-backend`, `queue`, `ingest-queue`, `playground`, host-backend, listener, operator, 그리고 Fleet, Engine chat, Insights 워커 | LangSmith 버킷에 대한 `s3:GetObject`, `s3:PutObject`, `s3:DeleteObject`, `s3:ListBucket`, 그리고 `enable_bedrock_access = true`일 때 `bedrock:InvokeModel*`, `bedrock:ListFoundationModels`, `bedrock:GetFoundationModel` |
| `aws_iam_role.eso` | `aws/infra/main.tf` | ESO 컨트롤러 | 배포 리전의 `/langsmith/{base_name}/*`에 대한 `ssm:GetParameter`, `ssm:GetParameters`, `ssm:GetParametersByPath` |
| `aws_iam_role.cert_manager` | `modules/cert-manager` | `cert-manager` | 영역에 대한 Route 53 `ChangeResourceRecordSets`와 `ListResourceRecordSets`, 그리고 `GetChange`와 `ListHostedZonesByName`. `create_cert_manager_irsa = true`일 때만 존재합니다. |
| `aws_iam_role.smithdb` | `modules/smithdb` | SmithDB 파드 | SmithDB 버킷에 대한 읽기, 쓰기, 멀티파트 접근, 그리고 KMS 키가 설정된 경우 KMS. `enable_smithdb = true`일 때만 존재합니다. |
| `AmazonEKSTFEBSCSIRole-*` | `modules/eks` | `ebs-csi-controller-sa` | EBS 볼륨 관리 |

## 네트워크 토폴로지

### VPC와 프라이빗 엔드포인트

`create_vpc = true`이면 모듈이 최대 세 개의 가용 영역에 걸쳐 `10.0.0.0/16` VPC를 만들며, `us-west-1`처럼 AZ가 두 개인 리전에서도 동작합니다. /21 프라이빗 서브넷과 퍼블릭 서브넷, 단일 NAT 게이트웨이를 사용합니다.

모듈은 S3 게이트웨이 엔드포인트 하나를 VPC 엔드포인트로 만듭니다. NAT나 인터넷 이그레스가 없는 VPC를 가져오는 경우(`create_vpc = false`), 노드가 이미지를 가져올 수 있도록 프라이빗 DNS를 활성화한 `com.amazonaws.<region>.ecr.api`와 `com.amazonaws.<region>.ecr.dkr` 인터페이스 엔드포인트를 만들고 VPC CIDR의 TCP 443을 허용하는 보안 그룹에 연결하세요.

직접 관리하는 보안 그룹을 연결하려면 `alb_existing_security_group_id`, `postgres_existing_security_group_id`, `redis_existing_security_group_id`, `bastion_existing_security_group_id`를 설정하세요. Terraform은 이를 연결하지만 규칙은 절대 작성하지 않습니다.

### 기본 인그레스(ALB와 Envoy Gateway)

```mermaid
graph TD
    Internet(["Internet"])
    ALB["AWS Application Load Balancer<br/>port 80/443, TLS via ACM"]

    subgraph EKS["EKS cluster (private subnets)"]
        EGS["envoy-gateway-system<br/>Envoy proxy, ClusterIP Service,<br/>TargetGroupBinding"]
        KubeSystem["kube-system<br/>aws-load-balancer-controller, cluster-autoscaler,<br/>ebs-csi-driver"]
        LangSmith["langsmith<br/>backend, frontend, playground, queue, clickhouse"]
    end

    RDS[("RDS PostgreSQL<br/>private subnet")]
    Cache[("ElastiCache Redis<br/>private subnet, or in-cluster")]
    S3[("S3 bucket<br/>VPC Gateway Endpoint, no public route")]

    Internet -->|HTTPS| ALB
    ALB -->|target group, pod port 10080| EGS
    EGS -->|HTTPRoute| LangSmith
    LangSmith --> RDS
    LangSmith --> Cache
    LangSmith --> S3

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33

    class Internet trigger
    class ALB,EGS,KubeSystem,LangSmith process
    class RDS,Cache,S3 output
```

### Envoy Gateway 분리된 데이터 플레인

기본 Envoy Gateway에서 ALB는 내부 `ClusterIP` Envoy Service(포트 80)의 `TargetGroupBinding`을 통해 포트 10080의 Envoy 프록시 파드로 전달합니다. ALB가 TLS를 종료합니다. 에이전트 파드는 별도의 `langsmith-agents` 네임스페이스에서 실행할 수 있습니다.

```mermaid
graph TD
    Internet(["Internet"])
    ALB["AWS Application Load Balancer<br/>ACM TLS termination at 443"]

    subgraph EGS["envoy-gateway-system"]
        Envoy["Envoy proxy<br/>GatewayClass: eg"]
    end

    LangSmith["langsmith namespace<br/>Gateway: langsmith-gateway<br/>backend, frontend, playground, queue, clickhouse"]
    Agents["langsmith-agents namespace (optional dataplane)<br/>langgraph-dataplane listener, operator, agent pods"]

    Internet -->|HTTPS| ALB
    ALB --> Envoy
    Envoy -->|HTTPRoute| LangSmith
    Envoy -->|HTTPRoute| Agents

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef decision fill:#FDF3FF,stroke:#7E65AE,stroke-width:2px,color:#504B5F
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33

    class Internet trigger
    class ALB process
    class Envoy decision
    class LangSmith,Agents output
```

`langsmith`와 `langsmith-agents`는 모두 `allowedRoutes: All`인 `HTTPRoute`를 통해 공유 `langsmith-gateway`에 연결됩니다.

### Network Firewall을 사용하는 이그레스 경로

`create_firewall = true`이면 프라이빗 서브넷의 모든 아웃바운드 인터넷 트래픽이 NAT 게이트웨이에 도달하기 전에 검사됩니다.

```text
EKS pods / RDS / ElastiCache (private subnets)
  → AWS Network Firewall (TLS SNI + HTTP Host inspection)
     ALLOWLIST: firewall_allowed_fqdns (default: beacon.langchain.com)
     DROP: all other established connections
  → NAT Gateway (public subnet)
  → Internet
```

파드 간, 파드와 RDS 간, 파드와 ElastiCache 간 트래픽은 로컬 VPC 경로를 사용하며 방화벽을 거치지 않습니다.

## 인그레스 옵션

모듈은 함께 사용할 수 없는 네 가지 인그레스 옵션을 제공합니다. Terraform 관리 ALB는 Envoy Gateway, NGINX, Istio의 앞단에 위치합니다. ALB Ingress 모드에서는 AWS Load Balancer Controller가 자체 ALB를 프로비저닝하고 Terraform ALB는 사용되지 않습니다. 선택에 따라 분리된 데이터 플레인(별도 네임스페이스의 에이전트 파드) 지원 여부가 결정됩니다.

| 옵션 | 변수 | 분리 | 트래픽 경로 | 사용 시점 |
|---|---|---|---|---|
| Envoy Gateway | _기본값_ (`enable_envoy_gateway` 미설정) | 예 | `ALB → TGB → Envoy pods:10080 → HTTPRoute → services` | 기본값. 네임스페이스 간 HTTPRoute 라우팅과 분리된 데이터 플레인. |
| ALB Ingress(AWS LBC) | `enable_envoy_gateway = false` | 아니요 | `ALB (controller-managed, target type ip) → frontend pods` | 일반 Kubernetes Ingress를 원하는 단일 네임스페이스 배포. |
| NGINX Ingress | `enable_nginx_ingress = true` | 아니요 | `ALB → TGB → NGINX controller → frontend ClusterIP` | NGINX가 조직의 표준 인그레스인 경우. |
| Istio | `enable_istio_gateway = true` | 예 | `ALB → TGB → istio-ingressgateway:80 → VirtualService → services` | Istio가 이미 설치된 클러스터 또는 mTLS 메시가 필요한 경우. |

`enable_istio_gateway`나 `enable_nginx_ingress`를 설정하지 않으면 Envoy가 켜집니다. ALB Ingress를 사용하려면 `enable_envoy_gateway = false`를 명시적으로 설정하세요.

### ALB Ingress가 분리된 데이터 플레인을 지원할 수 없는 이유

표준 Kubernetes Ingress는 네임스페이스 범위입니다. ALB 컨트롤러는 Ingress 리소스와 같은 네임스페이스의 서비스로만 라우팅합니다. `langsmith-agents`의 에이전트 파드는 `langsmith`의 Ingress에서 보이지 않습니다. Envoy Gateway와 Istio는 모두 Kubernetes Gateway API를 통해 네임스페이스 간 라우팅을 지원합니다.

### Envoy Gateway 앞단의 ALB

기본 레이아웃에서는 ALB가 TLS와 DNS를 처리하고 그 뒤에 Envoy Gateway가 있습니다. 선택 사항인 WAF는 ALB에 연결됩니다.

```text
Internet
  → ALB (TLS, DNS, optional WAF)
    → Envoy proxy pods (ClusterIP Service, TargetGroupBinding from k8s-bootstrap)
       → HTTPRoute → langsmith namespace        (control plane)
       → HTTPRoute → langsmith-agents namespace (split dataplane)
```

ALB 대상 그룹은 포트 10080의 Envoy 프록시 파드로 전달합니다. 값 오버레이는 필요하지 않으며 `make init-values`가 게이트웨이 설정을 작성합니다.

## TLS와 DNS

`tls_certificate_source` 변수가 인증서 전략을 제어합니다.

| 모드 | 동작 | 호환 게이트웨이 |
|---|---|---|
| `none` | HTTP만 사용, 인증서 없음 | 모두 |
| `acm` | HTTPS:443과 HTTP에서 HTTPS로의 리디렉션. 자동 프로비저닝하거나 직접 가져온 ACM 인증서. | 모두(TLS가 ALB에서 종료됨) |
| `letsencrypt` | ALB를 통해 해결하는 HTTP-01 챌린지를 사용한 cert-manager와 Let's Encrypt 기반 HTTPS | ALB Ingress만 |

### ACM과 cert-manager 비교

ACM 인증서는 내보낼 수 없습니다. AWS가 인증서를 ALB에 직접 연결하므로 TLS가 ALB에서 종료될 때는 ACM이 올바른 선택입니다. 모듈의 게이트웨이를 사용해도 TLS는 여전히 ALB에서 종료되므로 ACM은 Envoy, Istio, NGINX와 함께 동작합니다. cert-manager는 클러스터 내부에서 TLS를 종료하려는 경우에만 필요합니다.

`letsencrypt` 소스는 ALB 경로를 위한 참조 구현으로, ALB 인그레스 클래스에 바인딩된 Let's Encrypt HTTP-01 `ClusterIssuer`와 함께 cert-manager를 설치합니다. Istio에서 클러스터 내 TLS를 사용하려면 대신 Route 53을 통해 검증되는 DNS-01 `ClusterIssuer`를 사용하는 `create_cert_manager_irsa = true`를 설정하세요. HTTP-01(ALB 사용)과 DNS-01(Route 53 사용)은 함께 사용할 수 없습니다. 프로덕션에서는 `ClusterIssuer`를 cert-manager와 호환되는 발급자로 교체하세요.

| 발급자 | 사용 시점 |
|---|---|
| Let's Encrypt _(기본값)_ | 공용 도메인, 인터넷 접근, 무료 |
| ACM Private CA(`aws-privateca-issuer`) | AWS 네이티브, 에어갭에 적합, 비공개 도메인, 유료 |
| Venafi(`cert-manager-venafi`) | 엔터프라이즈 PKI, 규제 환경 |
| HashiCorp Vault(`cert-manager-vault`) | 셀프 호스팅 PKI |
| DigiCert, Sectigo 등 | ACME 또는 사용자 지정 발급자 플러그인 |

`create_cert_manager_irsa = true`이면 Terraform 모듈이 cert-manager IRSA 역할과 Route 53 권한을 프로비저닝합니다. 발급자를 바꿀 때는 `ClusterIssuer` 매니페스트만 달라집니다.

### 자동 프로비저닝된 DNS

`langsmith_domain`이 설정되고 `acm_certificate_arn`이 비어 있으면 Terraform이 `dns` 모듈을 활성화하며, 이 모듈은 다음을 만듭니다.

- 도메인용 Route 53 퍼블릭 호스팅 영역. 또는 `dns_create_zone = false`와 `dns_existing_zone_id`를 사용하면 기존 퍼블릭 영역(정확한 영역 또는 상위 영역, NS 위임 불필요)의 레코드.
- DNS 검증 레코드가 있는 ACM 인증서. `*.<domain>` SAN을 추가하려면 `dns_include_wildcard_san = true`를 사용하세요.
- 도메인이 Terraform 관리 ALB를 가리키게 하는 Route 53 별칭 레코드. ALB Ingress 모드에서는 이 ALB가 사용되지 않으므로 도메인이 Ingress 호스트 이름을 가리키도록 직접 설정하세요(`kubectl get ingress -n langsmith`).

**단계적 배포 패턴:** 먼저 `tls_certificate_source = "none"`과 함께 `langsmith_domain`을 설정하세요. Terraform이 검증을 기다리며 차단되지 않고 호스팅 영역과 인증서를 만듭니다. 등록 기관에서 NS 레코드를 위임한 다음, 이후 적용에서 `tls_certificate_source = "acm"`으로 바꾸세요. Terraform은 인증서가 검증될 때까지 기다린 후 HTTPS 리스너에 연결합니다.

### 자체 인증서 사용하기

`dns` 모듈을 건너뛰려면 `acm_certificate_arn`을 직접 설정하세요. 클러스터 내부에서 TLS를 종료하려면 Kubernetes TLS Secret을 수동으로 만들고 Gateway 또는 VirtualService에서 참조하세요.

## 모듈 의존성 그래프

```text
vpc ─► firewall (optional, create_firewall = true)
│
├─► eks ─► k8s-bootstrap (KEDA, ESO, Envoy Gateway [default])
│            └─► cert-manager (optional: HTTP-01 via ALB, or DNS-01 via the cert_manager IRSA module)
│
├─► postgres    (RDS, private subnets from VPC)
├─► redis       (ElastiCache, private subnets from VPC)
├─► storage     (S3 bucket + VPC Gateway Endpoint)
├─► alb         (always created; public subnets, or private when alb_scheme = internal)
│     └─► alb_access_logs (S3 bucket for access logs, opt-in)
├─► dns         (Route 53 zone + ACM cert, optional)
├─► cert_manager (IRSA role for DNS-01, create_cert_manager_irsa = true)
├─► sandbox_juicefs_redis (dedicated ElastiCache, enable_sandboxes = true)
├─► smithdb     (metastore RDS + S3 + IRSA, enable_smithdb = true)
├─► bastion     (jump host for private EKS access, optional)
├─► cloudtrail  (audit logging, optional)
└─► waf         (WAF ACL on ALB, optional)
       all ─► langsmith (root module)
```

### 선택적 보안 모듈

| 모듈 | 변수 | 기본값 | 용도 |
|---|---|---|---|
| Network Firewall | `create_firewall` | `false` | FQDN 기반 이그레스 필터링. `firewall_allowed_fqdns`의 도메인만 허용합니다(TLS SNI + HTTP Host). `create_vpc = true`가 필요합니다. 비용 ≈ `$0.40/hr/endpoint + $0.065/GB processed`. |
| ALB 액세스 로그 | `alb_access_logs_enabled` | `false` | 트래픽 분석과 규정 준수 |
| CloudTrail | `create_cloudtrail` | `false` | API 호출 로깅. 조직 추적이 이미 있으면 건너뛰세요. |
| WAF | `create_waf` | `false` | WAFv2 Web ACL: OWASP Top 10, IP 평판, 알려진 악성 입력 |

## 기본 리소스 크기

| 리소스 | 기본값 | vCPU | 메모리 |
|---|---|---|---|
| EKS 노드 | `m5.4xlarge` | 16 | 64 GB |
| RDS PostgreSQL | `db.t3.large` | 2 | 8 GB |
| ElastiCache Redis | `cache.m6g.xlarge` | 4 | 13.07 GB |
| RDS 스토리지 | 10 GB | 해당 없음 | 해당 없음 |

`terraform.tfvars.production`, `terraform.tfvars.dev`, `terraform.tfvars.minimum`은 이 크기를 변경합니다. 프로덕션은 `db.r6g.xlarge`를 사용합니다. 개발은 `db.t3.medium` 및 `cache.t3.medium`과 함께 `m5.2xlarge` 노드를 사용합니다. 최소는 `db.t3.small` 및 `cache.t3.small`과 함께 `m5.xlarge`를 사용합니다. `sizing_profile`(`production`, `production-large`, `dev`, `minimum`, `default`)은 일치하는 Helm 크기 조정 오버레이를 선택하며, `default`는 차트 기본값을 그대로 둡니다.

프로덕션 크기 권장 사항은 [확장 안내](self-host-scale.md)와 [AWS 배포 안내](self-host-terraform-aws-deploy.md#cluster-sizing-reference)를 참고하세요.

## 검증된 동작과 알려진 제약 조건

다음 제약 조건은 2026년 4월 게이트웨이 조합 테스트 실행에서 검증되었습니다.

| # | 영역 | 제약 조건 또는 해결 방법 |
|---|---|---|
| 1 | ACM 와일드카드 SAN | `langchain.com`에는 `0 issue "amazon.com"` CAA가 있지만 `0 issuewild "amazon.com"`은 없습니다. 와일드카드 SAN은 `CAA_ERROR`로 실패합니다. 기본적으로 `dns` 모듈은 최상위 도메인만 요청합니다. `dns_include_wildcard_san = true`는 `*.<domain>`을 추가하며, Amazon용 `issuewild` CAA 레코드가 필요합니다. |
| 2 | 클러스터 내 Redis | LangSmith Helm 차트는 `requirepass` 없이 Redis를 배포합니다. `k8s_bootstrap` 모듈은 `redis://langsmith-redis:6379`를 기록합니다. Helm 차트의 Redis 값도 구성하지 않는 한 인증 토큰을 추가하지 마세요. |
| 3 | `name_prefix` 길이 | 최대 15자. `dz-nginx-tst`(12자) 같은 이름은 유효합니다. |
| 4 | Istio 포트 | Istio 1.23 이상의 ingressgateway는 포트 8080이 아니라 `NET_BIND_SERVICE`를 통해 포트 80에서 수신합니다. ALB TGB 상태 확인과 보안 그룹 규칙은 포트 80을 대상으로 해야 합니다. |
| 5 | NGINX TGB 포트 | NGINX ingress-nginx 컨트롤러 파드는 포트 80에서 수신합니다. TargetGroupBinding 대상 유형은 `ip`입니다. |
| 6 | Envoy Gateway 포트 | Envoy 프록시 파드는 포트 10080에서 수신합니다(Gateway의 포트 80에 비루트용 Envoy 오프셋 10000을 더한 값). ALB 대상 그룹과 노드 보안 그룹 규칙은 10080을 사용하고, TargetGroupBinding은 대상 유형 `ip`로 포트 80의 Envoy `ClusterIP` Service를 참조합니다. |
| 7 | 삭제 순서 | `make destroy` 전에 `make uninstall`을 실행하세요. 삭제 보호 적용과 트레이스 버킷 비우기를 포함한 전체 순서는 [해체](self-host-terraform-aws-quick-reference.md#teardown)를 참고하세요. 네임스페이스를 미리 삭제하지 마세요. Helm은 종료 중인 네임스페이스에서 깔끔하게 제거할 수 없으므로 `helm_release` 리소스가 타임아웃됩니다. |
| 8 | 종료 중 상태로 멈춘 네임스페이스 | KEDA의 오래된 `external.metrics.k8s.io/v1beta1` API 그룹이 `NamespaceDeletionDiscoveryFailure`를 일으킵니다. 해결 방법: 네임스페이스의 `spec.finalizers`를 지우고 `kubectl replace --raw "/api/v1/namespaces/<ns>/finalize" -f -`로 결과를 finalize 하위 리소스에 제출한 다음 `make destroy`를 다시 실행하세요. |

## 확인 명령

```bash
# EKS cluster status
aws eks describe-cluster --name <cluster-name> --query "cluster.status"

# Node health
kubectl get nodes -o wide

# ALB target registration and routes (default Envoy Gateway mode)
kubectl get targetgroupbinding -A
kubectl get httproute -n langsmith

# ALB Ingress or NGINX mode only
kubectl get ingress -n langsmith

# RDS status
aws rds describe-db-instances \
  --query "DBInstances[?DBInstanceIdentifier=='<db-id>'].DBInstanceStatus"

# ElastiCache status
aws elasticache describe-replication-groups \
  --query "ReplicationGroups[?ReplicationGroupId=='<group-id>'].Status"

# S3 access from a pod (via VPC endpoint). Run the pod as an annotated service
# account; other service accounts have no AWS credentials. The image entrypoint
# is already `aws`.
kubectl run s3-test --rm -it --image=amazon/aws-cli -n langsmith \
  --overrides='{"spec":{"serviceAccountName":"<annotated-service-account>"}}' -- \
  s3 ls s3://<bucket-name>
```
