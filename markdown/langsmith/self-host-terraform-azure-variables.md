<!-- 원문: https://docs.langchain.com/langsmith/self-host-terraform-azure-variables | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Azure Terraform 변수 레퍼런스

Azure AKS의 셀프 호스팅 LangSmith를 위한 주요 Terraform 변수 레퍼런스입니다.

[Azure Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/azure)에서 설정하는 입력 변수의 레퍼런스입니다. `terraform.tfvars`를 처음 작성하거나 기존 배포를 조정할 때 사용하세요. 이름 재정의와 여기에 나열되지 않은 고급 입력은 [`infra/variables.tf`](https://github.com/langchain-ai/terraform/blob/main/modules/azure/infra/variables.tf)를 참고하세요.

변수는 두 가지 범주로 나뉩니다.

- **민감하지 않은 값**(리전, 크기, 기능 플래그): `infra/terraform.tfvars`에서 설정합니다.
- **민감한 값**(라이선스 키, PostgreSQL 비밀번호): `make setup-env`로 설정합니다. 이 명령이 값을 `infra/secrets.auto.tfvars`(gitignore 처리되며 Terraform이 자동으로 로드)에 기록합니다. 애플리케이션 시크릿은 Terraform 변수가 아닙니다. 이 페이지 끝의 민감한 변수 섹션에서 설명하듯이 `make seed-secrets`가 Azure Key Vault에 기록합니다.

전체 설치 과정은 [배포 안내](self-host-terraform-azure-deploy.md)를 참고하세요. 모듈이 어떻게 맞물리는지는 [아키텍처 레퍼런스](self-host-terraform-azure-architecture.md)를 참고하세요.

## 핵심

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `subscription_id` | 없음 | 예 | 배포에 사용할 Azure 구독 ID(GUID). `az account show --query id -o tsv`로 확인하세요. |
| `location` | `eastus` | 아니요 | 배포의 Azure 리전. |
| `azure_environment` | `public` | 아니요 | Azure 클라우드: `public`(상용 Azure) 또는 `usgovernment`(Azure Government). 제공자 환경과, 두 클라우드 간에 다른 DNS 및 Blob 엔드포인트 이름을 설정합니다. `ARM_ENVIRONMENT`를 재정의합니다. Azure Government는 Azure Managed Redis를 제공하지 않으므로 `usgovernment`에는 `redis_source = "in-cluster"`가 필요합니다. |
| `name_prefix` | `""` | 아니요 | 이 배포의 이름. 모든 리소스 이름 뒤에 붙고 기본 `environment` 태그로 사용됩니다. 하이픈 없이 쓰세요. `prod`는 `langsmith-rg-prod`가 되고, `unique_resource_names = true`이면 `ls-rg-prod`가 됩니다. 소문자와 숫자를 사용하며 단일 하이픈으로 구분합니다. 비어 있으면 접미사가 없습니다. |
| `unique_resource_names` | `false` | 아니요 | 충돌을 방지하는 이름 체계(`ls-` 기본 이름과, 전역적으로 고유한 이름에 붙는 구독별 해시)를 사용합니다. 모든 `terraform.tfvars` 템플릿이 `true`로 설정합니다. 기존 배포에서는 `false`로 두세요. 켜면 모든 리소스의 이름이 바뀌어 PostgreSQL과 Storage가 삭제되고 다시 생성되며 데이터가 손실됩니다. |
| `name_suffix_salt` | `""` | 아니요 | 전역적으로 고유한 PostgreSQL, Redis, Storage, Key Vault 이름의 해시에 섞는 순환 카운터. 소프트 삭제된 Key Vault처럼 이전 배포가 아직 그 이름을 갖고 있을 때 값을 올리세요(`"2"`, 다음은 `"3"`). `unique_resource_names = false`이면 효과가 없습니다. 기존 배포에서 바꾸면 네 가지 이름이 모두 바뀌어 PostgreSQL과 Storage가 삭제되고 다시 생성되며 데이터가 손실됩니다. |
| `create_resource_group` | `true` | 아니요 | 리소스 그룹을 만듭니다. `existing_resource_group_name`으로 지정한 기존 그룹에 배포하려면 `false`로 설정하세요. 그러면 배포자에게 해당 그룹에 대한 권한만 필요합니다. Terraform은 그룹의 태그, 잠금, 정책 할당을 바꾸지 않으며 `terraform destroy`는 그룹을 그대로 둡니다. |
| `existing_resource_group_name` | `""` | `!create_resource_group`일 때 | 배포할 기존 리소스 그룹의 이름. |
| `environment` | `""` | 아니요 | 모든 리소스의 `environment` 태그 값. 비어 있으면 `name_prefix`를 사용합니다. 태그가 배포 이름과 달라야 할 때만 설정하세요. |
| `owner` | `""` | 아니요 | 리소스 소유자의 이메일 또는 팀 이름. 태그로 적용됩니다. |
| `cost_center` | `""` | 아니요 | 비용 센터 또는 청구 코드. 태그로 적용됩니다. |

`name_prefix`는 `identifier`를 대체합니다. 아직 `identifier`를 설정하는 `terraform.tfvars`는 계획(plan)에 실패합니다. 변수 이름을 바꾸고 앞의 하이픈을 제거하세요. `identifier = "-prod"`는 `name_prefix = "prod"`가 됩니다. 리소스 이름은 바뀌지 않습니다.

## 네트워킹

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `create_vnet` | `true` | 아니요 | 새 VNet을 만듭니다. 자체 VNet을 사용하려면 `false`로 설정하세요. |
| `vnet_address_space` | `["10.0.0.0/17"]` | 아니요 | Terraform이 만드는 VNet의 주소 공간. `create_vnet = false`이면 무시됩니다. 피어링하거나 ExpressRoute 또는 VPN으로 접근하는 네트워크와 겹치지 않는 범위를 선택하세요. 계획은 이 공간을 벗어난 서브넷 접두사를 거부하므로 서브넷 접두사도 함께 옮기세요. |
| `vnet_id` | `""` | `!create_vnet`일 때 | 기존 VNet 리소스 ID. Terraform이 만드는 서브넷은 이 VNet의 리소스 그룹에 들어갑니다. |
| `aks_subnet_id` | `""` | `!create_cluster`일 때 | AKS 클러스터용 기존 서브넷 ID. 비어 있으면 `vnet_id`에 서브넷을 만듭니다. 기존 서브넷에는 `Microsoft.Storage`와 `Microsoft.KeyVault` 서비스 엔드포인트가 있어야 하며 계획이 이를 확인합니다. Terraform이 추가하게 하려면 `manage_byo_subnet_service_endpoints = true`로 설정하세요. `keyvault_private_endpoint_enabled = true`이면 `Microsoft.Storage`만 필요합니다. |
| `postgres_subnet_id` | `""` | 아니요 | PostgreSQL 서버용 기존 서브넷 ID. 비어 있으면 `vnet_id`에 서브넷을 만듭니다. 기존 서브넷은 `Microsoft.DBforPostgreSQL/flexibleServers`에 위임되어 있고 다른 리소스가 없어야 합니다. |
| `redis_subnet_id` | `""` | 아니요 | Redis 프라이빗 엔드포인트용 기존 서브넷 ID. 비어 있으면 `vnet_id`에 서브넷을 만듭니다. 서브넷은 위임되어 있지 않아야 합니다. |
| `agic_subnet_id` | `""` | `agic`이고 `!create_vnet`일 때 | Application Gateway용 기존 서브넷 ID. Terraform은 소유하지 않은 VNet에 이 서브넷을 만들지 않습니다. 서브넷은 전용이어야 하고 `Microsoft.Network/applicationGateways`에 위임되어 있어야 합니다. |
| `bastion_subnet_id` | `""` | `create_bastion`이고 `!create_vnet`일 때 | Azure Bastion용 기존 서브넷 ID. Azure는 `AzureBastionSubnet`이라는 이름과 `/26` 이상의 범위를 요구합니다. |
| `postgres_subnet_address_prefix` | `["10.0.32.0/20"]` | 아니요 | PostgreSQL 서브넷의 CIDR 접두사. 서로 떨어진 범위여도 됩니다. `create_vnet = false`이면 VNet의 주소 공간 안에 있어야 합니다. |
| `redis_subnet_address_prefix` | `["10.0.48.0/20"]` | 아니요 | Redis 서브넷의 CIDR 접두사. 서로 떨어진 범위여도 됩니다. `create_vnet = false`이면 VNet의 주소 공간 안에 있어야 합니다. |
| `aks_authorized_ip_ranges` | `[]` | 아니요 | AKS API 서버에 접근할 수 있는 외부 CIDR. 비어 있으면 모든 적용(apply) 호스트에서 API 서버에 공개적으로 접근할 수 있습니다. 프로덕션에서는 운영자와 CI의 이그레스 CIDR을 채우세요. `aks_private_cluster_enabled`와 함께 사용할 수 없습니다. |
| `aks_outbound_type` | `loadBalancer` | 아니요 | 노드가 인터넷에 접근하는 방식. `loadBalancer`는 AKS가 관리하는 로드 밸런서의 아웃바운드 공용 IP를 사용합니다. `userDefinedRouting`은 `aks_subnet_id`의 라우팅 테이블에 따라 방화벽, 네트워크 가상 어플라이언스, 온프레미스 네트워크로 이그레스를 보냅니다. `0.0.0.0/0` 라우트의 다음 홉은 `VirtualAppliance` 또는 `VirtualNetworkGateway`여야 합니다. `userAssignedNATGateway`는 `aks_subnet_id`의 NAT 게이트웨이로 이그레스를 보냅니다. 두 사용자 지정 유형 모두 `create_vnet = false`, 지정된 `aks_subnet_id`, Terraform이 만드는 클러스터가 필요합니다. 계획이 서브넷을 확인합니다. |
| `aks_nat_gateway` | `none` | `userAssignedNATGateway`일 때 | `aks_subnet_id`의 NAT 게이트웨이: `none`, `existing`(계획이 연결 여부를 확인), `create`(Terraform이 Standard NAT 게이트웨이와 공용 IP를 만들어 서브넷에 연결). `aks_outbound_type`이 `userAssignedNATGateway` 또는 `userDefinedRouting`이어야 합니다. 생성된 IP는 `aks_nat_gateway_public_ip` 출력으로 확인합니다. |
| `aks_nat_gateway_idle_timeout_minutes` | `4` | 아니요 | `aks_nat_gateway = "create"`가 만드는 NAT 게이트웨이의 TCP 유휴 타임아웃. 4~120분. |
| `aks_allow_outbound_type_change` | `false` | 아니요 | 기존 클러스터에서 `aks_outbound_type` 변경을 허용합니다. 변경하면 클러스터의 이그레스 IP가 바뀌고 기존 연결이 끊어지므로, 이전 IP를 지정한 방화벽 규칙과 `aks_authorized_ip_ranges`를 업데이트하세요. |

## AKS

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `create_cluster` | `true` | 아니요 | 새 AKS 클러스터를 만듭니다. 기존 클러스터에 연결하려면 `false`로 설정하세요. 이 경우 `create_vnet = false`와 `aks_subnet_id`도 필요합니다. `istio-addon` 인그레스에는 `true`가 필요합니다. |
| `existing_cluster_name` | `""` | `!create_cluster`일 때 | 연결할 기존 AKS 클러스터의 이름. |
| `existing_cluster_resource_group_name` | `""` | `!create_cluster`일 때 | 기존 AKS 클러스터가 있는 리소스 그룹. |
| `aks_kube_auth` | `auto` | 아니요 | Terraform의 Kubernetes 및 Helm 제공자가 클러스터에 로그인하는 방식: `auto`, `entra`, `certificate`. `auto`는 클러스터에 Entra ID 통합이 있으면 kubelogin을 통해 Microsoft Entra ID를 사용하고, 그렇지 않으면 클라이언트 인증서를 사용합니다. Entra 로그인에는 `PATH`에 있는 kubelogin과 클러스터 관리자 권한이 있는 `az login`이 필요합니다. |
| `aks_private_cluster_enabled` | `false` | 아니요 | API 서버에 공용 주소 없이 클러스터 VNet의 프라이빗 엔드포인트를 제공합니다. 그러면 적용 호스트에는 해당 엔드포인트로 가는 네트워크 경로(점프 호스트, VPN, 피어링된 VNet의 러너)와 프라이빗 영역을 확인하는 DNS가 필요합니다. `aks_authorized_ip_ranges`와 함께 사용할 수 없습니다. 첫 적용 전에 설정하세요. 계획은 기존 클러스터에서의 변경을 거부합니다. |
| `aks_private_dns_zone_id` | `""` | 아니요 | 비공개 API 서버용 프라이빗 DNS 영역. 비어 있거나 `System`: AKS가 노드 리소스 그룹에 영역을 만듭니다. `None`: AKS가 프라이빗 영역을 만들지 않으며, 모듈은 Azure가 `None`에 요구하는 공용 FQDN을 켭니다. 그러면 API 서버 이름이 공용 DNS를 통해 프라이빗 IP로 확인되므로 노드와 운영자의 DNS가 공용 이름을 확인할 수 있어야 합니다. v0.17.0은 공용 FQDN을 켜지 않으며 이후 `v0.17.*` 태그에서 추가되었습니다. 영역 리소스 ID: AKS가 API 서버를 해당 영역에 등록하며, `aks_control_plane_identity = "user"`가 필요합니다. `aks_private_cluster_enabled = true`가 필요합니다. 첫 적용 전에 설정하세요. |
| `aks_entra_only` | `false` | 아니요 | Kubernetes 인가에 Azure RBAC를 사용하는 Entra ID 통합을 켜고 로컬 계정을 비활성화합니다. 그러면 Terraform의 제공자가 kubelogin을 통해 `az` ID로 로그인하며, 이 ID에는 `aks_entra_admin_group_object_ids`나 Azure Kubernetes Service RBAC Cluster Admin 역할을 통한 클러스터 관리자 권한이 필요합니다. `aks_kube_auth = "certificate"`와 함께 사용할 수 없습니다. Azure는 Entra 통합을 끌 수 없으므로 계획은 이미 켜진 클러스터에서 `false`를 거부합니다. 기존 클러스터에서 켜려면 그 변경만 단독으로 적용하세요. 같은 적용에 Helm이나 Kubernetes 변경이 있으면 401로 실패합니다. |
| `aks_entra_admin_group_object_ids` | `[]` | 아니요 | 클러스터 관리자 권한을 부여할 Entra 그룹의 객체 ID. `aks_entra_only = true`가 필요합니다. |
| `aks_control_plane_identity` | `system` | 아니요 | 컨트롤 플레인이 실행에 사용하는 ID. `system`: 클러스터가 생긴 뒤에만 존재하는 시스템 할당 ID. `user`: 사용자 할당 ID로, `aks_control_plane_identity_id`이거나 Terraform이 배포 리소스 그룹에 만드는 `<cluster_name>-control-plane`입니다. 첫 적용 전에 설정하세요. 계획은 기존 클러스터에서의 변경을 거부합니다. |
| `aks_control_plane_identity_id` | `""` | 권한 부여를 관리하지 않을 때 | 컨트롤 플레인용 기존 사용자 할당 ID의 리소스 ID. `aks_control_plane_identity = "user"`가 필요합니다. `aks_control_plane_identity_manage_grants`가 `false`로 결정되면 필수입니다. 첫 적용 전에 설정하세요. |
| `aks_control_plane_identity_manage_grants` | `null` | 아니요 | Terraform이 사용자 할당 ID에 AKS 서브넷에 대한 Network Contributor를 부여할지 여부. `aks_private_dns_zone_id`에 영역 ID가 있으면 VNet에 대한 Network Contributor와 영역에 대한 Private DNS Zone Contributor도 부여합니다. `null`은 `create_vnet`을 따릅니다. `false`이면 계획이 권한 부여를 확인하고, 빠진 것마다 `az role assignment create` 명령을 출력합니다. `aks_control_plane_identity = "user"`가 필요합니다. [PERMISSIONS.md](https://github.com/langchain-ai/terraform/blob/main/modules/azure/PERMISSIONS.md#control-plane-identity-grants)를 참고하세요. |
| `install_cert_manager` | `true` | 아니요 | cert-manager를 설치합니다. Helm은 소유하지 않은 릴리스를 인수하지 않으므로, 기존 클러스터에서 이미 실행 중이면 `false`로 설정하세요. `tls_certificate_source = "dns01"`에는 `true`가 필요합니다. |
| `install_keda` | `true` | 아니요 | Redis 큐 깊이에 따라 LangSmith 큐 워커를 확장하는 KEDA를 설치합니다. 기존 클러스터에서 이미 실행 중이면 `false`로 설정하세요. |
| `aks_sku_tier` | `Standard` | 아니요 | AKS 컨트롤 플레인 계층: `Free`(SLA 없음), `Standard`(가동 시간 SLA), `Premium`(`aks_support_plan = "AKSLongTermSupport"`를 통한 장기 Kubernetes 버전 지원 허용). 제자리에서 업데이트됩니다. |
| `aks_kubernetes_version` | `1.35` | 아니요 | AKS 클러스터의 Kubernetes 버전. Azure는 이전 마이너 버전을 LTS 전용으로 옮기므로 해당 리전에서 `KubernetesOfficial` 지원이 있는 버전을 사용하세요. |
| `aks_network_mode` | `node-subnet` | 아니요 | Azure CNI IP 주소 모드: `overlay` 또는 `node-subnet`. 모든 `terraform.tfvars` 템플릿은 Microsoft의 권장 사항인 `overlay`로 설정하며, 이 모드에서는 파드가 `aks_pod_cidr`에서 주소를 받고 AKS 서브넷에는 노드만 있습니다. 기본값은 기존 클러스터를 그대로 유지합니다. 클러스터를 만들 때 고정됩니다. |
| `aks_pod_cidr` | `10.244.0.0/16` | 아니요 | `overlay` 모드의 파드 주소 범위. `node-subnet` 모드에서는 무시됩니다. VNet, 피어링된 네트워크나 온프레미스 네트워크, `aks_service_cidr`과 겹치지 않아야 합니다. 각 노드가 `/24`를 차지하므로 `/16`은 노드 256개를 수용합니다. |
| `aks_os_sku` | `Ubuntu` | 아니요 | 기본 풀과, `os_sku`를 설정하지 않은 추가 풀의 노드 OS 이미지: `Ubuntu`, `AzureLinux`, `AzureLinux3`, `Ubuntu2204`. 변경하면 풀의 노드가 제자리에서 다시 이미징됩니다. |
| `default_node_pool_vm_size` | `Standard_D8s_v5` | 아니요 | 기본 노드 풀의 VM 크기. 외부 Postgres와 Redis를 사용하는 핵심 플랫폼에는 `Standard_D8s_v5`(8 vCPU / 32 GiB)가 권장 기준선입니다. `Standard_D4s_v5`(4 vCPU / 16 GiB)는 클러스터 내부 데이터베이스를 사용하는 가벼운 배포나 데모 배포에만 사용하세요. |
| `default_node_pool_min_count` | `1` | 아니요 | 기본 풀의 최소 노드 수. 프로덕션에서는 3으로 설정하세요(핵심 플랫폼에는 약 14.4 vCPU가 필요하며 `Standard_D8s_v5` 노드 세 개로 충당됩니다). 최소 배포나 개발 배포에서는 1로 설정하세요. |
| `default_node_pool_max_count` | `10` | 아니요 | 기본 풀의 최대 노드 수. 핵심 플랫폼은 노드 4~6개를 사용합니다. 추가 기능을 활성화하면 여유를 더하세요(Agent Server 호스팅 약 6개, Fleet 약 8개, Insights 10~12개). 값을 올리면 노드를 다시 시작하지 않고 즉시 적용됩니다. |
| `default_node_pool_max_pods` | `60` | 아니요 | 기본 풀의 노드당 최대 파드 수. Azure CNI 기본값인 30은 LangSmith에 너무 낮습니다. 60이면 전체 배포가 단일 노드에 들어갑니다. 변경할 수 없는 값이며, 바꾸면 노드 풀이 다시 생성됩니다. |
| `additional_node_pools` | `large: Standard_D16s_v5, 0 to 2` | 아니요 | 추가 노드 풀. 기본 `large` 풀(`Standard_D16s_v5`, 16 vCPU / 64 GiB)은 클러스터 내부 ClickHouse(`sizing_profile`에 따라 최대 4 vCPU / 16 GiB 요청)와 Agent Server 파드에 필요합니다. `min_count = 0`이면 유휴 상태일 때 0으로 축소됩니다. 여러 배포를 동시에 실행하는 Fleet에는 `max_count`를 3 이상으로 올리세요. `os_sku`가 없는 풀은 `aks_os_sku`를 사용합니다. |
| `aks_service_cidr` | `""` | `!create_vnet`일 때 | Kubernetes 서비스 CIDR. Terraform이 VNet을 만들 때 비어 있으면 `10.0.64.0/20`을 사용합니다. VNet이나 여기에 연결된 것과 겹치지 않아야 합니다. 크기는 `/20`으로 하세요. 클러스터를 만들 때 고정됩니다. |
| `aks_dns_service_ip` | `""` | 아니요 | CoreDNS 서비스 IP. `aks_service_cidr` 안에 있어야 합니다. 비어 있으면 `aks_service_cidr`의 열한 번째 주소(기본 범위에서는 `10.0.64.10`)를 사용합니다. |
| `availability_zones` | `[]` | 아니요 | AKS 노드 풀과 PostgreSQL 서버의 가용 영역. 비어 있으면 Azure가 배치하며, SKU가 리전의 모든 영역에서 제공되지 않을 때 작동하는 유일한 설정입니다. 영역 중복 HA에는 `["1", "2", "3"]`을 사용하세요. 생성 시에만 적용됩니다. |

비공개 API 서버, Entra, 컨트롤 플레인 ID 변수는 Terraform이 만드는 클러스터에만 적용됩니다. 연결한 클러스터(`create_cluster = false`)에서는 Terraform이 컨트롤 플레인 권한을 부여하지 않으며, `aks_kube_auth = "auto"`가 클러스터 자체에서 Entra ID를 감지합니다.

## 데이터 소스

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `postgres_source` | `external` | 아니요 | `external`은 Azure Database for PostgreSQL Flexible Server(프라이빗 VNet)를 프로비저닝합니다. `in-cluster`는 차트가 관리하는 Postgres 파드를 사용합니다(개발/데모 전용). |
| `redis_source` | `external` | 아니요 | `external`은 Azure Managed Redis(프라이빗 VNet)를 프로비저닝합니다. `in-cluster`는 차트가 관리하는 Redis 파드를 사용합니다(개발/데모 전용). |
| `clickhouse_source` | `in-cluster` | 아니요 | `in-cluster`(개발/POC 전용) 또는 프로덕션에 권장되는 [LangChain 관리형 ClickHouse](langsmith-managed-clickhouse.md)를 위한 `external`. |

## PostgreSQL

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `postgres_admin_username` | `langsmith` | 아니요 | PostgreSQL 관리자 사용자 이름. |
| `postgres_admin_password` | `""` | 외부일 때 | PostgreSQL 관리자 비밀번호. `make setup-env`로 설정합니다. |
| `postgres_database_name` | `langsmith` | 아니요 | LangSmith 데이터베이스의 이름. `postgres_source = "external"`이면 Terraform이 Flexible Server에 만듭니다. `in-cluster`이면 효과가 없습니다. |
| `postgres_version` | `16` | 아니요 | PostgreSQL 메이저 버전. 11~18. LangSmith에는 14 이상이 필요합니다. 기존 서버에서 값을 올리면 되돌릴 수 없는 제자리 메이저 업그레이드가 실행됩니다. 낮추면 서버가 삭제되고 다시 생성됩니다. |
| `postgres_sku_name` | `GP_Standard_D2ds_v4` | 아니요 | PostgreSQL Flexible Server의 SKU. `LocationIsOfferRestricted` 오류나 0인 vCPU 할당량은 한 SKU 제품군에만 해당할 수 있으므로, 리전을 바꾸지 않고 다른 제품군으로 해결될 수 있습니다. |
| `postgres_high_availability` | `false` | 아니요 | PostgreSQL용 영역 중복 HA(기본 서버와 대기 서버를 서로 다른 영역에 배치). General Purpose 또는 Memory Optimized SKU가 필요합니다. |
| `postgres_geo_redundant_backup` | `false` | 아니요 | PostgreSQL의 지역 중복 백업을 활성화합니다. |
| `postgres_standby_availability_zone` | `""` | 아니요 | HA 대기 서버를 특정 영역에 고정합니다. 비어 있으면 Azure가 선택합니다. 영역을 설정하면 HA도 켜집니다. `availability_zones`를 고정한 경우에만 대기 서버도 함께 고정하세요. |
| `postgres_private_dns_zone_id` | `""` | 아니요 | SmithDB 메타스토어를 포함한 PostgreSQL 서버용 기존 `privatelink.postgres` 프라이빗 DNS 영역. 비어 있으면 배포 리소스 그룹에 영역을 만들고 VNet에 연결합니다. 영역을 지정하면 Terraform은 영역도 VNet 연결도 만들지 않으며, 영역 소유자가 연결합니다. 다른 구독의 영역에는 그 구독에 `Microsoft.DBforPostgreSQL` 리소스 제공자가 등록되어 있어야 합니다. `postgres_source = "external"` 또는 `enable_smithdb = true`가 필요합니다. |

## Redis

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `amr_sku` | `Balanced_B1` | 아니요 | Azure Managed Redis SKU. `Balanced_B1`은 1 GB입니다. `Balanced_B0`은 용량 제약이 가장 심한 풀에 있으며 HA를 지원하지 않습니다. 메모리가 더 필요하면 상위 SKU(`Balanced_B3`, `Balanced_B5` 등)로 올리세요. SKU를 키워도 리전 문제인 `InsufficientCapacity`는 해결되지 않으므로 대신 `redis_location`을 사용하세요. 기존 `redis_capacity`를 대체합니다. |
| `redis_high_availability` | `false` | 아니요 | Azure Managed Redis용 영역 중복 HA. Azure Managed Redis SLA에 필요하므로 프로덕션에서는 `true`로 설정하세요. `Balanced_B0`에서는 지원되지 않습니다. |
| `redis_location` | `null` | 아니요 | Redis 클러스터의 리전. `null`은 `location`을 사용합니다. Azure Managed Redis가 해당 리전에서 `InsufficientCapacity`를 보고할 때만 설정하세요. 프라이빗 엔드포인트는 `location`에 남습니다. |

## Blob 스토리지

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `blob_ttl_enabled` | `true` | 아니요 | Blob 컨테이너에 수명 주기 TTL 규칙을 활성화합니다. |
| `blob_ttl_short_days` | `14` | 아니요 | 단기 트레이스 Blob의 TTL(일). |
| `blob_ttl_long_days` | `400` | 아니요 | 장기 트레이스 Blob의 TTL(일). |
| `storage_replication_type` | `LRS` | 아니요 | 트레이스 Blob 계정의 중복성: `LRS`, `GRS`, `RAGRS`, `ZRS`, `GZRS`, `RAGZRS`. 영역 중복 배포에는 `ZRS`를 사용하세요. 영역 중복 그룹과 비영역 그룹 간에 변경하려면 먼저 Azure 계정 변환이 필요합니다. README의 [Storage redundancy](https://github.com/langchain-ai/terraform/blob/main/modules/azure/README.md#storage-redundancy) 섹션을 참고하세요. |
| `storage_allowed_ips` | `[]` | 아니요 | 스토리지 계정의 기본 거부 방화벽을 통과할 수 있는 공용 IP 또는 CIDR. AKS 파드 트래픽은 `Microsoft.Storage` 서비스 엔드포인트를 통해 자동으로 허용됩니다. Blob 데이터 플레인이 필요한 외부 클라이언트(운영자 워크스테이션, CI 러너)만 추가하세요. |
| `storage_private_endpoint_enabled` | `false` | 아니요 | 프라이빗 엔드포인트로 Blob Storage에 접근하고 공용 엔드포인트를 끕니다. 트레이스 Blob 계정과 SmithDB 객체 저장소에 적용됩니다. `false`이면 서비스 엔드포인트 방화벽을 유지합니다. |
| `storage_private_endpoint_subnet_id` | `""` | 아니요 | Blob 프라이빗 엔드포인트용 서브넷. 비어 있으면 AKS 서브넷을 사용합니다. |
| `storage_private_dns_zone_id` | `""` | 아니요 | 엔드포인트를 연결할 기존 `privatelink.blob` 프라이빗 DNS 영역. 비어 있으면 영역을 만들고 VNet에 연결합니다. VNet이 이미 그 이름을 확인한다면 중앙 영역을 지정하세요. |

## Key Vault

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `create_keyvault` | `true` | 아니요 | 새 Key Vault를 만듭니다. 기존 볼트에 연결하려면 `false`로 설정하세요. 그러면 Terraform이 해당 볼트에 시크릿을 기록하고 `keyvault_default_action`, `keyvault_allowed_ips`, `keyvault_purge_protection`을 무시합니다. 기본적으로 Terraform은 기존 볼트에 대한 접근 권한을 스스로 부여하지 않습니다. 따라서 `keyvault_manage_secrets = true`인 동안에는 `make apply` 전에 배포자에게 볼트에 대한 Key Vault Secrets Officer를 부여하세요. 그렇지 않으면 시크릿 쓰기가 403으로 실패합니다. |
| `existing_keyvault_name` | `""` | `!create_keyvault`일 때 | 연결할 기존 Key Vault의 이름. |
| `existing_keyvault_resource_group_name` | `""` | `!create_keyvault`일 때 | 기존 Key Vault가 있는 리소스 그룹. |
| `keyvault_name` | `""` | 아니요 | Key Vault 이름. 전역적으로 고유해야 하며 3~24자입니다. 비어 있으면 이름 체계에서 이름을 도출합니다. `create_keyvault = true`일 때만 사용됩니다. |
| `keyvault_purge_protection` | `true` | 아니요 | 제거 보호(purge protection)를 활성화합니다. 개발/테스트에서 삭제 후 이름을 즉시 재사용하려면 `false`로 설정하세요. |
| `keyvault_default_action` | `Allow` | 아니요 | Key Vault 데이터 플레인 방화벽의 기본 동작. `make apply`와 `make seed-secrets`는 둘 다 데이터 플레인을 통해 시크릿을 쓰므로 `Allow`이면 계속 작동합니다. 프로덕션에서는 `Deny`로 설정하고 `keyvault_allowed_ips`를 채웁니다. |
| `keyvault_manage_secrets` | `true` | 아니요 | Terraform이 `postgres-admin-password`와 `langsmith-license-key`를 볼트에 기록합니다. `false`이면 둘 다 기록하지 않으므로 `make apply`에 Key Vault 데이터 플레인 접근이 필요하지 않으며, 이후 `make seed-secrets`가 아홉 개의 시크릿을 모두 기록합니다. 배포자가 Key Vault Secrets Officer를 가질 수 없거나 `keyvault_default_action = "Deny"`가 적용 호스트를 차단할 때 `false`로 설정하세요. 적용한 뒤 `false`로 바꾸면 두 시크릿이 볼트에서 삭제되므로 먼저 상태에서 제거하세요. |
| `keyvault_manage_terraform_admin_assignment` | `null` | 아니요 | Terraform이 볼트에 대한 배포자의 Key Vault Secrets Officer 권한을 만들지 여부. `null`은 `create_keyvault`를 따릅니다. Terraform이 만드는 볼트에는 권한이 부여되고 기존 볼트에는 부여되지 않습니다. 권한이 이미 있거나 `principalType`에 대한 ABAC 조건이 요청을 거부하면 `false`로 설정하세요. 그 경우 적용 전에 테넌트 관리자가 역할을 부여해야 하며, 그렇지 않으면 시크릿 쓰기가 403으로 실패합니다. |
| `terraform_principal_type` | `null` | 아니요 | `terraform apply`를 실행하는 ID의 주체 유형으로, 해당 ID의 Key Vault Secrets Officer 권한에 설정됩니다: `User`, `Group`, `ServicePrincipal`. `null`이면 Azure가 추론합니다. 구독이 `principalType`에 대한 ABAC 조건으로 역할 할당 쓰기를 위임하면 이 필드를 생략한 요청이 거부되므로 설정하세요. 대화형 `az login`에는 `User`, CI에는 `ServicePrincipal`을 사용합니다. |
| `keyvault_allowed_ips` | `[]` | 아니요 | `keyvault_default_action = "Deny"`일 때 Key Vault 방화벽을 통과할 수 있는 공용 IP 또는 CIDR. AKS 서브넷은 `Microsoft.KeyVault` 서비스 엔드포인트를 통해 자동으로 허용됩니다. `keyvault_private_endpoint_enabled`와 함께 사용할 수 없습니다. |
| `keyvault_private_endpoint_enabled` | `false` | 아니요 | 프라이빗 엔드포인트로 볼트에 접근하고 공용 네트워크 접근을 끕니다. 계획, 적용, `make seed-secrets`, `make k8s-secrets`는 모두 볼트를 읽거나 쓰므로, VNet이나 피어링된 네트워크의 점프 호스트 또는 러너처럼 볼트의 `privatelink.vaultcore` 레코드를 확인할 수 있는 머신에서 실행하세요. `keyvault_manage_secrets = false`이면 계획과 적용을 외부에서 실행할 수 있습니다. `create_keyvault = true`가 필요합니다. |
| `keyvault_private_endpoint_subnet_id` | `""` | 아니요 | 볼트의 프라이빗 엔드포인트용 서브넷. 비어 있으면 `storage_private_endpoint_subnet_id`를 사용하며, 이 값의 기본값은 AKS 서브넷입니다. |
| `keyvault_private_dns_zone_id` | `""` | 아니요 | 엔드포인트용 기존 `privatelink.vaultcore` 프라이빗 DNS 영역. 비어 있으면 영역을 만들고 VNet에 연결합니다. 영역을 지정하면 Terraform은 영역도 VNet 연결도 만들지 않으며, 배포자에게 영역에 대한 `Microsoft.Network/privateDnsZones/join/action`이 필요합니다. [PERMISSIONS.md](https://github.com/langchain-ai/terraform/blob/main/modules/azure/PERMISSIONS.md#private-dns-zones-you-own)를 참고하세요. |

## 인그레스

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `ingress_controller` | `envoy-gateway` | 아니요 | 인그레스 컨트롤러: `envoy-gateway`(Gateway API), `nginx`(레거시 Ingress 호환성), `istio`(자체 관리 Helm), `istio-addon`(mTLS 또는 다중 데이터 플레인용 Azure 관리형 Istio), `agic`(Application Gateway Ingress Controller), `none`. 기존 배포에서 바꾸면 이전 컨트롤러와 그 로드 밸런서 IP가 제거됩니다. TLS 호환성 표는 [`INGRESS_CONTROLLERS.md`](https://github.com/langchain-ai/terraform/blob/main/modules/azure/INGRESS_CONTROLLERS.md)를 참고하세요. |
| `istio_version` | `1.29.1` | 아니요 | Istio Helm 차트 버전. `ingress_controller = "istio"`일 때만 사용됩니다. |
| `istio_addon_revision` | `asm-1-27` | 아니요 | Azure Service Mesh 리비전(`asm-1-<minor>`). `az aks mesh get-revisions --location <region>`으로 사용 가능한 리비전을 나열하세요. `ingress_controller = "istio-addon"`일 때만 사용됩니다. |
| `agic_subnet_address_prefix` | `["10.0.96.0/24"]` | 아니요 | Application Gateway 전용 서브넷의 CIDR. `/24` 이상이어야 합니다. `ingress_controller = "agic"`일 때만 사용됩니다. |
| `agw_sku_tier` | `Standard_v2` | 아니요 | Application Gateway SKU 계층. `ingress_controller = "agic"`일 때만 사용됩니다. WAF를 켜려면 `WAF_v2` 대신 `create_waf = true`를 설정하세요. |
| `envoy_gateway_version` | `v1.2.0` | 아니요 | Envoy Gateway Helm 차트 버전. `ingress_controller = "envoy-gateway"`일 때만 사용됩니다. |
| `ingress_ip` | `""` | 아니요 | 인그레스 로드 밸런서의 공용 IP. DNS 모듈이 A 레코드에 사용합니다. `envoy-gateway`의 경우 `kubectl get svc -n envoy-gateway-system -l gateway.envoyproxy.io/owning-gateway-name=langsmith-gateway`로 확인하세요. `nginx`의 경우 `kubectl get svc -n ingress-nginx`를 사용하세요. |

## DNS와 TLS

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `dns_label` | `""` | 아니요 | 인그레스 로드 밸런서용 Azure Public IP DNS 레이블. `<label>.<region>.cloudapp.azure.com`(Azure Government에서는 `cloudapp.usgovcloudapi.net`)이 됩니다. `none`을 제외한 모든 컨트롤러에서 작동합니다. `agic`에서는 HTTP만 제공합니다. 비어 있으면 건너뜁니다. |
| `langsmith_domain` | `""` | `dns01` 또는 `create_dns_zone`일 때 | LangSmith의 사용자 지정 호스트 이름(예: `langsmith.example.com`). Helm 값과 인그레스 TLS에 사용됩니다. `dns_label`보다 우선합니다. |
| `tls_certificate_source` | `letsencrypt` | 아니요 | `letsencrypt`(cert-manager를 통한 HTTP-01), `dns01`(cert-manager를 통한 DNS-01), `existing`(LangSmith 네임스페이스에서 이름이 `langsmith-tls`인 `kubernetes.io/tls` Secret의 자체 인증서. `deploy.sh`가 확인함), `none`(HTTP 전용, 데모/개발). |
| `letsencrypt_email` | `""` | `letsencrypt` 또는 `dns01`일 때 | Let's Encrypt 인증서 알림을 받을 이메일. |
| `create_dns_zone` | `false` | 아니요 | LangSmith 도메인용 Azure DNS 영역과 A 레코드를 만듭니다. DNS-01 발급에 필요합니다. |
| `langsmith_custom_ca_secret_name` | `""` | 아니요 | 사설 CA가 서명한 엔드포인트를 위해 CA 번들을 담은 LangSmith 네임스페이스의 Secret. 차트는 이를 LangSmith 서비스에 마운트하지만 오퍼레이터나 오퍼레이터가 만드는 에이전트 배포에는 마운트하지 않습니다. `init-values.sh`와 `deploy.sh`가 읽으며 Terraform은 무시합니다. |
| `langsmith_custom_ca_secret_key` | `ca.crt` | 아니요 | `langsmith_custom_ca_secret_name`에서 PEM 번들을 담은 키. |

## LangSmith 애플리케이션

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `langsmith_namespace` | `langsmith` | 아니요 | LangSmith의 Kubernetes 네임스페이스. Blob 스토리지용 워크로드 ID의 범위를 지정하는 데 사용됩니다. |
| `langsmith_release_name` | `langsmith` | 아니요 | Helm 릴리스 이름. 워크로드 ID 페더레이션 자격 증명 주체에 사용됩니다. |
| `langsmith_domain` | `""` | `dns01` 또는 `create_dns_zone`일 때 | [DNS와 TLS](#dns-and-tls)를 참고하세요. |
| `langsmith_helm_chart_version` | `""` | 아니요 | 재현 가능한 배포를 위해 차트 버전을 고정합니다. 배포 스크립트의 우선순위는 `CHART_VERSION` 환경 변수, 이 변수, 고정된 계열 기본값 `~0.17.0`(최신 `0.17.x` 패치) 순입니다. 다른 차트 계열에서는 배포가 실패합니다. `v0.16.*` 모듈 태그에서는 기본값이 `~0.16.0`이며 0.16 계열만 배포됩니다. 단, `enable_smithdb = true`이면 0.17 계열이 필요하므로 이 변수를 `~0.17.0`으로 설정하세요. |
| `langsmith_admin_email` | `""` | 아니요 | 초기 조직 관리자 이메일(Helm 값의 `initialOrgAdminEmail`). `make setup-env`로 설정합니다. |

## 크기 조정과 추가 기능 플래그

`init-values.sh`와 `deploy.sh`가 이 플래그를 읽습니다. Terraform은 `enable_fleet`과, `enable_gateway_pii_redaction`에 `enable_llm_gateway`가 필요하다는 검증을 제외하고 이를 무시합니다. 이 플래그는 스크립트가 어떤 Helm 오버레이를 생성할지 제어합니다. `enable_llm_gateway`, `enable_gateway_pii_redaction`, `enable_sso_oidc` 플래그는 `v0.17.*` 모듈 태그에만 있습니다.

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `sizing_profile` | `production` | 아니요 | Helm 크기 오버레이: `minimum`, `dev`, `production`, `production-large`. |
| `enable_deployments` | `false` | 아니요 | Agent Server 호스팅(host-backend, listener, operator)을 활성화합니다. |
| `enable_agent_builder` | `false` | 아니요 | Fleet이 대체하는 레거시 Agent Builder UI를 활성화합니다. `enable_deployments = true`가 필요합니다. `enable_fleet`과 함께 사용할 수 없습니다. |
| `enable_fleet` | `false` | 아니요 | Agent Builder의 후속 제품인 Fleet을 활성화합니다. `enable_deployments = true`와 `postgres_source = "external"`이 필요합니다. `enable_agent_builder`와 함께 사용할 수 없습니다. Terraform이 `langsmith_fleet` 데이터베이스와 `langsmith-fleet-postgres` Kubernetes 시크릿도 만들므로 배포 전에 `make apply`를 실행하세요. |
| `enable_insights` | `false` | 아니요 | Insights(ClickHouse 기반 분석)를 활성화합니다. |
| `enable_polly` | `false` | 아니요 | [Engine 채팅](https://docs.langchain.com/langsmith/ask-engine)(이전 이름은 LangSmith Chat과 Polly)을 활성화합니다. Engine 채팅은 Agent Server에서 실행되므로 `enable_deployments = true`도 설정하세요. 배포 스크립트는 이를 확인하지 않습니다. |
| `enable_llm_gateway` | `false` | 아니요 | 베타인 [LLM Gateway](llm-gateway.md)를 배포합니다. 차트 0.17이 필요합니다. [LLM Gateway](self-host-terraform-azure-deploy.md#llm-gateway)를 참고하세요. |
| `enable_gateway_pii_redaction` | `false` | 아니요 | 게이트웨이 트래픽에서 PII를 가리기 위해 LLM Gateway 옆에서 Presidio 분석기를 실행하고 새 조직에 가리기를 켭니다. `enable_llm_gateway = true`가 필요합니다. |
| `enable_sso_oidc` | `false` | 아니요 | OIDC 제공자를 통한 SSO로 로그인을 전환하고 기본 인증을 비활성화합니다. `make k8s-secrets`가 Key Vault의 클라이언트 ID, 클라이언트 시크릿, 발급자 URL을 `langsmith-config-secret`으로 복사합니다. 기본 인증으로 조직 관리자 로그인을 마친 뒤에만 활성화하세요. [OIDC를 사용한 SSO](self-host-terraform-azure-deploy.md#sso-with-oidc)를 참고하세요. |

## SmithDB

SmithDB는 선택 사항입니다. `enable_smithdb`는 Azure 리소스를 프로비저닝하므로 배포 전에 `make apply`를 실행하세요. `v0.17.*` 모듈 태그가 기본으로 배포하는 차트 0.17 계열이 필요합니다. `v0.16.*` 태그에서 SmithDB에는 v0.16.56 이상과 `langsmith_helm_chart_version = "~0.17.0"`이 필요합니다. 전체 요구 사항은 [`SMITHDB.md`](https://github.com/langchain-ai/terraform/blob/main/modules/azure/SMITHDB.md)를 참고하세요.

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `enable_smithdb` | `false` | 아니요 | SmithDB 인프라를 프로비저닝합니다. 전용 PostgreSQL 18 메타스토어, Blob 컨테이너, 워크로드 ID, Premium SSD v2 캐시 볼륨이 포함됩니다. 대부분의 리전에서 Premium SSD v2는 영역 VM에만 연결되므로 비어 있지 않은 `availability_zones`가 필요합니다. |
| `smithdb_ingestion_enabled` | `false` | 아니요 | 인프라가 정상 상태가 되면 SmithDB에 대한 LangSmith 쓰기를 활성화합니다. `enable_smithdb = true`가 필요합니다. |
| `smithdb_migration_enabled` | `false` | 아니요 | ClickHouse에서 SmithDB로의 마이그레이션 작업을 활성화합니다. `smithdb_ingestion_enabled = true`가 필요합니다. |
| `smithdb_query_enabled` | `false` | 아니요 | SmithDB 기반 쿼리를 활성화합니다. `smithdb_ingestion_enabled = true`가 필요합니다. |
| `smithdb_metastore_admin_username` | `smithdb` | 아니요 | SmithDB PostgreSQL 메타스토어의 관리자 사용자 이름. |
| `smithdb_metastore_admin_password` | `null` | 아니요 | 메타스토어의 선택적 관리자 비밀번호. `null`이면 Microsoft Entra 워크로드 ID로 인증합니다. 민감한 값입니다. |
| `smithdb_metastore_sku_name` | `GP_Standard_D2ds_v5` | 아니요 | 메타스토어의 PostgreSQL Flexible Server SKU. |
| `smithdb_metastore_storage_mb` | `32768` | 아니요 | 할당된 메타스토어 스토리지(MiB). |
| `smithdb_metastore_backup_retention_days` | `7` | 아니요 | 메타스토어의 자동 백업 보존 기간(일). |
| `smithdb_storage_account_name` | `""` | 아니요 | 전역적으로 고유한 SmithDB용 Storage Account 이름. 비어 있으면 배포 이름에서 도출합니다. |
| `smithdb_storage_replication_type` | `LRS` | 아니요 | SmithDB 객체 저장소의 중복성. `storage_replication_type`과 값 및 규칙이 같습니다. |
| `smithdb_storage_container_name` | `smithdb` | 아니요 | SmithDB 영구 데이터용 Blob 컨테이너. |
| `smithdb_cache_storage_class_name` | `""` | 아니요 | SmithDB 캐시 볼륨용 Premium SSD v2 StorageClass의 이름. 비어 있으면 배포별 이름을 도출합니다. |
| `smithdb_cache_disk_iops` | `7000` | 아니요 | 캐시 볼륨당 프로비저닝된 IOPS. 3000~80000. 기본값에는 14 GiB 이상의 캐시 볼륨이 필요합니다. |
| `smithdb_cache_disk_throughput_mbps` | `1000` | 아니요 | 캐시 볼륨당 프로비저닝된 처리량(MB/s). 125~1200. Azure는 프로비저닝된 IOPS당 최대 0.25 MB/s를 허용합니다. |

## 보안과 감사

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `create_waf` | `false` | 아니요 | Azure WAF 정책(OWASP 3.2와 봇 보호)을 배포합니다. `ingress_controller = "agic"`이면 Terraform이 이를 Application Gateway에 연결하고 `WAF_v2` 계층을 설정합니다. 다른 컨트롤러에서는 정책이 연결되지 않은 채로 남으므로 직접 소유한 Application Gateway에 사용할 수 있습니다. Azure Front Door는 이 정책 유형을 사용할 수 없습니다. |
| `waf_mode` | `Detection` | 아니요 | WAF 적용 모드: `Detection`(기록만) 또는 `Prevention`(차단). OWASP 규칙은 프롬프트와 트레이스에 정상적으로 나타나는 SQL 및 스크립트 조각과도 일치하므로, `Prevention`으로 전환하기 전에 방화벽 로그에서 오탐을 검토하고 제외 항목을 추가하세요. |
| `create_diagnostics` | `false` | 아니요 | Log Analytics 워크스페이스와 AKS, Key Vault, PostgreSQL의 진단 설정을 배포합니다. `ingress_controller = "agic"`이면 Application Gateway의 진단 설정도 배포합니다. |
| `log_retention_days` | `90` | 아니요 | Log Analytics 워크스페이스의 보존 기간(일). |
| `create_bastion` | `false` | 아니요 | `az ssh vm`을 통해 비공개 AKS에 접근하기 위한 점프 VM을 배포합니다. |
| `bastion_vm_size` | `Standard_B2s` | 아니요 | 배스천 호스트의 VM SKU. |
| `bastion_admin_ssh_public_key` | `""` | 아니요 | 배스천에 대한 긴급 관리자 접근용 SSH 공개 키. |
| `bastion_allowed_ssh_cidrs` | `["0.0.0.0/0"]` | 아니요 | 배스천으로의 인바운드 SSH가 허용되는 CIDR. 프로덕션에서는 VPN이나 회사 범위로 제한하세요. |

## 민감한 변수(`setup-env.sh`로 설정)

`make setup-env`는 `postgres_admin_password`, `langsmith_license_key`, `langsmith_admin_email`을 `secrets.auto.tfvars`에 기록합니다. `make apply`는 라이선스 키와 PostgreSQL 비밀번호를 Azure Key Vault에 저장합니다. `keyvault_manage_secrets = false`이면 대신 `make seed-secrets`가 저장합니다. 이 값을 `terraform.tfvars`에 절대 직접 설정하지 마세요.

`langsmith_license_key`에는 LangSmith 엔터프라이즈 라이선스 키가 담깁니다. 나머지 두 변수는 [PostgreSQL](#postgresql)과 [LangSmith 애플리케이션](#langsmith-application) 섹션에 설명되어 있습니다.

애플리케이션 시크릿은 Terraform 변수가 아니므로 그 값이 Terraform 상태에 들어가지 않습니다. `make seed-secrets`는 `make apply` 이후 초기 조직 관리자 비밀번호, API 키 솔트, JWT 시크릿, 그리고 Agent Server 호스팅, Agent Builder, Insights, Engine 채팅(`polly`)용 Fernet 암호화 키를 Key Vault에 기록합니다. 하나라도 바꾸면 실행 중인 배포가 깨지므로 기존 시크릿은 절대 덮어쓰지 않습니다. 의도적으로 순환하려면 `make keyvault`를 사용하세요.
