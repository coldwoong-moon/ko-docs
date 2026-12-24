<!-- 원문: https://docs.langchain.com/langsmith/self-host-terraform-gcp-deploy | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Terraform으로 GCP에 LangSmith 배포하기

LangChain Terraform 모듈을 사용해 GCP GKE에 셀프 호스팅 LangSmith를 프로비저닝하는 전체 과정을 안내합니다.

공개 [Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/gcp)로 GCP에 LangSmith를 배포합니다. 배포를 코드로 관리하면 Google Cloud 콘솔을 일일이 클릭하는 대신 LangSmith 환경을 버전 관리하고, 검토하고, 여러 프로젝트에서 재현할 수 있습니다.

설치는 두 단계로 진행됩니다.

1. **인프라**: Terraform이 VPC, GKE, Cloud SQL, Memorystore, GCS, Workload Identity를 프로비저닝합니다.
2. **애플리케이션**: 배포 스크립트 또는 `helm`으로 직접 설치하는 LangSmith Helm 차트입니다.

기본 설치 후에는 플래그를 설정하고 다시 배포해 선택적 애드온을 활성화하세요.

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 25, 'rankSpacing': 30}}}%%
graph TB
    subgraph stage1["Set up infrastructure"]
        direction LR
        Start["source setup-env.sh<br/>secrets to Secret Manager"]
        TF["terraform apply"]
        Infra["VPC · GKE · Cloud SQL<br/>Memorystore · GCS<br/>Workload Identity"]
        Bootstrap["Bootstrap workloads<br/>cert-manager · KEDA<br/>Envoy Gateway"]
        Start --> TF --> Infra -->|GKE ready| Bootstrap
    end
    subgraph stage2["Deploy the application"]
        direction LR
        Deploy["make init-values<br/>make deploy"]
        DNS["Point DNS A record<br/>at Gateway IP"]
        Cert["cert-manager issues<br/>Let's Encrypt cert"]
        Running["LangSmith running<br/>all pods healthy"]
        Deploy --> DNS --> Cert --> Running
    end
    stage1 --> stage2

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33

    class Start,DNS trigger
    class TF,Bootstrap,Deploy,Cert process
    class Infra neutral
    class Running output

    style stage1 fill:none,stroke:#40668D,stroke-width:1px
    style stage2 fill:none,stroke:#40668D,stroke-width:1px
```

DNS와 인증서 단계는 `tls_certificate_source = "letsencrypt"`로 도메인을 설정한 경우에 적용됩니다. `tls_certificate_source = "none"`이고 `langsmith_domain = ""`이면 LangSmith는 Gateway IP에서 HTTP를 제공합니다.

## 사전 준비 사항

### 필요한 도구

| 도구 | 버전 | 용도 |
|---|---|---|
| Google Cloud SDK(`gcloud`) | 450 | 인증, GCP 리소스 조회, GKE 자격 증명 관리 |
| Terraform | 1.11 | 인프라 모듈 실행 |
| `kubectl` | 1.28 | GKE 클러스터 점검 |
| Helm | 3.12 | LangSmith 차트 설치와 관리 |

macOS에서 설치합니다.

```bash
brew install --cask google-cloud-sdk
brew install kubectl helm
brew tap hashicorp/tap && brew install hashicorp/tap/terraform

gcloud version
terraform version
kubectl version --client
helm version
```

### 필요한 GCP API

Terraform은 첫 적용에서 이를 자동으로 활성화하지만, Terraform이 나머지를 활성화할 수 있으려면 `cloudresourcemanager.googleapis.com`을 먼저 활성화해야 합니다. 첫 실행을 빠르게 하려면 모두 수동으로 활성화하세요.

```bash
gcloud services enable \
  container.googleapis.com \
  compute.googleapis.com \
  sqladmin.googleapis.com \
  redis.googleapis.com \
  storage.googleapis.com \
  iam.googleapis.com \
  secretmanager.googleapis.com \
  certificatemanager.googleapis.com \
  servicenetworking.googleapis.com \
  cloudresourcemanager.googleapis.com \
  logging.googleapis.com \
  monitoring.googleapis.com \
  --project <your-project-id>
```

### 필요한 IAM 역할

Terraform을 실행하는 주체에는 대상 프로젝트에서 다음 역할이 필요합니다. 초기 배포가 안정된 후 최소 권한으로 줄이세요.

| 역할 | 용도 |
|---|---|
| `roles/container.admin` | GKE 클러스터 생성과 관리 |
| `roles/compute.networkAdmin` | VPC, 서브넷, 방화벽 규칙 생성 |
| `roles/iam.serviceAccountAdmin` | Workload Identity용 서비스 계정 생성 |
| `roles/cloudsql.admin` | Cloud SQL 인스턴스 생성과 관리 |
| `roles/redis.admin` | Memorystore Redis 생성과 관리 |
| `roles/storage.admin` | GCS 버킷과 수명 주기 정책 생성 |
| `roles/resourcemanager.projectIamAdmin` | 프로비저닝 중 IAM 바인딩 부여 |
| `roles/servicenetworking.networksAdmin` | 비공개 서비스 연결 생성(Cloud SQL과 Redis에 필요) |
| `roles/compute.securityAdmin` | 방화벽 규칙과 SSL 인증서 생성 |
| `roles/iam.serviceAccountUser` | GKE 노드에 서비스 계정 연결 |
| `roles/serviceusage.serviceUsageAdmin` | 필요한 GCP API 활성화 |

`setup-env.sh`와 선택적 `secrets` 모듈이 Secret Manager에 쓸 수 있도록 `roles/secretmanager.admin`을 추가하고, `enable_dns_module = true`이면 `roles/dns.admin`을, `smithdb_bucket_kms_key`가 설정된 경우 해당 키에 `roles/cloudkms.admin`을 추가하세요. 모듈의 [PERMISSIONS.md](https://github.com/langchain-ai/terraform/blob/main/modules/gcp/PERMISSIONS.md)에 전체 목록이 있습니다.

### 인증

```bash
gcloud auth login
gcloud config set project <your-project-id>
gcloud auth application-default login
```

LangSmith 라이선스 키도 필요합니다([영업팀에 문의](https://www.langchain.com/contact-sales)). HTTPS를 사용하려면 DNS를 제어할 수 있는 도메인이나 하위 도메인도 필요합니다.

## 빠른 시작

!!! tip

    `make` 타깃, 필수 변수, 일반적인 제약 조건을 간추린 요약은 [GCP 빠른 참조](self-host-terraform-gcp-quick-reference.md)를 참고하세요.

처음부터 실행 중인 LangSmith 인스턴스까지 가장 빠르게 도달하려면 다음 명령을 순서대로 실행하세요. 이 명령은 Helm 차트 0.17을 배포합니다. 차트 0.16을 배포하려면 [복제와 구성](#clone-and-configure)을 참고하세요.

```bash
# 1. Clone the public modules
git clone https://github.com/langchain-ai/terraform.git
cd terraform/modules/gcp

