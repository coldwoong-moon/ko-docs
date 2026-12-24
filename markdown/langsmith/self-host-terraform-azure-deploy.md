<!-- 원문: https://docs.langchain.com/langsmith/self-host-terraform-azure-deploy | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Terraform으로 Azure에 LangSmith 배포하기

LangChain Terraform 모듈을 사용해 Azure AKS에 셀프 호스팅 LangSmith를 프로비저닝하는 전체 과정을 안내합니다.

공개 [Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/azure)로 Azure에 LangSmith를 배포합니다. 배포를 코드로 관리하면 Azure Portal을 일일이 클릭하는 대신 LangSmith 환경을 버전 관리하고, 검토하고, 여러 구독에서 재현할 수 있습니다.

설치는 두 단계로 진행됩니다.

1. **인프라**: Terraform이 AKS, Postgres, Redis, Blob Storage, Key Vault, cert-manager, KEDA, 인그레스를 프로비저닝합니다.
2. **애플리케이션**: Helm이 클러스터에 LangSmith 차트를 설치합니다.

기본 설치 후에는 플래그를 설정하고 다시 배포해 선택적 애드온(Agent Server 호스팅, Fleet, Insights, [Engine chat](https://docs.langchain.com/langsmith/ask-engine), SmithDB, LLM Gateway)과 SSO를 활성화하세요.

!!! note

    이 페이지들은 LangSmith Helm 차트 0.17 계열을 배포하는 모듈의 `v0.17.*` 릴리스 태그를 따릅니다. 모듈 태그에서 처음 두 숫자는 차트 계열을, 마지막 숫자는 모듈 리비전을 나타내므로 `v0.17.4`도 최신 0.17 차트 패치를 배포합니다. `v0.16.*` 태그는 차트 0.16을 배포합니다. 이 태그에는 LLM Gateway나 SSO 플래그가 없으며 Workload Identity ServiceAccount를 10개가 아닌 8개 페더레이션합니다. v0.16.56부터는 `langsmith_helm_chart_version`을 `~0.17.0`으로 설정한 경우에만 SmithDB를 배포합니다. 차트 0.17을 실행한 적이 있는 배포는 0.16으로 돌아갈 수 없습니다.

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 25, 'rankSpacing': 30}}}%%
graph TB
    subgraph stage1["Set up infrastructure"]
        direction LR
        Start["make setup-env<br/>secrets to secrets.auto.tfvars"]
        TF["terraform apply<br/>(3 stages)"]
        Infra["AKS · PostgreSQL · Redis<br/>Blob · Key Vault<br/>Managed Identity"]
        Bootstrap["Bootstrap workloads<br/>cert-manager · KEDA<br/>Envoy Gateway"]
        Start --> TF --> Infra -->|AKS ready| Bootstrap
    end
    subgraph stage2["Deploy the application"]
        direction LR
        Secrets["make seed-secrets<br/>+ kubeconfig + k8s-secrets<br/>Key Vault to langsmith-config-secret"]
        Deploy["make init-values + deploy<br/>helm install langsmith"]
        DNS["deploy.sh sets dns_label<br/>+ Let's Encrypt cert"]
        Running["LangSmith running<br/>all pods healthy"]
        Secrets --> Deploy --> DNS --> Running
    end
    stage1 --> stage2

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33

    class Start trigger
    class TF,Bootstrap,Secrets,Deploy,DNS process
    class Infra neutral
    class Running output

    style stage1 fill:none,stroke:#40668D,stroke-width:1px
    style stage2 fill:none,stroke:#40668D,stroke-width:1px
```

## 사전 준비 사항

### 필요한 도구

| 도구 | 버전 | 용도 |
|---|---|---|
| Azure CLI(`az`) | 2.50 이상 | 인증, Azure 리소스 조회, AKS 자격 증명 관리 |
| Terraform | 1.11.0 이상 | 인프라 모듈 실행 |
| `kubectl` | 1.34 이상 | AKS 클러스터 점검 |
| Helm | 3.12 이상 | LangSmith 차트 설치와 관리 |
| `kubelogin` | 최신 | Entra ID 통합을 사용하는 클러스터(`aks_entra_only` 또는 Entra ID를 사용하는 연결된 클러스터)에 로그인. 그 외에는 필요 없음 |

```bash
brew install azure-cli kubectl helm
brew tap hashicorp/tap && brew install hashicorp/tap/terraform

az --version
terraform version
kubectl version --client
helm version

# Only for a cluster with Entra ID integration
brew install Azure/kubelogin/kubelogin
kubelogin --version
```

`aks_private_cluster_enabled = true`이면 API 서버의 프라이빗 엔드포인트로 가는 네트워크 경로가 있고 DNS가 프라이빗 영역을 확인할 수 있는 호스트(클러스터 VNet이나 피어링된 네트워크의 점프 호스트 등)에서 Terraform과 `make` 타깃을 실행하세요. `keyvault_private_endpoint_enabled = true`이면 `make apply`, `make seed-secrets`, `make k8s-secrets`에 볼트의 프라이빗 엔드포인트를 확인할 수 있는 호스트가 필요합니다. [Key Vault 변수](https://docs.langchain.com/langsmith/self-host-terraform-azure-variables#key-vault)를 참고하세요.

### 필요한 Azure RBAC

Terraform을 실행하는 ID에는 구독에 대한 다음 역할이 필요합니다.

| 역할 | 용도 |
|---|---|
| `Contributor` | 모든 Azure 리소스 생성과 관리 |
| `User Access Administrator` 또는 `Role Based Access Control Administrator` | Key Vault, Blob, cert-manager 관리 ID용 역할 할당 생성 |

`Owner`에는 둘 다 포함됩니다. `Contributor`만으로는 역할 할당을 만들 수 없으므로 충분하지 않습니다.

사용자 할당 컨트롤 플레인 ID(`aks_control_plane_identity = "user"`)와 직접 제공하는 프라이빗 DNS 영역에는 [PERMISSIONS.md](https://github.com/langchain-ai/terraform/blob/main/modules/azure/PERMISSIONS.md)에 나열된 추가 권한이 필요합니다.

### 인증

```bash
az login
az account set --subscription <your-subscription-id>
az account show
```

LangSmith 라이선스 키([LangChain 영업팀에 문의](https://www.langchain.com/contact-sales))와 `dns_label`(Azure 하위 도메인, DNS 설정 불필요) 또는 사용자 지정 `langsmith_domain`도 필요합니다.

## 빠른 시작

처음부터 실행 중인 LangSmith 인스턴스까지 가장 빠르게 도달하는 방법은 다음과 같습니다.

```bash
# 1. Clone the public modules and check out the newest v0.17 release
git clone https://github.com/langchain-ai/terraform.git
cd terraform/modules/azure
git checkout "$(git tag -l 'v0.17.*' --sort=-v:refname | head -1)"

