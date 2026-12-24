<!-- 원문: https://docs.langchain.com/langsmith/self-host-terraform-azure-quick-reference | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Azure Terraform 빠른 참조

AKS의 셀프 호스팅 LangSmith를 위한 Make 타깃과 Terraform, kubectl, Azure CLI, Helm 명령입니다.

[Azure Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/azure)로 프로비저닝한 Azure LangSmith 배포의 일상 운영을 위한 명령 모음입니다. 모든 `make` 타깃은 `modules/azure/`에서 실행합니다. 간단한 요약을 보려면 `make help`를 실행하세요.

전체 배포 과정은 [Azure 배포 가이드](https://docs.langchain.com/langsmith/self-host-terraform-azure-deploy)를 참고하세요.

## 배포 개요

| 단계 | 배포되는 항목 | 명령 |
|---|---|---|
| 인프라 | AKS + Postgres + Redis + Blob + Key Vault + cert-manager + KEDA + 인그레스 | `make apply` |
| 앱 시크릿 | Key Vault에 기록되는 LangSmith 앱 시크릿. 기존 시크릿은 덮어쓰지 않습니다 | `make seed-secrets` |
| 클러스터 자격 증명 | Kubeconfig + Key Vault에서 가져온 Kubernetes Secret | `make kubeconfig && make k8s-secrets` |
| LangSmith | 셸 스크립트를 통한 LangSmith Helm 릴리스 | `make init-values && make deploy` |
| Agent Server 호스팅 애드온 | host-backend, listener, operator. 먼저 `default_node_pool_min_count`를 5로 올리세요 | `make apply && make init-values && make deploy` |
| Fleet 애드온 | Fleet 도구 서버와 트리거 서버, 전용 `langsmith_fleet` Postgres 데이터베이스. `enable_deployments`와 `postgres_source = "external"`이 필요합니다 | `make apply && make init-values && make deploy` |
| Agent Builder 애드온 | Fleet이 대체하는 레거시 경로: 도구 서버와 트리거 서버 | `make init-values && make deploy` |
| Insights + Engine chat 애드온 | Insights 분석, [Engine chat](https://docs.langchain.com/langsmith/ask-engine) 에이전트 | `make init-values && make deploy` |
| SmithDB | PostgreSQL 18 메타스토어, Blob 컨테이너, Workload Identity. `v0.17.*` 모듈 태그의 기본값인 차트 0.17이 필요합니다 | `make apply && make init-values && make deploy` |
| LLM Gateway 애드온 | 게이트웨이 파드와, PII 가리기를 사용하는 경우 Presidio 분석기. 베타입니다 | `make init-values && make deploy` |
| OIDC를 사용하는 SSO | 기본 인증을 비활성화하는 OIDC 로그인. 먼저 세 개의 `langsmith-oauth-*` 시크릿을 Key Vault에 저장하세요 | `make k8s-secrets && make init-values && make deploy` |

## 최초 설정

```bash
cd terraform/modules/azure
git checkout "$(git tag -l 'v0.17.*' --sort=-v:refname | head -1)"   # newest v0.17 release

# 1. Generate terraform.tfvars (interactive wizard)
make quickstart

# 2. Write Terraform inputs (Postgres password, license key, admin email)
#    to secrets.auto.tfvars. Re-runs offer the previous values as defaults
make setup-env

# 3. Preflight (Azure CLI, RBAC, providers)
make preflight

# 4. Deploy infrastructure (~15 to 20 min)
#    make apply runs three stages, and each prompts for confirmation
make init
make apply

# 5. Write the LangSmith app secrets into Key Vault (never overwrites)
make seed-secrets

# 6. Cluster credentials + Kubernetes Secrets
make kubeconfig
make k8s-secrets

# 7. Generate Helm values from Terraform outputs
make init-values

# 8. Deploy LangSmith (~10 min)
make deploy

# 9. Health check
make status
```

또는 `make init` 이후 4~8단계의 나머지를 한 번에 실행하세요.

```bash
make deploy-all   # apply → seed-secrets → kubeconfig → k8s-secrets → init-values → deploy
```

## 구축 이후 운영

```bash
make status         # health check that prints the next command to run
make status-quick   # skip the Key Vault, kubeconfig, Kubernetes, and Helm checks (faster)
make deploy         # re-deploy after any Helm value changes
make init-values    # re-generate values after Terraform changes
make kubeconfig     # refresh cluster credentials
make seed-secrets   # write any missing app secrets into Key Vault
make k8s-secrets    # re-create langsmith-config-secret from Key Vault

# Manage Key Vault secrets
make keyvault                                       # interactive menu
./infra/scripts/manage-keyvault.sh list             # all secrets with timestamps
./infra/scripts/manage-keyvault.sh get <secret>     # read a secret
./infra/scripts/manage-keyvault.sh set <key> <val>  # update a secret
./infra/scripts/manage-keyvault.sh validate         # check all required secrets exist
./infra/scripts/manage-keyvault.sh diff             # compare KV vs K8s secret
./infra/scripts/manage-keyvault.sh delete <key>     # soft-delete (recoverable 90 days)
```

## 애드온

애드온은 `infra/terraform.tfvars`의 플래그로 제어합니다. 플래그를 설정한 다음 `make init-values && make deploy`를 다시 실행하세요. `enable_fleet`과 `enable_smithdb`는 Terraform 리소스도 만들므로 먼저 `make apply`를 실행하세요. `init-values.sh`가 일치하는 오버레이를 `helm/values/`에 자동으로 기록합니다.

```hcl
# infra/terraform.tfvars
sizing_profile       = "production"   # minimum | dev | production | production-large
enable_deployments   = true           # Agent Server hosting add-on (listener + operator + host-backend)
enable_fleet         = true           # Fleet add-on (requires enable_deployments and postgres_source = "external")
enable_agent_builder = false          # legacy Agent Builder (requires enable_deployments); cannot be combined with enable_fleet
enable_insights      = true           # Insights analytics add-on
enable_polly         = true           # Engine chat (formerly LangSmith Chat and Polly; needs enable_deployments)
enable_llm_gateway   = false          # LLM Gateway, in beta (chart 0.17)
enable_gateway_pii_redaction = false  # Presidio PII redaction (requires enable_llm_gateway)
enable_sso_oidc      = false          # OIDC SSO; enable only after logging in as the org admin with basic auth
```

!!! warning

    Agent Server 호스팅 애드온에는 먼저 `default_node_pool_min_count = 5`가 필요합니다. 오퍼레이터가 생성하는 파드에는 노드 여유분이 필요하며, 여유분이 없으면 에이전트 파드가 무기한 `Pending` 상태로 남습니다.

## 크기 조정 프로필

`terraform.tfvars`에서 `sizing_profile`을 설정한 다음 `make init-values && make deploy`를 다시 실행하세요.

| 프로필 | 사용할 시점 |
|---|---|
| `minimum` | 비용을 줄여 유지, CI 스모크 테스트, 단일 사용자 데모. 실제 트래픽에서는 OOM이 예상됩니다. |
| `dev` | 로컬 개발, CI 파이프라인, 통합 테스트, 단기 POC용 가벼운 비프로덕션. |
| `production` | 프로덕션에 _권장_. 모든 상태 비저장 구성 요소에 HPA를 사용하는 다중 복제본. |
| `production-large` | 확장 가이드를 기반으로 한 대용량 출발점(동시 사용자 약 50명, 초당 트레이스 약 1000개). |

## kubectl

```bash
# Pod health
kubectl get pods -n langsmith
kubectl get pods -n langsmith -w
kubectl describe pod <pod-name> -n langsmith
kubectl logs <pod-name> -n langsmith --tail=100 -f
kubectl logs <pod-name> -n langsmith --previous --tail=50

# Backend logs (live)
kubectl logs -n langsmith deploy/langsmith-backend --tail=100 -f

# Envoy Gateway (default ingress_controller)
kubectl get gateway,httproute -n langsmith
kubectl get svc -n envoy-gateway-system -l gateway.envoyproxy.io/owning-gateway-name=langsmith-gateway

# Ingress (nginx, istio, agic)
kubectl get ingress -n langsmith
kubectl describe ingress -n langsmith

# NGINX LoadBalancer external IP (ingress_controller = "nginx")
kubectl get svc ingress-nginx-controller -n ingress-nginx

# TLS
kubectl get certificate -n langsmith
kubectl get challenges -n langsmith
kubectl describe certificate <cert-name> -n langsmith
kubectl get clusterissuer

# Workload Identity
kubectl get serviceaccount langsmith-ksa -n langsmith -o yaml | grep annotation -A5

# Helm
helm status langsmith -n langsmith
helm history langsmith -n langsmith
helm get values langsmith -n langsmith

# Agent Server hosting
kubectl get lgp -n langsmith
kubectl get crd | grep langchain
```

## Azure CLI

```bash
# Re-auth
az login
az account set --subscription <subscription-id>
az account show

# AKS
az aks list
az aks show --name <cluster> --resource-group <rg>
az aks get-credentials --name <cluster> --resource-group <rg>

# PostgreSQL
az postgres flexible-server list
az postgres flexible-server show --name <server> --resource-group <rg>

# Azure Managed Redis
az redisenterprise list
az redisenterprise show --cluster-name <cluster> --resource-group <rg>

# Blob Storage
az storage account list
az storage container list --account-name <account>

# Key Vault
az keyvault list
az keyvault secret list --vault-name <vault>
az keyvault secret show --vault-name <vault> --name <secret> --query value -o tsv

# Application Gateway (AGIC)
az network application-gateway list
```

## Terraform

`modules/azure/`에서 `make`로 Terraform을 실행하세요. `ARGS`가 Terraform 명령에 붙으므로 `-chdir`이 필요하지 않습니다.

```bash
make init ARGS="-upgrade"                  # re-resolve provider versions
make plan                                  # plan the full infrastructure
make plan ARGS="-out=tfplan"               # save a plan file
make apply ARGS="-auto-approve"            # three stages, no prompts
make tf ARGS="apply tfplan"                # apply a saved plan
make plan ARGS="-target=module.aks"        # plan one module

make tf ARGS="output"
make tf ARGS="output -raw aks_cluster_name"
make tf ARGS="output -raw keyvault_name"
make tf ARGS="output -raw storage_account_name"

make tf ARGS="state list"
```

## 주요 제약 조건

- `make apply`는 대상을 지정한 세 단계(Azure 인프라, Kubernetes 부트스트랩, 나머지 전체)를 실행하며 각 단계에서 확인을 요청합니다. `ARGS="-auto-approve"`는 세 번의 확인을 모두 건너뜁니다.
- `terraform destroy` 전에 Helm을 제거하세요. Azure Load Balancer가 서브넷 참조를 보유하므로 남겨 두면 VNet 삭제가 차단됩니다. 먼저 `make uninstall`을 실행하세요.
- `config.deployment.url`에는 `https://`가 포함되어야 합니다. 없으면 오퍼레이터가 생성한 에이전트가 `DEPLOYING`에 멈춥니다.
- Agent Server 호스팅 애드온에는 `config.deployment.enabled: true`가 필요합니다. `enabled: true` 없이 URL만 설정하면 아무 알림 없이 `listener`와 `operator`를 건너뜁니다.
- 암호화 키는 처음 활성화한 뒤 절대 변경하면 안 됩니다. `insights_encryption_key`나 `polly_encryption_key`를 교체하면 기존 암호화 데이터를 영구적으로 사용할 수 없게 됩니다.
- Engine chat(`polly`)을 처음 활성화한 뒤 프런트엔드를 다시 시작하세요. `langsmith-polly-config` ConfigMap은 `polly`가 등록된 뒤 나타나며, 그 전에 시작된 프런트엔드 파드는 이를 반영하지 않습니다.
- `letsencrypt`(HTTP-01)는 `nginx`, `istio`(자체 관리), `envoy-gateway`에서만 동작합니다. `istio-addon`이나 `agic`에서는 사용자 지정 도메인과 함께 `dns01`을, 자체 인증서와 함께 `existing`을, HTTP 전용에는 `none`을 사용하세요.
- `aks_private_cluster_enabled`, `aks_private_dns_zone_id`, `aks_control_plane_identity`는 처음 적용하기 전에 설정하세요. 기존 클러스터에서 이 중 하나라도 변경하면 plan이 거부합니다.
- `v0.17.*` 모듈 태그는 차트 0.17 계열만 배포하고 `v0.16.*` 태그는 0.16만 배포합니다. `v0.16.*` 태그에서 `enable_smithdb = true`를 사용하려면 0.17 계열이 필요하므로 `langsmith_helm_chart_version = "~0.17.0"`을 함께 설정하세요. 차트 0.17을 실행한 적이 있는 배포는 0.16으로 돌아갈 수 없습니다.
- 기본 인증으로 조직 관리자로 로그인한 뒤에만 `enable_sso_oidc`를 활성화하세요. 이 플래그는 기본 인증을 비활성화합니다.
- Key Vault는 삭제 후 90일의 소프트 삭제 상태에 들어갑니다. `keyvault_purge_protection = false`이면 `az keyvault purge`를 실행해 이름을 즉시 회수할 수 있습니다.

## 해체

```bash
make uninstall   # removes Helm release + Agent Server hosting resources; prompts to delete namespace
helm uninstall ingress-nginx -n ingress-nginx --wait   # only with ingress_controller = "nginx"
make destroy     # destroys all Azure infrastructure via terraform destroy
make clean       # removes local secrets, config, helm values, and tfstate files
```

`make destroy-force`와 `make clean-force`는 확인 메시지 없이 같은 단계를 실행합니다.

!!! warning

    `make clean-force`는 아직 리소스를 추적하는 상태 파일을 보호하는 확인 메시지에도 자동으로 응답한 다음 `terraform.tfstate`를 삭제합니다. 기본 로컬 백엔드에서는 이 파일이 유일한 상태이므로 `make destroy`가 성공하기 전에 실행하면 Azure 리소스가 고아 상태가 됩니다. `make destroy`가 성공한 뒤에만 `make clean-force`를 실행하세요.