# 2. Generate terraform.tfvars interactively (Enter accepts current values)
make quickstart

# 3. Load secrets into Secret Manager
#    Must be sourced, not executed
source infra/scripts/setup-env.sh
export LANGSMITH_ADMIN_EMAIL="<your-admin-email>"

# 4. Validate environment
make preflight

# 5. Provision infrastructure (~25 to 35 min)
make init
make plan
make apply

# 6. Configure kubectl
make kubeconfig
kubectl get nodes

# 7. Deploy LangSmith via Helm (~8 to 12 min)
make init-values
make deploy

# 8. Get the Gateway IP for DNS
kubectl get gateway -n envoy-gateway-system \
  -o jsonpath='{.items[0].status.addresses[0].value}'
```

다음 절에서는 각 단계를 자세히 다룹니다.

## 인프라 프로비저닝하기

Terraform은 다음 GCP 리소스를 프로비저닝합니다.

| 리소스 | 용도 |
|---|---|
| VPC + 서브넷 + Cloud NAT | 클러스터와 관리형 서비스를 위한 사설 네트워크 |
| 비공개 서비스 연결 | Cloud SQL과 Memorystore 비공개 IP용 VPC 피어링 |
| GKE 클러스터(Standard 또는 Autopilot) | Kubernetes 컴퓨팅, Workload Identity 활성화 |
| Cloud SQL PostgreSQL | LangSmith 운영 데이터, HA 대기 인스턴스, 비공개 IP |
| Memorystore Redis | 큐와 캐시, STANDARD_HA 티어, 비공개 IP |
| GCS 버킷 | 트레이스 페이로드 블롭 스토리지, 수명 주기 규칙 |
| Workload Identity 서비스 계정 | 정적 키 없는 파드별 GCP 접근 |
| cert-manager, KEDA, Envoy Gateway | 인프라와 함께 설치되는 부트스트랩 워크로드 |

### 복제와 구성

```bash
git clone https://github.com/langchain-ai/terraform.git
cd terraform/modules/gcp
```

이후의 모든 명령은 `modules/gcp/`에서 실행합니다. 전체 타깃 목록은 `make help`를 실행하세요.

!!! note

    `main` 브랜치와 `v0.17.x` 릴리스 태그는 Helm 차트 0.17을 배포하며 이 안내는 이를 설명합니다. `v0.16.x` 태그는 차트 0.16을 배포합니다. 차트 0.16을 유지하려면 태그를 나열하고 최신 `v0.16.x` 태그를 체크아웃하세요.

    ```bash
    git tag -l 'v0.16.*' --sort=-v:refname | head -1
    git checkout <tag>
    ```

    "차트 0.16에서는"으로 시작하는 참고는 0.16 계열이 다른 부분을 설명합니다. 기존 배포를 차트 0.17로 옮기려면 [차트 0.16에서 업그레이드하기](#upgrade-from-chart-016)를 참고하세요.

대화형 마법사로 `terraform.tfvars`를 생성합니다.

```bash
make quickstart
```

마법사는 Dev/POC 또는 Production 프로필을 선택하도록 요청한 다음 프로젝트 ID, 이름 접두사, 리전, GKE 크기, TLS 소스, 외부 또는 클러스터 내 서비스, 선택적 애드온 플래그를 입력받습니다. Production 프로필은 애드온을 제안하고 Dev/POC 프로필은 끕니다. 결과는 `infra/terraform.tfvars`에 기록됩니다. 다시 실행하면 기존 값이 미리 선택됩니다. 현재 구성을 유지하려면 각 프롬프트에서 Enter를 누르세요.

수동으로 편집하고 싶다면 다음과 같이 하세요.

```bash
cp infra/terraform.tfvars.example infra/terraform.tfvars
vi infra/terraform.tfvars
```

가장 작은 규모의 개발 설치를 하려면 대신 `infra/terraform.tfvars.minimum`에서 시작하세요. 일반적인 프로덕션 구성은 다음과 같습니다.

```hcl
project_id       = "<your-gcp-project-id>"
name_prefix      = "ls"
environment      = "prod"
langsmith_domain = "langsmith.example.com"

region = "us-west2"
zone   = "us-west2-a"

postgres_source = "external"
redis_source    = "external"

clickhouse_source = "in-cluster"

tls_certificate_source = "letsencrypt"
letsencrypt_email      = "ops@example.com"