# 2. Generate terraform.tfvars interactively
make quickstart

# 3. Bootstrap secrets (writes infra/secrets.auto.tfvars, chmod 600, gitignored)
make setup-env

# 4. Validate environment
make preflight

# 5. Provision infrastructure (~15 to 20 min; each of the three stages prompts)
make init
make apply

# 6. Seed app secrets into Key Vault, get cluster credentials, push secrets into the cluster
make seed-secrets
make kubeconfig
make k8s-secrets

# 7. Deploy LangSmith via Helm (~10 min)
make init-values
make deploy
```

또는 `make init` 후 5단계부터 7단계까지의 나머지를 한 번에 실행하세요.

```bash
make deploy-all   # apply → seed-secrets → kubeconfig → k8s-secrets → init-values → deploy
```

`make deploy-all`은 `make apply` 단계 프롬프트마다 멈춥니다. 프롬프트를 건너뛰려면 `make deploy-all ARGS="-auto-approve"`를 실행하세요. `make seed-secrets` 단계에서도 최초 관리자 비밀번호를 요청하므로, 무인 실행을 하려면 `LANGSMITH_ADMIN_PASSWORD`를 내보내세요.

## 인프라 프로비저닝하기

Terraform은 다음 Azure 리소스를 프로비저닝합니다.

| 리소스 | 유형 | 용도 |
|---|---|---|
| Resource Group | `azurerm_resource_group` | 모든 리소스의 컨테이너 |
| Virtual Network | `azurerm_virtual_network` | 격리된 네트워크(기본값 10.0.0.0/17) |
| AKS 클러스터 | `azurerm_kubernetes_cluster` | Kubernetes, 모든 워크로드가 여기에서 실행 |
| 인그레스 컨트롤러 | Helm | 외부 로드 밸런서 + TLS 종료(기본값 Envoy Gateway) |
| PostgreSQL Flexible Server | `azurerm_postgresql_flexible_server` | 조직 구성, 실행 메타데이터(외부 티어) |
| Azure Managed Redis | `azapi_resource`(Microsoft.Cache/redisEnterprise) | 트레이스 수집 큐, pub/sub(외부 티어) |
| Blob Storage | `azurerm_storage_account` | 원시 트레이스 객체, 항상 필요 |
| 관리 ID | `azurerm_user_assigned_identity` | 파드의 Blob 인증용 Workload Identity |
| Azure Key Vault | `azurerm_key_vault` | 모든 LangSmith 시크릿 저장 |
| cert-manager | Helm | 자동화된 TLS 인증서 관리 |
| KEDA | Helm | 워커의 이벤트 기반 자동 확장 |

### 복제와 구성

모듈을 복제하고 최신 `v0.17.*` 릴리스 태그를 체크아웃하세요.

```bash
git clone https://github.com/langchain-ai/terraform.git
cd terraform/modules/azure
git checkout "$(git tag -l 'v0.17.*' --sort=-v:refname | head -1)"
```

대신 차트 0.16을 배포하려면 `v0.17.*`를 `v0.16.*`로 바꾸세요.

이후의 모든 명령은 `modules/azure/`에서 실행합니다. 전체 타깃 목록은 `make help`를 실행하세요.

대화형 마법사로 `terraform.tfvars`를 생성합니다.

```bash
make quickstart
```

마법사는 프로필, 구독과 이름, 네트워킹, AKS 크기, 인그레스 컨트롤러, DNS/TLS, 백엔드 서비스, Key Vault, 크기 조정 프로필, 보안 애드온을 다루는 10개 섹션의 질문을 진행합니다. 다시 실행해도 안전합니다. 각 프롬프트에 기존 값이 미리 선택되어 있으며 Enter를 누르면 유지됩니다.

수동 편집을 원한다면 다음과 같이 하세요.

```bash
cp infra/terraform.tfvars.example infra/terraform.tfvars
vi infra/terraform.tfvars
```

최소 필수 값은 다음과 같습니다.

```hcl
# Identity
subscription_id = "<your-azure-subscription-id>"

# Location
location = "eastus"

# Naming
name_prefix           = "prod"   # appended to resource names, for example ls-rg-prod
unique_resource_names = true     # new deployments only; see the following warning

# Deployment tier, production recommended
postgres_source   = "external"   # Azure DB for PostgreSQL
redis_source      = "external"   # Azure Managed Redis
clickhouse_source = "in-cluster" # use "external" + LangChain Managed for production

# DNS + TLS (HTTPS via Let's Encrypt on a free Azure subdomain)
dns_label              = "langsmith-prod"   # → langsmith-prod.eastus.cloudapp.azure.com
tls_certificate_source = "letsencrypt"
letsencrypt_email      = "ops@example.com"

