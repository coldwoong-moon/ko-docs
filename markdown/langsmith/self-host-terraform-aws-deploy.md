<!-- 원문: https://docs.langchain.com/langsmith/self-host-terraform-aws-deploy | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Terraform으로 AWS에 LangSmith 배포하기

LangChain Terraform 모듈을 사용해 AWS EKS에 셀프 호스팅 LangSmith를 프로비저닝하는 전체 과정을 안내합니다.

공개 [Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/aws)로 AWS에 LangSmith를 배포합니다. 배포를 코드로 관리하면 AWS 콘솔을 일일이 클릭하는 대신 LangSmith 환경을 버전 관리하고, 검토하고, 여러 계정에서 재현할 수 있습니다.

설치는 두 단계로 진행됩니다.

1. **인프라**: Terraform이 VPC, EKS, RDS, ElastiCache, S3, ALB, IAM을 프로비저닝한 다음 클러스터 애드온을 부트스트랩합니다.
2. **애플리케이션**: Helm이 클러스터에 LangSmith 차트를 설치합니다.

기본 설치 후에는 플래그를 설정하고 다시 배포해 선택적 애드온을 활성화하세요.

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 25, 'rankSpacing': 30}}}%%
graph TB
    subgraph stage1["Set up infrastructure"]
        direction LR
        Start["source setup-env.sh<br/>secrets to SSM"]
        TF["make apply"]
        Infra["VPC · EKS · RDS<br/>ElastiCache · S3 · ALB<br/>IAM"]
        Bootstrap["k8s-bootstrap<br/>ESO · KEDA<br/>Envoy Gateway"]
        Start --> TF --> Infra -->|EKS ready| Bootstrap
    end
    subgraph stage2["Deploy the application"]
        direction LR
        Deploy["make init-values<br/>+ make deploy"]
        Helm["helm upgrade --install<br/>ESO syncs secrets"]
        Running["LangSmith running<br/>all pods healthy"]
        Deploy --> Helm --> Running
    end
    stage1 --> stage2

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33

    class Start trigger
    class TF,Bootstrap,Deploy,Helm process
    class Infra neutral
    class Running output

    style stage1 fill:none,stroke:#40668D,stroke-width:1px
    style stage2 fill:none,stroke:#40668D,stroke-width:1px
```

## 사전 준비 사항

### 필요한 도구

| 도구 | 버전 | 용도 |
|---|---|---|
| AWS CLI | v2 | 인증, AWS 리소스 조회, EKS kubeconfig 관리 |
| Terraform | 1.11 이상 | 인프라 모듈 실행 |
| `kubectl` | 1.34 이상 | EKS 클러스터 점검 |
| Helm | 3.12 이상 | LangSmith 차트 설치와 관리 |
| `eksctl` | 최신 | 선택 사항. kubeconfig와 디버깅에 유용 |

macOS에서 설치합니다.

```bash
brew install awscli kubectl helm eksctl
brew tap hashicorp/tap && brew install hashicorp/tap/terraform
```

각 도구가 `PATH`에 있는지 확인합니다.

```bash
aws --version
terraform version
kubectl version --client
helm version
```

Linux에서는 [AWS CLI 설치 안내](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html)를 따르고 나머지 도구는 배포판의 패키지 관리자를 사용하세요.

### 필요한 AWS IAM 권한

Terraform을 실행하는 IAM 사용자나 역할에는 `AdministratorAccess` 또는 `PowerUserAccess`와 `IAMFullAccess`가 필요합니다. 모듈이 IRSA용 IAM 역할과 정책을 만들기 때문에 `PowerUserAccess`만으로는 충분하지 않습니다. 범위를 좁힌 정책은 모듈의 [`PERMISSIONS.md`](https://github.com/langchain-ai/terraform/blob/main/modules/aws/PERMISSIONS.md)를 참고하세요.

!!! tip

    인증하고 `infra/terraform.tfvars`를 만든 후([복제와 구성](#clone-and-configure) 참고) `modules/aws/`에서 `make preflight`를 실행하세요. 이 읽기 전용 검사는 CLI 도구, `tfvars` 파일, 활성 자격 증명, 리전을 확인한 다음 모듈이 사용하는 각 AWS 서비스에 대한 읽기 접근을 점검합니다. 자격 증명으로 리소스를 만들 수 있는지도 테스트하려면 `make preflight ARGS="--create-test-resources"`를 실행하세요.

### 인증

CLI로 AWS 자격 증명을 구성합니다.

```bash
aws configure
```

또는 환경 변수를 내보냅니다.

```bash
export AWS_ACCESS_KEY_ID="..."
export AWS_SECRET_ACCESS_KEY="..."
export AWS_DEFAULT_REGION="us-west-2"
```

자격 증명이 동작하고 대상 리전이 계정에서 활성화되어 있는지 확인합니다.

```bash
aws sts get-caller-identity
aws ec2 describe-availability-zones --query 'AvailabilityZones[].ZoneName' --output table
```

### 라이선스 키와 도메인

- **LangSmith 라이선스 키.** 키를 요청하려면 [LangChain 영업팀에 문의](https://www.langchain.com/contact-sales)하세요. 설정 스크립트는 키를 `tfvars`가 아닌 AWS SSM Parameter Store에 저장합니다.
- **도메인(선택 사항).** 자체 호스트 이름으로 LangSmith를 제공하려면 `langsmith_domain`을 설정하세요. 도메인이 있고 `acm_certificate_arn`이 없으면 Terraform이 Route 53 호스팅 영역을 만들고, ACM 인증서를 요청하고, ALB 별칭 레코드를 만듭니다. 기존 호스팅 영역을 사용하려면 `dns_create_zone = false`와 `dns_existing_zone_id`를 설정하세요. 자체 인증서를 가져오려면 `acm_certificate_arn`을 설정하세요. ALB 호스트 이름으로 LangSmith에 접속하려면 `langsmith_domain`을 비워 두세요. 도메인 없이 일반 HTTP로 제공하려면 `tls_certificate_source = "none"`을 설정하세요. `acm_certificate_arn`은 도메인 없이도 동작하지만, `acm`은 `langsmith_domain`이 있어야 하므로 이후 `make preflight-post`가 TLS 검사에서 실패합니다.

### 클러스터 크기 조정 참고

두 가지 독립적인 설정이 용량을 제어합니다.

- **인프라 용량**은 infra 변수 `eks_managed_node_groups`, `postgres_instance_type`, `redis_instance_type`을 통해 인스턴스 유형과 노드 수를 직접 설정합니다. 모듈 기본값은 `m5.4xlarge` 노드 그룹 하나(최소 3, 최대 10), RDS용 `db.t3.large`, ElastiCache용 `cache.m6g.xlarge`입니다. `infra/terraform.tfvars.dev`, `terraform.tfvars.minimum`, `terraform.tfvars.production` 템플릿은 더 작거나 큰 값을 설정합니다.
- **`sizing_profile`**은 Helm 크기 조정 오버레이(파드 리소스 요청과 한도)를 선택합니다. `init-values.sh`와 `deploy.sh`가 이를 읽으며 Terraform은 읽지 않습니다.

배포하기 전에 대상 티어에 맞게 인프라 크기를 정하세요. 티어별 권장 사항은 [확장 안내](self-host-scale.md)를 참고하세요.

!!! note

    프로덕션 워크로드에서는 외부 [LangChain Managed ClickHouse](https://docs.langchain.com/langsmith/langsmith-managed-clickhouse) 또는 자체 관리형 외부 ClickHouse 클러스터를 프로비저닝할 계획도 세우세요. 클러스터 내 ClickHouse는 개발/POC 용도로만 지원됩니다.

## 빠른 시작

!!! tip

    `make` 타깃, 필수 변수, 일반적인 제약 조건을 간추린 요약은 [AWS 빠른 참조](self-host-terraform-aws-quick-reference.md)를 참고하세요.

처음부터 실행 중인 LangSmith 인스턴스까지 가장 빠르게 도달하려면 다음 명령을 순서대로 실행하세요.

```bash
# 1. Clone the public modules
git clone https://github.com/langchain-ai/terraform.git
cd terraform/modules/aws