enable_langsmith_deployment = true
```

라이선스 키와 비밀번호를 `terraform.tfvars`에 넣지 마세요. `setup-env.sh`가 이를 Secret Manager에 저장하고 `TF_VAR_*` 변수로 내보냅니다. 모든 입력 변수는 [GCP 변수 레퍼런스](self-host-terraform-gcp-variables.md)를 참고하세요.

!!! tip

    적용하기 전에 원격 상태 백엔드를 구성하세요. `infra/backend.tf.example`을 `infra/backend.tf`로 복사하고 직접 제어하는 GCS 버킷을 가리키게 하세요. 로컬 상태는 취약하며 디렉터리를 재구성하는 동안 손실될 수 있습니다.

### Secret Manager에 시크릿 로드하기

```bash
source infra/scripts/setup-env.sh
```

스크립트는 `terraform.tfvars`에서 `project_id`, `name_prefix`, `environment`, `region`을 읽고 각 시크릿을 `langsmith-<name_prefix>-<environment>-<key>`로 저장합니다. 각 시크릿에 대해 내보낸 값을 재사용하거나, 기존 Secret Manager 시크릿을 읽거나, 자동 생성하거나(API 키 솔트, JWT 시크릿, Fernet 키), 입력을 요청합니다. Postgres 비밀번호, 라이선스 키, 최초 관리자 비밀번호를 직접 제공합니다. 관리자 비밀번호는 소문자, 대문자, 기호를 포함해 12자 이상이어야 합니다. `make`는 환경 변수를 부모 셸로 내보낼 수 없으므로 스크립트를 소싱해야 합니다.

`make deploy`는 같은 셸에서 이 `TF_VAR_*` 값과 `LANGSMITH_ADMIN_EMAIL`을 읽으므로 스크립트를 소싱한 셸에서 실행하세요. 나중에 시크릿을 나열하거나, 읽거나, 교체하려면 `make secrets`를 실행하세요.

### 사전 점검

```bash
make preflight
```

`make preflight`는 `gcloud` 인증, 프로젝트 청구, 필요한 GCP API, Terraform에 필요한 IAM 권한, CPU 같은 리전 할당량을 검증합니다. 일치하는 Cloud DNS 영역도 확인하려면 `ARGS="--domain <your-domain>"`을 전달하세요. 여기에서 누락을 발견하는 것이 `terraform apply` 도중에 발견하는 것보다 빠릅니다.

### 적용하기

!!! note

    깨끗한 프로젝트에서 GCP 클라우드 기반을 프로비저닝하는 데 25~35분이 걸립니다. 적용을 중단하지 마세요.

```bash
make init
make plan
make apply
```

`make plan`은 제안된 차이를 보여줍니다. 적용하기 전에 출력을 검토하세요. `make apply`는 의존성 순서대로 프로비저닝합니다. VPC와 네트워킹, GKE(약 10~15분), 비공개 서비스 연결, Cloud SQL(HA 사용 시 약 10분), Memorystore, GCS, 부트스트랩 워크로드 순입니다.

동등한 직접 Terraform 흐름은 다음과 같습니다.

```bash
cd modules/gcp/infra

terraform init
terraform plan
terraform apply
```

### kubectl 구성하기

```bash
make kubeconfig
kubectl get nodes
```

모든 노드가 `Ready`로 표시되어야 합니다.

### 부트스트랩 구성 요소 확인하기

```bash
kubectl get pods -n cert-manager
kubectl get pods -n keda
kubectl get secrets -n langsmith
```

cert-manager, KEDA, LangSmith 네임스페이스 시크릿이 모두 준비되어 있어야 합니다.

## LangSmith 배포하기

지원되는 두 가지 배포 경로 중 하나를 사용하세요.

| 경로 | 명령 | 사용 시점 |
|---|---|---|
| [스크립트 기반 Helm 배포 _(권장)_](#script-driven-helm-deploy-recommended) | `make init-values && make deploy` | 대화형 출력, kubeconfig 새로 고침, 사전 점검. 첫 배포와 이후 재배포에 가장 적합합니다. |
| [수동 Helm 설치](#manual-helm-install) | `helm upgrade --install langsmith langchain/langsmith ...` | 래퍼 스크립트 없이 `helm`을 직접 사용. 기존 Helm 도구가 있는 팀에 가장 적합합니다. |

### 스크립트 기반 Helm 배포(권장)

두 명령으로 Terraform 출력에 연결된 합리적인 기본값을 사용해 LangSmith 차트를 설치합니다.

```bash
cd modules/gcp