# Sizing
sizing_profile = "production"   # minimum | dev | production | production-large
```

`environment`의 기본값은 `name_prefix`입니다. 리소스에 다른 값으로 태그를 지정하려는 경우에만 설정하세요.

!!! warning

    `name_prefix`는 `identifier`를 대체합니다. 기존 `terraform.tfvars`에 `identifier = "-prod"`가 설정되어 있다면 `name_prefix = "prod"`로 바꾸세요. 리소스 이름은 바뀌지 않습니다.

    기존 배포에서는 `unique_resource_names`를 설정하지 않은 상태로 두세요. 이를 켜면 모든 리소스의 이름이 바뀌며, Terraform은 이를 삭제 후 재생성으로 실행합니다. PostgreSQL과 Blob Storage 데이터를 잃게 됩니다.

!!! warning

    클러스터 내 ClickHouse는 복제나 백업이 없는 단일 파드로 실행되며 개발/POC 전용입니다. 프로덕션에서는 [LangChain Managed ClickHouse](https://docs.langchain.com/langsmith/langsmith-managed-clickhouse)를 사용하세요.

모든 변수는 [Azure 변수 레퍼런스](https://docs.langchain.com/langsmith/self-host-terraform-azure-variables)를 참고하세요.

### 시크릿 부트스트랩하기

```bash
make setup-env
```

`setup-env.sh`는 `infra/secrets.auto.tfvars`(gitignore 대상, `chmod 600`)를 작성합니다. Terraform이 이 파일을 자동으로 읽으므로 셸 내보내기가 필요 없습니다.

- **첫 실행**: PostgreSQL 관리자 비밀번호(생성하려면 Enter), LangSmith 라이선스 키, 관리자 이메일의 입력을 요청합니다.
- **이후 실행**: 각 프롬프트가 이전 값을 기본값으로 제안합니다. 프롬프트를 건너뛰려면 환경에서 `LANGSMITH_PG_PASSWORD`, `LANGSMITH_LICENSE_KEY`, `LANGSMITH_ADMIN_EMAIL`을 설정하세요.

관리자 비밀번호와 생성된 애플리케이션 시크릿은 이 파일에 없습니다. `make apply` 후 `make seed-secrets`가 이를 Key Vault에 기록합니다.

### 사전 점검

```bash
make preflight
```

Azure CLI 인증, 활성 구독, 필요한 리소스 공급자, 역할 할당 생성 권한을 검증합니다. 구독 제안 유형, 리전 vCPU 할당량, 리전에서 원하는 PostgreSQL 버전과 SKU를 제공하는지도 확인합니다. 또한 전역적으로 고유해야 하는 이름을 사용할 수 있는지, `terraform.tfvars`와 `secrets.auto.tfvars`가 존재하는지, `terraform`, `kubectl`, `helm`이 PATH에 있는지 확인합니다.

구독에는 `Microsoft.ContainerService`, `Microsoft.DBforPostgreSQL`, `Microsoft.Cache`, `Microsoft.KeyVault`, `Microsoft.Storage`, `Microsoft.Network`, `Microsoft.Compute`, `Microsoft.Authorization`, `Microsoft.ManagedIdentity`, `Microsoft.OperationalInsights`, `Microsoft.Insights`의 11개 리소스 공급자가 등록되어 있어야 합니다.

### 적용하기

```bash
make init
make apply   # ~15 to 20 min on first run; do not interrupt it
```

`make init`은 `infra/`에서 `terraform init`을 실행해 AzureRM을 포함한 프로바이더를 다운로드하고 백엔드를 초기화합니다. 복제본마다 한 번 실행하세요. 새 모듈 태그를 체크아웃한 후에는 `make init ARGS=-upgrade`를 실행하세요.

!!! note

    `make apply`는 세 단계로 실행됩니다. AKS를 포함한 Azure 인프라 → Kubernetes 부트스트랩(네임스페이스, 시크릿, cert-manager, KEDA) → DNS 영역과 WAF 같은 나머지 리소스 순입니다. 각 단계에서 확인을 요청합니다. 세 프롬프트를 모두 건너뛰려면 `make apply ARGS="-auto-approve"`를 실행하세요.

### 클러스터 자격 증명과 Kubernetes Secret

`make apply`가 완료되면 애플리케이션 시크릿을 Key Vault에 시드하고, 클러스터 자격 증명을 가져오고, 시크릿을 클러스터에 푸시하세요.

```bash
make seed-secrets  # admin password + generated secrets → Key Vault (never overwrites)
make kubeconfig    # fetches AKS credentials, merges into ~/.kube/config
make k8s-secrets   # Key Vault → langsmith-config-secret in the langsmith namespace
```

`make seed-secrets`는 LangSmith 관리자 비밀번호를 요청하거나 `LANGSMITH_ADMIN_PASSWORD`를 읽습니다. API 키 솔트, JWT 시크릿, 네 개의 Fernet 암호화 키를 생성합니다. 없는 시크릿만 기록하므로 다시 실행해도 안전합니다.

`make k8s-secrets`는 Key Vault에서 8개의 시크릿을 읽고, 세 개의 `langsmith-oauth-*` 시크릿이 있으면 함께 읽어 `langsmith-config-secret`을 만들거나 업데이트합니다. 다시 실행해도 안전합니다.

Entra ID 통합을 사용하는 클러스터에서 `make kubeconfig`는 `az` ID로 `kubelogin`을 통해 로그인하도록 컨텍스트를 변환합니다.

### 인프라 확인하기

```bash
# All nodes Ready
kubectl get nodes

# Bootstrap components, all Running
kubectl get pods -n cert-manager           # 3 pods
kubectl get pods -n keda                   # 3 pods
kubectl get pods -n envoy-gateway-system   # Envoy Gateway controller (default ingress_controller)

# Workload Identity ServiceAccount, should have client-id annotation
kubectl get sa langsmith-ksa -n langsmith \
  -o jsonpath='{.metadata.annotations}'

