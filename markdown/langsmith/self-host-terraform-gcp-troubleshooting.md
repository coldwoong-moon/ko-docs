<!-- 원문: https://docs.langchain.com/langsmith/self-host-terraform-gcp-troubleshooting | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# GCP Terraform 문제 해결

LangChain Terraform 모듈로 GKE에 배포한 셀프 호스팅 LangSmith의 일반적인 문제, 해결 방법, 진단 명령입니다.

이 페이지는 [GCP Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/gcp)로 프로비저닝한 LangSmith 배포의 일반적인 문제, 해결 방법, 진단 명령을 설명합니다.

!!! tip

    업그레이드하기 전에 [LangSmith 셀프 호스팅 변경 로그](https://docs.langchain.com/langsmith/self-hosted-changelog)에서 호환되지 않는 변경 사항과 필수 변수 업데이트를 검토하세요. `kubectl` 명령을 실행하기 전에 `gcloud container clusters get-credentials <cluster-name> --region <region> --project <project-id>`를 실행하세요.

이 페이지에서 사용하는 `kubectl`, `helm`, `gcloud` 호출을 복사해 붙여넣을 수 있는 참고 자료는 [진단 명령](#diagnostic-commands)으로 이동하세요.

## 자동 진단

개별 명령을 실행하기 전에 번들로 제공되는 스크립트를 사용해 보세요.

```bash
# Full deployment health check + next-step guidance
make status

# Check that all required secrets exist in Secret Manager
./infra/scripts/manage-secrets.sh validate

# Interactive Secret Manager tool (list, get, set, validate, delete)
make secrets
```

## 알려진 문제

### terraform apply 실패: GCP API가 활성화되지 않음

**증상**

```
Error 403: ... has not been used in project <project-id> before or it is disabled.
```

**원인:** 필요한 GCP API가 활성화되지 않았습니다. Terraform은 `google_project_service`를 통해 API를 활성화하지만, Terraform이 다른 API를 활성화하려면 `cloudresourcemanager.googleapis.com`이 이미 활성화되어 있어야 합니다.

**해결 방법**

```bash
gcloud services enable cloudresourcemanager.googleapis.com --project <project-id>
cd modules/gcp/infra
terraform apply
```

### 적용 후 GKE 클러스터 API 서버에 접근할 수 없음

**증상**

```
Error: Get "https://<cluster-endpoint>/api/v1/namespaces": dial tcp: connection refused
```

**원인:** GKE 컨트롤 플레인이 완전히 동작하기까지 10~15분이 걸립니다. Terraform은 `RUNNING`을 기다린 다음 90초의 여유를 둡니다. 느린 프로젝트에서는 API의 콜드 스타트 활성화가 이 시간을 넘을 수 있습니다.

**해결 방법:** `RUNNING`이 될 때까지 기다린 다음 다시 실행하세요.

```bash
gcloud container clusters describe <cluster-name> \
  --region <region> --project <project-id> --format="value(status)"

terraform apply
```

### GKE 노드가 참여하지 않음(NotReady)

**증상:** `kubectl get nodes`에 노드가 없거나 노드가 `NotReady`에서 멈춰 있습니다.

**원인:** 노드 풀 서비스 계정에 `roles/container.nodeServiceAccount`가 없거나 VPC 방화벽 규칙이 노드와 컨트롤 플레인 간 통신을 차단합니다.

**해결 방법**

```bash
gcloud container node-pools describe <pool-name> \
  --cluster <cluster-name> --region <region> \
  --format="value(config.serviceAccount)"

gcloud projects add-iam-policy-binding <project-id> \
  --member="serviceAccount:<node-sa-email>" \
  --role="roles/container.nodeServiceAccount"

gcloud compute firewall-rules list --filter="network:<vpc-name>"
```

### GKE 파드에서 Cloud SQL 연결 거부됨

**증상:** 백엔드 로그에 Cloud SQL 비공개 IP에 대한 `connection refused` 또는 `no route to host`가 표시됩니다.

**원인:** 비공개 서비스 연결(VPC 피어링)이 설정되지 않았거나 할당된 IP 범위가 너무 작습니다. 네트워킹 모듈이 실행되기 전에 `servicenetworking.googleapis.com`이 활성화되지 않은 경우에 자주 발생합니다.

**해결 방법**

```bash
gcloud services vpc-peerings list --network <vpc-name> --project <project-id>
gcloud sql instances describe <instance-name> --format="value(ipAddresses)"
gcloud compute networks peerings list --network <vpc-name>
```

Terraform은 `postgres_source = "external"`, `redis_source = "external"`, `enable_sandboxes = true`이거나 SmithDB가 자체 메타스토어를 만들 때 비공개 서비스 연결을 만듭니다. 피어링이 없으면 `terraform.tfvars`에 이 설정 중 하나가 있는지 확인하고 다시 적용하세요.

```bash
terraform apply -target=module.networking
terraform apply
```

### Memorystore Redis 연결 타임아웃

**증상:** 파드가 Redis에 연결할 수 없습니다. 로그에 `dial tcp: connection timed out` 또는 `redis: connection refused`가 표시됩니다.

**원인:** Memorystore `authorized_network`가 GKE VPC와 일치하지 않거나 Redis 비공개 IP가 GKE 서브넷에서 라우팅할 수 없는 범위에 있습니다.

**해결 방법**

```bash
gcloud redis instances describe <instance-name> --region <region> \
  --format="value(host,authorizedNetwork)"

kubectl run redis-test --rm -it --image=redis:7 -n langsmith -- \
  redis-cli -h <redis-private-ip> ping
# Expected: PONG
```

### cert-manager가 Let's Encrypt 인증서를 발급하지 못함

**증상:** `kubectl get certificate -n langsmith`에 `READY=False`가 표시됩니다. HTTP01 챌린지가 실패합니다.

**원인:** DNS A 레코드가 Envoy Gateway IP를 가리키지 않거나 로드 밸런서에서 포트 80이 차단되어 있습니다.

**해결 방법**

```bash
kubectl get gateway -n envoy-gateway-system \
  -o jsonpath='{.items[0].status.addresses[0].value}'

kubectl describe certificate <cert-name> -n langsmith
kubectl get challenges -n langsmith
kubectl describe challenge -n langsmith

dig +short <your-langsmith-domain>
```

인증서를 발급하려면 먼저 DNS A 레코드가 Gateway IP로 확인되어야 합니다. cert-manager의 HTTP01 솔버를 사용하려면 인터넷에서 포트 80에 접근할 수 있어야 합니다.

### LangSmith 파드에서 GCS 버킷 접근 거부됨

**증상:** GCS에 쓸 때 백엔드 로그에 `AccessDeniedException: 403 Insufficient Permission` 또는 `403 Forbidden`이 표시됩니다.

**원인:** 네이티브 GCS 모드(제공되는 기본값)에서는 Workload Identity로 연결된 GCP 서비스 계정에 버킷에 대한 `roles/storage.objectAdmin`이 없거나, 파드의 Kubernetes ServiceAccount에 `iam.gke.io/gcp-service-account` 어노테이션이 없습니다. 선택적 S3 호환 모드에서는 Helm에 전달한 HMAC 자격 증명이 잘못되었거나 해당 서비스 계정에 `roles/storage.objectAdmin`이 없습니다.

**해결 방법**

```bash
# Confirm the bucket and its IAM bindings
helm get values langsmith -n langsmith | grep bucketName
gcloud storage buckets get-iam-policy gs://<bucket-name>

# Native GCS mode: verify the Workload Identity annotation on the pod ServiceAccount
kubectl get serviceaccount langsmith-backend -n langsmith \
  -o jsonpath='{.metadata.annotations.iam\.gke\.io/gcp-service-account}'
```

GCP 서비스 계정에는 버킷에 대한 `roles/storage.objectAdmin`이 있어야 합니다. 어노테이션 자체가 없으면 아래 Workload Identity 절의 해결 방법을 적용하세요. S3 호환 모드에서는 **Cloud Storage** > **Settings** > **Interoperability**에서 HMAC 키를 만드세요. 해당 서비스 계정에도 버킷에 대한 `roles/storage.objectAdmin`이 필요합니다.

### Envoy Gateway 웹훅이 GKE 작업을 차단함

**증상**

```
Error from server (InternalError): failed calling webhook "validate.gateway.envoyproxy.io"
```

**원인:** Envoy Gateway 어드미션 웹훅이 준비되지 않았거나 `caBundle`이 오래되었습니다.

**해결 방법**

```bash
kubectl get pods -n envoy-gateway-system

kubectl rollout restart deployment/envoy-gateway -n envoy-gateway-system
kubectl rollout status deployment/envoy-gateway -n envoy-gateway-system
```

### 다시 적용한 후 Envoy Gateway 외부 IP가 변경됨

**증상:** Terraform을 다시 적용한 후 DNS가 올바른 IP로 확인되지 않거나 기존 방화벽 허용 목록이 동작하지 않습니다.

**원인:** Envoy Gateway 외부 IP는 Terraform이 관리하는 `Gateway` Kubernetes 리소스에 연결되어 있습니다. 리소스가 삭제되고 다시 생성되면(`terraform taint`, 교체를 강제하는 모듈 변경, `terraform destroy` 후 다시 적용) GCP가 새 IP를 발급합니다. 정적 리전 주소를 미리 할당하지 않으면 원래 IP를 예약할 방법이 없습니다.

**예방**

- `Gateway` 리소스를 `terraform taint`하거나 수동으로 삭제하지 마세요.
- `make destroy` + `make apply`는 전체 해체와 재구축에만 사용하세요.
- Gateway를 다시 만들 수 있는 작업을 하기 전에 현재 IP를 기록해 두세요.

**복구:** DNS A 레코드를 새 IP로 업데이트하세요.

```bash
kubectl get gateway -n envoy-gateway-system -o jsonpath='{.items[0].status.addresses[0].value}'

gcloud dns record-sets update <your-domain>. \
  --type=A --ttl=300 \
  --rrdatas=<new-ip> \
  --zone=<zone-name> \
  --project=<project-id>
```

### terraform destroy 실패: 삭제 보호 활성화됨

**증상**

```
Error: googleapi: Error 409: The instance is protected from deletion.
```

**원인:** `gke_deletion_protection`, `postgres_deletion_protection`, `smithdb_metastore_deletion_protection` 중 하나가 `true`입니다. Cloud SQL은 Terraform뿐 아니라 API 수준에서도 삭제 보호를 적용하므로, `terraform.tfvars`를 변경해도 적용하기 전까지는 효과가 없습니다.

**해결 방법**

```hcl
# terraform.tfvars
gke_deletion_protection      = false
postgres_deletion_protection = false

# Only when enable_smithdb = true and smithdb_metastore_source = "create"
smithdb_metastore_deletion_protection = false
smithdb_bucket_force_destroy          = true
```

```bash
source infra/scripts/setup-env.sh

terraform -chdir=infra apply \
  -target=module.gke_cluster -target=module.cloudsql \
  -target=module.smithdb -target=module.networking

make destroy
```

SmithDB를 활성화한 적이 없다면 `module.smithdb` 타깃을 빼세요. 타깃을 지정한 적용은 전체 `make apply`가 다시 만들 클러스터 내 애드온을 조정하지 않습니다.

### Workload Identity가 동작하지 않음(GCS 권한 거부)

**증상**

```
AccessDeniedException: 403 <pod-sa>@<project>.iam.gserviceaccount.com
  does not have storage.objects.create access to the Google Cloud Storage bucket.
```

**원인:** LangSmith 파드가 사용하는 Kubernetes ServiceAccount에 Workload Identity 어노테이션이 없거나 GCP SA에 GCS IAM 바인딩이 없습니다.

**진단**

```bash
kubectl get serviceaccount langsmith-backend -n langsmith \
  -o jsonpath='{.metadata.annotations}' | python3 -m json.tool

BUCKET=$(terraform -chdir=infra output -raw storage_bucket_name)
gsutil iam get gs://$BUCKET | grep -A3 "serviceAccount"

GSA=$(terraform -chdir=infra output -raw workload_identity_service_account_email)
gcloud projects get-iam-policy <project-id> \
  --flatten="bindings[].members" --filter="bindings.members:$GSA"
```

**해결 방법**

```bash
terraform -chdir=infra apply -target=module.iam
make init-values
make deploy
```

### `langsmith-ksa`에 Workload Identity 어노테이션이 없음

**증상:** 오퍼레이터가 생성한 에이전트 파드가 시작되지 않거나 `Pending`에서 멈춥니다. 로그에 권한 오류가 표시됩니다.

**원인:** Terraform은 `k8s-bootstrap` 모듈에서 `langsmith-ksa`를 만들고 `enable_gcp_iam_module = true`일 때만 어노테이션을 추가합니다. `deploy.sh`는 배포할 때마다 어노테이션을 다시 적용합니다. IAM 모듈이 꺼져 있거나, 네임스페이스가 외부에서 삭제되었거나, 이전 배포가 중단된 경우 어노테이션이 없습니다.

**진단**

```bash
kubectl get serviceaccount langsmith-ksa -n langsmith \
  -o jsonpath='{.metadata.annotations.iam\.gke\.io/gcp-service-account}'
```

**해결 방법**

`enable_gcp_iam_module = false`이면 `terraform.tfvars`에서 `true`로 설정하고 `make apply`를 실행하세요. 다른 원인이라면 배포를 다시 실행하거나 ServiceAccount에 수동으로 어노테이션을 추가하세요.

```bash
# Re-run deploy; idempotently creates and annotates langsmith-ksa
make deploy

# Or annotate manually
WI=$(terraform -chdir=infra output -raw workload_identity_annotation)
kubectl create serviceaccount langsmith-ksa -n langsmith --dry-run=client -o yaml \
  | kubectl apply -f -
kubectl annotate serviceaccount langsmith-ksa -n langsmith \
  iam.gke.io/gcp-service-account="$WI" --overwrite
```

### 차트 0.16 샌드박스 값으로 배포가 거부됨

**증상**

```text
ERROR: values-overrides.yaml carries sandboxes.juicefs.csi, the chart 0.16 sandbox schema.
```

**원인:** `values-overrides.yaml`이 차트 0.16용으로 생성되었습니다. 차트 0.17에는 JuiceFS CSI 드라이버가 없으며 `sandboxes.juicefs.csi` 블록을 무시합니다.

**해결 방법:** `make apply`를 실행하고, `make init-values`로 파일을 다시 생성한 다음 `make deploy`를 실행하세요.

### JuiceFS CSI 볼륨이 남아 있어 배포가 거부됨

**증상**

```text
ERROR: namespace langsmith still mounts sandbox volumes through the chart 0.16 JuiceFS CSI driver.
```

**원인:** 차트 0.17은 JuiceFS CSI 드라이버를 제거합니다. PersistentVolumeClaim이나 마운트 파드가 아직 드라이버를 사용하는 동안 업그레이드하면 이전 sandbox-host 파드가 `Terminating`에서 멈춥니다.

**해결 방법:** 드라이버가 아직 실행 중일 때 오류에 출력된 `kubectl delete` 명령을 실행하세요. `kubectl get pods -n langsmith | grep juicefs`에 `juicefs-csi-*` 파드만 나열될 때까지 기다린 다음 `make deploy`를 다시 실행하세요. 실행 중인 샌드박스는 중지됩니다. 데이터는 객체 스토리지와 Redis에 남아 있으며 차트 0.17이 같은 JuiceFS 볼륨을 마운트합니다.

### 차트 0.16 SmithDB 오버레이로 배포가 거부됨

**증상**

```text
ERROR: langsmith-values-smithdb.yaml has chart 0.16 SmithDB values that chart 0.17 rejects:
```

**원인:** `init-values.sh`는 SmithDB 오버레이를 한 번만 복사하므로 차트 0.16 사본이 `helm/values/`에 남아 있습니다. 이 사본은 차트 0.17이 대체한 `local-ssd-storage` 볼륨이나 `smithdb.migration.deployment`를 설정합니다.

**해결 방법:** 사본을 저장하고 0.17 예제에서 시작하세요.

```bash
cp helm/values/langsmith-values-smithdb.yaml helm/values/langsmith-values-smithdb-0.16.yaml
cp helm/values/examples/langsmith-values-smithdb.yaml helm/values/langsmith-values-smithdb.yaml
```

`nodeSelector`, `tolerations`, `volumes`, `volumeMounts`, `resources`를 설정하지 않는 편집 내용만 다시 추가하세요. 이제 생성된 `langsmith-values-smithdb-sizing.yaml`이 이를 설정합니다.

### SmithDB 출력이 없어 `init-values.sh`가 실패함

**증상**

```text
ERROR: enable_smithdb = true but smithdb_helm_values or the resolved metastore TLS
       outputs are missing. The state is older than this module. Run 'make apply'.
```

**원인:** Terraform 상태가 SmithDB 크기 조정과 메타스토어 출력을 추가한 차트 0.17 모듈보다 이전입니다.

**해결 방법:** `make apply`를 실행한 다음 `make init-values`를 실행하세요.

### SmithDB 백필 Job이 변경되어 배포가 거부됨

**증상**

```text
ERROR: the existing <job-name> Job does not match what this deploy renders,
       and a Job's pod template cannot be changed in place:
```

**원인:** 차트 업그레이드나 크기 변경으로 백필 Job의 파드 템플릿이 다르게 렌더링되는데, Kubernetes는 Job의 파드 템플릿 변경을 허용하지 않습니다.

**해결 방법:** 오류에 출력된 명령으로 Job을 삭제한 다음 `make deploy`를 다시 실행하세요. 백필은 작업 데이터베이스에 진행 상황을 유지하므로 새 Job은 처음부터 다시 시작하지 않고 이어서 진행합니다.

### JuiceFS 포맷 Job 실패

**증상**

```text
✗ The JuiceFS format Job for release langsmith failed (<reason>).
```

**원인:** `juicefs-format` Job은 `langsmith-sandbox-host` Workload Identity 바인딩을 통해 GCS 버킷의 샌드박스 볼륨을 포맷합니다. 이유가 `DeadlineExceeded`이면 Job이 300초 안에 끝나지 않은 것이며, 보통 파드를 스케줄링할 수 없었거나 이미지 풀이 느렸기 때문입니다. 다른 이유라면 보통 바인딩이 없거나 오래된 것입니다.

**해결 방법:**

1. 원인을 찾으세요. `DeadlineExceeded`이면 `FailedScheduling` 이벤트나 느린 이미지 풀을 찾으세요.

    ```bash
    kubectl describe job -n langsmith -l app.kubernetes.io/component=juicefs-format
    ```

    다른 이유라면 Job 로그를 읽은 다음 `make apply`를 실행해 Workload Identity 바인딩을 복원하세요.

    ```bash
    kubectl logs -n langsmith -l app.kubernetes.io/component=juicefs-format
    ```

1. 실패한 Job을 삭제하고 다시 배포하세요. Helm은 매니페스트가 바뀌지 않은 실패한 Job을 다시 실행하지 않으므로 먼저 Job을 삭제해야 합니다.

    ```bash
    kubectl delete job -n langsmith -l app.kubernetes.io/component=juicefs-format
    make deploy
    ```

### Helm 릴리스가 `pending-upgrade`에서 멈춤

**증상**

```
Error: UPGRADE FAILED: another operation (install/upgrade/rollback) is in progress
```

**원인:** 이전 `helm upgrade`가 중단되었습니다(`--wait` 중 Ctrl+C). Helm이 릴리스를 잠긴 상태로 남겼습니다.

**해결 방법:** `deploy.sh`가 이 상태를 감지하고 자동으로 복구합니다. 수동으로 실행하는 경우 다음과 같이 하세요.

```bash
helm rollback langsmith -n langsmith --wait --timeout 5m
make deploy
```

### Secret Manager 접근 거부됨

**증상**

```
ERROR: PERMISSION_DENIED: Permission 'secretmanager.versions.access'
  denied on resource 'projects/.../secrets/...'
```

**원인:** `secretmanager.googleapis.com`이 활성화되지 않았거나 운영자 계정에 `roles/secretmanager.admin`이 없습니다.

**해결 방법**

```bash
gcloud services enable secretmanager.googleapis.com --project <project-id>

gcloud projects add-iam-policy-binding <project-id> \
  --member="user:$(gcloud config get account)" \
  --role="roles/secretmanager.admin"
```

프로젝트 전체 `roles/secretmanager.secretAccessor` 권한이 이제 선택 사항이므로, LangSmith 서비스 계정으로 Secret Manager를 읽는 직접 추가한 워크로드는 `main`이나 `v0.17.x` 태그로 업그레이드한 후 접근을 잃습니다. 특정 시크릿에 대한 접근을 부여하거나 `grant_project_secret_accessor = true`를 설정하고 `make apply`를 실행하세요.

### `langsmith-postgres-credentials` 또는 `langsmith-redis-credentials` Secret 누락

**증상:** 배포 직후 파드가 데이터베이스 연결 오류로 충돌하거나, `kubectl get secrets -n langsmith`에 `langsmith-postgres-credentials` / `langsmith-redis-credentials`가 나열되지 않습니다.

**원인:** `k8s-bootstrap` 모듈은 `postgres_source` 또는 `redis_source`가 `external`일 때 이 Secret을 만듭니다. `terraform apply`를 실행하지 않았거나, 도중에 실패했거나, 네임스페이스가 외부에서 삭제된 경우 Secret이 없습니다.

**해결 방법**

```bash
terraform -chdir=infra apply -target=module.k8s_bootstrap

kubectl get secret langsmith-postgres-credentials -n langsmith
kubectl get secret langsmith-redis-credentials -n langsmith
```

## 진단 명령

### 클러스터 접근

```bash
gcloud container clusters get-credentials <cluster-name> --region <region> --project <project-id>
kubectl config current-context
kubectl get nodes -o wide
```

### 파드

```bash
kubectl get pods -n langsmith
kubectl get pods -n langsmith -w
kubectl describe pod <pod-name> -n langsmith
kubectl logs <pod-name> -n langsmith --tail=50
kubectl logs <pod-name> -n langsmith --previous --tail=50
kubectl logs -n langsmith deploy/langsmith-backend --tail=100 -f
```

### TLS와 인증서

```bash
kubectl get certificate -n langsmith
kubectl describe certificate <cert-name> -n langsmith
kubectl get challenges -n langsmith
kubectl get clusterissuer
```

### Gateway와 로드 밸런서

```bash
kubectl get gateway -n envoy-gateway-system
kubectl get httproute -n langsmith
kubectl get svc -n envoy-gateway-system -o wide
kubectl get pods -n envoy-gateway-system
```

### Helm

```bash
helm status langsmith -n langsmith
helm history langsmith -n langsmith
helm get values langsmith -n langsmith
```

### Agent Server 호스팅 {#langsmith-deployment}

```bash
kubectl get pods -n langsmith | grep -E "host-backend|listener|operator"
kubectl get lgp -n langsmith
kubectl get crd | grep langchain
```

### Workload Identity와 IAM

```bash
kubectl get serviceaccount langsmith-backend -n langsmith \
  -o jsonpath='{.metadata.annotations}' | python3 -m json.tool

kubectl get serviceaccount langsmith-ksa -n langsmith \
  -o jsonpath='{.metadata.annotations.iam\.gke\.io/gcp-service-account}'

BUCKET=$(terraform -chdir=infra output -raw storage_bucket_name 2>/dev/null)
gsutil iam get gs://$BUCKET

gcloud iam service-accounts list --project <project-id> --filter="displayName:langsmith"
```

### 시크릿과 부트스트랩

```bash
kubectl get secrets -n langsmith
kubectl get secret langsmith-postgres-credentials -n langsmith
kubectl get secret langsmith-redis-credentials -n langsmith

kubectl get secret langsmith-postgres-credentials -n langsmith \
  -o jsonpath='{.data.connection_url}' | base64 --decode

gcloud secrets list --project <project-id> --filter="name:langsmith"

gcloud secrets versions access latest \
  --secret=langsmith-<prefix>-<env>-postgres-password \
  --project <project-id>

./infra/scripts/manage-secrets.sh validate
```

### 빠른 상태 확인

```bash
echo "=== Context ===" && kubectl config current-context
echo "=== Nodes ===" && kubectl get nodes
echo "=== Pods ===" && kubectl get pods -n langsmith
echo "=== Certificate ===" && kubectl get certificate -n langsmith
echo "=== Gateway ===" && kubectl get gateway -n envoy-gateway-system
echo "=== Secrets ===" && kubectl get secrets -n langsmith | grep -E "langsmith-postgres-credentials|langsmith-redis-credentials"
echo "=== Helm ===" && helm status langsmith -n langsmith 2>/dev/null | grep -E "STATUS|LAST DEPLOYED"
```