make init-values
make deploy
```

`init-values.sh`는 `LANGSMITH_ADMIN_EMAIL`에서 관리자 이메일을 가져오거나 입력을 요청한 다음, `terraform.tfvars`에서 `sizing_profile`과 `enable_*` 플래그를 읽고 `helm/values/examples/`에서 일치하는 값 파일을 `helm/values/`로 복사합니다. 또한 호스트 이름, Workload Identity 어노테이션, GCS 버킷 이름이 담긴 `values-overrides.yaml`을 생성합니다. 이 파일에는 라이선스 키, API 키 솔트, JWT 시크릿, 관리자 비밀번호, 그리고 SSO가 켜진 경우 OIDC 클라이언트 시크릿도 평문으로 들어 있습니다. 모듈의 `.gitignore`가 이 파일을 제외하므로 커밋하거나 공유하지 마세요.

`make deploy`는 `helm/scripts/deploy.sh`를 실행합니다. 이 스크립트는 kubeconfig를 새로 고치고, 사전 점검을 실행하고, `TF_VAR_*` 값과 `LANGSMITH_ADMIN_EMAIL`로 `langsmith-config` Kubernetes Secret을 만들고, 계층화된 값 파일을 적용하고, `helm upgrade --install`을 실행합니다.

!!! note

    배포 스크립트는 기본적으로 Helm 차트 버전 `~0.17.0`을 설치하고 0.17 계열이 아닌 버전을 거부합니다. 특정 0.17 릴리스를 고정하려면 `terraform.tfvars`에서 `langsmith_helm_chart_version`을 설정하거나 `CHART_VERSION`을 내보내세요.

    차트 0.16에서는 기본값이 `~0.16.0`이며 스크립트가 0.16 계열이 아닌 버전을 거부합니다.

차트를 설치하고 파드가 준비되는 데 8~12분이 걸립니다.

스크립트 기반 배포를 완료했다면 [DNS 확인과 구성](#verify-and-configure-dns)으로 건너뛰세요. 다음 경로는 스크립트 기반 배포의 대안입니다.

### 수동 Helm 설치

스크립트 없이 `helm`을 직접 실행하는 팀에 가장 적합합니다. 먼저 필요한 시크릿을 생성하세요.

```bash
export API_KEY_SALT=$(openssl rand -base64 32)
export JWT_SECRET=$(openssl rand -base64 32)
export AGENT_BUILDER_ENCRYPTION_KEY=$(openssl rand -base64 32 | tr '+/' '-_')
export INSIGHTS_ENCRYPTION_KEY=$(openssl rand -base64 32 | tr '+/' '-_')
export ADMIN_EMAIL="admin@example.com"
export ADMIN_PASSWORD="<strong-password>"
```

제공되는 `helm/values/values.yaml`은 `config.blobStorage.engine: GCS`(네이티브 GCS 모드)를 설정하므로 블롭 스토리지는 HMAC 키 없이 Workload Identity로 인증합니다. 구성 요소별 Workload Identity 어노테이션은 `values-overrides.yaml`에 있습니다. `make init-values`로 생성하거나 각 구성 요소의 `serviceAccount.annotations."iam.gke.io/gcp-service-account"`를 직접 추가하세요.

다음 명령은 차트 0.17을 설치합니다. 차트 0.16에서는 `--version ~0.16.0`을 사용하세요.

```bash
helm repo add langchain https://langchain-ai.github.io/helm
helm repo update

helm upgrade --install langsmith langchain/langsmith \
  --namespace langsmith \
  --create-namespace \
  --version ~0.17.0 \
  -f helm/values/values.yaml \
  -f helm/values/values-overrides.yaml \
  --set config.langsmithLicenseKey="<your-license-key>" \
  --set config.apiKeySalt="$API_KEY_SALT" \
  --set config.basicAuth.jwtSecret="$JWT_SECRET" \
  --set config.hostname="<your-langsmith-domain>" \
  --set config.basicAuth.initialOrgAdminEmail="$ADMIN_EMAIL" \
  --set config.basicAuth.initialOrgAdminPassword="$ADMIN_PASSWORD" \
  --set config.agentBuilder.encryptionKey="$AGENT_BUILDER_ENCRYPTION_KEY" \
  --set insights.encryptionKey="$INSIGHTS_ENCRYPTION_KEY" \
  --set config.blobStorage.bucketName="$(terraform -chdir=infra output -raw storage_bucket_name)" \
  --set gateway.enabled=true \
  --set ingress.enabled=false \
  --wait --timeout 15m
```

!!! note

    Workload Identity 대신 S3 호환 블롭 스토리지를 사용하려면 `--set config.blobStorage.engine=S3`를 추가하고 `--set config.blobStorage.accessKey=<key>`와 `--set config.blobStorage.accessKeySecret=<secret>`으로 HMAC 키를 전달하세요. HMAC 키는 **Cloud Storage** > **Settings** > **Interoperability**에서 만드세요.

### DNS 확인과 구성

```bash
kubectl get pods -n langsmith

EXTERNAL_IP=$(kubectl get gateway -n envoy-gateway-system \
  -o jsonpath='{.items[0].status.addresses[0].value}')

echo "Create A record: $EXTERNAL_IP -> <your-langsmith-domain>"

kubectl get certificate -n langsmith
```

Terraform도 주소를 기록합니다. `make tf ARGS="output -raw ingress_ip"`로 확인하세요. Gateway에 주소가 생기기 전까지 출력은 `pending`으로 표시됩니다. 이 경우 위의 `kubectl get gateway` 조회를 사용하세요. Gateway의 이름은 `<name_prefix>-<environment>-gateway`입니다.

cert-manager는 DNS A 레코드가 Gateway IP로 확인되기 전까지 Let's Encrypt 인증서를 발급할 수 없습니다. DNS 제공자에서 레코드를 만들고 전파를 기다린 다음 인증서 상태를 다시 확인하세요.

### 크기 조정 프로필

`terraform.tfvars`에서 `sizing_profile`을 설정한 다음 `make init-values && make deploy`를 다시 실행하세요.

```hcl
sizing_profile = "production"   # default | minimum | dev | production | production-large
```

| 프로필 | 사용 시점 |
|---|---|
| `default` | 차트 기본값, 오버레이 미적용 |
| `minimum` | 절대적인 최소 사양, `e2-standard-4`에 적합. 비용 절감용 유지 또는 CI 스모크 테스트 |
| `dev` | 단일 레플리카, 최소 리소스 |
| `production` | HPA를 사용하는 다중 레플리카. 실제 워크로드에 권장 |
| `production-large` | 고메모리, 고CPU. 사용자 50명 이상 또는 초당 트레이스 1000개 이상 |

### 예상 파드

```text
langsmith-ace-backend-xxx          1/1  Running    0
langsmith-backend-xxx              1/1  Running    0
langsmith-backend-auth-bootstrap   0/1  Completed  0
langsmith-backend-ch-migrations    0/1  Completed  0
langsmith-backend-migrations       0/1  Completed  0
langsmith-clickhouse-0             1/1  Running    0
langsmith-frontend-xxx             1/1  Running    0
langsmith-ingest-queue-xxx         1/1  Running    0
langsmith-platform-backend-xxx     1/1  Running    0
langsmith-playground-xxx           1/1  Running    0
langsmith-queue-xxx                1/1  Running    0
```

## 애드온 활성화하기

각 애드온은 `infra/terraform.tfvars`의 플래그로 제어됩니다. 플래그를 설정한 다음 `make init-values && make deploy`를 다시 실행하세요. 클라우드 리소스를 만드는 애드온은 먼저 `make apply`를 실행하세요.

- SmithDB와 Sandboxes.
- Postgres 또는 Redis가 외부인 경우의 Fleet, 독립형 [Engine chat](https://docs.langchain.com/langsmith/ask-engine)(`polly`), 독립형 Insights.

!!! note

    이 절의 애드온에는 Helm 차트 버전 0.16.0 이상이 필요합니다.

### Agent Server 호스팅 {#langsmith-deployment}

`host-backend`, `listener`, `operator`를 추가합니다. 사용 중단된 Agent Builder 경로나 `enable_polly`를 활성화하기 전에 필요합니다. `enable_langsmith_deployment = true`(기본값)이면 Terraform이 KEDA를 설치합니다.

```hcl
# infra/terraform.tfvars
enable_deployments = true
```

```bash
cd modules/gcp