# Terraform outputs that the Helm scripts read
terraform -chdir=infra output
```

## LangSmith 배포하기

`make init-values`는 Helm 값을 생성하고 `make deploy`는 LangSmith Helm 차트를 설치합니다. 첫 배포와 이후 재배포에 같은 두 명령을 사용하세요.

### Helm으로 배포하기

#### Helm 값 생성하기

```bash
make init-values
```

`make init-values`는 `terraform output`과 `terraform.tfvars`를 읽고 모든 필드가 채워진 `helm/values/values-overrides.yaml`을 생성합니다.

- `config.hostname`: FQDN(`dns_label` 또는 `langsmith_domain`에서 가져옴).
- `config.initialOrgAdminEmail`: 첫 조직 관리자 계정.
- `config.existingSecretName: langsmith-config-secret`: 시크릿 참조.
- `config.blobStorage`: 스토리지 계정 이름 + 컨테이너 + Workload Identity 클라이언트 ID.
- 8개 ServiceAccount(backend, platform-backend, queue, ingest-queue, host-backend, listener, fleet-tool-server, fleet-trigger-server)의 Workload Identity 어노테이션.
- 인그레스 + TLS 블록: `letsencrypt`, `dns01`, `existing`용 `langsmith-tls` 시크릿 이름과 `letsencrypt` 및 `dns01`용 cert-manager 어노테이션. `envoy-gateway`를 사용하면 차트가 Ingress 대신 Gateway API 라우트를 만듭니다.
- Postgres와 Redis 외부 시크릿 참조(`postgres_source = "external"` / `redis_source = "external"`일 때).
- `enable_insights`와 `enable_polly`로 설정되는 `insights.enabled`와 `polly.enabled`.

`clickhouse_source = "external"`이면 `make init-values`가 ClickHouse 연결 세부 정보도 입력받아 `langsmith-clickhouse` 시크릿을 만듭니다.

`make init-values`는 크기 조정 오버레이와 활성화된 애드온 오버레이도 `helm/values/`에 작성합니다. 대부분은 `helm/values/examples/`에서 복사하고 Insights, LLM Gateway, PII 오버레이는 생성합니다.

#### 배포하기

```bash
make deploy   # ~10 min
```

`make deploy`는 다음을 수행합니다.

1. `values-overrides.yaml`이 존재하고 현재 `terraform.tfvars`에서 생성되었는지 검증합니다.
1. `nginx`, `istio`, `istio-addon`에서는 LoadBalancer 서비스에 `service.beta.kubernetes.io/azure-dns-label-name` 어노테이션을 추가해 `dns_label`을 공인 IP에 적용합니다.
1. `tls_certificate_source`가 `letsencrypt` 또는 `dns01`이면 `letsencrypt-prod` cert-manager `ClusterIssuer`를 만듭니다(멱등적). `existing`이면 `kubernetes.io/tls` 유형의 `langsmith-tls` Secret이 존재하는지 확인합니다.
1. `langsmith-config-secret`이 존재하는지 확인하고, 없으면 Key Vault에서 자동으로 만듭니다. 외부 ClickHouse를 사용하면 `langsmith-clickhouse` 시크릿을 확인합니다.
1. 애드온 플래그를 검증합니다. Agent Builder와 Fleet에는 `enable_deployments = true`가 필요하고, Fleet에는 외부 PostgreSQL이 필요하며, 둘은 함께 실행할 수 없습니다.
1. 값 체인을 구성해 로그에 기록하고, 아직 차트 0.15 스키마를 사용하는 값 파일을 거부합니다.
1. 진행하기 전에 멈춰 있는 `pending-upgrade` Helm 릴리스를 자동으로 복구합니다.
1. `envoy-gateway`에서는 `EnvoyProxy`(`dns_label` 포함), `GatewayClass`, `langsmith-gateway` Gateway를 만듭니다.
1. `helm upgrade --install langsmith langchain/langsmith --timeout 20m`을 실행합니다. 긴 타임아웃은 첫 설치에서 최대 5분이 걸리는 설치 후 마이그레이션 Job을 감안한 것입니다. `langsmith_helm_chart_version`이나 `CHART_VERSION` 환경 변수가 0.17 패치를 지정하지 않으면 차트 버전은 최신 0.17 패치인 `~0.17.0`입니다. 스크립트는 다른 차트 계열을 거부합니다.
1. `langsmith-ksa` ServiceAccount에 Workload Identity 클라이언트 ID 어노테이션을 추가합니다.
1. `enable_llm_gateway = true`이고 `ingress_controller`가 `nginx` 또는 `agic`이면 900초 타임아웃으로 `/gateway/`용 `<release>-llm-gateway` Ingress를 적용합니다. 여기서 `<release>`는 차트의 전체 이름(기본값 `langsmith`)입니다. 게이트웨이가 꺼져 있으면 남아 있는 Ingress를 제거합니다.

파드가 시작되는 것을 지켜보려면 두 번째 터미널에서 `kubectl get pods -n langsmith -w`를 실행하세요.

### 배포 확인하기

```bash
# All pods Running or Completed (~17 pods)
kubectl get pods -n langsmith

# Routes: HTTPRoutes for envoy-gateway, an Ingress for nginx, istio, and agic
kubectl get httproute -n langsmith
kubectl get ingress -n langsmith

# TLS certificate issued
kubectl get certificate -n langsmith   # READY: True

# Helm release status
helm list -n langsmith
```

예상 파드 상태는 다음과 같습니다(약 5분 후 모두 Running).

```text
langsmith-ace-backend-xxxxx              1/1   Running     0   5m
langsmith-backend-xxxxx                  1/1   Running     0   5m
langsmith-backend-auth-bootstrap-xxxxx   0/1   Completed   0   5m
langsmith-backend-ch-migrations-xxxxx    0/1   Completed   0   5m
langsmith-backend-migrations-xxxxx       0/1   Completed   0   5m
langsmith-clickhouse-0                   1/1   Running     0   5m
langsmith-frontend-xxxxx                 1/1   Running     0   5m
langsmith-ingest-queue-xxxxx             1/1   Running     0   5m
langsmith-platform-backend-xxxxx         1/1   Running     0   5m
langsmith-playground-xxxxx               1/1   Running     0   5m
langsmith-queue-xxxxx                    1/1   Running     0   5m
```

`https://<HOSTNAME>`을 열고 Key Vault의 관리자 이메일과 비밀번호로 로그인하세요.

```bash
az keyvault secret show \
  --vault-name $(terraform -chdir=infra output -raw keyvault_name) \
  --name langsmith-admin-password \
  --query value -o tsv
```

### 값 체인

`make deploy`는 다음 순서로 Helm 값 파일을 적용합니다(충돌하면 마지막 파일이 우선합니다).

```text
1. helm/values/values.yaml                              ← Azure base values (committed)
2. helm/values/values-overrides.yaml                    ← hostname, WI client-id, auth, postgres/redis
3. (add-on files when enable_* flags are set)           ← agent-deploys, agent-builder, fleet, insights, polly, llm-gateway, gateway-pii
4. helm/values/langsmith-values-sizing-<profile>.yaml   ← resource requests + HPA settings
5. helm/values/langsmith-values-smithdb*.yaml           ← when enable_smithdb = true
```

`helm/values/`에 생성된 파일인 `values-overrides.yaml`과 `langsmith-values-*.yaml` 오버레이는 실제 시크릿을 포함하므로 gitignore 대상입니다. `make init-values`가 이를 작성하며 대부분의 오버레이를 `helm/values/examples/`에서 복사합니다. `make clean`은 커밋된 `values.yaml`도 삭제하며, `git checkout -- helm/values/values.yaml`로 복원할 수 있습니다.

### 구축 이후 운영

```bash
make status         # 9-section health check
make status-quick   # skip the Key Vault, kubeconfig, Kubernetes, and Helm checks (faster)
make deploy         # re-deploy after any Helm value changes
make init-values    # re-generate values after Terraform changes
make kubeconfig     # refresh cluster credentials
make k8s-secrets    # re-create langsmith-config-secret from Key Vault
```

### 차트 0.16에서 업그레이드하기

!!! warning

    업그레이드하기 전에 데이터베이스를 백업하세요. LangSmith 데이터베이스 마이그레이션은 앞으로만 진행되므로 배포가 0.17을 실행한 후에는 차트 0.16으로 돌아갈 수 없습니다. 자세한 내용은 [설치 업그레이드하기](self-host-upgrades.md)를 참고하세요.

