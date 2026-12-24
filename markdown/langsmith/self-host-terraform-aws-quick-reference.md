<!-- 원문: https://docs.langchain.com/langsmith/self-host-terraform-aws-quick-reference | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# AWS Terraform 빠른 참조

AWS EKS의 셀프 호스팅 LangSmith를 위한 Make 타깃, Terraform 명령, kubectl, AWS CLI, Helm 작업입니다.

[AWS Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/aws)로 프로비저닝한 AWS LangSmith 배포의 일상 운영을 위한 명령 모음입니다. 모든 `make` 타깃은 `modules/aws/`에서 실행합니다. 간단한 요약을 보려면 `make help`를 실행하세요.

전체 배포 설정은 [AWS 배포 가이드](https://docs.langchain.com/langsmith/self-host-terraform-aws-deploy)를 참고하세요.

## 최초 설정

```bash
cd terraform/modules/aws

# 1. Generate terraform.tfvars (interactive wizard)
make quickstart

# 2. Load secrets into SSM Parameter Store and export TF_VAR_* into your shell.
#    Use `source`: Make runs each target in a subshell.
source infra/scripts/setup-env.sh

# 2a. Confirm secrets and TF_VAR_* are set (optional but recommended)
make secrets

# 3. Provision infrastructure
make init
make plan       # review: confirm no unexpected destroy or replace actions
make apply

# 4. Point kubectl at the EKS cluster
source infra/scripts/set-kubeconfig.sh

# 5. Generate Helm values from Terraform outputs
make init-values

# 5a. Verify post-infra state (optional)
make preflight-post

# 6. Deploy LangSmith
make deploy
```

`make quickstart`와 `source infra/scripts/setup-env.sh`를 완료한 뒤의 빠른 경로는 다음과 같습니다.

```bash
make quickdeploy        # interactive (prompts before terraform apply)
make quickdeploy-auto   # non-interactive (auto-approves terraform)
```

## 구축 이후 운영

```bash
# Check deployment state across all layers; print next-step guidance
make status

# Re-deploy after editing Helm values or upgrading
make deploy

# Pin a chart version for one deploy (or set langsmith_helm_chart_version in tfvars)
CHART_VERSION=<version> make deploy

# Raise the Helm timeout (default 30m)
HELM_TIMEOUT=45m make deploy

# Re-generate Helm values after Terraform changes
make init-values

# Re-sync ESO secrets without redeploying
make apply-eso

# Check SSM secrets and TF_VAR_* export status (read-only)
make secrets

# List all SSM parameters with last-modified timestamps
make secrets-list

# Manage SSM secrets interactively (view, set, diff vs cluster)
make ssm

# Point kubectl at the EKS cluster
source infra/scripts/set-kubeconfig.sh
```

## 사전 점검

```bash
# Pre-Terraform: AWS credentials + IAM permissions
make preflight

# Post-infra (after make init-values): kubectl, SSM params, Helm values, TLS config
make preflight-post

# SSM only: confirm all parameters are populated (after sourcing setup-env.sh)
make preflight-ssm
```

## 애드온

애드온은 `infra/terraform.tfvars`의 `enable_*` 플래그로 제어합니다. 플래그를 설정하고, `make apply`를 실행하고, `make init-values`를 다시 실행해 일치하는 값 파일을 복사한 다음 `make deploy`를 실행하세요. Fleet, Insights, 외부 스토리지를 사용하는 [Engine chat](https://docs.langchain.com/langsmith/ask-engine), 샌드박스, SmithDB는 모두 Terraform 리소스를 만듭니다.

```hcl
# infra/terraform.tfvars
enable_deployments     = true   # Agent Server hosting (listener, operator, host-backend)
enable_fleet           = true   # Fleet (formerly Agent Builder); needs external Postgres and Redis when fleet_storage = "external" (default)
enable_insights        = true   # AI-powered trace analysis
enable_polly           = true   # Engine chat (formerly LangSmith Chat and Polly)
enable_usage_telemetry = false  # Extended usage telemetry
```

```bash
make apply
make init-values
make deploy
```

`enable_agent_builder`는 차트 v16에서 제거되었습니다. `true`로 설정하면 `terraform plan`에서 유효성 검사에 실패하므로 대신 `enable_fleet`을 사용하세요.

## 크기 조정 프로필

`terraform.tfvars`에서 `sizing_profile`을 설정한 다음 `make init-values && make deploy`를 다시 실행하세요.

```hcl
sizing_profile = "production"        # multi-replica with HPA (recommended)
sizing_profile = "production-large"  # high-volume (~50 users, ~1000 traces/sec)
sizing_profile = "dev"               # single-replica, minimal resources
sizing_profile = "minimum"           # smallest footprint, for constrained clusters
sizing_profile = "default"           # chart defaults (no sizing file)
```

## Make 타깃

### 설정과 시크릿

| 명령 | 설명 |
|---|---|
| `make quickstart` | 대화형 마법사. `infra/terraform.tfvars`(리전, 노드 크기, TLS 방법, 애드온)를 생성합니다. |
| `make setup-env` | 셸에 시크릿을 불러오는 정확한 `source` 명령을 출력합니다. 변수를 직접 내보낼 수는 없습니다. |
| `make secrets` | 매개변수별 SSM 시크릿 상태(`✓ SET` / `✗ MISSING`)를 표시하고, `TF_VAR_*` 내보내기를 확인하고, 다음 단계를 알려 줍니다. |
| `make secrets-list` | 이 배포의 모든 SSM 매개변수를 마지막 수정 타임스탬프와 함께 나열합니다. |
| `make ssm` | 대화형 SSM 매개변수 관리자. 보기, 설정, 검증, 클러스터 Secret과의 차이 비교를 할 수 있습니다. 값을 교체하려면 새 값을 설정하세요. |

### 사전 점검

| 명령 | 설명 |
|---|---|
| `make preflight` | Terraform을 실행하기 전에 AWS 자격 증명, IAM 권한, 필요한 CLI 도구를 확인합니다. |
| `make preflight-post` | `make init-values` 이후, `make deploy` 이전에 실행합니다. kubectl 컨텍스트, 클러스터 연결 가능 여부, SSM 매개변수 입력 여부, Helm 값 존재 여부, TLS 구성을 확인합니다. |
| `make preflight-ssm` | SSM 매개변수만 확인합니다. `preflight-post`보다 범위가 좁습니다. |

### 인프라

`make init`, `make plan`, `make apply`, `make destroy`는 `ARGS`를 Terraform에 그대로 전달합니다. 예: `make plan ARGS="-target=module.eks"`, `make plan ARGS="-out=tfplan"` 후 `make apply ARGS="tfplan"`, `make apply ARGS="-auto-approve"`, `make init ARGS="-upgrade"`.

| 명령 | 설명 |
|---|---|
| `make init` | `terraform init`. 프로바이더와 모듈을 다운로드합니다. 다시 실행해도 안전합니다. |
| `make plan` | `terraform plan`. 변경 사항을 미리 봅니다. 적용하기 전에 매번 검토하세요. |
| `make apply` | `terraform apply`. VPC, EKS, RDS, ElastiCache, S3, ALB, IRSA를 프로비저닝합니다. |
| `make destroy` | `terraform destroy`. 모든 인프라를 해체합니다. 먼저 `make uninstall`을 실행하고 삭제 보호를 끄세요. 다음 단계로 `make purge-secrets`를 출력합니다. |
| `make tf ARGS="<subcommand>"` | `infra/`에서 임의의 Terraform 하위 명령을 실행합니다. 예: `make tf ARGS="output -raw cluster_name"` 또는 `make tf ARGS="state list"`. |
| `make purge-secrets` | `make destroy` 이후 이 배포의 SSM 매개변수를 삭제합니다. Terraform 상태에 리소스가 남아 있으면 거부하고, 확인을 위해 접두사를 입력하도록 요청합니다. |
| `make teardown-byo-sg BYO_SECURITY_GROUP_IDS="sg-..."` | `make destroy`가 VPC를 제거할 수 있도록, 모듈이 만든 VPC에서 Terraform 외부에서 생성된 보안 그룹을 삭제합니다. |

### Helm 배포

| 명령 | 설명 |
|---|---|
| `make init-values` | Terraform 출력에서 `helm/values/langsmith-values-overrides.yaml`을 생성합니다. `enable_*` 플래그에 따라 애드온 값 파일을 복사합니다. |
| `make deploy` | Helm으로 LangSmith를 배포하거나 업그레이드합니다. kubeconfig 업데이트, 사전 점검, ESO 동기화, 계층화된 값 구성, 핵심 준비 상태 확인을 실행합니다. 멈춰 있는 `pending-upgrade` 또는 `pending-install` 릴리스를 정리하고 오래된 ALB 호스트 이름을 새로 고칩니다. |
| `make apply-eso` | ESO `ClusterSecretStore`와 `ExternalSecret`만 다시 적용합니다. 시크릿을 교체한 뒤 전체 Helm 재배포 없이 사용하세요. |
| `make uninstall` | LangSmith Helm 릴리스를 제거합니다. Terraform 인프라는 그대로 유지됩니다. `DELETE_DATA_PVCS=true`를 사용하면 ClickHouse PVC도 삭제합니다. |

### 빠른 경로

| 명령 | 설명 |
|---|---|
| `make quickdeploy` | 하나의 명령으로 전체를 배포합니다. `terraform apply`, kubeconfig, `init-values`, 관문이 있는 Helm 배포를 연결합니다. `make quickstart`와 source한 `setup-env.sh`가 필요합니다. |
| `make quickdeploy-auto` | `quickdeploy`와 같지만 비대화형입니다. terraform에 `-auto-approve`를 전달합니다. |
| `make deploy-all` | `make apply`, `make kubeconfig`, `make init-values`, `make deploy`를 순서대로 실행합니다. `make deploy`는 설치하기 전에 kubeconfig를 새로 고칩니다. |

### 유틸리티

| 명령 | 설명 |
|---|---|
| `make status` | 모든 계층의 배포 상태를 확인하고 다음에 실행할 항목을 출력합니다. SmithDB가 활성화되어 있으면 SmithDB 수집 및 쿼리 관문을 보고합니다. |
| `make status-quick` | `status`와 같지만 SSM, kubeconfig, Helm 릴리스, Kubernetes 쿼리를 건너뜁니다(더 빠름). |
| `make kubeconfig` | 실행할 `source infra/scripts/set-kubeconfig.sh` 명령을 출력합니다. 이를 source하면 `~/.kube/config`를 편집하는 대신 전용 `~/.kube/langsmith-<cluster>` 파일로 `KUBECONFIG`를 내보냅니다. |
| `make tls` | BYO ACM 인증서 + Route 53 A 별칭. `langsmith_domain`이 설정되어 있고 DNS 연결이 필요할 때 사용하세요. |
| `make clean` | 로컬 Terraform 상태, 백업, 로그, 생성된 Helm 값, `terraform.tfvars`를 제거합니다. `make destroy`와 `make purge-secrets` 이후에 실행하세요. Terraform 상태가 아직 리소스를 추적하거나 SSM 매개변수가 남아 있으면 거부합니다. 상태는 없지만 로컬 상태 백업이 남아 있으면 제거하기 전에 `DELETE BACKUPS`를 입력하도록 요청합니다. |

### 테스트

| 명령 | 설명 |
|---|---|
| `make test-e2e` | 현재 클러스터에 대한 종단 간 게이트웨이 테스트(ALB 또는 Envoy Gateway). |
| `make test-permutations` | 현재 클러스터에서 순열 테스트를 순차적으로 실행합니다. 일부만 실행하려면 `ARGS="1 2 5"`를 사용하세요. |
| `make test-parallel` | 격리된 클러스터에서 순열 테스트를 병렬로 실행합니다. 고객의 클러스터는 건드리지 않습니다. |
| `make test-quickstart` | `make quickstart`의 Route 53 선택지와 업데이트 모드 기본값을 테스트합니다. AWS를 호출하지 않습니다. |

## kubectl

```bash
# Pod health
kubectl get pods -n langsmith
kubectl get pods -n langsmith -w
kubectl describe pod <pod-name> -n langsmith
kubectl logs <pod-name> -n langsmith --tail=100 -f
kubectl logs <pod-name> -n langsmith --previous --tail=50

# Gateway routes (default Envoy Gateway mode)
kubectl get gateway,httproute -n langsmith

# Ingress (classic ALB Ingress mode only)
kubectl get ingress -n langsmith
kubectl describe ingress -n langsmith

# External Secrets Operator sync status
kubectl get externalsecret langsmith-config -n langsmith

# TLS
kubectl get certificate -n langsmith
kubectl get challenges -n langsmith
kubectl describe certificate <cert-name> -n langsmith

# Helm
helm status langsmith -n langsmith
helm history langsmith -n langsmith
helm get values langsmith -n langsmith

# IRSA: check per-component service account annotations
kubectl get sa -n langsmith -o yaml | grep eks.amazonaws.com

# Agent Server hosting
kubectl get lgp -n langsmith
kubectl get crd | grep langchain
kubectl get pods -n keda
```

## AWS CLI

```bash
# EKS
aws eks list-clusters --region <region>
aws eks describe-cluster --name <cluster-name> --region <region>
aws eks update-kubeconfig --region <region> --name <cluster-name>

# RDS
aws rds describe-db-instances \
  --query "DBInstances[?contains(DBInstanceIdentifier,'<name_prefix>-<environment>')]"

# ElastiCache
aws elasticache describe-cache-clusters \
  --query "CacheClusters[?contains(CacheClusterId,'<name_prefix>-<environment>')]"

# S3
aws s3 ls s3://<bucket-name>
aws s3api get-bucket-location --bucket <bucket-name>

# ALB
aws elbv2 describe-load-balancers \
  --query "LoadBalancers[?contains(LoadBalancerName,'<name_prefix>-<environment>')]"

# VPC endpoint
aws ec2 describe-vpc-endpoints \
  --filters "Name=service-name,Values=com.amazonaws.<region>.s3" \
  --query "VpcEndpoints[].State"

# SSM secrets (names only, so no secret value is printed)
aws ssm get-parameters-by-path --path "/langsmith/<name_prefix>-<environment>/" \
  --query "Parameters[].Name"

# IAM role
aws iam get-role --role-name <irsa-role-name>
```

## Terraform

`modules/aws/`에서 다음을 실행하세요.

```bash
make plan ARGS="-target=module.eks"
make apply ARGS="-target=module.eks"
make tf ARGS="output"
make tf ARGS="output -raw cluster_name"
# Entry point in Envoy (default), Istio, and NGINX modes; unused in classic ALB Ingress mode
make tf ARGS="output -raw alb_dns_name"
make tf ARGS="output -raw langsmith_irsa_role_arn"
make tf ARGS="output -raw bucket_name"
make tf ARGS="state list"
```

## 해체

!!! warning

    해체하면 LangSmith 데이터가 영구적으로 삭제됩니다. 1단계는 ClickHouse 볼륨을, 4단계는 S3의 모든 트레이스 객체를, 6단계는 SSM 매개변수를 삭제합니다. 이 매개변수에는 절대 변경하면 안 되는 API 키 솔트, JWT 시크릿, 암호화 키가 포함됩니다. `-final` RDS 스냅샷에서 복원한 데이터베이스에는 이 값들이 필요합니다. 원래 솔트와 키가 없으면 기존 API 키가 동작하지 않고 암호화된 데이터를 읽을 수 없습니다. 스냅샷을 보관한다면 `make purge-secrets` 전에 SSM 매개변수를 안전한 위치로 내보내세요.

```bash
cd terraform/modules/aws

# 1. Uninstall LangSmith. DELETE_DATA_PVCS=true also deletes the ClickHouse PVC,
#    whose EBS volume is otherwise left behind after destroy.
DELETE_DATA_PVCS=true make uninstall

# 2. Load the database and Redis credentials that apply and destroy require
source infra/scripts/setup-env.sh

# 3. Turn off deletion protection in infra/terraform.tfvars, then apply:
#      postgres_deletion_protection          = false
#      smithdb_metastore_deletion_protection = false   # only if SmithDB is enabled
make apply

# 4. Empty the trace bucket, which Terraform cannot delete while it holds objects
aws s3 rm s3://<bucket-name> --recursive

# 5. Destroy infrastructure
make destroy

# 6. Delete this deployment's SSM parameters
make purge-secrets

# 7. Remove local state, generated values, logs, and terraform.tfvars
make clean
```

SmithDB가 활성화되어 있으면 `make destroy` 전에 SmithDB 버킷도 비우거나 3단계에서 `smithdb_s3_force_destroy = true`를 설정하세요. 버킷 버전 관리가 활성화되어 있으면 `aws s3 rm`은 이전 객체 버전을 남기므로 S3 콘솔이나 `aws s3api delete-objects`로 삭제하세요.

Terraform 외부에서 만든 보안 그룹이 남아 있어 `make destroy`가 모듈이 만든 VPC를 삭제할 수 없으면 `make teardown-byo-sg BYO_SECURITY_GROUP_IDS="sg-..."`를 실행한 다음 `make destroy`를 다시 실행하세요. `create_vpc = false`이면 스크립트가 실행을 거부합니다.

`postgres_skip_final_snapshot = true`가 아니면 RDS는 `<identifier>-final`이라는 최종 스냅샷을 만듭니다. SmithDB가 활성화되어 있으면 `smithdb_metastore_skip_final_snapshot = true`가 아닌 한 메타스토어 RDS도 `-final` 스냅샷을 만듭니다. 해당 스냅샷이 아직 있으면 다시 destroy할 때 `DBSnapshotAlreadyExists`와 함께 실패합니다.
