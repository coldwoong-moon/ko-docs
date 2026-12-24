<!-- 원문: https://docs.langchain.com/langsmith/self-host-terraform-gcp-quick-reference | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# GCP Terraform 빠른 참조

GKE의 셀프 호스팅 LangSmith를 위한 Make 타깃과 Terraform, kubectl, gcloud, Helm 명령입니다.

[GCP Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/gcp)로 프로비저닝한 GCP LangSmith 배포의 일상 운영을 위한 명령 모음입니다. 모든 `make` 타깃은 `modules/gcp/`에서 실행합니다. 간단한 요약을 보려면 `make help`를 실행하세요. 명령은 Helm 차트 0.17을 배포하는 `main` 브랜치와 `v0.17.x` 태그를 기준으로 합니다. `smithdb-*` 타깃은 `v0.16.x` 태그에 없습니다.

## 배포 개요

| 단계 | 배포되는 항목 | 명령 |
|---|---|---|
| 인프라 | VPC + GKE + Cloud SQL + Memorystore + GCS + IAM + cert-manager + KEDA + Envoy Gateway | `make apply` |
| 클러스터 자격 증명 | 새 GKE 클러스터에 연결된 kubeconfig | `make kubeconfig` |
| LangSmith 기본 | 프런트엔드, 백엔드, 수집, 큐, ClickHouse | `make init-values && make deploy` |
| Fleet 애드온(독립형) | standalone-fleet-* API 서버, 도구 서버, 트리거 서버, 큐 | `make apply && make init-values && make deploy` |
| Agent Server 호스팅 애드온 | host-backend, listener, operator | `make init-values && make deploy` |
| Agent Builder 애드온(사용 중단됨) | tool-server, trigger-server | `make init-values && make deploy` |
| Insights + Engine chat 애드온 | Insights 분석, [Engine chat](https://docs.langchain.com/langsmith/ask-engine) 에이전트 | `make init-values && make deploy` |
| SmithDB 애드온 | 메타스토어, 객체 저장소 버킷, 노드 풀, SmithDB 서비스 | `make apply && make init-values && make deploy` |
| 샌드박스 애드온 | sandbox-host 노드 풀, JuiceFS 메타데이터 Redis | `make apply && make init-values && make deploy` |

각 단계는 이전 단계를 기반으로 합니다. 다음 단계를 활성화하기 전에 파드가 정상인지 확인하세요.

## 최초 설정

```bash
cd terraform/modules/gcp

# Interactive wizard: generates terraform.tfvars
make quickstart

# Set up secrets in Secret Manager (auto-generates salts + Fernet keys)
# Must be sourced so it can export TF_VAR_* into your shell
source infra/scripts/setup-env.sh
export LANGSMITH_ADMIN_EMAIL="<your-admin-email>"

# Validate credentials, APIs, permissions, and quotas
make preflight

# Deploy infrastructure
make init
make plan
make apply

# Generate Helm values from Terraform outputs
make init-values

# Deploy LangSmith
make deploy
```

`make deploy-all`은 `apply`, `init-values`, `deploy`를 하나의 명령으로 연결합니다. `make init-values`와 `make deploy`는 `setup-env.sh`를 source한 셸에서 실행하세요. 배포 스크립트가 그 셸에서 `TF_VAR_*` 시크릿과 `LANGSMITH_ADMIN_EMAIL`을 읽습니다.

## 구축 이후 운영

```bash
# Check deployment state and next-step guidance
make status              # full check
make status-quick        # skip Secret Manager and K8s queries

# Re-deploy after changing Helm values or upgrading chart version
make deploy

# Re-generate Helm values after Terraform changes
make init-values

# Manage Secret Manager secrets interactively
make secrets

# Update kubeconfig for the GKE cluster
make kubeconfig

# SmithDB: run only the commands you need, with your own values
make smithdb-status                                  # read-only: gates, sizing, pods, backfill progress
make smithdb-configure SIZING=<size> CACHE=<cache>  # minimal | small | medium | large; local-ssd | network-disk
make smithdb-phase PHASE=<phase>                     # off | dual-write | backfill | cutover
make deploy-all                                      # apply the change: apply, init-values, deploy
```

`make kubeconfig`는 `helm/scripts/get-kubeconfig.sh`를 감쌉니다. 스크립트를 직접 호출하려면 클러스터 이름, 리전, 프로젝트를 인수로 전달하세요. 생략하면 Terraform 출력에서 읽습니다.

`make smithdb-configure`와 `make smithdb-phase`는 `terraform.tfvars`만 편집하며, 변경은 `make deploy-all`이 적용합니다. 크기를 변경하면 SmithDB 노드 풀이 교체될 수 있습니다. `backfill` 단계를 벗어나면 백필 Job과 그 작업 데이터베이스가 제거됩니다. `make smithdb-phase PHASE=cutover`는 모든 백필 행이 승격될 때까지 실행을 거부하지만, 이전 단계로 이동할 때는 그런 검사가 없습니다.

SmithDB 롤아웃 단계는 배포 가이드의 [SmithDB](https://docs.langchain.com/langsmith/self-host-terraform-gcp-deploy#smithdb)를 참고하세요.

## 애드온

`terraform.tfvars`에서 플래그를 설정한 다음 `make init-values && make deploy`를 실행하세요. `init-values.sh`가 일치하는 예제 파일을 `helm/values/`로 자동 복사합니다.

```hcl
# terraform.tfvars
enable_deployments   = true
enable_fleet         = true   # Fleet (formerly Agent Builder), standalone; no enable_deployments required
enable_agent_builder = false  # deprecated, superseded by enable_fleet; mutually exclusive with it
enable_insights      = true
enable_polly         = true   # Engine chat (formerly LangSmith Chat and Polly); requires enable_deployments = true + entitlement
enable_usage_telemetry = true # extended usage telemetry
```

최초 설치 후 `init-values.sh`를 다시 실행하지 않고 애드온을 추가하려면 수동으로 복사하세요.

```bash
cp helm/values/examples/langsmith-values-agent-deploys.yaml helm/values/
cp helm/values/examples/langsmith-values-fleet.yaml         helm/values/
cp helm/values/examples/langsmith-values-insights.yaml      helm/values/
cp helm/values/examples/langsmith-values-polly.yaml         helm/values/

make deploy
```

## 크기 조정 프로필

`terraform.tfvars`에서 `sizing_profile`을 설정한 다음 `make init-values && make deploy`를 다시 실행하세요.

```hcl
sizing_profile = "production"   # default | minimum | dev | production | production-large
```

| 프로필 | 사용할 시점 |
|---|---|
| `default` | 차트 기본값: 간단한 테스트, 오버레이 적용 없음 |
| `minimum` | 절대 최솟값. `e2-standard-4`에 맞습니다. 비용을 줄여 유지하거나 CI 스모크 테스트에 사용하세요 |
| `dev` | 단일 복제본, 최소 리소스 |
| `production` | HPA를 사용하는 다중 복제본. 실제 워크로드에 권장 |
| `production-large` | 높은 메모리와 CPU. 사용자 50명 이상 또는 초당 트레이스 1000개 이상 |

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

# Gateway and HTTPRoute
kubectl get gateway -n envoy-gateway-system
kubectl get httproute -n langsmith
kubectl get svc -n envoy-gateway-system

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

## gcloud

```bash
# Re-auth if you hit oauth2 invalid_grant / invalid_rapt errors
gcloud auth login
gcloud auth application-default login

# Cluster credentials
gcloud container clusters get-credentials <cluster-name> --region <region> --project <project-id>

# List clusters
gcloud container clusters list --project <project-id>

# Cluster status
gcloud container clusters describe <cluster-name> --region <region> --format="value(status)"

# Cloud SQL
gcloud sql instances list --project <project-id>
gcloud sql instances describe <instance-name> --format="value(ipAddresses)"

# Memorystore Redis
gcloud redis instances list --region <region>
gcloud redis instances describe <instance-name> --region <region> --format="value(host)"

# GCS bucket
gsutil ls gs://<bucket-name>
gsutil iam get gs://<bucket-name>

# Workload Identity binding
gcloud iam service-accounts get-iam-policy <gsa-email> --project <project-id>

# Enabled APIs
gcloud services list --enabled --project <project-id>

# VPC peering
gcloud services vpc-peerings list --network <vpc-name> --project <project-id>

# Secret Manager
gcloud secrets list --project <project-id> --filter="name:langsmith"
gcloud secrets versions access latest --secret=<secret-id> --project <project-id>
```

## Terraform

```bash
cd modules/gcp/infra

terraform init
terraform plan
terraform apply

# Target a specific module
terraform apply -target=module.networking

# Outputs
terraform output
terraform output -raw cluster_name
terraform output -raw storage_bucket_name

# State
terraform state list
terraform state show module.gke_cluster
terraform refresh
```

## 주요 제약 조건

- `terraform destroy` 전에 Helm을 제거하세요. Envoy Gateway 로드 밸런서가 VPC를 참조하므로 남겨 두면 네트워크 삭제가 차단됩니다. 항상 `make uninstall`을 먼저 실행하세요.
- `config.deployment.url`에는 `https://`가 포함되어야 합니다. 프로토콜이 없으면 오퍼레이터가 생성한 에이전트가 `DEPLOYING`에 멈춥니다.
- Agent Server 호스팅 애드온에는 `config.deployment.enabled: true`가 필요합니다. `enabled: true` 없이 URL만 설정하면 아무 알림 없이 `listener`와 `operator`를 건너뜁니다.
- 암호화 키는 처음 활성화한 뒤 절대 변경하면 안 됩니다. `langsmith_insights_encryption_key`나 `langsmith_polly_encryption_key`를 교체하면 기존 암호화 데이터를 영구적으로 사용할 수 없게 됩니다.
- Envoy Gateway IP는 해체할 때 변경됩니다. GCP는 Gateway가 삭제되면 외부 IP를 해제합니다. `terraform destroy` 후 다시 적용했다면 DNS A 레코드를 업데이트하세요.
- 차트 0.16에서 업그레이드할 때는 관문이 있습니다. `values-overrides.yaml`에 `sandboxes.juicefs.csi` 블록이 남아 있거나, JuiceFS CSI 볼륨이나 마운트 파드가 남아 있거나, `helm/values/`에 차트 0.16 SmithDB 오버레이가 남아 있으면 `deploy.sh`가 업그레이드를 거부합니다. 거부할 때마다 이를 해소하는 명령을 출력합니다. 전체 절차는 [차트 0.16에서 업그레이드하기](https://docs.langchain.com/langsmith/self-host-terraform-gcp-deploy#upgrade-from-chart-016)를 참고하세요.
- `langsmith-ksa` 어노테이션은 영구적이지 않습니다. Terraform은 Helm 릴리스 외부의 `k8s-bootstrap` 모듈에서 ServiceAccount를 만들므로 네임스페이스를 삭제하면 남지 않습니다. `deploy.sh`가 이를 멱등적으로 다시 만들고 어노테이션을 다시 추가합니다.

## 해체

!!! warning

    해체하면 Cloud SQL 인스턴스가 영구적으로 삭제됩니다. Cloud SQL은 삭제할 때 최종 스냅샷을 만들지 않습니다. 자동 백업, 온디맨드 백업, 시점 복구 로그가 인스턴스와 함께 삭제됩니다. 데이터를 유지하려면 1단계 전에 이 배포 외부의 버킷으로 내보내세요. 버려도 되는 테스트 스택이라면 내보내기를 건너뛰세요.

```bash
# Export the LangSmith database. Repeat for the SmithDB metastore with
# smithdb_metastore_instance_name and --database=smithdb.
PROJECT_ID=<project-id>
BACKUP_BUCKET=gs://<export-bucket>
PG=$(terraform -chdir=infra output -raw postgres_instance_name)
SA=$(gcloud sql instances describe "$PG" --project "$PROJECT_ID" \
  --format="value(serviceAccountEmailAddress)")
gcloud storage buckets add-iam-policy-binding "$BACKUP_BUCKET" \
  --member="serviceAccount:$SA" --role=roles/storage.objectAdmin
gcloud sql export sql "$PG" "$BACKUP_BUCKET/${PG}-final.sql.gz" \
  --database=langsmith --project "$PROJECT_ID"
```

```bash
# 1. Remove Agent Server hosting resources (if the add-on was enabled)
kubectl delete lgp --all -n langsmith 2>/dev/null || true

# 2. Uninstall LangSmith
make uninstall

# 3. Load the TF_VAR_* secrets
source infra/scripts/setup-env.sh

# 4. Set the teardown flags below in terraform.tfvars, then apply them
terraform -chdir=infra apply \
  -target=module.gke_cluster -target=module.cloudsql \
  -target=module.smithdb -target=module.networking

# 5. Destroy
make destroy
```

```hcl
# terraform.tfvars
gke_deletion_protection      = false
postgres_deletion_protection = false

# Only when enable_smithdb = true and smithdb_metastore_source = "create"
smithdb_metastore_deletion_protection = false

# Optional, any SmithDB install: lets make destroy delete the SmithDB bucket and
# its trace segments. With the default (false), make destroy stops at a
# non-empty SmithDB bucket.
smithdb_bucket_force_destroy = true
```

삭제 보호는 Cloud SQL API 수준에서도 적용되므로, 보호가 이미 꺼져 있더라도 4단계의 대상 지정 적용을 `make destroy` 전에 실행해야 합니다. SmithDB를 활성화한 적이 없다면 `module.smithdb` 대상을 빼세요. 클러스터 내 데이터베이스의 영구 디스크도 삭제하려면 2단계에서 `DELETE_DATA_PVCS=true make uninstall`을 실행하세요.