배포를 차트 0.16에서 0.17로 옮기려면 다음과 같이 하세요.

1. 최신 `v0.17.*` 모듈 태그를 체크아웃하세요.

    ```bash
    git fetch --tags
    git checkout "$(git tag -l 'v0.17.*' --sort=-v:refname | head -1)"
    ```

1. `make init ARGS=-upgrade`를 실행해 새 태그의 프로바이더와 모듈을 업데이트하세요.
1. 새 태그의 `infra/variables.tf`가 `terraform.tfvars`에서 설정하는 모든 변수를 선언하는지 확인하세요.

    !!! warning

        `v0.16.*` 계열에 추가된 변수는 `v0.17.*` 계열의 이후 태그에 반영됩니다. v0.17.0은 `ingress_load_balancer`, `ingress_load_balancer_subnet_id`, `ingress_load_balancer_ip`, `ingress_load_balancer_manage_subnet_assignment`, `envoy_gateway_image_registry`, `envoy_gateway_image_pull_secret_name`을 선언하지 않으며, 이 변수들은 v0.17.1에서 추가됩니다. `aks_network_owner_checks`는 `v0.17.*` 계열의 이후 태그에 반영됩니다. Terraform은 `terraform.tfvars`의 선언되지 않은 변수에 대해 경고만 하므로, 변수가 없는 태그에서 이를 설정한 배포는 오류 없이 해당 설정을 잃습니다.

1. `terraform.tfvars`에서 `langsmith_helm_chart_version`이 0.16 버전으로 설정되어 있다면 이를 지우거나 0.17 버전으로 설정하고, 셸에서 이 변수를 설정하고 있다면 `unset CHART_VERSION`을 실행하세요. 0.16 값이면 `deploy.sh`가 `does not resolve to the chart 0.17 line`과 함께 종료됩니다.
1. `make apply`를 실행하세요. LLM Gateway 페더레이션 자격 증명 두 개를 추가합니다.
1. `make init-values`를 실행해 차트 0.17 형태로 값 파일을 다시 생성하세요.
1. `make deploy`를 실행하세요.

자체 값에서 Engine을 활성화했다면 차트 0.17에는 `engine.usageSigningSecret`(32자 이상) 또는 `config.existingSecretName`이 지정하는 Secret의 `engine_usage_signing_secret` 키도 필요합니다.

