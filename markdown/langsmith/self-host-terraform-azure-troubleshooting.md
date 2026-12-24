<!-- 원문: https://docs.langchain.com/langsmith/self-host-terraform-azure-troubleshooting | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Azure Terraform 문제 해결

LangChain Terraform 모듈로 배포한 Azure AKS의 셀프 호스팅 LangSmith에서 흔히 발생하는 문제, 해결 방법, 진단 명령입니다.

이 페이지는 [Azure Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/azure)로 프로비저닝한 LangSmith 배포에서 흔히 발생하는 문제, 해결 방법, 진단 명령을 설명합니다.

!!! tip

    업그레이드하기 전에 [LangSmith 셀프 호스팅 변경 로그](https://docs.langchain.com/langsmith/self-hosted-changelog)에서 호환성을 깨는 변경과 필요한 변수 업데이트를 검토하세요. `kubectl` 명령을 실행하기 전에 `make kubeconfig`를 실행하세요. 이 명령은 클러스터 자격 증명을 가져오고, Microsoft Entra ID 클러스터에서는 `kubelogin`에 맞게 변환합니다.

이 페이지 전체에서 사용하는 `kubectl`, `helm`, `az` 호출을 복사해 붙여 넣을 수 있는 레퍼런스는 [진단 명령](#diagnostic-commands)으로 건너뛰세요.

## 인프라 단계

### 리소스 이름이 이미 전역에서 사용 중임

**증상:** `terraform apply`가 `The name 'langsmith-redis-dev' is not available`, `StorageAccountAlreadyTaken`, `VaultAlreadyExists`로 실패합니다.

**원인:** Postgres, Redis, Storage, Key Vault 이름은 모든 Azure 테넌트에서 전역입니다. `unique_resource_names = false`(기본값)이면 이름이 `name_prefix`에서만 도출되므로, `name_prefix`가 같은 다른 배포가 이미 그 이름을 갖고 있을 수 있습니다. 이전 `terraform destroy`에서 소프트 삭제된 Key Vault도 보존 기간이 끝날 때까지 이름을 보유합니다.

**해결 방법:**

- 새 배포: `terraform.tfvars`에서 `unique_resource_names = true`를 설정하세요. 기본 이름이 `langsmith`에서 `ls`로 바뀌고 네 개의 전역 이름에 구독 ID와 `name_prefix`의 해시가 붙습니다.
- 기존 배포: 모든 리소스의 이름을 바꾸고 다시 만드는 `unique_resource_names`를 변경하지 마세요. `postgres_name`, `redis_name`, `storage_account_name`, `keyvault_name`으로 충돌하는 이름만 고정하세요.
- `unique_resource_names = true`에서 첫 적용이 실패한 경우: `name_suffix_salt = "2"`를 설정해 해시된 네 이름을 모두 순환하세요. 운영 중인 배포에서는 이렇게 하면 Postgres, Redis, Storage, Key Vault가 삭제되고 다시 생성됩니다.

적용하기 전에 `make preflight`를 실행하세요. Azure 가용성 API로 Postgres, Storage, Key Vault 이름과 `dns_label`을 확인합니다. Redis 이름은 가용성을 확인할 수 없습니다.

### `K8sVersionNotSupported`: 버전이 LTS 전용임

**증상**

```text
Error: creating Kubernetes Cluster ... unexpected status 400
"code": "K8sVersionNotSupported"
"message": "Managed cluster ... is on version 1.32.x, which is only available for Long-Term Support (LTS).
If you intend to onboard to LTS, please ensure the cluster is in Premium tier ..."
```

**원인:** Azure는 주기적으로 마이너 버전을 Standard 계층 지원에서 제외하고 LTS 전용으로 옮깁니다. 2026년 4월 기준으로 `eastus`에서 1.32 이하는 LTS 전용입니다. Standard 계층 클러스터는 1.33 이상을 사용해야 합니다.

**해결 방법:** `aks_kubernetes_version`을 `KubernetesOfficial` 지원이 있는 버전으로 설정하세요. 모듈의 기본값은 `1.35`입니다.

```bash
az aks get-versions --location eastus -o table
# Versions with KubernetesOfficial in SupportPlan column work on Standard tier
```

`terraform.tfvars`에서 `aks_kubernetes_version` 고정을 제거하거나 업데이트한 다음 `make apply`를 실행하세요. 1.32의 기존 클러스터는 계속 실행됩니다. 새 클러스터 생성만 차단됩니다.

### vCPU 할당량 초과

**증상(오토스케일러 백오프, 파드 Pending):**

```text
Warning  FailedScheduling     pod/langsmith-backend-xxx  0/1 nodes are available: 1 Too many pods.
Normal   NotTriggerScaleUp    pod/langsmith-backend-xxx  pod didn't trigger scale-up: 2 in backoff after failed scale-up
```

**증상(노드 풀 순환):**

```text
Error: creating temporary Agent Pool ... "code": "ErrCode_InsufficientVCPUQuota",
"message": "Insufficient vcpu quota requested 8, remaining 2 for family standardDSv5Family for region eastus."
```

**원인:** VM 제품군별 리전 vCPU 할당량 때문입니다. `eastus`에서 `standardDSv5Family`의 기본값은 10코어인 경우가 많습니다. 모듈 기본값인 `Standard_D8s_v5` 노드 하나가 8코어를 사용하므로 2코어만 남습니다.

**`max_pods = 30`이 문제를 일으키는 이유:** 기본 설치는 약 37개의 파드(LangSmith 약 17개와 시스템 약 20개)를 실행하는데, 이는 AKS 기본값인 노드당 30개보다 많습니다. 따라서 오토스케일러가 두 번째 노드를 추가하려다 할당량에 도달해 물러납니다. 모듈 기본값인 `default_node_pool_max_pods = 60`이면 모든 파드가 노드 하나에 들어갑니다. `terraform.tfvars`가 이 값을 낮추지 않는지 확인하세요.

다중 데이터 플레인(데이터 플레인 3개)의 **권장 할당량**은 32코어입니다.

**할당량 증가 요청:**

```bash
# Azure portal usually auto-approves within minutes:
# Portal > Subscriptions > <sub> > Usage + Quotas > search "DSv5" > eastus > Request increase > 32

# Or via CLI
az quota update \
  --resource-name "standardDSv5Family" \
  --scope /subscriptions/<sub-id>/providers/Microsoft.Compute/locations/eastus \
  --limit-object value=32 limit-type=Independent \
  --resource-type dedicated

az vm list-usage --location eastus --query "[?contains(name.value,'DSv5')]" -o table
```

**대안: DSv5 할당량이 소진된 경우 VM 제품군 바꾸기:** `default_node_pool_vm_size = "Standard_D8s_v3"`를 설정하고 `additional_node_pools`의 `large` 풀에 `Standard_D16s_v3`를 사용하세요. vCPU와 RAM은 같고 할당량 풀만 다릅니다. 할당량이 확보되면 v5로 돌아가세요. Azure가 퇴역시킨 DSv2(`Standard_DS4_v2`, `Standard_DS5_v2`)로는 대체하지 마세요.

!!! note

    기존 노드 풀에서는 `max_pods`를 변경할 수 없습니다. 첫 `terraform apply` 전에 설정하세요.

### `LocationIsOfferRestricted`: 리전에서 Postgres Flexible Server가 차단됨

**증상:** AKS는 성공적으로 생성되지만 Postgres가 `Status: "LocationIsOfferRestricted"` 또는 `ParameterOutOfRange: The value of the 'Version' should be in: []`로 실패합니다.

**원인:** Azure는 일부 구독 제안 유형(Free Trial, Visual Studio 및 MSDN 크레딧, Azure Pass, 일부 후원 구독)이 수요가 많은 리전에서 PostgreSQL Flexible Server를 프로비저닝하는 것을 차단합니다. 결과를 결정하는 것은 리전이 아니라 구독 유형입니다. `make preflight`는 적용을 시작하기 전에 이를 보고합니다.

**해결 방법:** 다음 중 하나를 사용하세요. 위에 있을수록 권장됩니다.

1. 구독을 Pay-As-You-Go로 전환합니다.
2. [aka.ms/postgres-request-quota-increase](https://aka.ms/postgres-request-quota-increase)에서 예외를 요청합니다.
3. 개발 또는 데모 배포에서는 `postgres_source = "in-cluster"`를 설정합니다. 프로덕션에는 적합하지 않습니다.
4. `terraform.tfvars`에서 `location`을 변경합니다. Postgres는 VNet과 같은 리전에 있어야 하므로 배포 전체가 이동합니다.

### 데이터베이스 SKU 제품군의 할당량이 리전에 없음

**증상:** 적용이 리소스 그룹, VNet, AKS를 만든 다음, `eastus`의 `standardDDSv5Family`처럼 vCPU 제품군과 리전을 지정한 할당량 오류로 Flexible Server에서 실패합니다.

**원인:** Postgres Flexible Server는 `Microsoft.Compute`의 제품군별 vCPU 할당량을 사용합니다. 새 구독은 일부 제품군의 제한이 0인 경우가 많습니다. `make preflight`는 `postgres_sku_name`을 제품군에 대응시키고, 제한이 0이면 적용을 시작하기 전에 실패합니다.

**해결 방법:** [aka.ms/postgres-request-quota-increase](https://aka.ms/postgres-request-quota-increase)에서 증가를 요청하거나, 할당량이 있는 제품군의 SKU로 `postgres_sku_name`을 설정하세요.

```bash
az vm list-usage -l eastus --only-show-errors --query "[?limit=='0'].name.value" -o tsv
```

### `roleAssignments/write`에서 `AuthorizationFailed`

**증상:** 리소스는 정상적으로 생성되지만 역할 할당이 `does not have authorization to perform action 'Microsoft.Authorization/roleAssignments/write'`로 실패합니다.

**원인:** 배포하는 ID에 Contributor는 있지만 역할 할당 역할이 없습니다. 모듈은 자체 관리 ID에 대한 역할 할당을 만드는데 Contributor로는 할 수 없습니다. ID에 이미 User Access Administrator가 있다면, 구독이 `principalType`에 대한 ABAC 조건으로 그 권한을 제한하고 있을 수 있으며 이때도 같은 메시지가 반환됩니다.

**해결 방법:**

- 구독 범위에서 `Role Based Access Control Administrator`를 부여하거나, 두 역할 대신 `Owner`를 부여하세요. 적용 전에 `make preflight`를 실행해 배포하는 ID의 역할을 확인하세요.
- `principalType` 조건의 경우 대화형 `az login`에는 `terraform_principal_type = "User"`를, CI에는 `"ServicePrincipal"`을 설정하세요. 조건이 서비스 주체만 허용한다면 `keyvault_manage_terraform_admin_assignment = false`와 `keyvault_manage_secrets = false`를 설정하세요. 테넌트 관리자에게 볼트에 대한 Key Vault Secrets Officer를 부여받은 다음 `make seed-secrets`로 시크릿을 기록하세요.

전체 권한 목록은 [PERMISSIONS.md](https://github.com/langchain-ai/terraform/blob/main/modules/azure/PERMISSIONS.md)를 참고하세요.

### `terraform plan` 중 읽기에서 `AuthorizationFailed`

**증상:** 적용된 배포에 대한 `terraform plan`이 새로 고치는 동안 `Microsoft.Network/publicIPAddresses/read` 같은 `read` 작업에서 403으로 실패합니다.

**원인:** 새로 고침은 상태의 모든 리소스를 읽습니다. 이전에 되던 읽기가 실패하기 시작했다면 보통 Privileged Identity Management(PIM) 활성화가 만료된 것입니다. `az login`을 다시 실행해도 해결되지 않습니다.

**해결 방법:** Azure 포털(PIM > My roles > Activate)에서 적용에 걸리는 시간보다 길게 역할을 다시 활성화하세요. `make preflight`는 활성 PIM 활성화의 남은 시간을 출력합니다.

### 프라이빗 엔드포인트 생성 시 `LinkedAuthorizationFailed`

**증상:** `storage_private_dns_zone_id` 또는 `keyvault_private_dns_zone_id`를 설정하면 `make apply`가 프라이빗 엔드포인트를 만들다가 `LinkedAuthorizationFailed`로 실패합니다.

**원인:** 엔드포인트는 지정한 영역에 레코드를 등록하며, 이를 위해 해당 영역에 대한 `Microsoft.Network/privateDnsZones/join/action`이 필요합니다. 모듈이 만들지 않은 서브넷의 엔드포인트에는 서브넷에 대한 `Microsoft.Network/virtualNetworks/subnets/join/action`도 필요합니다. 새 권한이 효력을 갖기까지 12~40분이 걸릴 수 있으며, 그때까지 Azure는 엔드포인트를 실패시킵니다.

**해결 방법:** 첫 적용 전에 영역의 리소스 그룹에 `Private DNS Zone Contributor`를, 엔드포인트 서브넷에 `Network Contributor`를 부여하세요. 권한이 있다면 기다렸다가 `make apply`를 다시 실행하세요. [PERMISSIONS.md](https://github.com/langchain-ai/terraform/blob/main/modules/azure/PERMISSIONS.md#private-dns-zones-you-own)를 참고하세요.

### Istio 추가 기능 리비전이 지원되지 않음

**증상:** `terraform apply`가 Istio 리비전을 거부합니다(`Revision asm-1-XX is not supported`). Azure는 오래된 ASM 리비전을 정기적으로 퇴역시킵니다.

**해결 방법:** 현재 사용 가능한 리비전을 확인하고 `istio_addon_revision`을 업데이트하세요.

```bash
az aks mesh get-revisions --location eastus -o table
```

`terraform.tfvars`에 값을 설정하고 다시 적용하세요.

### Key Vault 제거 보호를 활성화한 뒤 비활성화할 수 없음

**증상**

```text
Error: updating Key Vault "langsmith-kv-dz":
once Purge Protection has been Enabled it's not possible to disable it
```

**원인:** `terraform destroy`로 Key Vault를 삭제하면 Azure가 90일 동안 소프트 삭제 상태로 둡니다. 다음에 같은 이름으로 `terraform apply`를 실행하면 원래의 `purge_protection_enabled = true`를 포함해 이전 Key Vault를 조용히 복구합니다. 제거 보호는 단방향입니다(활성화하면 비활성화할 수 없음).

**해결 방법(제거 보호 수용, 테스트 환경):**

```hcl
keyvault_purge_protection = true
```

**해결 방법(`purge_protection = false`가 필요한 경우):** 제거 보호는 보존 기간이 끝날 때까지 `az keyvault purge`도 차단하므로, 복구된 볼트를 제거해 이름을 확보할 수 없습니다. 대신 배포에 새 볼트 이름을 지정하세요.

```hcl
keyvault_name = "<new-unique-name>"   # 24 characters or fewer
```

`make apply`를 실행한 다음 `make seed-secrets`를 실행해 LangSmith 앱 시크릿을 새 볼트에 기록하세요.

### Key Vault 시크릿이 이미 존재하지만 Terraform 상태에 없음

**증상**

```text
Error: a resource with the ID "https://<vault>.vault.azure.net/secrets/langsmith-license-key/..."
already exists - to be managed via Terraform this resource needs to be imported into the State.
```

**원인:** Terraform 외부에서 Key Vault에 시크릿을 기록했거나 상태 파일이 리소스를 잃었습니다. Terraform은 `postgres-admin-password`와 `langsmith-license-key` 두 시크릿만 관리합니다. `keyvault_manage_secrets = false`이면 대신 `make seed-secrets`가 둘 다 기록하므로, 나중에 플래그를 다시 `true`로 설정하면 이 충돌이 발생합니다. `create_keyvault = false`로 연결한 기존 볼트에 이미 두 시크릿 중 하나가 있어도 발생합니다. LangSmith 앱 시크릿에는 Terraform 리소스가 없으므로 이 오류가 발생하지 않습니다.

**해결 방법:** 충돌하는 시크릿을 가져온(import) 다음 다시 적용하세요. `<vault>`는 `make tf ARGS="output keyvault_name"`으로 확인하세요.

```bash
terraform -chdir=infra import \
  'module.keyvault.azurerm_key_vault_secret.langsmith_license_key[0]' \
  "$(az keyvault secret show --vault-name <vault> --name langsmith-license-key --query id -o tsv)"

make apply
```

`postgres-admin-password`의 경우 `module.keyvault.azurerm_key_vault_secret.postgres_admin_password[0]`으로 가져오세요. Terraform이 볼트의 시크릿을 전혀 다루지 않게 하려면 `keyvault_manage_secrets = false`를 설정하고 `make seed-secrets`가 모두 기록하게 하세요. 이미 적용한 배포에서는 먼저 상태에서 두 시크릿을 제거하세요. 그렇지 않으면 Terraform이 볼트에서 삭제합니다.

### 기존 Key Vault: 적용이 역할 할당을 만든 다음 시크릿에서 403으로 실패함

**증상:** `create_keyvault = false`이면 적용이 `azurerm_role_assignment`를 통과한 뒤 첫 번째 `azurerm_key_vault_secret`에서 `StatusCode=403`으로 실패합니다. `make seed-secrets`도 같은 방식으로 실패합니다.

**원인:** 다음 셋 중 하나입니다.

1. 볼트 방화벽이 적용 호스트의 IP를 거부합니다. 메시지에 `ForbiddenByFirewall`이나 클라이언트 주소가 나옵니다.
2. 배포하는 ID에 볼트에 대한 Key Vault Secrets Officer가 없습니다. Terraform은 자신이 만들지 않은 볼트에는 이 권한을 만들지 않습니다.
3. 권한은 있지만 아직 전파되지 않았습니다.

**해결 방법:**

```bash
# 1. Check the firewall, then allowlist the apply host
az keyvault show --name <vault> --query "properties.networkAcls" -o json
az keyvault network-rule add --name <vault> --ip-address "<apply-host-ip>/32"

# 2. Check the deploying identity's roles on the vault
az role assignment list --assignee "$(az ad signed-in-user show --query id -o tsv)" \
  --scope "$(az keyvault show --name <vault> --query id -o tsv)" \
  --include-inherited --query "[].roleDefinitionName" -o tsv

# 3. Confirm data-plane access, then re-run make apply
az keyvault secret list --vault-name <vault> --query "length(@)"
```

원인 2의 경우 볼트 소유자가 배포하는 ID에 Key Vault Secrets Officer를 부여하게 하세요. 원인 3의 경우 몇 분 기다렸다가 `make apply`를 다시 실행하세요. `keyvault_manage_secrets = false`를 설정하면 Terraform이 볼트의 데이터 플레인을 다루지 않게 되며, `make seed-secrets`가 자신의 자격 증명으로 시크릿을 기록합니다. 이 자격 증명에도 Key Vault Secrets Officer가 필요합니다.

### `make plan` 또는 `make apply`가 중지됨: `ingress_controller is not set`

**증상:** `make plan`, `make apply`, `make tf ARGS="apply"`가 Terraform이 실행되기 전에 `ingress_controller is not set, and this deployment runs ingress-nginx.`로 종료됩니다.

**원인:** `ingress_controller` 기본값이 `nginx`에서 `envoy-gateway`로 바뀌었습니다. 이 변수를 설정한 적 없는 배포는 아직 ingress-nginx를 실행하며, 새 기본값을 적용하면 ingress-nginx와 그 로드 밸런서가 제거되어 공용 IP가 바뀝니다. 가드 스크립트가 사용자가 선택할 때까지 실행을 중지합니다.

**해결 방법:** `terraform.tfvars`에 `ingress_controller`를 설정하세요.

- NGINX를 유지하려면: `ingress_controller = "nginx"`.
- Envoy Gateway로 옮기려면: `ingress_controller = "envoy-gateway"`를 설정한 다음 `make apply`, `make init-values`, `make deploy`를 연이어 실행하세요. 적용부터 배포가 끝날 때까지 LangSmith에 접근할 수 없습니다. 이전 IP를 가리키는 DNS A 레코드를 업데이트하세요.

## 애플리케이션 단계

### `Could not read aks_resource_group_name`

**증상:** 모듈을 업그레이드한 뒤 `make kubeconfig`, `make deploy`, `make uninstall`이 `Could not read aks_resource_group_name. Run 'make apply' to record it.`로 중지됩니다.

**원인:** 스크립트는 `aks_resource_group_name` 출력에서 클러스터의 리소스 그룹을 읽는데, 이전 모듈 릴리스의 적용은 이를 기록하지 않았습니다.

**해결 방법:** `make apply`를 실행한 다음 명령을 다시 실행하세요.

### `dns_label` 하위 도메인이 확인되지 않음: TLS 인증서가 대기 상태에서 멈춤

**증상:** `nslookup langsmith-demo.eastus.cloudapp.azure.com`이 NXDOMAIN을 반환합니다. cert-manager ACME 챌린지를 완료할 수 없으며 TLS 인증서가 `READY: False`에 머뭅니다.

**원인:** Azure는 인그레스 컨트롤러의 LoadBalancer 서비스에 `service.beta.kubernetes.io/azure-dns-label-name` 어노테이션이 있을 때만 공용 IP에 DNS 레이블을 할당합니다. `make deploy`는 이를 설정하지만 직접 실행한 `helm upgrade`는 설정하지 않습니다.

**`ingress_controller = "envoy-gateway"`(기본값)의 해결 방법:** EnvoyProxy `langsmith-proxy`에 어노테이션이 있으며 Envoy Gateway가 이를 프록시 서비스로 복사합니다. 둘 다 확인하세요.

```bash
kubectl get envoyproxy langsmith-proxy -n envoy-gateway-system \
  -o jsonpath='{.spec.provider.kubernetes.envoyService.annotations}'
kubectl get svc -n envoy-gateway-system \
  -l gateway.envoyproxy.io/owning-gateway-name=langsmith-gateway \
  -o jsonpath='{.items[0].metadata.annotations.service\.beta\.kubernetes\.io/azure-dns-label-name}'
```

둘 중 하나가 없으면 `terraform.tfvars`에 `dns_label`을 설정한 다음 `make init-values`와 `make deploy`를 실행하세요. 그러면 EnvoyProxy가 다시 적용됩니다. `terraform.tfvars`와 생성된 값의 `dns_label`이 서로 다르면 `make deploy`가 중지됩니다. DNS가 확인되면 NGINX 해결 방법에서처럼 멈춘 인증서를 삭제하세요.

**`ingress_controller = "nginx"`의 해결 방법:**

```bash
kubectl annotate svc ingress-nginx-controller -n ingress-nginx \
  service.beta.kubernetes.io/azure-dns-label-name=<dns_label> \
  --overwrite

# Wait 1-2 minutes, verify DNS resolves
nslookup <dns_label>.eastus.cloudapp.azure.com

# Delete the stuck cert to trigger re-issue
kubectl delete certificate langsmith-tls -n langsmith
```

### `istio-addon`: 포트 80/443 타임아웃, TLS 핸드셰이크 재설정

**증상:** `ingress_controller = "istio-addon"`으로 `make deploy`를 실행한 뒤 사이트에 접근할 수 없습니다. 포트 80은 타임아웃되고 포트 443은 재설정됩니다.

이 추가 기능은 HTTP-01 솔버용 IngressClass를 만들지 않으므로 `istio-addon`은 `tls_certificate_source = "letsencrypt"`를 지원하지 않습니다. 사용자 지정 도메인과 함께 `dns01`을 사용하거나 `existing` 또는 `none`을 사용하세요.

**원인(겹쳐서 작용하는 두 가지 문제):**

1. **잘못된 게이트웨이 레이블.** `ingressClassName: istio`를 사용하는 Kubernetes Ingress는 레이블이 `istio: ingressgateway`인 파드를 대상으로 합니다. AKS 관리형 외부 게이트웨이는 `istio: aks-istio-ingressgateway-external`을 사용합니다.
2. **잘못된 네임스페이스의 TLS 시크릿.** Istio SDS는 앱 네임스페이스(`langsmith`)가 아니라 게이트웨이 파드 네임스페이스(`aks-istio-ingress`)에서 읽습니다.

**해결 방법:** 현재 스크립트의 `make deploy`가 둘 다 자동으로 처리합니다. 수동으로 배포한다면 `istio: aks-istio-ingressgateway-external`을 대상으로 하는 Istio `Gateway`를 만들고, `langsmith-tls`를 `aks-istio-ingress` 네임스페이스로 동기화하고, LangSmith 프런트엔드로 라우팅하는 `VirtualService`를 만드세요. 전체 YAML은 [TROUBLESHOOTING.md 원본](https://github.com/langchain-ai/terraform/blob/main/modules/azure/TROUBLESHOOTING.md)을 참고하세요.

### `letsencrypt-prod` ClusterIssuer가 없음

**증상:** `kubectl describe certificate langsmith-tls -n langsmith`에 `clusterissuers.cert-manager.io "letsencrypt-prod" not found`가 표시됩니다.

**원인:** `deploy.sh`는 `tls_certificate_source`가 `letsencrypt` 또는 `dns01`일 때 `letsencrypt-prod` ClusterIssuer를 적용합니다. Terraform은 이를 만들지 않습니다. `make deploy`를 실행하지 않았거나, `helm upgrade`를 직접 실행했거나, `langsmith_domain`이 비어 있거나 `cert_manager_identity_client_id` 출력이 없어 `dns01` 분기가 발급자를 건너뛴 경우에 발생합니다(마지막 두 경우 모두 `make deploy`가 경고를 출력합니다).

**수동 해결 방법:** `ingress_controller = "envoy-gateway"`이면 이 명령의 `ingress:` 솔버를 그 뒤에 나오는 `gatewayHTTPRoute` 솔버로 바꾸세요.

```bash
kubectl apply -f - <<EOF
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: you@example.com
    privateKeySecretRef:
      name: letsencrypt-prod-account-key
    solvers:
    - http01:
        ingress:
          ingressClassName: nginx   # use "istio" with self-managed istio
EOF

kubectl delete certificate langsmith-tls -n langsmith
```

`ingress_controller = "envoy-gateway"`용 솔버는 다음과 같습니다.

```yaml
    solvers:
    - http01:
        gatewayHTTPRoute:
          parentRefs:
          - name: langsmith-gateway
            namespace: langsmith
            kind: Gateway
```

### `langsmith-backend-auth-bootstrap`이 `CreateContainerConfigError`에서 멈춤

**원인:** Job은 `initial_org_admin_password` 키로 관리자 비밀번호를 읽습니다. Secret이 다른 키 이름(예: `admin_password`)으로 생성되었으면 컨테이너를 시작할 수 없습니다.

**해결 방법**

```bash
kubectl delete secret langsmith-config-secret -n langsmith
make k8s-secrets   # recreates with correct key names
make deploy
```

### 이전 차트 버전으로 롤백할 수 없음

**원인:** LangSmith DB 마이그레이션은 앞으로만 진행됩니다. 차트를 다운그레이드하면 DB가 이전 앱 이미지가 찾을 수 없는 리비전에 남습니다.

**해결 방법:** 사용하던 버전(또는 그 이상)으로 롤 포워드하세요. `terraform.tfvars`에 `langsmith_helm_chart_version`을 설정하고 다시 배포하세요. `v0.17.*` 모듈 태그에서 `make deploy`는 차트 0.17 계열만 받습니다. 차트 0.17을 실행한 적 있는 배포는 0.16으로 돌아갈 수 없습니다. `v0.16.*` 태그는 0.16을 벗어난 적 없는 설치를 위한 것입니다. 프로덕션을 업그레이드하기 전에 항상 별도의 환경에서 새 차트 버전을 테스트하세요.

### `make deploy` 실패: `does not resolve to the chart 0.17 line`

**원인:** `CHART_VERSION` 환경 변수나 `langsmith_helm_chart_version`이 이전 배포에서 남은 0.16 버전처럼 0.17 계열이 아닌 차트를 지정합니다. `v0.17.*` 모듈 태그는 차트 0.17만 배포합니다.

**해결 방법:** 둘 다 비워 최신 0.17 패치를 사용하거나(`unset CHART_VERSION`), `0.17.0` 같은 0.17 패치를 지정하세요. 차트 0.16을 유지하려면 대신 `v0.16.*` 모듈 태그를 체크아웃하세요.

### `make init-values` 실패: `enable_sso_oidc = true but the following Key Vault secrets are missing`

**원인:** `enable_sso_oidc = true`는 기본 인증을 비활성화하므로 백엔드에 OIDC 클라이언트 ID, 클라이언트 시크릿, 발급자 URL이 필요합니다. `langsmith-oauth-*` 시크릿 중 하나 이상이 Key Vault에 없습니다.

**해결 방법:** 빠진 시크릿을 기록한 다음 Kubernetes 시크릿을 다시 만들고 배포하세요.

```bash
./infra/scripts/manage-keyvault.sh set langsmith-oauth-client-id '<client-id>'
./infra/scripts/manage-keyvault.sh set langsmith-oauth-issuer-url '<issuer-url>'
make keyvault   # set langsmith-oauth-client-secret; the prompt hides the value
make k8s-secrets
make init-values
make deploy
```

명령줄에서 설정하면 프로세스 목록과 셸 기록에 표시되므로, 클라이언트 시크릿은 `make keyvault`로 설정하세요.

### Helm 설치가 타임아웃됨

**원인:** `langsmith-backend-auth-bootstrap`은 `helm upgrade`마다 DB 마이그레이션을 실행하며, 첫 설치에는 최대 5분이 걸립니다. `--timeout 20m`이 없으면 설치가 결국 성공하더라도 Helm이 실패를 보고합니다.

**해결 방법:** `make deploy`는 이미 `--timeout 20m`을 사용합니다. Helm을 수동으로 실행할 때는 항상 `--timeout 20m`을 포함하세요.

## 애드온

### 파드가 `DEPLOYING`에 머물고 `HEALTHY`에 도달하지 않음

**원인:** `config.deployment.url`이 비어 있었거나, TLS가 활성화되어 있는데 `config.deployment.tlsEnabled`가 `false`였습니다. 오퍼레이터는 이 값으로 에이전트 엔드포인트 URL을 만듭니다.

**해결 방법:** `init-values.sh`는 예시에서 복사한 뒤 `url`과 `tlsEnabled`를 자동으로 주입합니다. 수동으로 배포한다면 다음과 같이 하세요.

```yaml
config:
  deployment:
    enabled: true
    url: "https://langsmith-demo.eastus.cloudapp.azure.com"   # must include https://
    tlsEnabled: true   # must be true when tls_certificate_source = letsencrypt, dns01, or existing
```

### Insights 추가 기능: `CreateContainerConfigError` 상태의 `backend-ch-migrations`

**증상:** `enable_insights = true`를 활성화한 뒤 여러 파드가 `CreateContainerConfigError`로 실패합니다. 로그: `secret "langsmith-clickhouse" not found`.

**원인:** 이전 `init-values.sh`가 작성한 `langsmith-values-insights.yaml`은 `clickhouse.external.enabled: true`를 `existingSecretName: langsmith-clickhouse`와 함께 설정합니다. 이는 클러스터 내부 ClickHouse 구성을 재정의하고 존재하지 않는 외부 시크릿을 기대합니다.

**해결 방법:** `init-values.sh`는 더 이상 Insights 파일에 ClickHouse 구성을 넣지 않습니다. 이 문제가 있는 기존 배포에서는 파일을 덮어쓰고 다시 배포하세요.

```bash
cat > helm/values/langsmith-values-insights.yaml << 'EOF'
insights:
  enabled: true
EOF
make deploy
```

외부 ClickHouse의 경우 `clickhouse_source = "external"`을 설정하고 `make init-values`를 다시 실행하세요. 연결 세부 정보를 묻고 `langsmith-clickhouse` 시크릿을 만듭니다. 직접 만든 시크릿에 키가 빠져 있어도 같은 증상이 나타납니다. 차트에는 `clickhouse_host`, `clickhouse_port`, `clickhouse_native_port`, `clickhouse_user`, `clickhouse_password`, `clickhouse_db`, `clickhouse_tls`의 일곱 개가 모두 필요합니다.

<a id="polly-shows-unable-to-connect-to-langgraph-server"></a>

<a id="ask-engine-shows-unable-to-connect-to-langgraph-server"></a>

### Engine 채팅에 `Unable to connect to LangGraph server`가 표시됨

**증상:** [Engine의 채팅 패널](https://docs.langchain.com/langsmith/ask-engine)(이전 이름은 LangSmith Chat과 Polly)에 연결 오류가 표시됩니다. 브라우저 콘솔: `POST http://localhost:8123/threads net::ERR_FAILED` 및 CORS 오류.

**원인 A: `langsmith-polly-config`가 생성되기 전에 프런트엔드가 시작됨.** `VITE_POLLY_DEPLOYMENT_URL`을 담은 ConfigMap은 Engine 채팅(`polly`)이 등록되면 기록됩니다. ConfigMap의 환경 변수는 동적으로가 아니라 파드가 시작될 때 로드됩니다.

**해결 방법**

```bash
kubectl rollout restart deployment langsmith-frontend -n langsmith
kubectl exec -n langsmith deploy/langsmith-frontend -- env | grep POLLY
# expect: VITE_POLLY_DEPLOYMENT_URL=https://<hostname>/lgp/smith-polly-<hash>
```

**원인 B: `polly.agent.extraEnv`에 `LANGCHAIN_ENDPOINT`가 설정됨.** `LANGCHAIN_ENDPOINT`는 예약되어 있습니다. 설정하면 Engine 채팅(`polly`) 등록이 `400 Bad Request: 'LANGCHAIN_ENDPOINT' is reserved`로 실패합니다. `polly` 배포는 생성되지 않습니다.

**해결 방법:** `polly.agent.extraEnv` 블록을 완전히 제거하세요. 오퍼레이터가 `LANGCHAIN_ENDPOINT`를 자동으로 주입합니다.

### Agent Server 호스팅을 활성화한 뒤 `listener`와 `operator` 파드가 나타나지 않음 {#listener-and-operator-pods-never-appear-after-enabling-langsmith-deployment}

**원인:** `config.deployment.url`은 설정했지만 `config.deployment.enabled: true`를 생략했습니다. `enabled`가 false(기본값)이면 차트가 `listener`와 `operator` 생성을 조용히 건너뜁니다.

**해결 방법:** `deployment` 블록 안에 `enabled: true`를 추가하세요.

```yaml
config:
  deployment:
    enabled: true          # required; url alone is not enough
    url: "https://<your-hostname>"
```

### 중복된 최상위 `config:` 키가 조용히 값을 버림

**원인:** YAML은 중복된 최상위 키를 허용하지 않습니다. 두 번째 `config:` 블록이 있으면 그중 하나가 조용히 버려집니다.

**해결 방법:** 새 구성 블록은 항상 기존 `config:` 키 안에 추가하세요. `helm get values langsmith -n langsmith`로 확인하세요.

### 첫 배포 이후 암호화 키를 바꾸면 안 됨

`deployments_encryption_key`, `agent_builder_encryption_key`, `insights_encryption_key`, `polly_encryption_key`를 처음 사용한 뒤 바꾸면 이 키가 보호하는 데이터가 영구적으로 손상됩니다. 복구할 방법은 없습니다.

- 이 키를 순환하지 마세요.
- `values-overrides.yaml`에 `config.agentBuilder.encryptionKey`, `fleet.encryptionKey`, `insights.encryptionKey`, `polly.encryptionKey`를 인라인으로 설정하지 마세요. 차트는 `existingSecretName`을 통해 `langsmith-config-secret`에서 이를 읽습니다. 인라인으로 설정하면 시크릿 참조가 재정의됩니다.

### CrashLoopBackOff 상태의 `fleet-tool-server` 또는 `polly`

**증상:** 파드가 계속 다시 시작됩니다. 트레이스백이 없습니다. 로그에 "Child process died"가 반복해서 표시됩니다.

**원인:** 임포트 시점의 설정 검증 오류로 uvicorn 워커가 코드 0으로 종료되고 부모 프로세스가 트레이스백을 삼킵니다. 흔한 원인은 `BASIC_AUTH_ENABLED = true`인데 `BASIC_AUTH_JWT_SECRET`이 비어 있거나, 필수 기능 플래그 키가 `langsmith-config`에 없는 것입니다.

**진단**하려면 `envFrom`이 `langsmith-config`를 가리키고 `PYTHONUNBUFFERED=1`을 설정한 디버그 파드에서 서버를 실행하세요. **해결 방법:** 빠진 키를 Key Vault에 추가하고, `make k8s-secrets`를 다시 실행하고, 디플로이먼트를 다시 시작하세요.

## 워크로드 ID

### 파드 패닉: `AADSTS700213: No matching federated identity record found`

**증상**

```text
panic: blob-storage health-check failed: get container properties failed:
DefaultAzureCredential: failed to acquire a token.
WorkloadIdentityCredential authentication failed.
  AADSTS700213: No matching federated identity record found for presented assertion subject
  'system:serviceaccount:langsmith:langsmith-<service>'
```

**원인:** 파드의 Kubernetes ServiceAccount에 대한 페더레이션 자격 증명이 Azure 관리 ID에 없습니다. Blob Storage에 접근하는 모든 파드에 하나씩 필요합니다.

**해결 방법:** 빠진 ServiceAccount를 `infra/modules/k8s-cluster/main.tf`의 `service_accounts_for_workload_identity`에 추가하세요. 모듈은 차트의 전체 이름을 `var.langsmith_release_name`으로 전달합니다. 릴리스 이름에 `langsmith`가 포함되면 릴리스 이름이고, 그렇지 않으면 `<release>-langsmith`입니다. `v0.17.*` 모듈 태그의 목록은 다음과 같습니다.

```hcl
service_accounts_for_workload_identity = [
  "${var.langsmith_release_name}-backend",
  "${var.langsmith_release_name}-platform-backend",
  "${var.langsmith_release_name}-queue",
  "${var.langsmith_release_name}-ingest-queue",
  "${var.langsmith_release_name}-host-backend",          # Agent Server hosting add-on
  "${var.langsmith_release_name}-listener",              # Agent Server hosting add-on
  "${var.langsmith_release_name}-fleet-tool-server",     # Fleet add-on
  "${var.langsmith_release_name}-fleet-trigger-server",  # Fleet add-on
  "${var.langsmith_release_name}-agent-gateway",         # LLM Gateway add-on
  "${var.langsmith_release_name}-presidio-analyzer",     # LLM Gateway PII redaction
]
```

`v0.16.*` 모듈 태그에는 두 LLM Gateway 항목을 제외한 모든 항목이 있습니다.

```bash
make apply
kubectl rollout restart deployment/langsmith-<service> -n langsmith
```

파드와 WI의 전체 대응 관계는 [아키텍처 페이지](self-host-terraform-azure-architecture.md#workload-identity)를 참고하세요.

## 해체와 정리

### `make destroy` 전에 `make clean`을 실행하면 인프라가 고아가 됨

**증상:** `make clean` 이후 `make destroy`가 `No state file was found!`로 실패합니다. Azure 리소스는 여전히 실행 중이지만 Terraform이 추적을 잃었습니다.

**원인:** `make clean`은 `terraform.tfvars`, `secrets.auto.tfvars`, 로컬 `terraform.tfstate`와 그 백업을 제거합니다. 상태가 아직 리소스를 추적하면 경고하지만 확인하면 계속 진행합니다. `make clean-force`는 이 확인을 대신 해 줍니다.

**올바른 해체 순서**

```text
1. make uninstall   ← Helm release, then the namespace if you confirm
2. make destroy     ← Azure infra (needs tfstate + tfvars)
3. make clean       ← local secrets and generated files (LAST)
```

`make uninstall`은 네임스페이스를 삭제하기 전에 물어보며 기본 답은 No입니다. 네임스페이스와 그 안에 남은 모든 것을 제거하려면 `y`로 답하세요.

**tfstate가 사라졌을 때의 복구**

```bash
az group delete --name langsmith-rg-<name_prefix> --yes --no-wait
az group show --name langsmith-rg-<name_prefix> 2>&1 | grep -E "provisioningState|ResourceGroupNotFound"
```

`unique_resource_names = true`이면 리소스 그룹은 `ls-rg-<name_prefix>`입니다. `create_resource_group = false`이면 모듈이 만든 그룹이 아니므로 그룹을 삭제하지 마세요.

이후 같은 `name_prefix`를 다시 사용하면 다음 `terraform apply`에서 Azure가 소프트 삭제된 Key Vault를 복구할 수 있습니다. `keyvault_purge_protection = false`이면 먼저 제거하세요. `az keyvault list-deleted -o table`로 이름을 찾은 다음 `az keyvault purge --name <vault> --location <region>`을 실행하세요.

### `terraform destroy`가 VNet/서브넷 삭제에서 멈춤

**원인:** 인그레스 컨트롤러의 LoadBalancer 서비스(`envoy-gateway`는 Envoy 프록시 서비스, `nginx`는 `ingress-nginx-controller`)용 Azure Load Balancer를 Terraform이 추적하지 않습니다. LB가 서브넷 참조를 보유하는 동안 Azure가 VNet 삭제를 차단합니다.

**해결 방법:** 먼저 `make uninstall`을 실행하세요. `envoy-gateway`에서는 이 명령이 Gateway를 삭제하며, 그러면 프록시 서비스와 LB가 제거됩니다. `nginx`에서는 ingress-nginx도 제거하세요.

```bash
make uninstall
helm uninstall ingress-nginx -n ingress-nginx --wait   # only with ingress_controller = "nginx"
kubectl delete namespace langsmith --timeout=60s
make destroy
```

### 차트 0.16으로 업그레이드한 뒤 고아가 된 `langsmith-agent-bootstrap` Job

**증상:** 차트 0.15에서 업그레이드한 뒤 Completed 상태의 `langsmith-agent-bootstrap` Job이 네임스페이스에 남아 있고 `helm uninstall`도 이를 남겨 둡니다.

**원인:** 차트 0.16이 번들된 agent-bootstrap Job을 제거했으므로 Helm은 0.15 릴리스가 만든 객체를 더 이상 소유하지 않습니다. Azure `deploy.sh`는 이를 삭제하지 않습니다.

**해결 방법:** 이 Job은 아무것도 차단하지 않습니다. 네임스페이스를 깔끔하게 유지하려면 삭제하세요.

```bash
kubectl delete job langsmith-agent-bootstrap -n langsmith --ignore-not-found
```

### `listener` 파드가 OOMKilled됨

**원인:** `make deploy`는 추가 기능 오버레이 다음에 크기 파일을 로드하므로, 크기 파일의 listener 제한이 `langsmith-values-agent-deploys.yaml` 오버레이보다 우선합니다. `dev`와 `production` 프로필은 listener를 `2Gi`로, `minimum`은 `1536Mi`로 제한합니다. 지속적인 Deployments 부하가 이 제한을 넘을 수 있습니다.

**해결 방법:** `terraform.tfvars`에서 listener에 `4Gi`를 제공하는 `sizing_profile = "production-large"`를 설정한 다음 `make init-values`와 `make deploy`를 실행하세요. 현재 프로필을 유지하려면 `helm/values/langsmith-values-sizing-<profile>.yaml`에서 `listener.deployment.resources.limits.memory`를 올리고 `make deploy`를 실행하세요. `make init-values`는 크기 파일을 다시 복사하므로 실행할 때마다 편집을 반복하세요.

!!! note

    차트는 컨테이너 제한에 최상위의 `listener.resources`가 아니라 `listener.deployment.resources`를 읽습니다. 오버레이 파일의 `listener.resources` 값은 조용히 무시됩니다.

### 오래된 HPA가 `listener` 또는 `host-backend`를 최대 복제본으로 확장함

**원인:** 이전 Helm 리비전이 HPA를 만들었습니다. 훅이 실패하면 Helm이 이를 정리하지 않습니다. `enabled: false`로 다시 배포해도 오래된 HPA가 남아 `replicas`를 재정의합니다.

**해결 방법**

```bash
kubectl delete hpa langsmith-listener langsmith-host-backend -n langsmith 2>/dev/null || true
kubectl scale deployment langsmith-listener -n langsmith --replicas=1
kubectl scale deployment langsmith-host-backend -n langsmith --replicas=1
make deploy
```

## AGIC(Application Gateway Ingress Controller)

### AGIC 파드 CrashLoopBackOff: AGW GET에서 403

**증상:** `ingress-appgw-deployment`가 CrashLoopBackOff 상태입니다. 로그: `ErrorApplicationGatewayForbidden: does not have authorization to perform action Microsoft.Network/applicationGateways/read`.

**원인:** AGIC 추가 기능의 관리 ID(`MC_` 리소스 그룹의 `ingressapplicationgateway-<cluster>`)가 Microsoft Entra ID에 등록되어 역할 할당이 효력을 갖기까지 약 5분이 걸립니다.

**해결 방법:** `k8s-cluster` 모듈은 클러스터 생성 후 300초를 기다리고(`time_sleep.agic_identity_propagation`) 필요한 세 가지 역할 할당을 자동으로 만듭니다. `make apply` 이후에도 AGIC가 여전히 403이면 다음과 같이 하세요.

```bash
az aks update --name <CLUSTER> --resource-group <RG> --yes
kubectl delete pod -n kube-system -l app=ingress-azure
```

수동 역할 할당(RG에 Reader, AGW에 Contributor, VNet에 Network Contributor)은 [TROUBLESHOOTING.md 원본](https://github.com/langchain-ai/terraform/blob/main/modules/azure/TROUBLESHOOTING.md#agic-pod-crashloopbackoff--403-on-agw-get)을 참고하세요.

### AGIC: `ApplicationGatewayInsufficientPermissionOnSubnet`

**원인:** AGIC 추가 기능 ID에 VNet에 대한 Network Contributor가 없습니다.

**해결 방법**

```bash
AGIC_OID=$(az aks show -g <RG> -n <CLUSTER> \
  --query "addonProfiles.ingressApplicationGateway.identity.objectId" -o tsv)
VNET_ID=$(az network vnet show -g <RG> -n <VNET> --query id -o tsv)

az role assignment create --role "Network Contributor" --scope "$VNET_ID" \
  --assignee-object-id "$AGIC_OID" --assignee-principal-type ServicePrincipal

kubectl rollout restart deployment/ingress-appgw-deployment -n kube-system
```

### AGIC: TLS 시크릿의 `SecretNotFound`

**원인:** cert-manager가 TLS 인증서를 발급하기 전에 AGIC가 Ingress를 확인했습니다.

**해결 방법:** Ingress를 건드려 재동기화를 유발하세요.

```bash
kubectl get certificate langsmith-tls -n langsmith   # verify cert is ready
kubectl annotate ingress langsmith-ingress -n langsmith touch="$(date +%s)" --overwrite
```

### AGIC가 `ingressClassName: azure/application-gateway`를 거부함

**원인:** 레거시 어노테이션 `kubernetes.io/ingress.class: azure/application-gateway`(슬래시 포함)는 유효한 `ingressClassName`이 아닙니다. AKS는 `IngressClass`를 `azure-application-gateway`(하이픈)로 만듭니다.

**해결 방법:** `ingressClassName: azure-application-gateway`를 사용하세요. `make init-values`가 자동으로 설정합니다.

## Istio(자체 관리 Helm)

### Istio 사이트가 연결 거부/라우트 없음을 반환함

**증상:** 연결이 거부됩니다. `pilot-agent request GET config_dump`에 `LDS: PUSH resources:0`이 표시됩니다.

**근본 원인(셋 다 해결해야 함):**

1. `meshConfig.ingressControllerMode`가 설정되지 않음. 기본값은 `ingressClassName`을 무시하는 `DEFAULT`입니다. `STRICT`여야 합니다.
2. `istio` IngressClass 리소스가 없음.
3. `meshConfig.ingressClass`가 `istio`로 설정되지 않음.

**해결 방법:** 셋 다 자동화되어 있습니다. `meshConfig`는 istiod Helm 릴리스(Terraform)에서 설정되고 `deploy.sh`가 IngressClass를 만듭니다. 수동 해결 방법은 IngressClass를 만들고 istiod를 다시 시작하는 것입니다.

### Istio HTTPS가 "no peer certificate available"을 반환함

**원인:** istiod는 SDS(`kubernetes://langsmith-tls`)를 통해 TLS 시크릿을 읽습니다. 시크릿은 `istio-system`(게이트웨이 파드 네임스페이스)에 있어야 합니다. cert-manager는 이를 `langsmith` 네임스페이스에 발급하며 자동으로 복사되지 않습니다.

**해결 방법:** `deploy.sh`가 배포 후 시크릿을 동기화합니다. 수동 해결 방법은 시크릿을 `istio-system`으로 복사하는 것입니다.

### `istio-addon`에서 남은 CRD가 자체 관리 Helm 설치를 차단함

**증상:** `make apply`가 `CustomResourceDefinition "wasmplugins.extensions.istio.io" exists and cannot be imported into the current release: invalid ownership metadata`로 실패합니다.

**해결 방법**

```bash
kubectl get crd | grep "istio.io" | awk '{print $1}' | xargs kubectl delete crd
make apply
```

## 진단 명령

### 클러스터 접근

```bash
make kubeconfig
kubectl config current-context
kubectl get nodes -o wide
```

### 파드

```bash
kubectl get pods -n langsmith
kubectl get pods -n langsmith -w
kubectl describe pod <pod-name> -n langsmith
kubectl logs <pod-name> -n langsmith --tail=100 -f
kubectl logs <pod-name> -n langsmith --previous --tail=50
```

### 인그레스와 TLS

```bash
kubectl get gateway,httproute -n langsmith                     # envoy-gateway
kubectl get svc -n envoy-gateway-system \
  -l gateway.envoyproxy.io/owning-gateway-name=langsmith-gateway  # envoy-gateway
kubectl get ingress -n langsmith                                # nginx, istio, agic
kubectl get svc ingress-nginx-controller -n ingress-nginx       # nginx
kubectl get certificate -n langsmith
kubectl get challenges -n langsmith
kubectl get clusterissuer
```

### 워크로드 ID

```bash
kubectl get serviceaccount langsmith-ksa -n langsmith \
  -o jsonpath='{.metadata.annotations.azure\.workload\.identity/client-id}'

kubectl get pod <pod> -n langsmith \
  -o jsonpath='{.metadata.labels.azure\.workload\.identity/use}'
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

### Key Vault와 Kubernetes Secrets

```bash
./infra/scripts/manage-keyvault.sh list
./infra/scripts/manage-keyvault.sh validate
./infra/scripts/manage-keyvault.sh diff

kubectl get secrets -n langsmith
kubectl get secret langsmith-config-secret -n langsmith -o jsonpath='{.data}' | jq 'keys'
```

### 빠른 상태 확인

```bash
make status         # full automated check
make status-quick   # skip the Key Vault, kubeconfig, Kubernetes, and Helm checks
```
