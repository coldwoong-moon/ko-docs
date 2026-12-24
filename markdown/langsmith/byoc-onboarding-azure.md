<!-- 원문: https://docs.langchain.com/langsmith/byoc-onboarding-azure | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Azure의 BYOC 온보딩

LangSmith에 리소스 그룹 접근 권한을 부여하는 단계부터 데이터 플레인을 만들고 변경하고 삭제하는 단계까지, Azure 구독에 LangSmith BYOC 데이터 플레인을 설정합니다.

!!! note

    Azure의 BYOC는 **[베타](release-stages.md)**입니다. 시작하려면 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

이 페이지는 Azure 구독에 LangSmith BYOC 데이터 플레인을 만드는 방법을 설명합니다. 각 데이터 플레인은 자체 리소스 그룹에서 실행됩니다. Terraform 모듈이 그 리소스 그룹에만 접근할 권한을 LangSmith에 부여하고, 이어서 LangChain이 그 안에 데이터 플레인을 만들고 운영합니다. 설계는 [Azure의 BYOC 아키텍처](byoc-architecture-azure.md)를, AWS는 [AWS의 BYOC 온보딩](byoc-onboarding-aws.md)을 참고하세요.

## 시작하기 전에

다음이 필요합니다.

- **Azure의 LangSmith 조직**: [azure.smith.langchain.com](https://azure.smith.langchain.com)에 있는 Azure의 LangSmith 컨트롤 플레인을 사용합니다. BYOC를 활성화하도록 조직 ID를 LangChain 팀에 보냅니다.
- **Azure 구독**: 전용 구독을 권장하지만 필수는 아닙니다.
- **Azure 권한**: Terraform을 적용하려면 구독 범위에서 `Owner`, 또는 `Contributor`와 `User Access Administrator`가 필요합니다. 테넌트마다 한 번, `Cloud Application Administrator`처럼 서비스 주체를 만들 수 있는 Microsoft Entra 역할이 필요합니다. 아래 Terraform 단계에서 보듯이 두 사람이 나누어 맡을 수 있습니다. 가진 `User Access Administrator` 권한이 권한 있는 역할을 차단한다면 `byo_iam = true`를 설정하고 ID를 직접 만드세요.
- **Terraform**: Terraform 1.11.0 이상.
- **LangSmith의 조직 관리자**: 데이터 플레인을 만들고 변경하고 삭제하는 데 필요합니다.
- **vCPU 할당량**: `Standard_D2s_v6` 시스템 노드 3개를 위해 리전의 **Total Regional vCPUs** 할당량과 Dsv6 제품군 할당량 모두에서 최소 6개의 여유 vCPU가 필요합니다. 애플리케이션 노드는 v5 이상의 D, E, F 시리즈를 사용하므로 그 할당량도 계획하세요. [노드 풀](byoc-architecture-azure.md#compute)을 참고하세요.
- **리전**: 모든 Azure 리전. 새 리전을 활성화하려면 LangChain 팀에 문의하세요.

## 데이터 플레인 만들기

1. **외부 ID 복사하기**

    LangSmith에서 **Settings > Data Planes**로 이동해 **Data Planes** 헤더 옆의 복사 버튼을 클릭합니다. 값을 직접 만들지 마세요. LangSmith는 외부 ID를 사용해 고객 구독의 역할 할당이 고객의 조직에 속하는지 확인합니다.

2. **Terraform으로 LangSmith에 접근 권한 부여하기**

    구독에 [`langsmith-byoc-access` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/azure/langsmith-byoc-access)을 적용합니다. 반드시 이 모듈을 사용해야 합니다. 모듈은 다음을 만듭니다.

    - 테넌트마다 한 번, **LangSmith 서비스 주체**: 고객의 Entra 테넌트에 있는 LangSmith 애플리케이션(클라이언트 ID `5b0a74cb-9f37-4797-b557-c15d7be80d3b`)의 ID입니다. LangSmith 컨트롤 플레인은 고객의 테넌트 밖에서 실행되며 이 서비스 주체로 로그인합니다. Microsoft Graph 권한은 없습니다. 리소스 그룹의 관리 ID는 데이터 플레인 안의 워크로드를 위한 것입니다.
    - `data_planes`의 항목마다 **리소스 그룹** `langsmith-byoc-<key>`. 여기에 다른 워크로드를 넣지 마세요.
    - 각 리소스 그룹의 **Key Vault**. Azure RBAC를 사용하며 공개 네트워크 접근은 없습니다. LangSmith는 여기에 데이터 플레인의 부트스트랩 시크릿을 씁니다.
    - 각 리소스 그룹에 대한 **두 개의 역할 할당**: `langsmith-byoc-<key>-<suffix>` 사용자 지정 역할과 `User Access Administrator`입니다. 둘 다 설명에 외부 ID를 담고 있습니다.

    ```hcl
    terraform {
      required_providers {
        azurerm = {
          source  = "hashicorp/azurerm"
          version = ">= 4.42.0, < 5.0.0"
        }
        azuread = {
          source  = "hashicorp/azuread"
          version = "~> 3.0"
        }
      }
    }

    provider "azurerm" {
      subscription_id = "<subscription-id>"
      features {}

      # The data plane needs these resource providers. LangSmith cannot
      # register them, because its roles stop at the resource group.
      resource_providers_to_register = [
        "Microsoft.Cache",
        "Microsoft.Compute",
        "Microsoft.ContainerRegistry",
        "Microsoft.ContainerService",
        "Microsoft.DBforPostgreSQL",
        "Microsoft.KeyVault",
        "Microsoft.ManagedIdentity",
        "Microsoft.Network",
        "Microsoft.Storage",
      ]
    }

    provider "azuread" {}

    variable "external_id" {
      description = "The external ID from Settings > Data Planes in LangSmith."
      type        = string
    }

    module "langsmith_byoc_access" {
      source = "github.com/langchain-ai/terraform//modules/byoc/azure/langsmith-byoc-access?ref=main"

      langsmith_app_client_id = "5b0a74cb-9f37-4797-b557-c15d7be80d3b"
      external_id             = var.external_id

      # Set to false if an Entra admin already ran `az ad sp create`.
      # create_service_principal = false

      data_planes = {
        prod = {
          location = "eastus"
        }
      }
    }

    output "langsmith_byoc_access" {
      value = module.langsmith_byoc_access
    }
    ```

    1. 빈 폴더에 구성을 `main.tf`로 저장합니다. 구독 ID와 리전을 바꿉니다. `data_planes` 키(`prod`)는 리소스 그룹의 이름이 됩니다. 최대 63자의 소문자, 숫자, 하이픈으로 이루어지고, 문자로 시작하고 문자나 숫자로 끝나야 하며, 하이픈을 연속해서 쓸 수 없습니다.
    1. Terraform을 적용하는 사람이 서비스 주체를 만들 수 없다면 Entra 관리자가 먼저 `az ad sp create --id 5b0a74cb-9f37-4797-b557-c15d7be80d3b`를 실행합니다. 그런 다음 반드시 `create_service_principal = false`를 설정해야 합니다. 그러면 Terraform은 서비스 주체를 읽기만 합니다.
    1. 다음을 실행합니다.

        ```bash
        az login
        terraform init
        terraform apply -var 'external_id=<external-id>'
        terraform output -json langsmith_byoc_access
        ```

    1. `azure_entra_tenant_id`와 `data_planes` 아래의 `region` 및 `resource_group_id`를 기록해 둡니다.

    각 역할이 허용하는 작업은 [접근과 권한](byoc-architecture-azure.md#access-and-permissions)을, 모든 입력은 [모듈 README](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/azure/langsmith-byoc-access)를 참고하세요.

3. **데이터 플레인 만들기**

    1. [Azure의 LangSmith](https://azure.smith.langchain.com)에서 **Settings > Data Planes**로 이동해 **+ Data Plane**을 클릭합니다.
    1. 이전 단계의 Terraform 출력을 사용해 **Create a data plane** 양식을 작성합니다.

        | 필드 | 설명 |
        |-------|-------------|
        | **Name** | 최대 24자의 소문자, 숫자, 하이픈입니다. 문자나 숫자로 시작하고 끝나며 `internal`로 시작할 수 없습니다. 예: `prod`. |
        | **Azure region** | 리소스 그룹의 리전을 선택합니다. |
        | **Microsoft Entra tenant ID** | `8-4-4-4-12` UUID 형식의 `azure_entra_tenant_id` 출력을 사용합니다. |
        | **Azure resource group ID** | `/subscriptions/<subscription-id>/resourceGroups/<name>` 형식의 `resource_group_id` 출력을 사용합니다. 각 리소스 그룹은 데이터 플레인 하나에 사용됩니다. |
        | **Use existing managed identities** | Terraform이 ID와 역할 할당을 만들도록 모듈의 `data_planes` 입력에서 이 데이터 플레인에 `byo_iam = true`를 설정한 경우에만 선택합니다. 나중에 바꿀 수 없으므로 데이터 플레인을 만들기 전에 `byo_iam`을 설정하세요. [자체 ID 사용하기](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/azure/langsmith-byoc-access#bring-your-own-identities-optional)를 참고하세요. 그렇지 않으면 선택하지 않은 상태로 둡니다. |
        | **VNet CIDR Range** | LangSmith가 데이터 플레인용으로 만드는 VNet의 주소 범위입니다. 다른 네트워크와 겹치지 않는 `/16`부터 `/18`까지의 비공개 RFC 1918 범위를 사용합니다. |
        | **Load balancer access** | 데이터 플레인 VNet과 연결된 네트워크에서만 접근하려면 기본값인 **Private**으로 둡니다. 인터넷 연결 엔드포인트를 원하면 **Public**으로 바꿉니다. **Private**에서 고객의 VNet에 있는 비공개 엔드포인트로 접근하려면 **Private Link**를 선택합니다. |

    1. **Create data plane**을 클릭합니다. LangSmith가 **Data plane requested**로 확인해 줍니다.

    LangSmith는 먼저 외부 ID, 자신의 권한, Key Vault, 리전, vCPU 할당량을 확인합니다. 확인에 실패하면 양식에 오류가 표시됩니다. [데이터 플레인 생성 문제 해결하기](#troubleshoot-data-plane-creation)를 참고하세요.

4. **프로비저닝 기다리기**

    **Settings > Data Planes**에서 데이터 플레인은 `requested`에서 `provisioning`을 거쳐 `active`로 바뀝니다. 3시간 안에 활성화되지 않으면 `provisioning_failed`로 바뀝니다. 이 경우 LangChain 팀에 문의하세요.

5. **데이터 플레인에 연결하기**

    데이터 플레인 URL은 `https://<data_plane_id>.azure.langchain-byoc.com` 형식입니다. **Settings > Data Planes**에서 찾을 수 있습니다.

    - **내부 로드 밸런서**(`public_load_balancer: false`): 데이터 플레인의 VNet에서만 연결할 수 있습니다. 피어링이나 VPN 게이트웨이 등으로 고객의 네트워크를 그 VNet에 연결하고, 비공개 DNS 영역으로 DNS를 확인하세요. 피어링이나 VPN만으로는 DNS가 확인되지 않습니다.
    - **Private Link**(내부 로드 밸런서 전용): 피어링 없이 고객의 VNet에서 데이터 플레인에 연결합니다. 데이터 플레인을 만들 때 비공개 로드 밸런서 아래에서 **Private Link**를 선택합니다. 데이터 플레인 구독의 비공개 엔드포인트는 바로 연결됩니다. 다른 구독을 자동으로 승인하려면 LangChain 팀에 추가를 요청하세요. LangChain 팀이 `langsmith-ingress` Private Link Service의 리소스 ID를 알려 줍니다. 고객의 VNet에 이 서비스로 가는 비공개 엔드포인트를 만드세요. 다른 구독의 요청은 고객이 서비스에서 승인할 때까지 대기합니다. 그런 다음 비공개 DNS 영역 `<data_plane_id>.azure.langchain-byoc.com`을 고객의 VNet에 연결하고, 비공개 엔드포인트 IP를 가리키는 `@`와 `*` A 레코드를 추가합니다.
    - **공개 로드 밸런서**(`public_load_balancer: true`): 사용자와 애플리케이션이 인터넷으로 데이터 플레인에 연결합니다.

    LangSmith UI가 데이터 플레인에 연결할 수 없으면 연결할 수 있는 데이터 플레인의 워크스페이스로 전환하라는 메시지가 표시됩니다.

6. **워크스페이스 만들기**

    새 데이터 플레인에 `dp-<data_plane_name>`이라는 워크스페이스가 자동으로 만들어집니다. 데이터 플레인에 연결할 수 있게 되기 전에는 이 워크스페이스에 접근할 수 없습니다.

    데이터 플레인에 워크스페이스를 더 만들 수 있습니다. 워크스페이스를 만들 때마다 대상 데이터 플레인을 선택하세요. 워크스페이스는 정확히 하나의 데이터 플레인에 속하고, 데이터 플레인은 여러 워크스페이스를 담을 수 있습니다.

    !!! warning

        생성한 뒤에는 워크스페이스를 다른 데이터 플레인으로 옮길 수 없습니다.

7. **(선택 사항) 기존 데이터 마이그레이션하기**

    LangSmith 클라우드나 [셀프 호스팅](self-hosted.md) 인스턴스에서 옮기는 경우 LangChain 팀에 문의해 마이그레이션 일정을 잡으세요. 트레이스 마이그레이션은 AWS에서만 지원됩니다.

    자세한 내용은 [BYOC로 마이그레이션하기](byoc-migration.md)를 참고하세요.

데이터 플레인으로 트레이스와 API 요청을 보내려면 [BYOC 사용하기](byoc-usage.md)를 참고하세요.

## 데이터 플레인 생성 문제 해결하기

| 코드 | HTTP 상태 | 원인 | 해결 방법 |
|------|-------------|-------|-----|
| `azure_external_id_mismatch` | 403 | 리소스 그룹에 있는 LangSmith 서비스 주체의 역할 할당 설명에 조직의 외부 ID가 없습니다. | **Settings > Data Planes**의 외부 ID로 Terraform 모듈을 적용한 다음 다시 시도합니다. |
| `azure_permissions` | 403 | LangSmith 서비스 주체가 리소스 그룹에 접근할 수 없거나 필요한 권한이 없습니다. 해결 안내에 누락된 작업이 나열됩니다. | 리소스 그룹이 있는지, `reduced_access` 없이 Terraform 모듈을 적용했는지 확인한 다음 다시 시도합니다. |
| `azure_policy_denied` | 403 | 구독의 Azure Policy 할당이 요청을 거부했습니다. | 데이터 플레인 리소스 그룹을 정책에서 제외한 다음 다시 시도합니다. |
| `azure_resource_group_invalid` | 400 | 리소스 그룹이 없거나, Key Vault가 정확히 하나 있지 않거나, 볼트가 Azure RBAC를 사용하지 않습니다. | 리소스 그룹을 고친 다음 다시 시도합니다. |
| `azure_region_unavailable` | 400 | 구독에서 해당 리전을 사용할 수 없거나, 그 리전에서 AKS 시스템 노드 크기나 PostgreSQL 크기를 만들 수 없습니다. | 다른 리전을 선택하거나, 그 리전에서 구독에 VM 크기나 PostgreSQL을 활성화해 달라고 Azure 지원팀에 요청합니다. |
| `insufficient_azure_quota` | 422 | 리전에 AKS 시스템 노드 풀을 위한 여유 vCPU 할당량이 부족합니다. | 할당량 상향을 요청하거나 다른 리전을 선택합니다. |
| `azure_resource_group_in_use` | 409 | 다른 데이터 플레인이 리소스 그룹을 사용하고 있습니다. | 데이터 플레인용 새 리소스 그룹을 만듭니다. |
| `data_plane_name_taken` | 409 | 조직에 이미 같은 이름의 데이터 플레인이 있습니다. | 다른 이름을 선택합니다. |
| `azure_throttled` | 429 | Azure가 구독의 요청 속도를 제한하고 있습니다. | 1분 기다린 다음 다시 시도합니다. |
| `azure_unavailable` | 502 또는 503 | Azure가 서버 오류를 반환했거나 vCPU 할당량을 보고하지 않았습니다. | 1분 기다린 다음 다시 시도합니다. |

필드 값이 유효하지 않으면 필드 이름과 값이 위반한 규칙을 담아 HTTP 400을 반환합니다.

## 배포 후 접근 권한 축소하기

데이터 플레인이 `active` 상태가 되면 `langsmith-byoc-<key>-<suffix>` 사용자 지정 역할의 권한을 축소할 수 있습니다. Terraform 모듈에서 데이터 플레인에 `reduced_access = true`를 설정하고 `terraform apply`를 실행합니다.

```hcl
data_planes = {
  prod = {
    location       = "eastus"
    reduced_access = true
  }
}
```

Terraform이 사용자 지정 역할을 축소하고 `User Access Administrator` 할당을 삭제합니다. Azure가 변경을 적용하는 데는 최대 5분이 걸립니다. LangChain은 여전히 데이터 플레인을 업그레이드하고 스케일링하고 복구할 수 있습니다. 그러나 데이터 플레인이나 그 데이터베이스, 스토리지, 네트워크를 삭제할 수 없고 역할 할당을 만들 수 없습니다. 데이터 플레인을 삭제하거나 다시 만들기 전, 그리고 역할 할당을 추가하는 업그레이드 전에는 `reduced_access`를 다시 `false`로 설정하세요.

## 데이터 플레인 삭제하기

!!! warning

    LangSmith에서 데이터 플레인을 삭제하기 전에 Terraform 모듈에서 제거하지 마세요. LangSmith가 데이터 플레인 리소스를 삭제하려면 역할 할당이 필요합니다.

1. 데이터 플레인에 `reduced_access = true`가 설정되어 있으면 `false`로 바꾸고 `terraform apply`를 실행한 다음, Azure가 역할 변경을 적용하도록 5분 기다립니다.
1. **Settings > Data Planes**에서 또는 `DELETE /orgs/current/data-planes/<data-plane-id>` API로 데이터 플레인을 삭제합니다. Azure 데이터 플레인은 `provisioning`, `active`, `provisioning_failed` 상태일 때 삭제할 수 있습니다. LangSmith는 먼저 고객의 리소스 그룹에 여전히 접근할 수 있는지 확인합니다.
1. **Settings > Data Planes**에서 데이터 플레인이 사라질 때까지 기다립니다.

LangSmith는 AKS 클러스터, PostgreSQL, Redis, 네트워크, 비공개 DNS 영역을 삭제합니다. 고객의 리소스 그룹에 다음은 유지합니다.

- 리소스 그룹과 Key Vault.
- 트레이스 데이터와 SmithDB 데이터가 있는 Blob 스토리지 계정.

Azure는 삭제된 PostgreSQL 서버의 백업을 제한된 기간 동안 보관하며, 그동안 서버를 복원할 수 있습니다. [삭제된 Azure Database for PostgreSQL 유연한 서버 복원하기](https://learn.microsoft.com/azure/postgresql/flexible-server/how-to-restore-dropped-server)를 참고하세요.

같은 리소스 그룹에 같은 이름으로 새 데이터 플레인을 만들면 Key Vault와 유지된 Blob 스토리지 계정을 재사용합니다.

데이터가 더 이상 필요하지 않으면 먼저 Blob 스토리지 계정을 삭제하세요. 그런 다음 `data_planes`에서 키를 제거하고 `terraform apply`를 실행해 리소스 그룹, Key Vault, 역할 할당을 삭제합니다.

## LangSmith 접근 권한 제거하기

LangSmith가 데이터 플레인을 변경하지 못하게 하려면 해당 리소스 그룹과 AKS 클러스터에서 LangSmith 서비스 주체의 역할 할당을 제거하세요. Terraform 모듈을 제거하면 테넌트의 모든 데이터 플레인에 대한 접근 권한이 제거됩니다. 리소스는 고객의 구독에 남고, LangChain은 더 이상 이를 업그레이드하거나 복구할 수 없습니다. LangSmith가 정리하게 하려면 먼저 데이터 플레인을 삭제하세요.

## 다음 단계

- [Azure의 BYOC 아키텍처](byoc-architecture-azure.md): 고객 구독의 리소스, 네트워크 경로, LangSmith가 이에 접근하는 방식을 다룹니다.
- [BYOC 사용하기](byoc-usage.md): 애플리케이션과 API 클라이언트가 데이터 플레인을 가리키게 하는 방법을 다룹니다.