두 페더레이션 자격 증명 외에 Azure에서의 업그레이드는 차트 고정 버전만 옮깁니다. 아직 차트 0.15를 사용하는 설치는 먼저 [`MIGRATION-0.15-to-0.16.md`](https://github.com/langchain-ai/terraform/blob/release/0.17/MIGRATION-0.15-to-0.16.md)를 따라야 합니다. 차트 변경의 전체 목록은 [`MIGRATION-0.16-to-0.17.md`](https://github.com/langchain-ai/terraform/blob/release/0.17/MIGRATION-0.16-to-0.17.md)를 참고하세요.

## 애드온 활성화하기

각 애드온은 `infra/terraform.tfvars`의 플래그로 제어됩니다. 플래그를 설정하고, `make init-values`를 다시 실행해 값을 다시 생성한 다음 `make deploy`를 다시 실행하세요.

### Agent Server 호스팅 {#langsmith-deployment}

[LangSmith UI](https://smith.langchain.com)에서 직접 에이전트를 API 서버로 배포하고 관리할 수 있는 [Agent Server 호스팅](enable-self-hosted-agent-server.md)을 활성화합니다. 새 파드 세 개가 추가됩니다.

| 파드 | 역할 | Workload Identity |
|---|---|---|
| `langsmith-host-backend` | Agent Server 컨트롤 플레인 API. 배포 수명 주기를 관리하고 공유 PostgreSQL에 상태를 저장합니다. | 예 |
| `langsmith-listener` | host-backend를 감시하고 Kubernetes에서 `LangGraphPlatform` CRD를 만들고 업데이트합니다. | 예 |
| `langsmith-operator` | CRD를 조정합니다. 배포별 Deployment, StatefulSet, Service를 만듭니다. | 아니요 |

#### 먼저 노드 풀 확장하기

활성화하기 전에 `default_node_pool_min_count`를 최소 5로 늘리세요. 오퍼레이터는 필요에 따라 에이전트 배포 파드를 생성하므로 노드 여유가 필요합니다.

```hcl
# infra/terraform.tfvars
default_node_pool_min_count = 5      # operator pods need headroom
enable_deployments          = true
```

이 여유가 없으면 오퍼레이터가 생성한 에이전트 파드가 무기한 `Pending`에 머무릅니다.

#### 적용, 값 재생성, 배포하기

```bash
make apply          # scale up node pool (~5 min)
make init-values    # picks up enable_deployments = true → generates add-on overlay
make deploy         # rolls out host-backend + listener + operator
```

`make init-values`는 Agent Server 호스팅 애드온 오버레이(`langsmith-values-agent-deploys.yaml`)를 값 체인에 추가합니다. 다음을 자동으로 주입합니다.

```yaml
config:
  deployment:
    enabled: true                          # REQUIRED, without this listener and operator are skipped silently
    url: "https://<your-hostname>"         # must match config.hostname (with protocol)
    tlsEnabled: true                       # set based on tls_certificate_source
```

`url`에 `https://` 프로토콜이 없으면 오퍼레이터가 배포한 에이전트가 `DEPLOYING`에서 멈춥니다. `make init-values`는 실행할 때마다 이 값을 덮어쓰므로 오버레이 파일에서 편집하지 마세요.

#### 확인하기

```bash
# All three pods Running
kubectl get pods -n langsmith | grep -E "host-backend|listener|operator"

# Agent Server hosting CRDs registered
kubectl get crd | grep langchain

# List Agent Servers (empty on first deploy, populated when you create an Agent Server)
kubectl get lgp -n langsmith
```

예상 결과: `langsmith-host-backend`, `langsmith-listener`, `langsmith-operator`가 모두 Running. 전체 파드 수: 약 20개 Running + 3개 Completed 작업.

KEDA는 인프라와 함께 이미 설치되어 있습니다. `enable_deployments = true`이면 오퍼레이터가 각 에이전트 배포의 워커 큐에 대해 KEDA `ScaledObject` 리소스를 만듭니다. 워커 파드는 유휴 상태일 때 0으로 축소되고 Redis 큐 깊이에 따라 확장됩니다.

### Fleet

[Fleet](https://docs.langchain.com/langsmith/fleet)은 Agent Builder를 잇는 지원 대상 후속 기능입니다. 다른 애드온 플래그와 달리 `enable_fleet`은 Terraform에도 영향을 줍니다. `make apply`는 외부 PostgreSQL 서버에 전용 `langsmith_fleet` 데이터베이스를 만들고 `langsmith-fleet-postgres` Kubernetes 시크릿을 만듭니다.

`make init-values`와 `make deploy`는 세 가지 요구 사항을 적용합니다.

- `enable_deployments = true`
- `postgres_source = "external"`
- `enable_agent_builder = false`

```hcl
# infra/terraform.tfvars
enable_deployments = true    # required prerequisite
enable_fleet       = true
```

```bash
make apply          # creates the langsmith_fleet database and secret
make init-values    # appends langsmith-values-fleet.yaml to the values chain
make deploy
```

Fleet은 `langsmith-config-secret`의 Agent Builder 암호화 키를 재사용합니다. Azure Managed Redis는 Fleet을 자체 논리 데이터베이스로 격리할 수 없으므로 Fleet의 Redis는 차트가 관리하는 파드로 클러스터에서 실행됩니다.

`langsmith-fleet-tool-server`와 `langsmith-fleet-trigger-server` ServiceAccount가 Azure Blob Storage에 접근하려면 Workload Identity가 필요합니다. 페더레이션 자격 증명이 `infra/modules/k8s-cluster/main.tf`에 미리 등록되어 있으므로 추가 설정은 필요 없습니다.

확인합니다.

```bash
kubectl get pods -n langsmith | grep fleet
```

### Agent Builder

`enable_agent_builder`는 레거시 경로입니다. 차트 0.16 이상에서는 Agent Builder UI 탐색 항목과 Fleet 도구 및 트리거 서버를 추가하지만 에이전트 런타임은 추가하지 않습니다. 대신 [Fleet](#fleet)을 사용하세요. 두 플래그는 함께 사용할 수 없으며, 둘 다 설정되었거나 `enable_deployments`가 꺼져 있으면 `make deploy`가 오류와 함께 멈춥니다.

```hcl
# infra/terraform.tfvars
enable_deployments   = true    # required prerequisite
enable_agent_builder = true
```

```bash
make init-values    # appends langsmith-values-agent-builder.yaml to values chain
make deploy
```

!!! warning

    `values-overrides.yaml`에 `config.agentBuilder.encryptionKey`를 직접 설정하지 마세요. 직접 입력한 값은 `langsmith-config-secret`의 키를 재정의해 불일치를 만듭니다.

<a id="insights-and-polly"></a>

<a id="insights-and-ask-engine"></a>

### Insights와 Engine chat

서로 독립적인 두 기능이므로 하나만 활성화할 수 있습니다. Engine chat(`polly`)은 Agent Server에서 실행되므로 `enable_deployments = true`를 함께 설정하세요. 배포 스크립트는 이를 확인하지 않습니다.

- **Insights**: AI 기반 트레이스 분석. LangSmith 트레이스의 패턴과 이상 징후를 드러냅니다. 정적 `standalone-insights` api-server와 큐 파드로 실행됩니다. 오버레이는 최상위 `insights.enabled: true`를 설정합니다.
- **Engine chat**(이전 명칭 LangSmith Chat 및 Polly): 대화형 트레이스 조사, 평가, 프롬프트 어시스턴트. 정적 `standalone-polly` api-server와 큐 파드로 실행됩니다. 오버레이는 최상위 `polly.enabled: true`를 설정합니다.

`terraform apply`는 필요 없습니다. `make init-values && make deploy`를 실행하세요.

```hcl
# infra/terraform.tfvars
enable_deployments = true    # Engine chat (polly) runs on Agent Server
enable_insights    = true    # Insights analytics
enable_polly       = true    # Engine chat (formerly LangSmith Chat and Polly)
```

```bash
make init-values    # appends insights + polly add-on overlays to the values chain
make deploy         # rolling update, ~5 min
```

Insights 오버레이는 기능을 켜기만 합니다. ClickHouse 연결은 `terraform.tfvars`의 `clickhouse_source`에 따라 `values-overrides.yaml`에 있습니다.

확인합니다.

```bash
# Static Insights and Engine chat (polly) pods
kubectl get pods -n langsmith | grep -E "clickhouse|standalone-insights|standalone-polly"

# Confirm Insights is enabled in Helm values
helm get values langsmith -n langsmith | grep -A3 insights
# Expected: enabled: true
```

!!! warning

    **암호화 키는 처음 활성화한 후 절대 변경하면 안 됩니다.** `insights_encryption_key`나 `polly_encryption_key`를 변경하면 기존의 모든 암호화 데이터가 영구적으로 손상됩니다. 복구 방법은 없습니다. 이 키는 Key Vault에 있으며 자동으로 교체되지 않습니다.

처음 활성화한 후 **Chat** 패널에 `Unable to connect to LangGraph server`가 표시되면 `langsmith-polly-config` ConfigMap이 만들어지기 전에 프런트엔드가 시작된 것입니다. `kubectl rollout restart deployment langsmith-frontend -n langsmith`를 실행하세요.

### SmithDB

!!! warning

    Azure의 SmithDB에는 `v0.17.*` 모듈 태그가 기본적으로 배포하는 LangSmith Helm 차트 0.17 계열의 안정 릴리스가 필요합니다. 0.17 릴리스 후보는 지원되는 구성이 아닙니다. `v0.16.*` 태그에서는 v0.16.56 이상과 `langsmith_helm_chart_version = "~0.17.0"`이 필요합니다.

`enable_smithdb = true`는 SmithDB에 필요한 Azure 인프라인 전용 PostgreSQL 18 메타스토어, Blob 컨테이너, Workload Identity, Premium SSD v2 캐시 볼륨을 프로비저닝합니다. 대부분의 리전에서 Premium SSD v2는 영역 VM에만 연결되므로 비어 있지 않은 `availability_zones`도 필요합니다. AKS는 클러스터를 만들 때만 영역을 적용하므로 SmithDB를 사용할 계획이라면 첫 `make apply`에서 `availability_zones`를 설정하세요. 영역 없이 만든 클러스터에 나중에 영역을 추가하면 plan은 통과하지만 모듈이 기존 노드 풀의 영역 변경을 무시합니다. 노드는 비영역 상태로 남고 plan을 실행할 때마다 영역 드리프트 경고가 출력됩니다.

```hcl
# infra/terraform.tfvars
enable_smithdb     = true
availability_zones = ["1", "2", "3"]
```

```bash
make apply          # creates the SmithDB infrastructure
make init-values    # generates langsmith-values-smithdb.yaml and langsmith-values-smithdb-overrides.yaml
make deploy
```

버전 요구 사항과 수집, 마이그레이션, 쿼리 플래그는 [Azure 모듈 저장소](https://github.com/langchain-ai/terraform/blob/main/modules/azure/SMITHDB.md)의 `SMITHDB.md`를 참고하세요.

### LLM Gateway

`enable_llm_gateway = true`는 하나의 LangSmith API 키로 조직이 구성한 여러 제공자의 모델을 호출할 수 있게 하는 [LLM Gateway](https://docs.langchain.com/langsmith/llm-gateway)를 배포합니다. LLM Gateway는 베타이며 차트 0.17이 필요합니다.

```hcl
# infra/terraform.tfvars
enable_llm_gateway           = true
enable_gateway_pii_redaction = false   # true adds the Presidio analyzer for PII redaction
```

```bash
make init-values    # generates langsmith-values-llm-gateway.yaml
make deploy
```

클라이언트는 LangSmith 호스트 이름으로 게이트웨이에 연결합니다.

| 클라이언트 형식 | 기본 URL |
|---|---|
| OpenAI Chat Completions와 Responses | `https://<hostname>/gateway/v1` |
| Anthropic Messages | `https://<hostname>/gateway` |

이 플래그는 설치의 모든 조직에서 게이트웨이를 켜므로 별도의 활성화 단계가 없습니다. 배포 후 제공자 키를 추가하고 접근을 부여하세요. 자세한 내용은 [LLM Gateway 설정하기](https://docs.langchain.com/langsmith/llm-gateway-admin-setup)를 참고하세요.

- **Workload Identity**: Terraform은 플래그 설정 여부와 관계없이 `<release>-agent-gateway`와 `<release>-presidio-analyzer` ServiceAccount를 페더레이션하므로, `v0.17.*` 태그로 적용한 클러스터에는 `make apply`가 필요 없습니다. 이전 태그로 마지막으로 적용한 클러스터에서는 먼저 `make apply`를 한 번 실행하세요.
- **타임아웃**: 모델 호출은 최대 900초 동안 실행될 수 있습니다. `ingress_controller`가 `nginx` 또는 `agic`이면 `make deploy`가 `/gateway/`에 900초 타임아웃의 자체 Ingress를 제공하고 `make uninstall`이 이를 제거합니다. Istio는 기본적으로 요청 타임아웃을 설정하지 않습니다. `envoy-gateway` 또는 `none`이면 `make init-values`가 경고를 출력하며, 해당 컨트롤러의 타임아웃을 직접 늘려야 합니다.
- **PII 마스킹**: `enable_gateway_pii_redaction = true`는 Presidio 분석기를 추가하고 새 조직에서 마스킹을 켭니다. `enable_llm_gateway = true`가 필요합니다. 분석기 이미지 `mcr.microsoft.com/presidio-analyzer`는 Microsoft 레지스트리에서 제공되므로 비공개 레지스트리 미러에는 해당 경로로 이 이미지가 포함되어야 합니다.

### OIDC를 사용한 SSO

`enable_sso_oidc = true`는 LangSmith 로그인을 기본 인증에서 Microsoft Entra ID, Okta, Auth0, Google Workspace 같은 표준 OIDC 제공자를 통한 [SSO](self-host-sso.md)로 전환합니다.

!!! warning

    초기 설치 후 기본 인증으로 조직 관리자로 로그인한 다음에만 SSO를 활성화하세요. 이 플래그는 기본 인증을 비활성화하므로 관리자 계정이 생기기 전에 활성화하면 UI에 접근할 수 없게 됩니다. SCIM을 사용한다면 SSO 이후에 설정하세요.

SSO를 활성화하려면 다음과 같이 하세요.

1. OIDC 클라이언트 자격 증명을 Key Vault에 저장하세요.

    ```bash
    ./infra/scripts/manage-keyvault.sh set langsmith-oauth-client-id '<client-id>'
    ./infra/scripts/manage-keyvault.sh set langsmith-oauth-issuer-url '<issuer-url>'
    make keyvault   # set langsmith-oauth-client-secret; the prompt hides the value
    ```

    클라이언트 시크릿은 값을 화면에 표시하지 않고 읽는 `make keyvault`로 설정하세요. 명령줄로 전달하면 시크릿이 프로세스 목록과 셸 기록에 표시됩니다.

    Entra ID의 발급자 URL은 `https://login.microsoftonline.com/<tenant-id>/v2.0`입니다. `/v2.0` 접미사가 필요합니다.

1. `infra/terraform.tfvars`에서 `enable_sso_oidc = true`를 설정하세요.
1. Kubernetes 시크릿을 다시 만들고, 값을 다시 생성하고, 배포하세요.

    ```bash
    make k8s-secrets
    make init-values
    make deploy
    ```

세 Key Vault 시크릿 중 하나라도 없으면 `make init-values`가 오류와 함께 멈춥니다.

### 애드온 요약

| 단계 | 새 파드 | 전체 실행 수(약) |
|---|---|---|
| 기본 설치 | 핵심 LangSmith(backend, frontend, queue, ingest-queue, clickhouse 등) | ~17 |
| Agent Server 호스팅 | `host-backend`, `listener`, `operator` | ~20 |
| Fleet | `fleet-tool-server`, `fleet-trigger-server`, Fleet의 클러스터 내 Redis | 다양함 |
| Insights와 Engine chat | `standalone-insights`와 `standalone-polly` api-server 및 큐 파드 | 다양함 |
| LLM Gateway | `agent-gateway`, PII 마스킹 사용 시 `presidio-analyzer` 추가 | 다양함 |

## 인그레스 컨트롤러

`make apply` 전에 `terraform.tfvars`에서 `ingress_controller`를 설정하세요. 전체 TLS 호환성 매트릭스는 [Azure 모듈 저장소](https://github.com/langchain-ai/terraform/blob/main/modules/azure/INGRESS_CONTROLLERS.md)의 `INGRESS_CONTROLLERS.md`를 참고하세요.

| 값 | Terraform이 설치하는 항목 | 적합한 용도 |
|---|---|---|
| `envoy-gateway` _(기본값)_ | `gateway-helm` OCI 차트, Kubernetes Gateway API | 표준 배포. Gateway API 네이티브. |
| `nginx` | Azure LB를 사용하는 `ingress-nginx` Helm 차트 | 레거시 Ingress 호환성. |
| `istio-addon` | AKS Service Mesh 애드온(Azure 관리형 Istio) | Azure 관리형 Istio 메시, 다중 데이터 플레인, mTLS. |
| `istio` | `istio-base` + `istiod` + `istio-ingressgateway` | 자체 관리형 Istio. 전체 메시와 사이드카 주입. |
| `agic` | Azure Application Gateway v2 + AKS 관리형 `ingress_application_gateway` 애드온 | 엔터프라이즈 Azure, 네이티브 L7 WAF, HTTP 전용, 사용자 지정 도메인을 사용하는 `dns01`, 자체 인증서를 사용하는 `existing`. |
| `none` | 인그레스 컨트롤러 없음 | 이미 자체 컨트롤러를 실행하는 클러스터. |

!!! warning

    기존 배포에서 `ingress_controller`를 변경하면 이전 컨트롤러와 로드 밸런서가 제거되고 공인 IP가 바뀝니다. 배포가 ingress-nginx를 실행하고 `ingress_controller`가 설정되지 않은 경우 `make plan`과 `make apply`가 오류와 함께 멈춥니다. NGINX를 유지하려면 `ingress_controller = "nginx"`를, 옮기려면 `ingress_controller = "envoy-gateway"`를 설정하세요. 옮기려면 `make apply`, `make init-values`, `make deploy`를 연달아 실행한 다음 이전 IP를 가리키는 DNS A 레코드를 업데이트하세요.

!!! warning

    `letsencrypt`(HTTP-01)는 `nginx`, `istio`(자체 관리형), `envoy-gateway`에서만 동작합니다. `istio-addon`은 IngressClass를 만들지 않으므로 ACME 솔버가 트래픽을 받을 수 없습니다. `agic`에서는 Application Gateway가 ACME 챌린지 경로를 다시 쓰므로 HTTP-01 솔버가 실패합니다. 두 경우 모두 사용자 지정 도메인을 사용하는 `dns01`, 자체 인증서를 사용하는 `existing`, HTTP 전용인 `none`을 사용하세요.

## DNS와 TLS

`dns_label`은 도메인 등록이나 DNS 영역 없이 무료 Azure 하위 도메인 `<label>.<region>.cloudapp.azure.com`을 제공합니다. `deploy.sh`가 올바른 LoadBalancer 서비스에 자동으로 어노테이션을 추가합니다. `envoy-gateway`에서는 대신 EnvoyProxy 리소스에 레이블을 설정합니다.

기본 `tls_certificate_source`는 `letsencrypt`입니다.

**HTTP 전용(데모 또는 개발):**

```hcl
dns_label              = "langsmith-prod"
tls_certificate_source = "none"
```

**Let's Encrypt로 HTTPS 추가(nginx, 자체 관리형 istio, envoy-gateway):**

```hcl
dns_label              = "langsmith-prod"
tls_certificate_source = "letsencrypt"
letsencrypt_email      = "you@example.com"
```

**사용자 지정 도메인 + DNS-01(모든 컨트롤러, 방화벽 뒤에서 동작):**

```hcl
langsmith_domain       = "langsmith.mycompany.com"
tls_certificate_source = "dns01"
letsencrypt_email      = "you@example.com"
create_dns_zone        = true
install_cert_manager   = true # default; dns01 requires it
# After deploy: add ingress_ip = "<lb-ip>" and re-run make apply (creates A record)
```

**자체 인증서:**

```hcl
langsmith_domain       = "langsmith.mycompany.com"
tls_certificate_source = "existing"
```

`make deploy` 전에 `langsmith` 네임스페이스에 `langsmith-tls`라는 `kubernetes.io/tls` Secret을 만드세요. 리프 인증서를 먼저, 그다음 중간 인증서를 넣으세요. Secret이 없거나 유형이 잘못되면 `deploy.sh`가 멈춥니다. 갱신은 사용자의 책임입니다.

```bash
kubectl -n langsmith create secret tls langsmith-tls --cert=fullchain.pem --key=privkey.pem
```

LangSmith가 호출하는 엔드포인트를 비공개 CA가 서명했다면 `langsmith_custom_ca_secret_name`을 CA 번들이 있는 `langsmith` 네임스페이스의 Secret으로 설정하세요. 번들 키의 기본값은 `ca.crt`이며 `langsmith_custom_ca_secret_key`로 재정의할 수 있습니다.

```bash
kubectl -n langsmith create secret generic <secret-name> --from-file=ca.crt=ca-bundle.pem
```

**dns01 흐름:**

1. `make apply`가 Azure DNS 영역을 만들고 네임서버 4개를 출력합니다.
2. 등록 기관에서 하위 도메인에 이 네임서버 4개를 가리키는 NS 레코드를 추가하세요. CNAME이 아니라 NS 위임을 사용하세요. cert-manager가 DNS-01 TXT 레코드를 영역에 기록하므로 Azure DNS가 하위 도메인에 대한 권한을 가져야 합니다.
3. 확인: `dig NS langsmith.mycompany.com @8.8.8.8`.
4. `make deploy`가 DNS-01을 통해 인증서를 자동으로 발급합니다(Workload Identity가 Azure DNS에 TXT 레코드를 기록).
5. LB IP를 가져와 `terraform.tfvars`에 `ingress_ip = "<ip>"`를 추가한 다음 `make apply`를 실행하세요(A 레코드 생성). `envoy-gateway`에서는 `kubectl get svc -n envoy-gateway-system -l gateway.envoyproxy.io/owning-gateway-name=langsmith-gateway`를 실행하세요. `nginx`에서는 `kubectl get svc -n ingress-nginx`를 실행하세요.
6. `make status`는 각 단계에서 추가해야 할 정확한 NS와 A 레코드를 보여줍니다.

## 다음 단계

- [Azure 변수](https://docs.langchain.com/langsmith/self-host-terraform-azure-variables)와 [빠른 참조](self-host-terraform-azure-quick-reference.md)를 참고하세요.
- 모듈 구조, 트래픽 흐름, Workload Identity는 [Azure 아키텍처](self-host-terraform-azure-architecture.md)를 검토하세요.
- 문제가 생기면 [Azure 문제 해결 안내](https://docs.langchain.com/langsmith/self-host-terraform-azure-troubleshooting)를 확인하세요.
- [Agent Server 호스팅](enable-self-hosted-agent-server.md)으로 UI에서 에이전트 배포를 활성화하세요.