# 2. Generate terraform.tfvars interactively (Enter accepts current values)
make quickstart

# 3. Load secrets into SSM Parameter Store
#    Must be sourced, not executed
source infra/scripts/setup-env.sh

# 4. Provision infrastructure
make init
make plan
make apply

# 5. Configure kubectl
source infra/scripts/set-kubeconfig.sh
kubectl get nodes

# 6. Deploy LangSmith with Helm
make init-values
make deploy

# 7. Confirm
kubectl get pods -n langsmith
kubectl get httproute -n langsmith
```

`make deploy`는 완료되면 LangSmith URL을 출력합니다.

인프라와 애플리케이션을 하나의 명령으로 이어서 실행하려면 먼저 같은 셸에서 `make quickstart`와 `source infra/scripts/setup-env.sh`를 실행한 다음 아래 명령을 실행하세요.

```bash
make quickdeploy          # interactive, prompts before terraform apply
make quickdeploy-auto     # non-interactive, auto-approves terraform
```

`make quickdeploy`는 먼저 `setup-env.sh` 내보내기가 로드되었고 `infra/terraform.tfvars`가 존재하는지 확인하며, 둘 중 하나라도 없으면 실행할 명령을 알려 주고 멈춥니다. `infra/.terraform/`이 없으면 `terraform init`을 실행한 다음, `terraform apply`를 실행하고, `set-kubeconfig.sh`를 소싱하고, `init-values`와 `deploy.sh`를 실행합니다. `terraform apply`가 실패하면 문제를 해결하고 `make quickdeploy`를 다시 실행하세요. 이후 단계가 실패하면 명령이 다시 시도할 `make` 타깃을 출력합니다.

다음 절에서는 각 단계를 자세히 다룹니다.

## 인프라 프로비저닝하기

Terraform은 다음 AWS 리소스를 프로비저닝합니다.

| 리소스 | 용도 |
|---|---|
| VPC + 서브넷 + NAT | 클러스터와 관리형 서비스를 위한 사설 네트워크 |
| EKS 클러스터 + 노드 그룹 | Kubernetes 컴퓨팅 |
| RDS PostgreSQL | LangSmith 운영 데이터 |
| ElastiCache Redis | 큐와 캐시 |
| S3 버킷 + VPC 엔드포인트 | 트레이스 페이로드 블롭 스토리지 |
| ALB + 리스너 | 진입점. `acm`을 사용하면 TLS를 종료 |
| IRSA 역할 + IAM 정책 | 서비스별 AWS 접근 |
| KEDA, External Secrets Operator, Envoy Gateway | 인프라와 함께 설치되는 부트스트랩 워크로드. Envoy Gateway가 기본 인그레스입니다. cert-manager는 Let's Encrypt에만 추가됩니다. |

애플리케이션 시크릿은 SSM Parameter Store에 있습니다. Terraform이 아니라 `setup-env.sh`가 시크릿을 기록하며, External Secrets Operator가 이를 클러스터에 동기화합니다.

### 복제와 구성

```bash
git clone https://github.com/langchain-ai/terraform.git
cd terraform/modules/aws
```

`main` 브랜치와 `v0.17.*` 릴리스 태그는 이 안내에서 설명하는 LangSmith Helm 차트 v17을 배포합니다.

!!! note

    차트 v16을 유지하려면 `git checkout release/0.16`을 실행하거나 `v0.16.*` 태그를 체크아웃하세요. 이 안내의 콜아웃은 차트 v16이 다른 부분을 표시합니다.

이후의 모든 명령은 `modules/aws/`에서 실행합니다. 전체 타깃 목록은 `make help`를 실행하세요.

대화형 마법사로 `terraform.tfvars`를 생성합니다.

```bash
make quickstart
```

마법사는 이름, 리전, 네트워킹, EKS 크기, 데이터 소스, TLS와 DNS, 인그레스, 선택적 애드온 플래그를 포함한 13개 섹션을 안내하고 `infra/terraform.tfvars`를 작성합니다. 파일이 이미 있으면 마법사는 기존 값을 미리 선택한 상태로 업데이트하거나, 새로 시작하거나, 취소할 수 있게 하며, 원본 파일을 먼저 백업합니다. 기존 보안 그룹 사용 변수(`*_existing_security_group_id`) 같은 일부 설정은 마법사에 없으므로 `terraform.tfvars`에서 직접 설정하세요. 마법사가 기존 파일을 업데이트하면 이처럼 직접 작성한 설정이 사라지므로 `infra/terraform.tfvars.backup`에서 복원하세요.

직접 편집하고 싶다면 예제를 복사하고 필수 필드를 채우세요.

```bash
cp infra/terraform.tfvars.example infra/terraform.tfvars
vi infra/terraform.tfvars
```

최소 필수 변수는 다음과 같습니다.

```hcl
name_prefix = "acme"
environment = "prod"
region      = "us-west-2"

