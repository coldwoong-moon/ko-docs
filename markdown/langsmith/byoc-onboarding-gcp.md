<!-- 원문: https://docs.langchain.com/langsmith/byoc-onboarding-gcp | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# GCP의 BYOC 온보딩

프로비저너 서비스 계정부터 API로 데이터 플레인을 만들고 변경하고 삭제하는 단계까지, GCP 프로젝트에 LangSmith BYOC 데이터 플레인을 설정합니다.

GCP의 BYOC는 고객의 GCP 프로젝트에서 LangSmith 데이터 플레인을 실행하며, [smith.langchain.com](https://smith.langchain.com)의 LangSmith 미국 컨트롤 플레인을 사용합니다. LangSmith가 프로비저닝할 때 사용할 서비스 계정을 만든 다음 LangSmith API로 데이터 플레인을 만듭니다. AWS의 BYOC는 [AWS의 BYOC 온보딩](byoc-onboarding-aws.md)을 참고하세요.

!!! note

    GCP의 BYOC는 [베타](release-stages.md)입니다. 입력과 동작은 릴리스마다 바뀔 수 있습니다.

LangSmith가 프로젝트에 배포하는 항목과 받는 접근 권한은 [GCP의 BYOC 아키텍처](byoc-architecture-gcp.md)를 참고하세요.

## 시작하기 전에

다음이 필요합니다.

- **조직에 BYOC 활성화**: [smith.langchain.com](https://smith.langchain.com)의 LangSmith에서 조직을 만들거나 기존 조직을 재사용하고, BYOC를 활성화하도록 조직 ID를 LangChain 팀에 보냅니다.
- **조직 관리자**: 데이터 플레인을 만들려면 조직 관리자 역할과 그 사용자의 API 키가 필요합니다.
- **데이터 플레인용 GCP 프로젝트**: LangSmith 리소스만 있는 프로젝트를 사용합니다. 프로비저너 권한의 대부분은 이름이 `langsmith-`로 시작하는 리소스에만 적용되지만 일부는 프로젝트 전체에 적용됩니다. 프로젝트에 다른 리소스도 있다면 [2단계](#step-2-run-the-terraform-module)에서 `byo_iam = true`를 설정하세요. 프로젝트에 `managed_by` 태그 키가 이미 있으면 안 되며 Terraform 모듈은 하나만 있어야 합니다. 자세한 내용은 [LangChain이 접근할 수 있는 것과 없는 것](byoc-architecture-gcp.md#what-langchain-can-and-cannot-access)을 참고하세요.
- **그 프로젝트의 권한**: 서비스 계정을 만들고, 프로젝트 IAM 역할을 부여하고, API를 활성화하고, 태그를 만들 권한이 필요합니다. 태그에는 프로젝트에 대한 Tag Administrator(`roles/resourcemanager.tagAdmin`)가 필요합니다.
- **Terraform**: Terraform 1.11.0 이상과 6.0 이상 9.0 미만의 Google 프로바이더.
- **GCP 리전**: GCP의 BYOC는 모든 GCP 리전에서 실행할 수 있습니다. 필요한 리전이 아직 활성화되지 않았다면 LangChain 팀에 추가를 요청하세요.
- **리소스 위치 정책**: GCP 조직이 리소스 위치를 제한한다면 데이터 플레인 리전과 `us-central1`을 허용하세요. 데이터 플레인은 LangSmith로 가는 Private Service Connect 엔드포인트를 `us-central1`에 만듭니다.

## 데이터 플레인 설정하기

```mermaid
flowchart LR
  A["1. Get the<br>external ID"] --> B["2. Run the<br>Terraform module"]
  B --> C["3. Create the<br>data plane"]
  C --> D["4. Wait until<br>active"]

  classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
  class A,B,C,D process
```

### 1단계. 외부 ID 가져오기

LangSmith에서 **Settings > Data Planes**로 이동해 **Data Planes** 헤더 옆의 복사 버튼으로 외부 ID를 복사합니다. 값을 직접 지어내지 마세요.

### 2단계. Terraform 모듈 실행하기

프로젝트에 [`langsmith-byoc-service-account` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/gcp/langsmith-byoc-service-account)을 적용합니다. 모듈은 다음을 수행합니다.

- 데이터 플레인이 사용하는 API를 활성화합니다. 프로젝트의 API를 다른 곳에서 관리한다면 `enable_apis = false`를 설정하세요.
- 설명이 고객의 외부 ID로 설정된 프로비저너 서비스 계정 `langsmith-byoc-provisioner`를 만듭니다.
- 프로비저닝과 해체에 쓰이는 권한만 있는 사용자 지정 역할을 부여합니다. 대부분은 이름이 `langsmith-`로 시작하는 리소스에만 적용됩니다.
- 프로젝트에 `managed_by: langsmith` 태그를 만들고, 그 태그가 있는 GKE 클러스터에 대해서만 LangSmith 컨트롤 플레인 서비스 계정에 `roles/container.admin`을 부여합니다. LangSmith는 자신이 만드는 데이터 플레인 GKE 클러스터와 Cloud SQL 인스턴스에 태그를 지정하며, Postgres 설정 계정의 Cloud SQL 권한은 태그가 있는 인스턴스에만 적용됩니다.
- LangSmith 컨트롤 플레인 서비스 계정 `byoc-crossplane@langchain-prod.iam.gserviceaccount.com`이 Service Account Token Creator 역할을 통해 프로비저너를 가장할 수 있게 합니다. 모듈은 다른 LangSmith ID를 신뢰하지 않습니다.

```hcl
provider "google" {
  project = "<project-id>"
}

module "langsmith_byoc_service_account" {
  source = "github.com/langchain-ai/terraform//modules/byoc/gcp/langsmith-byoc-service-account?ref=v0.17.103"

  project_id                 = "<project-id>"
  crossplane_service_account = "byoc-crossplane@langchain-prod.iam.gserviceaccount.com"
  external_id                = "<external-id-from-langsmith>"
}

output "provisioner_service_account" {
  value = module.langsmith_byoc_service_account.provisioner_service_account
}
```

LangSmith에는 프로비저너가 [Private Google Access](byoc-networking-gcp.md#private-google-access) 경로를 만들 수 있게 하는 모듈 릴리스 v0.17.90 이상이 필요합니다. 이전 릴리스에서도 데이터 플레인은 준비 상태가 되지만 Private Google Access가 없습니다. 이 경우 Google API 트래픽은 공개 주소로 확인되고 VPC의 경로를 따릅니다. 이전 릴리스를 적용했다면 v0.17.90 이상으로 모듈을 다시 적용하세요.

데이터 플레인 서비스 계정과 그 프로젝트 역할을 직접 만들려면 프로젝트에 데이터 플레인을 만들기 전에 `byo_iam = true`를 설정하세요. 그러면 프로비저너는 서비스 계정을 만들거나 프로젝트 IAM 정책을 바꿀 수 없습니다. 프로젝트에 LangSmith의 것이 아닌 리소스가 있다면 설정하세요. 데이터 플레인은 `byoiam_enabled`를 `true`로 설정해 만듭니다. 자세한 내용은 [자체 IAM 사용하기](byoc-architecture-gcp.md#bring-your-own-iam)를 참고하세요.

### 3단계. 데이터 플레인 만들기

LangSmith는 프로비저닝하는 동안 고객의 프로젝트를 Private Service Connect 수락 목록에 자동으로 추가합니다. 데이터 플레인을 만들기 전에 LangChain에 프로젝트 번호를 보내거나 수동 승인을 기다릴 필요가 없습니다.

조직 관리자의 API 키를 사용해 LangSmith API로 데이터 플레인을 만듭니다.

```bash
curl -X POST https://api.smith.langchain.com/orgs/current/data-planes \
  -H "X-API-Key: $LANGSMITH_API_KEY" \
  -H "X-Organization-Id: <organization-id>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "prod",
    "region": "<gcp-region>",
    "gcp_project_id": "<project-id>",
    "provisioner_service_account": "langsmith-byoc-provisioner@<project-id>.iam.gserviceaccount.com",
    "vpc_cidr": "10.80.0.0/16",
    "public_load_balancer": false
  }'
```

요청은 다음 필드를 받습니다.

| 필드 | 규칙 |
|-------|------|
| `name` | 최대 21자의 소문자, 숫자, 하이픈입니다. 문자로 시작하고 문자나 숫자로 끝나야 하며 `internal`로 시작할 수 없습니다. 조직에서 고유해야 합니다. |
| `region` | 데이터 플레인의 GCP 리전입니다. GCP의 BYOC는 모든 GCP 리전에서 실행할 수 있습니다. 필요한 리전이 아직 활성화되지 않았다면 LangChain 팀에 추가를 요청하세요. |
| `gcp_project_id` | [2단계](#step-2-run-the-terraform-module)의 프로젝트입니다. |
| `provisioner_service_account` | `provisioner_service_account` Terraform 출력입니다. 프로젝트 안에 있어야 합니다. |
| `vpc_cidr` | LangSmith가 만드는 VPC의 범위입니다. `/16`부터 `/18`까지의 비공개 RFC 1918 범위입니다. `/16`이나 `/17`은 GKE 파드를 포함한 모든 범위를 담습니다. `/18`은 GKE 파드가 들어가는 `192.168.0.0/18`과 겹치면 안 됩니다. [네트워크](byoc-networking-gcp.md#address-ranges)를 참고하세요. |
| `public_load_balancer` | 공개 엔드포인트는 `true`, 내부 엔드포인트는 `false`(기본값)입니다. [공개 또는 내부 엔드포인트 선택하기](#choose-a-public-or-internal-endpoint)를 참고하세요. |
| `byoiam_enabled` | 선택 사항입니다. `byo_iam = true`로 모듈을 적용했다면 `true`입니다. |
| `sandboxes_enabled` | 선택 사항입니다. 데이터 플레인에 [LangSmith 샌드박스](sandboxes.md)를 배포하려면 `true`입니다. 기본값은 `false`입니다. |
| `mtu_bytes` | 선택 사항입니다. 1300에서 8896까지의 VPC MTU입니다. 1440처럼 MTU가 더 작은 피어링된 허브나 인터커넥트에 맞추려면 설정하세요. 기본값은 GCP 기본값인 1460입니다. [MTU](byoc-networking-gcp.md#mtu)를 참고하세요. |
| `custom_hostname` | 선택 사항입니다. LangChain BYOC 호스트 이름 대신 데이터 플레인을 제공할, `langsmith.example.com` 같은 고객 소유 도메인의 호스트 이름입니다. `certificate_secret_id`가 필요합니다. [사용자 지정 도메인 사용하기](#use-a-custom-domain)를 참고하세요. |
| `certificate_secret_id` | `custom_hostname`을 사용하면 필수입니다. 호스트 이름의 인증서를 담은, 프로젝트에 있는 Secret Manager 시크릿의 ID입니다. `ls-`로 시작해야 하며 최대 100자입니다. |

API는 데이터 플레인의 `id`, `api_url`, `status`와 함께 `202`를 반환합니다. LangSmith는 요청을 받아들이기 전에 프로비저너를 가장할 수 있는지, 프로비저너가 프로젝트에 있고 고객의 외부 ID를 담고 있는지 확인합니다. 확인에 실패하면 응답에 문제가 명시됩니다. [생성 오류 문제 해결하기](#troubleshoot-create-errors)를 참고하세요.

### 4단계. 활성화될 때까지 기다리기

LangSmith가 프로젝트에 인프라를 프로비저닝합니다. 데이터 플레인 상태는 `requested`에서 `provisioning`을 거쳐 `active`로 바뀝니다. **Settings > Data Planes**에서, 또는 `GET /orgs/current/data-planes/<id>`로 상태를 확인하세요.

!!! note

    프로비저닝에는 최대 3시간이 걸릴 수 있습니다. 3시간이 지나면 상태가 `provisioning_failed`로 바뀝니다. 이 경우 LangChain 팀에 문의하세요.

데이터 플레인이 활성화되면 `dp-<data_plane_name>`이라는 워크스페이스를 사용할 수 있으며 워크스페이스를 더 만들 수 있습니다. [조직, 데이터 플레인, 워크스페이스](byoc-usage.md#organizations-data-planes-and-workspaces)를 참고하세요.

## 데이터 플레인 사용하기

### 데이터 플레인 URL 찾기

데이터 플레인 URL은 데이터 플레인의 `api_url`인 `https://<first 8 characters of the data plane ID>.gcp.langchain-byoc.com`입니다. **Settings > Data Planes**에서도 찾을 수 있습니다.

[사용자 지정 도메인](#use-a-custom-domain)으로 데이터 플레인을 만들었다면 `api_url`은 `https://<your hostname>`입니다.

애플리케이션과 API 클라이언트가 데이터 플레인을 가리키게 하려면 [BYOC 사용하기](byoc-usage.md)를 참고하세요.

### 공개 또는 내부 엔드포인트 선택하기

엔드포인트 유형은 데이터 플레인을 만들 때 고릅니다.

- **공개**: 사용자가 인터넷에서 데이터 플레인에 연결합니다.
- **내부**(기본값): 인그레스가 내부 로드 밸런서에 있고 호스트 이름은 데이터 플레인 VPC 안에서만 확인됩니다. VPC 피어링이나 Cloud VPN 등으로 고객의 네트워크를 그 VPC에 연결하고, 고객의 네트워크에서 호스트 이름이 확인되게 하세요. [고객의 네트워크 연결하기](byoc-networking-gcp.md#connect-your-network)를 참고하세요.

데이터 플레인의 아웃바운드 트래픽은 고정 IP 주소를 가진 Cloud NAT를 통해 나가므로 데이터 플레인을 허용 목록에 추가할 수 있습니다. 데이터 플레인에 필요한 대상은 [아웃바운드 트래픽](byoc-networking-gcp.md#outbound-traffic)을 참고하세요.

### 사용자 지정 도메인 사용하기

기본적으로 데이터 플레인은 LangSmith가 관리하는 인증서와 함께 LangChain BYOC 호스트 이름으로 제공됩니다. 대신 고객 도메인의 호스트 이름으로 제공하려면 [데이터 플레인을 만들](#step-3-create-the-data-plane) 때 호스트 이름과 인증서의 Secret Manager 시크릿을 입력하세요. UI에서는 **Custom Hostname** 필드와 **Certificate Secret** 필드에, API에서는 생성 요청에 입력합니다. 사용자 지정 도메인은 생성한 뒤에 추가하거나 변경하거나 제거할 수 없습니다.

사용자 지정 도메인을 사용하면 DNS 레코드와 인증서는 고객이 소유합니다. LangSmith는 그 호스트 이름에 대해 공개 DNS 영역이나 인증서를 만들지 않습니다. 호스트 이름은 `langchain-byoc.com`, `langchain.com`, `langchain.dev` 같은 LangChain 도메인에 속할 수 없습니다.

!!! warning

    사용자 지정 도메인을 사용하면 인증서와 DNS 레코드를 고객이 관리합니다. 만료되거나 취소되었거나 유효하지 않은 인증서, 또는 고객이 관리하는 DNS 레코드, 영역, 제공자로 인한 다운타임은 LangChain이 책임지지 않습니다.

#### 인증서 준비하기

인증서는 호스트 이름을 포함해야 합니다. [0으로 스케일링되는 배포](byoc-serverless-dedicated.md#enable-scale-to-zero)를 사용하거나 나중에 활성화할 수 있다면 `*.<hostname>`도 포함해야 합니다. 예: `*.langsmith.example.com`.

!!! warning

    공개적으로 신뢰받는 인증 기관의 인증서를 사용하세요. 비공개 인증 기관이나 회사 내부 인증 기관이 발급한 인증서는 지원되지 않습니다. 그런 인증서가 필요하면 [LangChain 지원팀에 문의](https://support.langchain.com)하세요.

데이터 플레인을 만들기 전이나 만든 뒤에 데이터 플레인 프로젝트의 Secret Manager에 인증서를 저장합니다.

1. 인증서, 중간 인증서, 암호화되지 않은 개인 키를 하나의 PEM 파일로 합칩니다. 키는 PKCS#8, PKCS#1, SEC1 중 하나일 수 있습니다.
2. ID가 `ls-`로 시작하는 시크릿을 만들고 PEM 파일을 첫 번째 버전으로 넣습니다.

    ```bash
    gcloud secrets create ls-langsmith-tls \
      --project=<project-id> \
      --data-file=bundle.pem
    ```

3. UI나 API로 데이터 플레인을 만들 때 인증서 시크릿으로 시크릿 ID를 입력합니다.

데이터 플레인은 시크릿을 기다리지 않습니다. 어느 쪽이든 `active`가 되며, 데이터 플레인이 시크릿을 읽으면 고객의 호스트 이름에서 HTTPS가 동작합니다.

인증서를 갱신하려면 같은 시크릿에 새 버전을 추가하세요. 데이터 플레인은 매시간 최신 버전을 읽습니다.

```bash
gcloud secrets versions add ls-langsmith-tls \
  --project=<project-id> \
  --data-file=bundle.pem
```

#### DNS 레코드 추가하기

고객의 DNS 영역에서 호스트 이름이 데이터 플레인의 인그레스 주소를 가리키게 합니다. 추가할 레코드는 프로비저닝 중에 나타납니다.

- **LangSmith에서**: **Settings > Data Planes**로 이동해 데이터 플레인에서 **Settings**를 선택하고 **Custom Domain** 탭을 엽니다.
- **API로**: `GET /orgs/current/data-planes/<id>`에서 `custom_domain.dns_records`를 읽습니다.

목록에는 호스트 이름의 `A` 레코드가 있습니다. 0으로 스케일링되는 배포를 사용하면 `*.<hostname>`의 `A` 레코드도 있습니다. 데이터 플레인이 실행되는 동안 레코드를 유지하세요.

[내부 엔드포인트](#choose-a-public-or-internal-endpoint)를 사용하면 호스트 이름은 데이터 플레인 VPC 안에서 이미 확인됩니다. 사용자와 애플리케이션이 연결하는 곳에서 호스트 이름이 확인되도록 네트워크가 사용하는 비공개 DNS에 레코드를 추가하세요.

### 데이터 플레인 설정 변경하기

GCP에서는 유지 관리 기간과 인그레스 허용 목록을 변경할 수 있습니다. Blob TTL, Fleet OIDC, 네트워크 방화벽 설정은 사용할 수 없습니다.

데이터 플레인의 설정을 편집하려면 다음을 수행합니다.

1. **Settings > Data Planes**로 이동합니다.
2. 데이터 플레인을 찾아 **Settings**를 선택합니다.
3. 바꾸려는 설정의 탭을 열고 변경한 다음 저장합니다.

[데이터 플레인 설정 업데이트](https://docs.langchain.com/langsmith/smith-api/data_planes/update-data-plane-settings) 엔드포인트를 사용할 수도 있습니다.

#### 유지 관리 기간

유지 관리 기간은 `sun:07:00-sun:09:00`처럼 정시에 시작하고 끝나는 UTC 기준 2시간입니다. 이 기간은 Cloud SQL과 Memorystore에 적용되는데, 이들의 기간은 1시간이므로 LangSmith는 시작 시간만 사용합니다. 설정하지 않으면 Google이 기간을 고릅니다.

```bash
curl -X PATCH https://api.smith.langchain.com/orgs/current/data-planes/<id> \
  -H "X-API-Key: $LANGSMITH_API_KEY" \
  -H "X-Organization-Id: <organization-id>" \
  -H "Content-Type: application/json" \
  -d '{"maintenance_window": "sun:07:00-sun:09:00"}'
```

GKE 노드는 GKE `REGULAR` 릴리스 채널에서 자동으로 업그레이드됩니다.

#### 인그레스 허용 목록

**Ingress** 탭에서 로드 밸런서가 받는 소스 IP 범위를 제한할 수 있습니다. IPv4 CIDR 범위를 최대 50개까지 추가합니다. 그러면 로드 밸런서는 그 범위에서 오는 포트 443 트래픽만 받습니다.

- **빈 목록**: 로드 밸런서가 모든 소스를 허용합니다.
- **데이터 플레인 범위**: GKE 노드 범위와 파드 범위는 항상 허용되므로 데이터 플레인 안의 서비스는 계속 로드 밸런서에 연결할 수 있습니다.
- **내부 엔드포인트**: 피어링된 VPC의 범위나 Cloud VPN으로 연결된 네트워크의 범위처럼 사용자와 애플리케이션이 연결하는 비공개 범위를 추가하세요.

API에서는 `ingress.allowed_source_cidrs`를 보냅니다.

```bash
curl -X PATCH https://api.smith.langchain.com/orgs/current/data-planes/<id> \
  -H "X-API-Key: $LANGSMITH_API_KEY" \
  -H "X-Organization-Id: <organization-id>" \
  -H "Content-Type: application/json" \
  -d '{"ingress": {"allowed_source_cidrs": ["203.0.113.0/24"]}}'
```

!!! warning

    - API로 업데이트하면 목록 전체가 교체됩니다. 유지하려는 범위를 모두 포함하세요. 그러지 않으면 로드 밸런서가 빠진 범위의 트래픽을 더 이상 받지 않습니다.
    - GCP에서 로드 밸런서 방화벽 규칙을 직접 편집하지 마세요. LangSmith는 정기적으로 데이터 플레인을 조정하며, 관리 리소스에 대한 수동 변경을 되돌립니다.

## 생성 오류 문제 해결하기

생성 요청은 다음 오류 코드를 반환합니다.

| 코드 | HTTP | 원인 | 해결 방법 |
|------|------|-------|-----|
| `gcp_permissions` | 403 | LangSmith가 프로비저너를 가장할 수 없거나 프로비저너에 권한이 없습니다. | Terraform 모듈을 적용하고 `crossplane_service_account`를 확인합니다. |
| `gcp_api_disabled` | 400 | 프로젝트에서 필요한 API가 비활성화되어 있습니다. | 메시지에 명시된 API를 활성화하거나 `enable_apis = true`를 유지합니다. |
| `gcp_project_not_found` | 400 | 프로젝트가 없거나 프로비저너가 볼 수 없습니다. | `gcp_project_id`를 확인합니다. |
| `gcp_service_account_not_found` | 400 | 프로젝트에 프로비저너 서비스 계정이 없습니다. | `provisioner_service_account`와 `gcp_project_id`를 확인합니다. |
| `gcp_provisioner_project_mismatch` | 400 | 프로비저너가 다른 프로젝트에 있습니다. | 모듈이 데이터 플레인 프로젝트에 만든 프로비저너를 사용합니다. |
| `gcp_provisioner_not_owned` | 403 | 프로비저너의 설명이 고객의 외부 ID가 아닙니다. | **Settings > Data Planes**의 외부 ID로 모듈을 다시 적용합니다. |
| `byoiam_validation` | 400 | `byoiam_enabled`가 `true`이지만 프로젝트에 LangSmith 서비스 계정이 없습니다. | `byo_iam = true`로 모듈을 적용합니다. |
| `gcp_policy_denied` | 403 | 리소스 위치 제약 같은 조직 정책이 요청을 거부했습니다. | 정책에서 데이터 플레인 리전과 `us-central1`을 허용합니다. |
| `gcp_throttled` | 429 | GCP가 요청 속도를 제한했습니다. | 1분 뒤에 다시 시도합니다. |
| `gcp_unavailable` | 502 | GCP가 오류를 반환했습니다. | 1분 뒤에 다시 시도합니다. |
| `organization_admin_required` | 403 | API 키의 사용자가 조직 관리자가 아닙니다. | 조직 관리자의 API 키를 사용합니다. |
| `organization_external_id_missing` | 409 | 조직에 BYOC가 설정되어 있지 않습니다. | LangChain 팀에 문의합니다. |
| `data_plane_name_taken` | 409 | 조직에 이미 같은 이름의 데이터 플레인이 있습니다. | 다른 `name`을 선택합니다. |

활성화되지 않은 리전, GKE 파드 범위와 겹치는 `/18` `vpc_cidr`, 범위를 벗어난 `mtu_bytes`처럼 필드 유효성 검사에 실패한 요청은 필드와 이유를 담아 `400`을 반환합니다.

## 데이터 플레인 삭제하기

!!! warning

    LangSmith에서 데이터 플레인을 삭제하기 전에 Terraform 모듈을 삭제(destroy)하지 마세요. LangSmith가 데이터 플레인 리소스를 삭제하려면 프로비저너가 필요합니다.

데이터 플레인을 삭제하려면 다음을 수행합니다.

1. `DELETE /orgs/current/data-planes/<id>`로 데이터 플레인을 삭제합니다. `active`, `provisioning`, `provisioning_failed` 상태일 때 삭제할 수 있습니다. LangSmith는 데이터를 제외하고 프로젝트에 만든 리소스를 삭제합니다. Cloud Storage 버킷은 객체와 함께 남고, Cloud SQL 백업은 인스턴스가 삭제된 뒤에도 유지됩니다. [해체 후에도 남는 항목](#what-teardown-keeps)을 참고하세요.
1. **Settings > Data Planes**에서 데이터 플레인이 사라질 때까지 기다립니다.
1. 프로젝트를 사용하는 다른 데이터 플레인이 없으면 `terraform destroy`를 실행합니다.

### 해체 후에도 남는 항목

해체해도 데이터 플레인의 데이터는 고객의 프로젝트에 남습니다.

- **Cloud Storage 버킷**: 버킷과 객체가 남습니다. 레이블에 데이터 플레인 ID가 포함됩니다.
- **최종 Cloud SQL 백업**: Cloud SQL은 인스턴스를 삭제할 때 최종 백업을 만들어 365일 동안 보관합니다.
- **자동 Cloud SQL 백업**: 인스턴스의 자동 백업이 남으며 하루에 하나씩 만료됩니다.

LangSmith는 나중에 이를 삭제하지 않으며 `terraform destroy`도 마찬가지입니다. 더 이상 필요하지 않으면 직접 삭제하세요.

## 도움받기

무언가 동작하지 않으면 다음 정보와 함께 [LangChain 지원팀에 문의](https://support.langchain.com)하세요.

- 조직 ID와 데이터 플레인 이름.
- 수행한 작업과 일어난 일.
- 오류 메시지, 스크린샷, 타임스탬프.
- 프로비저닝 문제의 경우 GCP 프로젝트 ID, 프로젝트 번호, 리전.

## 함께 보기

- [GCP의 BYOC 아키텍처](byoc-architecture-gcp.md)
- [GCP의 BYOC 네트워킹](byoc-networking-gcp.md)
- [BYOC 개요](byoc.md)
- [BYOC 사용하기](byoc-usage.md)