make init-values  # copy langsmith-values-agent-deploys.yaml
make deploy       # roll out host-backend + listener + operator
```

[수동 Helm 명령](#manual-helm-install)으로 설치했다면 대신 그 명령에 오버레이와 배포 URL을 추가한 다음 다시 실행하세요. 다음 두 줄을 `--wait --timeout 15m` 줄 바로 위에 삽입하세요.

```bash
-f helm/values/examples/langsmith-values-agent-deploys.yaml \
--set config.deployment.url="https://<your-langsmith-domain>" \
```

오버레이는 `config.deployment.enabled: true`를 설정하고 `host-backend`, `listener`, `operator`를 활성화합니다.

확인합니다.

```bash
kubectl get pods -n langsmith | grep -E "host-backend|listener|operator"
kubectl get lgp -n langsmith
kubectl get crd | grep langchain
kubectl get pods -n keda
```

!!! warning

    `config.deployment.url`에는 `https://`가 포함되어야 합니다. 프로토콜이 없으면 오퍼레이터가 생성한 에이전트가 `DEPLOYING`에서 무기한 멈춥니다.

### Fleet

!!! note

    Fleet은 이전에 Agent Builder라고 불리던 기능의 현재 형태로, 독립형 서비스로 배포됩니다.

`enable_fleet`으로 Fleet을 활성화할 수 있습니다. 사용 중단된 `enable_agent_builder` 경로와 달리 Agent Server 호스팅이 필요하지 않습니다. 외부 Postgres와 Redis를 사용하면 Terraform이 Cloud SQL에 전용 `langsmith_fleet` 데이터베이스를 프로비저닝하고, 기존 Cloud SQL과 Memorystore 인스턴스를 가리키는 `langsmith-fleet-postgres`와 `langsmith-fleet-redis` 시크릿을 만듭니다. Fleet은 `langsmith_agent_builder_encryption_key`를 재사용하므로 `enable_agent_builder`에서 마이그레이션해도 같은 키와 데이터가 유지됩니다.

!!! note

    Fleet에는 라이선스의 Agent Builder 또는 Fleet 권한이 필요합니다.

```hcl
# infra/terraform.tfvars
enable_fleet = true
```

```bash
cd modules/gcp

make apply        # provision the Fleet Cloud SQL database + secrets
make init-values  # copy langsmith-values-fleet.yaml
make deploy       # roll out the standalone-fleet-* services
```

확인합니다.

```bash
kubectl get pods -n langsmith | grep standalone-fleet
```

!!! warning

    `enable_fleet`과 `enable_agent_builder`를 함께 활성화하지 마세요. Fleet이 레거시 Agent Builder 경로를 대체하므로 배포 스크립트가 이 조합을 거부합니다.

### Agent Builder(사용 중단)