eks_cluster_version = "1.34"
eks_managed_node_groups = {
  default = {
    name           = "node-group-default"
    instance_types = ["m5.4xlarge"]
    min_size       = 3
    max_size       = 10
  }
}

postgres_source = "external"
redis_source    = "external"

tls_certificate_source = "acm"
langsmith_domain       = "langsmith.example.com"
# dns_create_zone      = false                    # write records into a zone that already resolves
# dns_existing_zone_id = "<hosted-zone-id>"
# acm_certificate_arn  = "arn:aws:acm:us-west-2:<account-id>:certificate/<cert-id>"  # optional with a domain
```

!!! note

    도메인이 있고 `acm_certificate_arn`이 없으면 Terraform이 ACM 인증서를 요청하고, `make apply`는 DNS 검증이 성공할 때까지 기다립니다. `dns_create_zone = true`(기본값)이면 Terraform이 `langsmith_domain`용 새 호스팅 영역을 만들며, 상위 도메인에서 해당 영역의 NS 레코드를 위임한 후에만 검증이 성공합니다. 이미 확인되는 영역에서 검증하려면 `dns_create_zone = false`와 `dns_existing_zone_id`를 설정하세요. 위임이 준비되기 전에 배포하려면 [자동 프로비저닝된 DNS](self-host-terraform-aws-architecture.md#auto-provisioned-dns)의 단계적 배포 패턴을 따르세요.

모든 입력 변수는 [AWS 변수 레퍼런스](self-host-terraform-aws-variables.md)를 참고하세요.

!!! tip

    적용하기 전에 원격 상태 백엔드를 구성하세요. `infra/backend.tf.example`을 `infra/backend.tf`로 복사하고 S3 버킷, 키, 리전, DynamoDB 잠금 테이블을 설정하세요. 백엔드가 없으면 Terraform은 상태를 로컬에 보관합니다.

### SSM Parameter Store에 시크릿 로드하기

```bash
source infra/scripts/setup-env.sh
```

스크립트는 `terraform.tfvars`를 읽고, SSM 경로 `/langsmith/{name_prefix}-{environment}/`를 도출한 다음, 각 시크릿에 대해 내보낸 값을 재사용하거나, 기존 SSM 매개변수를 읽거나, 자동 생성하거나, 입력을 요청합니다. 대화형으로 라이선스 키, 관리자 비밀번호, 관리자 이메일 세 가지 값을 제공합니다. `make`는 환경 변수를 부모 셸로 내보낼 수 없으므로 스크립트는 실행하지 말고 소싱해야 합니다.

스크립트는 다음 SSM 매개변수를 관리합니다.

| SSM 키 | 설정 방법 | 참고 |
|---|---|---|
| `postgres-password` | 자동 생성(`openssl rand -hex 32`) | RDS 마스터 비밀번호 |
| `redis-auth-token` | 자동 생성(hex) | ElastiCache 인증 토큰 |
| `sandbox-juicefs-redis-auth-token` | 자동 생성(hex) | `enable_sandboxes = true`일 때만 |
| `langsmith-api-key-salt` | 자동 생성(`openssl rand -base64 32`) | 절대 교체하지 마세요. 모든 API 키가 동작하지 않게 됩니다 |
| `langsmith-jwt-secret` | 자동 생성(`openssl rand -base64 32`) | 절대 교체하지 마세요. 모든 세션이 무효화됩니다 |
| `sandbox-callback-signing-jwk` | 자동 생성된 Ed25519 키 | `enable_sandboxes = true`일 때만 |
| `langsmith-license-key` | 프롬프트 | [LangChain 영업팀](https://www.langchain.com/contact-sales)에서 제공 |
| `langsmith-admin-password` | 프롬프트 | 소문자, 대문자, 기호를 포함해 12자 이상 |
| `langsmith-admin-email` | 프롬프트 | 최초 조직 관리자 |
| `deployments-encryption-key` | 자동 생성된 Fernet 키 | Agent Server 호스팅 애드온 |
| `agent-builder-encryption-key` | 자동 생성된 Fernet 키 | Fleet에서 사용. 이름은 명칭 변경 이전의 것입니다 |
| `insights-encryption-key` | 자동 생성된 Fernet 키 | Insights 애드온 |
| `polly-encryption-key` | 자동 생성된 Fernet 키 | [Engine chat](https://docs.langchain.com/langsmith/ask-engine)(이전 명칭 LangSmith Chat 및 Polly) 애드온 |

나중에 `enable_sandboxes`를 켜는 경우 `make apply` 전에 `setup-env.sh`를 다시 소싱해 샌드박스 시크릿을 만드세요.

시크릿이 존재하고 `TF_VAR_*` 환경 변수가 내보내졌는지 확인합니다.

```bash
make secrets
```

### 적용하기

```bash
make init
make plan
make apply
```

`make plan`은 제안된 차이를 보여줍니다. 적용하기 전에 출력을 검토하세요. `make apply`는 모든 모듈에 대해 단일 `terraform apply`를 실행하며, Terraform이 의존성에 따라 리소스 순서를 정합니다. 확인 프롬프트를 건너뛰려면 `ARGS="-auto-approve"`를 전달하세요.

### kubectl 구성하기

```bash
source infra/scripts/set-kubeconfig.sh
kubectl get nodes
kubectl get pods -A
```

`set-kubeconfig.sh`는 전용 `~/.kube/langsmith-<cluster>` 파일을 작성하고 `KUBECONFIG`를 내보내므로 `~/.kube/config`를 건드리지 않습니다. `make kubeconfig`는 이 명령을 출력하기만 합니다.

모든 노드가 `Ready`로 표시되어야 합니다. 핵심 애드온은 `Running`이어야 합니다. `kube-system`의 CoreDNS, kube-proxy, VPC CNI, `keda`의 KEDA, `external-secrets`의 External Secrets Operator, `envoy-gateway-system`의 Envoy Gateway가 이에 해당합니다. cert-manager는 `tls_certificate_source = "letsencrypt"` 또는 `create_cert_manager_irsa = true`일 때만 실행됩니다.

## LangSmith 배포하기

```bash
make init-values
make deploy
```

`make init-values`는 `terraform.tfvars`에서 `sizing_profile`과 `enable_*` 플래그를 읽고, Terraform 출력으로 `helm/values/langsmith-values-overrides.yaml`을 작성하고, `helm/values/examples/`에서 일치하는 값 파일을 `helm/values/`로 복사합니다. 관리자 이메일은 기존 재정의 파일의 값을 재사용하거나, `LANGSMITH_ADMIN_EMAIL`(`setup-env.sh`가 설정)에서 가져오거나, 입력을 요청합니다. 다시 실행하면 Terraform 출력을 새로 고치고 애드온 값 파일은 없을 때만 복사하므로 기존 파일에 대한 편집 내용이 유지됩니다.

`make deploy`는 `helm/scripts/deploy.sh`를 실행하며, 이 스크립트는 다음을 수행합니다.

1. 차트 버전을 확인하고 v17 계열인지 확인합니다.
2. `aws eks update-kubeconfig`로 kubeconfig를 새로 고칩니다.
3. 사전 점검(AWS 자격 증명, 클러스터 연결 가능 여부, `langchain` Helm 저장소)을 실행합니다.
4. 클러스터가 SSM에서 직접 시크릿을 읽도록 External Secrets Operator의 `ClusterSecretStore`와 `ExternalSecret`을 적용합니다.
5. 계층화된 값 파일로 `helm upgrade --install`을 실행하고 핵심 파드를 기다립니다.
6. `langsmith_domain`이 설정되지 않았고 로드 밸런서 호스트 이름이 바뀐 경우 한 번 더 업그레이드한 다음 LangSmith URL을 출력합니다.

### 차트 버전 고정하기

`deploy.sh`는 기본적으로 LangSmith Helm 차트 v17 계열(`~0.17.0`)의 최신 패치를 설치합니다. 정확한 패치를 고정하려면 `terraform.tfvars`에서 `langsmith_helm_chart_version = "0.17.x"`를 설정하거나 `CHART_VERSION=0.17.x make deploy`를 실행하세요. 환경 변수가 `tfvars` 설정보다 우선합니다. `deploy.sh`는 v17 계열이 아닌 버전을 거부하고, Terraform 유효성 검사는 plan 시점에 해당 계열이 아닌 `langsmith_helm_chart_version`을 거부합니다. `deploy.sh`는 차트 v15 키(`config.insights`, `config.polly`, `backend.agentBootstrap`)를 아직 사용하는 값 파일도 거부합니다.

!!! note

    차트 v16에서는 `v0.16.*` 모듈 릴리스나 `release/0.16` 브랜치를 사용하세요. 해당 릴리스는 `~0.16.0`을 고정하며 `0.16.x` 버전만 허용합니다. 기존 차트 v16 배포를 v17로 옮기려면 [차트 v16에서 v17로 업그레이드하기](#upgrade-from-chart-v16-to-v17)를 따르세요.

### 확인하기

```bash
kubectl get pods -n langsmith
kubectl get httproute -n langsmith
```

모든 파드가 `Running`이면 `make deploy`가 출력한 URL을 여세요. `langsmith_domain`이 설정된 경우 그 도메인을, 그렇지 않으면 ALB 호스트 이름을 사용합니다. 모든 계층의 요약과 다음에 실행할 단계를 보려면 언제든지 `make status`를 실행하세요.

### 차트 v16에서 v17로 업그레이드하기

!!! warning

    차트 v17에서 v16으로의 다운그레이드는 지원되지 않습니다. 업그레이드하기 전에 데이터베이스를 백업하세요.

`enable_sandboxes = false`이고 `enable_smithdb = false`인 배포는 차트 고정 버전만 옮기면 됩니다. 샌드박스와 SmithDB에는 아래의 추가 단계가 필요합니다. 모듈은 Engine 값을 설정하지 않으므로, 자체 값 재정의에서 Engine을 활성화했다면 [v16에서 v17로 업그레이드하기](self-host-upgrades.md#upgrade-from-v16-to-v17)의 Engine 변경 사항도 적용하세요.

1. `v0.17.*` 태그를 체크아웃하거나 `main`을 풀하세요.
1. `terraform.tfvars`가 `langsmith_helm_chart_version`을 `0.16.x` 패치로 고정하고 있다면 이를 지우거나 `0.17.x` 패치로 설정하고, 셸에서 이 변수를 설정하고 있다면 `unset CHART_VERSION`을 실행하세요. Terraform 유효성 검사는 plan 시점에 `0.16.x` 고정을 거부하고, `deploy.sh`는 `CHART_VERSION`의 `0.16.x` 값을 거부합니다.
1. `make apply`를 실행하세요. 모듈 릴리스 `v0.16.83` 이상에서는 v17 모듈이 AWS 리소스를 변경하지 않으므로 Terraform이 인프라 변경 사항이 없다고 보고합니다. 그보다 이전의 `v0.16.*` 릴리스에서는 적용하기 전에 `make plan`을 검토하세요.
1. `make init-values`를 실행하세요. `langsmith-values-overrides.yaml`을 차트 v17 샌드박스 스키마로 다시 작성합니다.
1. `enable_smithdb = true`이면 `make init-values`가 덮어쓰지 않는 값 파일의 SmithDB 키를 업데이트하세요. 차트 v17은 이전 키를 렌더링하지 못합니다.

    - `helm/values/langsmith-values-smithdb.yaml`에서 `smithdb.migration.deployment`의 이름을 `smithdb.migration.job`으로 바꾸세요.
    - `helm/values/langsmith-values-sizing-*.yaml`에서 `smithdb.query.autoscaling.*`, `smithdb.ingestion.autoscaling.*`, `smithdb.compactionWorker.autoscaling.*`를 `autoscaling.hpa.*` 아래로 옮기세요. `langsmith-values-sizing-production-large.yaml`에서는 `local-ssd-storage` 볼륨의 이름을 `cache`로 바꾸세요.

    이 파일을 사용자 지정하지 않았다면 대신 파일을 삭제하고 `make init-values`를 다시 실행해 v17 버전을 복사하세요. 이 키와 관련된 차트 변경 사항은 [캐시 스토리지](https://docs.langchain.com/langsmith/self-host-smithdb-infrastructure#cache-storage)를 참고하세요.

    `production-large` 크기 조정 파일만 `cache` 볼륨을 정의합니다. `dev`, `minimum`, `production` 프로필에서 차트 v17은 각 SmithDB 캐시에 `smithdb.cache.storageClassName`의 파드별 PVC를 제공하며, 이 값이 설정되지 않은 경우 클러스터 기본 StorageClass의 PVC를 제공합니다. 차트 v16에서는 각 캐시가 `emptyDir`이었습니다. 캐시 위치를 선택하려면 `smithdb.cache.storageClassName`을 설정하거나, 디스크를 사용하는 각 SmithDB 구성 요소에 `cache`라는 볼륨을 정의하세요.

1. `make deploy`를 실행하세요. 차트 v16에서 샌드박스가 실행 중이면 첫 실행이 `namespace langsmith still mounts sandbox volumes through the chart 0.16 JuiceFS CSI driver` 메시지와 함께 멈추고 이전 볼륨을 드레인하는 명령을 출력합니다. 해당 명령을 실행하고 `juicefs-csi-*` 파드만 남을 때까지 기다린 다음 `make deploy`를 다시 실행하세요. 드레인하는 동안 실행 중인 샌드박스는 중지됩니다. 데이터는 S3와 Redis에 남아 있으며 차트 v17이 같은 JuiceFS 볼륨을 마운트합니다.
1. 샌드박스 전환을 확인하세요.

    ```bash
    kubectl get jobs -n langsmith -l app.kubernetes.io/component=juicefs-format
    kubectl rollout status deployment -n langsmith -l app=sandbox-host --timeout=10m
    kubectl get daemonset,statefulset -n langsmith | grep juicefs-csi   # expect no output
    ```

v17의 모든 차트 변경 사항은 [v16에서 v17로 업그레이드하기](self-host-upgrades.md#upgrade-from-v16-to-v17)와 Terraform 저장소의 [`MIGRATION-0.16-to-0.17.md`](https://github.com/langchain-ai/terraform/blob/release/0.17/MIGRATION-0.16-to-0.17.md) 안내를 참고하세요.

## 애드온 활성화하기

각 애드온은 `infra/terraform.tfvars`의 플래그로 제어됩니다. 플래그를 설정하고, `make apply`를 실행하고, `make init-values`를 다시 실행해 일치하는 값 파일을 복사한 다음 `make deploy`를 다시 실행하세요. Terraform이 프로비저닝하는 애드온에는 `make apply`가 필요합니다. 외부 스토리지를 사용하는 Fleet(기본값), 외부 스토리지를 사용하는 Engine chat 또는 Insights, 샌드박스, SmithDB가 이에 해당합니다. 샌드박스와 SmithDB는 AWS 리소스를 만듭니다. 외부 스토리지는 기존 RDS 인스턴스에 데이터베이스를 만들고 해당하는 Kubernetes 시크릿을 만듭니다. 나머지에 대해서는 `make apply`가 아무것도 변경하지 않습니다.

```hcl
enable_deployments     = true            # Agent Server hosting (listener, operator, host-backend)
enable_fleet           = true            # Fleet (formerly Agent Builder)
fleet_storage          = "external"      # default; "in-cluster" uses chart StatefulSets
enable_polly           = true            # Engine chat (formerly LangSmith Chat and Polly)
polly_storage          = "in-cluster"    # default; "external" uses RDS and ElastiCache
enable_insights        = true            # AI-powered trace analysis
insights_storage       = "in-cluster"    # default; "external" uses RDS and ElastiCache
enable_sandboxes       = false           # LangSmith Sandboxes
enable_smithdb         = false           # SmithDB
enable_usage_telemetry = false           # Extended usage telemetry
```

```bash
make apply
make init-values
make deploy
```

`enable_agent_builder`는 차트 v16에서 제거되었습니다. `true`로 설정하면 `terraform plan`에서 유효성 검사에 실패하므로 기존 `tfvars` 파일에서 삭제하고 `enable_fleet`을 사용하세요. `enable_standalone_polly`와 `enable_standalone_insights`는 외부 스토리지로 애드온을 활성화하는 레거시 단축 설정으로 남아 있습니다(`enable_polly = true`와 `polly_storage = "external"`, Insights도 동일).

에이전트 배포에 대한 자세한 내용은 [Agent Server 호스팅](enable-self-hosted-agent-server.md)을 참고하세요.

### Fleet

!!! note

    Fleet은 이전에 Agent Builder라고 불리던 기능의 현재 형태입니다. LangSmith Helm 차트 v15 이상과 라이선스의 Fleet 권한이 필요합니다.

`enable_fleet = true`로 Fleet을 활성화하세요. Fleet은 필요한 host-backend를 설치하므로 `enable_deployments`는 선택 사항입니다.

`fleet_storage = "external"`(기본값)이면 Fleet에 외부 Postgres와 Redis가 필요합니다(`postgres_source = "external"` 및 `redis_source = "external"`). Terraform은 RDS에 전용 `langsmith_fleet` 데이터베이스를 만들고 `langsmith-fleet-postgres`와 `langsmith-fleet-redis` 시크릿을 기존 RDS와 ElastiCache 인스턴스에 연결합니다. 대신 차트의 PostgreSQL과 Redis StatefulSet을 사용하려면 `fleet_storage = "in-cluster"`를 설정하세요.

Fleet은 `agent-builder-encryption-key` SSM 매개변수를 재사용하므로 Agent Builder에서 마이그레이션하는 배포는 같은 키와 데이터를 유지합니다.

<a id="langsmith-chat-and-insights"></a>

<a id="ask-engine-and-insights"></a>

### Engine chat과 Insights

`enable_polly`는 Engine chat(이전 명칭 LangSmith Chat 및 Polly)을 켜고, `enable_insights`는 Insights를 켭니다. 둘 다 `enable_deployments`가 필요하지 않습니다. 둘 다 기본적으로 클러스터 내 스토리지를 사용합니다. 공유 RDS와 ElastiCache 인스턴스의 전용 데이터베이스를 사용하려면 `polly_storage = "external"` 또는 `insights_storage = "external"`을 설정하세요. 이때 `postgres_source = "external"`과 `redis_source = "external"`이 필요합니다. 각 애드온에는 라이선스의 해당 권한이 필요합니다.

### 샌드박스

`enable_sandboxes = true`는 KVM을 지원하는 베어메탈 x86_64 인스턴스(기본값 `m5d.metal`)의 샌드박스 호스트 노드 그룹과 JuiceFS 메타데이터용 전용 ElastiCache 인스턴스를 추가합니다. 샌드박스에는 LangSmith Helm 차트 v16 이상이 필요합니다.

`sandbox-host`는 JuiceFS를 직접 마운트하고, `juicefs-format` Job이 볼륨을 포맷합니다. `make init-values`는 `juicefs-csi-config` Secret을 가리키는 `sandboxes.juicefs.existingSecretName`을 작성하고, sandbox-host 노드에 로컬 NVMe 캐시가 있으면 `sandboxes.juicefs.hostMount.cacheDirs`를 해당 경로로 설정하며, IRSA 역할 어노테이션을 `sandboxes.sandboxHost.serviceAccount`에 추가합니다.

!!! note

    차트 v16에서는 대신 차트가 JuiceFS CSI 드라이버를 번들로 제공합니다. `v0.16.*` 모듈 릴리스의 `make init-values`는 `sandboxes.juicefs.csi.existingSecretName`을 작성하고 IRSA 역할 어노테이션을 `sandboxes.juicefs.csi.node.serviceAccount`에 추가합니다. `juicefs-csi-config` Secret은 두 계열에서 동일합니다.

기존 배포에서 샌드박스를 활성화하려면 다음과 같이 하세요.

```bash
# After setting enable_sandboxes = true in infra/terraform.tfvars
source infra/scripts/setup-env.sh
make apply
make init-values
make deploy
```

`setup-env.sh`를 다시 소싱하면 JuiceFS Redis 인증 토큰과 샌드박스 콜백 서명 키가 만들어집니다. `sandbox_*` 변수는 노드 수, 인스턴스 유형, JuiceFS 설정을 제어합니다. [변수 레퍼런스](self-host-terraform-aws-variables.md#sandboxes)를 참고하세요.

### SmithDB

`enable_smithdb = true`는 SmithDB 의존성인 메타스토어 PostgreSQL 인스턴스, S3 버킷, IRSA 역할, 로컬 NVMe 인스턴스의 Karpenter 노드 풀을 프로비저닝합니다. 그런 다음 `make init-values`가 `langsmith-values-smithdb.yaml`과 `langsmith-values-smithdb-overrides.yaml`을 작성하며, 둘 중 하나라도 없으면 `make deploy`가 멈춥니다.

서비스가 정상 상태가 된 후 세 가지 게이트가 트래픽을 SmithDB로 옮깁니다.

- `smithdb_ingestion_enabled`는 새 쓰기를 SmithDB로 라우팅합니다.
- `smithdb_migration_enabled`는 과거 ClickHouse 데이터를 마이그레이션합니다. 수집이 필요합니다.
- `smithdb_query_enabled`는 SmithDB에서 쿼리를 제공합니다. 수집이 필요합니다.

세 가지 모두 `enable_smithdb = true`가 필요합니다. [Karpenter 호환성 매트릭스](https://karpenter.sh/docs/upgrading/compatibility/)에 따라 `smithdb_karpenter_chart_version`(기본값 `1.6.3`)을 `eks_cluster_version`과 호환되게 유지하세요. 전체 목록은 [변수 레퍼런스](self-host-terraform-aws-variables.md#smithdb)를 참고하세요.

## 선택 사항: 배스천이 있는 비공개 EKS 클러스터

완전히 비공개인 EKS API 엔드포인트를 실행해야 하는 배포를 위해 모듈은 배스천 호스트 패턴을 제공합니다.

1. 먼저 배스천을 만들 수 있도록 `create_bastion = true`와 `enable_public_eks_cluster = true`로 워크스테이션에서 실행하세요.
2. 초기 배포 후 `enable_public_eks_cluster = false`를 설정하고 다시 적용하세요. EKS API 엔드포인트가 비공개 전용이 됩니다.
3. 이후의 모든 Terraform 작업은 배스천에서 이루어집니다. SSM으로 접속하고, 저장소를 복제하고, `terraform.tfvars`와 SSM 시크릿을 복사한 다음 그곳에서 배포를 실행하세요.

```hcl
enable_public_eks_cluster = false
create_bastion            = true

# Optional SSH access (SSM is the default and requires no key):
# bastion_key_name          = "my-keypair"
# bastion_enable_ssh        = true
# bastion_ssh_allowed_cidrs = ["203.0.113.0/24"]
```

SSM Session Manager로 연결합니다.

```bash
make tf ARGS="output bastion_ssm_command"
aws ssm start-session --target <instance-id> --region us-west-2
```

!!! note

    배스천은 공인 IP 없이 프라이빗 서브넷에서 실행되며 NAT 게이트웨이를 통해 SSM에 연결합니다. `bastion_enable_ssh = true`를 설정하면 공인 IP가 있는 퍼블릭 서브넷으로 이동합니다. 자체 보안 그룹을 연결하려면 `bastion_existing_security_group_id`를 설정하세요. 배스천에는 `kubectl`, `helm`, `terraform`, `git`, `jq`가 미리 설치되어 있고 EKS 클러스터용 kubeconfig가 이미 구성되어 있습니다. 워크스테이션에 AWS CLI용 [Session Manager 플러그인](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-working-with-install-plugin.html)을 설치하세요.

## 인그레스, DNS, TLS

ALB는 항상 진입점입니다. `acm`을 사용하면 ALB가 TLS를 종료합니다. 그 뒤에서는 [Envoy Gateway](https://gateway.envoyproxy.io/)가 기본 인그레스입니다. ALB가 TargetGroupBinding을 통해 Envoy 파드로 전달하고, LangSmith 차트는 `Ingress` 대신 `HTTPRoute` 리소스를 만듭니다.

| `terraform.tfvars`의 설정 | 인그레스 |
|---|---|
| 플래그를 설정하지 않음 | ALB 뒤의 Envoy Gateway(기본값) |
| `enable_envoy_gateway = false` | AWS Load Balancer Controller가 만드는 ALB Ingress |
| `enable_istio_gateway = true` | ALB 뒤의 Istio 게이트웨이 |
| `enable_nginx_ingress = true` | ALB 뒤의 NGINX 인그레스 컨트롤러(레거시) |

Terraform은 이 중 둘 이상을 켜는 구성을 거부합니다.

ALB Ingress 모드에서는 AWS Load Balancer Controller가 자체 ALB를 만들고 Terraform ALB는 사용되지 않습니다. Terraform이 `langsmith_domain`용으로 만드는 Route 53 별칭 레코드는 여전히 Terraform ALB를 가리키므로, 대신 도메인이 Ingress 호스트 이름을 가리키게 하세요(`kubectl get ingress -n langsmith`).

!!! warning

    Envoy Gateway가 기본값이 되기 전에 만들어졌고 게이트웨이 플래그를 설정하지 않은 배포는 다음 `make apply`에서 Envoy Gateway로 전환됩니다. ALB Ingress를 유지하려면 적용하기 전에 `enable_envoy_gateway = false`를 설정하세요.

`tls_certificate_source`는 인증서를 선택합니다.

- `acm`(기본값): ALB의 ACM 인증서로, Terraform이 `langsmith_domain`용으로 만들거나 `acm_certificate_arn`으로 제공합니다. 모든 인그레스 옵션에서 동작합니다.
- `letsencrypt`: Let's Encrypt를 사용하는 cert-manager로, ALB Ingress 클래스를 통해 HTTP-01 챌린지를 해결합니다. ALB Ingress 모드(`enable_envoy_gateway = false`)에서만 동작합니다. `letsencrypt_email`이 필요합니다.
- `none`: 인증서 없는 일반 HTTP입니다.

Istio에 필요한 Route 53 기반 Let's Encrypt DNS-01을 사용하려면 `create_cert_manager_irsa = true`, `cert_manager_hosted_zone_id`, `letsencrypt_email`을 설정하세요. `langsmith_domain`이 설정되어 있으면 Terraform이 DNS-01 발급자를 만듭니다. `create_cert_manager_irsa`와 `tls_certificate_source = "letsencrypt"`는 함께 사용할 수 없습니다.

`langsmith_domain`이 설정되고 `acm_certificate_arn`이 비어 있으면 `make apply`가 ACM 인증서와 Route 53 별칭 레코드를 만듭니다. `make tls`는 Terraform 외부에서 같은 작업을 수행합니다. 인증서를 요청해 DNS로 검증하고, 별칭 레코드를 작성하고, 인증서 ARN을 `terraform.tfvars`에 기록합니다.

!!! warning

    `make apply`가 `langsmith_domain`의 인증서와 별칭을 만든 후에는 `make tls`를 실행하지 마세요. `make tls`가 기록하는 ARN은 Terraform DNS 모듈을 끄므로, 다음 `make apply`가 Terraform 인증서와 별칭 레코드를 삭제하고, Terraform이 호스팅 영역을 만들었다면(`dns_create_zone = true`) 그 영역도 삭제합니다.

### 분리된 데이터 플레인 네임스페이스

Envoy Gateway는 자체 네임스페이스에서 실행되는 `langgraph-dataplane` 차트로의 라우팅을 지원합니다. 데이터 플레인 네임스페이스마다 RBAC 매니페스트를 한 번 적용하세요.

```bash
kubectl apply -f helm/values/examples/dataplane-rbac.yaml
```

매니페스트는 `langsmith-agents` 네임스페이스를 대상으로 합니다. 다른 네임스페이스를 사용하려면 편집하세요. 이 매니페스트는 `langsmith-host-backend` ServiceAccount에 데이터 플레인 네임스페이스의 파드, 파드 로그, 배포, ReplicaSet에 대한 읽기 접근을 부여합니다. 이것이 없으면 에이전트 실행 로그가 LangSmith UI로 스트리밍되지 않습니다.

## 다음 단계

- [AWS 변수](self-host-terraform-aws-variables.md)와 [빠른 참조](self-host-terraform-aws-quick-reference.md)를 참고하세요.
- 플랫폼 계층, IRSA, 모듈 의존성은 [AWS 아키텍처](self-host-terraform-aws-architecture.md)를 검토하세요.
- 문제가 생기면 [AWS 문제 해결 안내](self-host-terraform-aws-troubleshooting.md)를 확인하세요.
- [Agent Server 호스팅](enable-self-hosted-agent-server.md)으로 UI에서 에이전트 배포를 활성화하세요.