!!! note

    GCP에서 `enable_agent_builder`는 [Fleet](#fleet)(`enable_fleet`)으로 대체되어 사용이 중단되었습니다. 새 배포에는 Fleet을 사용하세요. 이 절은 기존 설치를 위해 이전 경로를 설명합니다.

사전 요구 사항: Agent Server 호스팅이 정상 상태여야 합니다. Agent Builder UI와 도구 및 트리거 서버를 추가합니다. Helm 차트 0.16은 번들로 제공되던 에이전트 부트스트랩 Job을 제거했으므로 이 경로는 더 이상 에이전트 런타임을 등록하지 않으며, Fleet 없이 활성화하면 배포 스크립트가 경고합니다.

```hcl
# infra/terraform.tfvars
enable_agent_builder = true
```

```bash
make init-values
make deploy
```

확인합니다.

```bash
kubectl get pods -n langsmith | grep -E "tool-server|trigger-server"
```

<a id="insights-and-polly"></a>

<a id="insights-and-ask-engine"></a>

### Insights와 Engine chat

Insights는 ClickHouse 기반 트레이스 분석을 활성화합니다. 채팅(이전 명칭 LangSmith Chat 및 Polly)에서는 Engine에 트레이스 조사, 결과 평가, 프롬프트 개선을 요청할 수 있습니다.

```hcl
# infra/terraform.tfvars
enable_insights = true
enable_polly    = true   # requires enable_deployments = true
```

```bash
make init-values
make deploy
```

`clickhouse_source = "in-cluster"`이면 `init-values.sh`가 Insights 값 파일을 직접 작성합니다. 외부 ClickHouse를 사용하면 연결 세부 정보를 입력받아 `langsmith-clickhouse` Kubernetes Secret을 만듭니다.

클러스터 내 데이터베이스 대신 Cloud SQL과 Memorystore 인스턴스에서 Insights나 Engine chat을 실행하려면 `enable_standalone_insights = true` 또는 `enable_standalone_polly = true`도 설정하세요. 둘 다 Agent Server 호스팅이 필요하지 않습니다. 외부 Postgres와 Redis를 사용하면 Terraform이 전용 데이터베이스와 시크릿을 만들도록 먼저 `make apply`를 실행하세요.

확인합니다.

```bash
kubectl get pods -n langsmith | grep -E "insights|polly"
kubectl get pods -n langsmith -w
```

!!! warning

    `langsmith_insights_encryption_key`와 `langsmith_polly_encryption_key`는 처음 활성화한 후 절대 변경하면 안 됩니다. 둘 중 하나라도 교체하면 기존 암호화 데이터를 영구적으로 읽을 수 없게 됩니다.

### SmithDB

SmithDB는 LangSmith 릴리스에서 ClickHouse와 함께 실행되는 열 지향 저장소이자 쿼리 엔진입니다. `enable_smithdb`는 전용 Cloud SQL 메타스토어(PostgreSQL 18), GCS 객체 저장소 버킷, Workload Identity 서비스 계정, 캐시 및 컴퓨팅 노드 풀을 프로비저닝합니다. SmithDB에는 GKE Standard가 필요하며 Terraform은 Autopilot에서 이를 거부합니다.

두 변수가 배포 형태를 결정합니다.

- **`smithdb_sizing`**: `minimal`, `small`, `medium`, `large`. 설정하지 않으면 `sizing_profile`을 따릅니다. `minimal` 크기는 SmithDB 노드 풀을 만들지 않고 일반 노드 풀에서 실행됩니다.
- **`smithdb_cache_storage`**: Local SSD 캐시 노드용 `local-ssd` 또는 C3 캐시 풀에서 파드마다 Hyperdisk Balanced 볼륨을 사용하는 `network-disk`. 설정하지 않으면 `minimal`은 `network-disk`를, 다른 크기는 `local-ssd`를 사용합니다.

각 크기에 적용되는 노드 풀과 메타스토어 기본값은 [SmithDB 변수](self-host-terraform-gcp-variables.md#smithdb)를 참고하세요.

```hcl
# infra/terraform.tfvars
enable_smithdb = true
```

```bash
make apply
make init-values  # copy langsmith-values-smithdb.yaml and generate its sizing and overrides files
make deploy
```

생성된 `langsmith-values-smithdb-sizing.yaml`은 SmithDB 리소스, 캐시 볼륨, 노드 배치를 설정합니다. `langsmith-values-smithdb.yaml`에서 이를 설정하지 마세요. 나중에 크기나 캐시를 변경하려면 `make smithdb-configure SIZING=<size> [CACHE=<local-ssd|network-disk>]`를 실행한 다음 `make deploy-all`을 실행하세요.

그런 다음 LangSmith는 단계적으로 SmithDB로 이동합니다. ClickHouse는 전 과정에서 활성화된 상태로 유지됩니다. `make smithdb-phase`는 `terraform.tfvars`에 단계 플래그를 설정합니다. 각 단계 후 `make deploy-all`을 실행하고, 이전 단계가 정상 상태가 된 후에만 다음 단계로 넘어가세요.

1. `make smithdb-phase PHASE=dual-write`는 `smithdb_ingestion_enabled = true`를 설정해 새 쓰기를 ClickHouse뿐 아니라 SmithDB로도 라우팅합니다. `make quickstart`는 새 설치를 이 단계에서 시작합니다.
2. `make smithdb-phase PHASE=backfill`은 `smithdb_migration_enabled = true`도 설정해 ClickHouse의 과거 데이터를 백필합니다. 백필 시작 지점을 선택하려면 `START_TIME=<RFC 3339 timestamp>`를 추가하세요.
3. `make smithdb-phase PHASE=cutover`는 `smithdb_query_enabled = true`를 설정하고 백필을 끄므로 UI와 API 읽기가 SmithDB에서 이루어집니다. 이 타깃은 백필이 끝날 때까지 전환을 거부합니다. 기다릴 백필이 없으면 `FORCE=true`를 추가하세요.

`make smithdb-status`는 현재 단계, 크기, 파드, Job, 백필 진행 상황을 보고합니다.

백필이 실행되는 동안에는 차트 버전을 변경할 때마다 다음 배포 전에 백필 Job을 삭제해야 합니다. `make deploy`가 멈추고 `kubectl delete job` 명령을 출력합니다. 백필 진행 상황은 유지되므로 새 Job은 처음부터 다시 시작하지 않고 이어서 진행합니다.

!!! note

    차트 0.16에서 SmithDB는 항상 Local SSD와 컴퓨팅 노드 풀을 사용하며, `smithdb_sizing`, `smithdb_cache_storage`, `make smithdb-*` 타깃이 존재하지 않습니다. `terraform.tfvars`에서 세 단계 플래그를 직접 설정하고 변경할 때마다 `make deploy-all`을 실행하세요. 백필 단계에는 `make apply` 단계가 필요합니다. Terraform은 `smithdb_migration_enabled = true`일 때만 SmithDB 서비스 계정에 트레이스 버킷 읽기 접근을 부여하고 네임스페이스 할당량을 늘립니다. 백필 단계에는 Helm 차트 버전 0.16.6 이상이 필요합니다.

확인합니다.

```bash
kubectl get pods -n langsmith | grep smithdb
```

### 샌드박스

`enable_sandboxes`는 LangSmith Sandboxes용 인프라인 KVM 지원 sandbox-host 노드 풀, JuiceFS 메타데이터용 전용 Memorystore 인스턴스, JuiceFS 구성 Secret을 프로비저닝합니다. sandbox-host 파드는 JuiceFS를 직접 마운트하고, 첫 배포에서 `juicefs-format` Job이 볼륨을 준비합니다. Sandboxes에는 GKE Standard와 `enable_gcp_iam_module = true`가 필요하며, 모듈은 외부 Redis(`redis_source = "external"`)를 전제로 합니다.

```hcl
# infra/terraform.tfvars
enable_sandboxes = true
```

```bash
make apply
source infra/scripts/setup-env.sh   # generates the sandbox callback signing key
make init-values
make deploy
```

Helm 릴리스 이름이 `langsmith`가 아니면 샌드박스 호스트가 플랫폼 백엔드에 연결할 수 있도록 `platform_backend_component_label`을 `<release-name>-platform-backend`로 설정하세요.

배포 스크립트는 차트의 앱 버전으로 sandbox-host 이미지 태그를 설정하므로 이미지가 항상 차트와 일치합니다.

!!! note

    차트 0.16에서 샌드박스는 차트가 설치하는 JuiceFS CSI 드라이버를 통해 JuiceFS를 마운트하며, `terraform.tfvars`에 `sandbox_host_image_tag`가 필요합니다. 차트 0.17은 이 변수를 무시합니다.

### 애드온별 예상 파드

**Agent Server 호스팅 추가 파드:** `langsmith-host-backend`, `langsmith-listener`, `langsmith-operator`.

**Fleet 추가 파드:** `langsmith-standalone-fleet-api-server`, `langsmith-standalone-fleet-queue`, `langsmith-fleet-tool-server`, `langsmith-fleet-trigger-server`.

**Agent Builder 추가 파드:** `langsmith-fleet-tool-server`, `langsmith-fleet-trigger-server`.

**Insights와 Engine chat 추가 파드:** `langsmith-standalone-insights-api-server`, `langsmith-standalone-polly-api-server`와 해당 큐 워크로드. 독립형 플래그 대신 `enable_insights` 또는 `enable_polly`를 사용하면 각각 클러스터 내 `-postgres`와 `-redis` StatefulSet도 실행합니다.

**SmithDB 추가 파드:** `langsmith-smithdb-cluster-manager`, `langsmith-smithdb-ingestion`, `langsmith-smithdb-query`, `langsmith-smithdb-compaction`, `langsmith-smithdb-compaction-worker`.

## 차트 0.16에서 업그레이드하기

!!! warning

    업그레이드하기 전에 데이터베이스를 백업하세요. 차트 0.17에서 0.16으로의 다운그레이드는 지원되지 않습니다.

배포를 `v0.16.x` 태그에서 차트 0.17로 옮기려면 다음과 같이 하세요.

1. `main` 또는 최신 `v0.17.x` 태그를 체크아웃하세요.
2. `make apply`를 실행하기 전에 `infra/terraform.tfvars`를 편집하세요.

    - `sandbox_host_image_tag`가 설정되어 있으면 제거하세요. 0.17 모듈은 이를 무시합니다.
    - `langsmith_helm_chart_version`의 `0.16.x` 값을 지우거나 `0.17.x` 패치로 설정하고, 셸에서 이 변수를 설정하고 있다면 `unset CHART_VERSION`을 실행하세요. `deploy.sh`는 Terraform 출력에서 고정 버전을 읽으므로 `terraform.tfvars`의 변경은 `make apply` 이후에만 적용됩니다.
    - SmithDB를 사용한다면 크기를 선택하세요. 설정하지 않은 `smithdb_sizing`은 이제 `sizing_profile`을 따릅니다. `production`은 `medium`, `production-large`는 `large`, `minimum`은 SmithDB 노드 풀이 없는 `minimal`이 됩니다. `medium`과 `large`에서는 Terraform이 캐시 풀을 교체하고, `large`에서는 컴퓨팅 풀도 교체합니다. `large`는 약 350 vCPU를 요청하는 SmithDB 파드 12개를 실행합니다. 차트 0.16 풀을 유지하려면 `make smithdb-configure SIZING=small CACHE=local-ssd`를 실행하세요.
    - SmithDB와 생성된 메타스토어를 사용한다면, 설정하지 않은 `smithdb_metastore_tier`가 이제 크기를 따르며 크기 조정 중 Cloud SQL이 60초 미만 동안 오프라인이 됩니다. 현재 티어를 유지하려면 `smithdb_metastore_tier = "db-custom-2-8192"`를 설정하세요.
    - SmithDB를 사용한다면 `smithdb_metastore_use_ssl = true`를 제거하세요. 생성된 메타스토어에서는 이제 Cloud SQL Auth Proxy가 기본값이며, 둘 다 설정되어 있으면 plan이 실패합니다. 프록시 없이 계속 연결하려면(모드 2, 테스트와 스테이징 전용) `smithdb_metastore_use_auth_proxy = false`를 설정하세요.
    - 샌드박스를 사용하고, `sizing_profile`이 `production` 또는 `production-large`로 설정되어 있으며, `sandbox_host_machine_type`이 없다면 `sandbox_host_machine_type = "n2-standard-8"`을 설정하세요. 이 고정은 7단계의 드레인까지 현재 sandbox-host 노드와 마운트된 볼륨을 유지합니다.

3. SmithDB를 사용한다면 완료된 백필 Job을 삭제하세요. 차트는 완료된 Job을 7일 동안 유지하며, 업그레이드는 해당 파드 템플릿을 변경합니다. 명령은 [SmithDB 백필 Job이 변경되어 배포가 거부됨](self-host-terraform-gcp-troubleshooting.md#deploy-refuses-because-the-smithdb-backfill-job-changed)을 참고하세요.
4. SmithDB를 사용한다면 차트 0.17이 거부하는 0.16 오버레이를 교체하세요. 그런 다음 `nodeSelector`, `tolerations`, `volumes`, `volumeMounts`, `resources`를 설정하지 않는 편집 내용만 다시 추가하세요.

    ```bash
    cp helm/values/langsmith-values-smithdb.yaml helm/values/langsmith-values-smithdb-0.16.yaml
    cp helm/values/examples/langsmith-values-smithdb.yaml helm/values/langsmith-values-smithdb.yaml
    ```

5. `make apply`를 실행하세요. `ingress_type = "envoy"`(기본값)이면 Envoy Gateway도 v1.9.2로 업그레이드합니다. 유지 관리 기간을 계획하세요. 컨트롤 플레인은 Kubernetes 1.33~1.36을 실행해야 하고, Envoy 프록시가 한 번 재시작되며, 60초 넘게 열려 있던 연결은 끊어집니다. SmithDB가 활성화된 경우 Terraform 상태에 0.17 모듈 출력이 포함될 때까지 `make init-values`가 실패합니다.
6. `make init-values`를 실행해 차트 0.16 `sandboxes.juicefs.csi` 블록 없이 샌드박스 값을 다시 생성하세요.
7. `make deploy`를 실행하세요. Sandboxes가 활성화된 경우 샌드박스 볼륨이 아직 JuiceFS CSI 드라이버를 통해 마운트되어 있으면 배포가 멈추고, sandbox-host 워크로드와 JuiceFS 클레임에 대한 `kubectl delete` 명령을 출력합니다. 이를 실행하고 `juicefs-csi-*` 파드만 남을 때까지 기다린 다음 `make deploy`를 다시 실행하세요. 실행 중인 샌드박스는 중지되지만 데이터는 객체 스토리지와 Redis에 남아 있으며 차트 0.17이 같은 JuiceFS 볼륨을 마운트합니다.
8. 2단계에서 `sandbox_host_machine_type`을 고정했다면 고정을 제거하고 `make apply`를 다시 실행하세요. GKE가 새 머신 유형으로 모든 sandbox-host 노드를 다시 만들며 실행 중인 샌드박스는 중지됩니다.

자체 값에서 Engine을 활성화했다면 차트 0.17에는 `engine.usageSigningSecret`(32자 이상) 또는 `config.existingSecretName`이 지정하는 Secret의 `engine_usage_signing_secret` 키도 필요합니다.

0.17 모듈은 LangSmith 서비스 계정에 프로젝트 전체 Secret Manager 접근을 더 이상 부여하지 않습니다. 추가한 워크로드가 해당 서비스 계정으로 Secret Manager를 읽는다면 `grant_project_secret_accessor = true`를 설정하거나 특정 시크릿에 대한 접근을 부여하세요.

전체 변경 목록은 Terraform 저장소의 [`MIGRATION-0.16-to-0.17.md`](https://github.com/langchain-ai/terraform/blob/release/0.17/MIGRATION-0.16-to-0.17.md)와 [SmithDB 업그레이드 단계](https://github.com/langchain-ai/terraform/blob/main/modules/gcp/SMITHDB.md#upgrade-from-chart-016)를 참고하세요.

## 주요 주의 사항

- `config.deployment.url`에는 `https://`가 포함되어야 합니다. 없으면 오퍼레이터가 생성한 에이전트가 `DEPLOYING`에서 멈춥니다.
- Agent Server 호스팅에는 `config.deployment.enabled: true`가 필요합니다. `enabled: true` 없이 URL만 설정하면 차트가 `listener`와 `operator`를 알림 없이 건너뜁니다.
- 암호화 키는 처음 활성화한 후 절대 변경하면 안 됩니다. `langsmith_insights_encryption_key`나 `langsmith_polly_encryption_key`를 교체하면 기존 암호화 데이터를 영구적으로 읽을 수 없게 됩니다.
- 해체하면 Envoy Gateway IP가 바뀝니다. Gateway가 삭제되면 GCP가 외부 IP를 해제합니다. 다시 적용하면 새 IP가 발급되므로 DNS A 레코드를 업데이트하세요.
- `langsmith-ksa` 어노테이션은 영구적이지 않습니다. Terraform은 Helm 릴리스 외부의 `k8s-bootstrap` 모듈에서 `langsmith-ksa`를 만들므로 네임스페이스를 삭제하면 유지되지 않습니다. `deploy.sh`가 멱등적으로 이를 다시 만들고 어노테이션을 추가합니다. 클러스터를 다시 만든 후 오퍼레이터 파드가 GCS 접근을 잃으면 `make deploy`를 다시 실행하세요.

## 다음 단계

- [GCP 변수](self-host-terraform-gcp-variables.md)와 [빠른 참조](self-host-terraform-gcp-quick-reference.md)를 참고하세요.
- 모듈 구조, 트래픽 흐름, Workload Identity는 [GCP 아키텍처](self-host-terraform-gcp-architecture.md)를 검토하세요.
- 문제가 생기면 [GCP 문제 해결 안내](self-host-terraform-gcp-troubleshooting.md)를 확인하세요.
- [Agent Server 호스팅](enable-self-hosted-agent-server.md)으로 UI에서 에이전트 배포를 활성화하세요.
