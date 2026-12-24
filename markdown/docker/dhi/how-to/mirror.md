<!-- 원문: https://docs.docker.com/dhi/how-to/mirror/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hardened Image 저장소 미러링하기

**구독:** Docker Hardened Images Select or Enterprise

미러링하려면 DHI Select 또는 Enterprise 구독이 필요합니다. 구독이 없으면 미러링하지 않고 `dhi.io`에서 직접 Docker Hardened Images를 풀할 수 있습니다. DHI Select 또는 Enterprise 구독이 있는 경우 다음을 이용하려면 조직으로 미러링해야 합니다.

- 규정 준수 변형(FIPS 지원 또는 STIG 준비 이미지)
- 연장 수명 주기 지원(Extended Lifecycle Support, ELS) 변형(추가 기능 필요)
- 이미지 또는 Helm 차트 사용자 지정
- 에어갭 또는 제한된 네트워크 환경
- [SLA로 보장되는 보안 업데이트](https://www.docker.com/static/support-service-level-agreement-for-dhi.pdf)

## 미러링하는 방법

이 주제에서는 Docker Hardened Image(DHI) 저장소를 미러링하는 두 가지 유형을 다룹니다.

- [조직으로 미러링하기](#mirror-a-dhi-repository-to-your-organization): DHI 저장소를 Docker Hub에 있는 조직의 네임스페이스로 미러링합니다.

- [서드파티 레지스트리로 미러링하기](#mirror-a-dhi-repository-to-a-third-party-registry): Amazon ECR, Google Artifact Registry, 비공개 Harbor 인스턴스 같은 다른 컨테이너 레지스트리로 저장소를 미러링합니다.

## 조직으로 DHI 저장소 미러링하기

조직 소유자, 편집자, 그리고 DHI 미러링 권한이 포함된 [사용자 지정 역할](../../security/roles-and-permissions/custom-roles/index.md)을 가진 구성원은 미러를 만들고, 보고, 관리할 수 있습니다. CLI나 Terraform을 사용할 때는 적절한 권한 범위를 가진 [조직 액세스 토큰(OAT)](../../security/access-tokens/organization-access-tokens.md)을 사용하여 역할 기반 접근 권한 없이도 미러링할 수 있습니다.

DHI 미러링 권한이 포함된 사용자 지정 역할을 가진 구성원이 미러를 만들면, Docker는 조직에 `dhi-mirroring-admins` 팀을 자동으로 만들어 관리하고, 해당 구성원을 팀에 추가하고, 팀에 새 미러에 대한 접근 권한을 부여합니다. 이를 통해 구성원은 조직 소유자나 편집자 권한 없이도 자신이 만든 미러를 관리할 수 있습니다. 조직 소유자나 편집자가 만든 미러는 이 팀을 사용하지 않습니다. 이 팀에서 구성원을 제거하면 해당 구성원이 미러를 보고 관리하는 데 영향을 줄 수 있습니다.

이미지 저장소와 차트 저장소를 Docker Hub에 있는 조직의 네임스페이스로 미러링할 수 있습니다. 미러링하면 조직 안에서 저장소를 사용할 수 있고, 환경에 맞게 저장소를 사용자 지정할 수 있습니다.

- 이미지 저장소: 미러링하면 패키지, OCI 아티팩트(사용자 지정 인증서나 추가 도구 등), 환경 변수, 레이블, 기타 구성 설정을 추가하여 이미지를 사용자 지정할 수 있습니다. 자세한 내용은 [Docker Hardened Image 사용자 지정하기](customize.md#customize-a-docker-hardened-image)를 참고하세요.

- 차트 저장소: 미러링하면 차트 안의 이미지 참조를 사용자 지정할 수 있습니다. 이는 사용자 지정한 이미지를 사용하거나, 이미지를 서드파티 레지스트리로 미러링하여 차트가 그 사용자 지정 위치를 참조해야 할 때 특히 유용합니다. 자세한 내용은 [Docker Hardened Helm 차트 사용자 지정하기](customize.md#customize-a-docker-hardened-helm-chart)를 참고하세요.

=== "Docker Hub"

    1. [Docker Hub](https://hub.docker.com)로 이동하여 로그인합니다.
    2. **My Hub**를 선택합니다.
    3. 네임스페이스 드롭다운에서 조직을 선택합니다.
    4. **Hardened Images** > **Catalog**를 선택합니다.
    5. DHI 저장소를 선택하여 세부 정보를 봅니다.
    6. 저장소를 미러링합니다.

        - 이미지 저장소를 미러링하려면 **Use this image** > **Mirror repository**를 선택한 다음 화면의 안내를 따릅니다. ELS 추가 기능이 있으면 **Enable support for end-of-life versions**도 선택할 수 있습니다.
        - Helm 차트 저장소를 미러링하려면 **Use this chart**를 선택한 다음 화면의 안내를 따릅니다.

    모든 태그의 미러링이 끝나기까지 몇 분 정도 걸릴 수 있습니다.

=== "CLI"

    Docker 자격 증명, **Read & Write** 권한이 있는 [개인용 액세스 토큰(PAT)](../../security/access-tokens/personal-access-tokens.md) 또는 [조직 액세스 토큰(OAT)](../../security/access-tokens/organization-access-tokens.md)을 사용하여 `docker login`으로 인증합니다. OAT를 사용할 때 수행할 수 있는 작업은 토큰의 권한 범위에 따라 다릅니다.

    - 미러링된 저장소를 나열하려면 OAT에 관련 저장소에 대한 읽기(풀) 권한이 있어야 합니다. 결과는 OAT가 접근할 수 있는 저장소로 제한됩니다.
    - 기존 대상 저장소로 미러를 만들려면 OAT에 해당 저장소에 대한 푸시 권한이 있어야 합니다. 아직 존재하지 않는 새 대상 저장소로 미러를 만들려면 OAT에 조직 전체 저장소에 대한 접근 권한(예: 풀 또는 푸시 권한이 있는 `<org>/*`)이 있어야 합니다. 앞으로 만들 저장소 이름에 대한 저장소 범위의 접근 권한만으로는 충분하지 않습니다.
    - 미러링을 중지하려면 OAT에 관련 저장소에 대한 푸시 권한이 있어야 합니다.
    - 공개 저장소 읽기 전용 접근 권한을 가진 OAT는 미러링된 저장소를 나열하거나 관리할 수 없습니다.

    [`docker dhi mirror`](../../reference/cli/docker/dhi/mirror/index.md) 명령을 사용합니다.

    ```console
    $ docker dhi mirror start --org my-org \
      dhi/golang,my-org/dhi-golang \
      dhi/nginx,my-org/dhi-nginx \
      dhi/prometheus-chart,my-org/dhi-prometheus-chart
    ```

    의존성과 함께 미러링합니다.

    ```console
    $ docker dhi mirror start --org my-org dhi/golang,my-org/dhi-golang --dependencies
    ```

    조직의 미러링된 이미지를 나열합니다.

    ```console
    $ docker dhi mirror list --org my-org
    ```

    미러링된 이미지를 이름이나 유형으로 필터링합니다.

    ```console
    $ docker dhi mirror list --org my-org --filter python
    $ docker dhi mirror list --org my-org --type image
    $ docker dhi mirror list --org my-org --type helm-chart
    ```

=== "Terraform"

    [DHI Terraform 프로바이더](../tools/terraform.md)를 사용하여 DHI 미러를 코드형 인프라로 관리할 수 있습니다.

    미러링하려는 저장소마다 `dhi_mirror` 리소스를 정의합니다.

    ```hcl
    resource "dhi_mirror" "golang" {
      source_namespace = "dhi"
      source_name      = "golang"
      destination_name = "dhi-golang"
    }

    resource "dhi_mirror" "nginx" {
      source_namespace = "dhi"
      source_name      = "nginx"
      destination_name = "dhi-nginx"
    }
    ```

    연장 수명 주기 지원(ELS) 변형을 활성화하려면 `els` 어트리뷰트를 설정합니다.

    ```hcl
    resource "dhi_mirror" "golang" {
      source_namespace = "dhi"
      source_name      = "golang"
      destination_name = "dhi-golang"
      els              = true
    }
    ```

    `terraform apply`를 실행하여 미러를 만듭니다.

    리소스 어트리뷰트의 전체 목록은 [Terraform Registry 문서](https://registry.terraform.io/providers/docker-hardened-images/dhi/latest/docs/resources/mirror)를 참고하세요.

미러링이 끝나면 저장소가 `dhi-` 접두사가 붙은 이름으로 조직의 저장소 목록에 나타나고, 업데이트된 이미지를 계속 받습니다. 이 저장소는 다른 Docker Hub 저장소와 똑같이 동작하므로 접근과 권한을 관리하고, 웹훅을 구성하고, 다른 표준 Hub 기능을 사용할 수 있습니다. 자세한 내용은 [Docker Hub 저장소](../../docker-hub/repos/index.md)를 참고하세요.

### EU 리전의 미러

조직의 DHI 구독이 EU 리전에 있으면 Docker는 미러링된 저장소를 EU의 Docker Hub에 만듭니다. 구독이 EU 리전으로 이전되기 전에 만든 미러는 원래 리전에 그대로 유지됩니다. EU 리전에서 구독을 얻는 방법을 비롯한 자세한 내용은 [EU 데이터 상주](../explore/eu-region.md)를 참고하세요.

### 저장소 미러링 중지하기

미러링을 중지한 후에도 저장소는 남아 있지만 더 이상 업데이트를 받지 않습니다. 마지막으로 미러링된 이미지나 차트는 계속 사용할 수 있습니다.

!!! note "Note"

    ELS 버전의 미러링만 중지하려면 미러링된 저장소의 **Settings** 탭에서 ELS 옵션을 선택 해제하면 됩니다.

=== "Docker Hub"

    1. [Docker Hub](https://hub.docker.com)로 이동하여 로그인합니다.
    2. **My Hub**를 선택합니다.
    3. 네임스페이스 드롭다운에서 DHI에 접근할 수 있는 조직을 선택합니다.
    4. **Hardened Images** > **Manage**를 선택합니다.
    5. **Mirrored Images** 또는 **Mirrored Helm charts** 탭을 선택합니다.
    6. 미러링을 중지하려는 저장소의 맨 오른쪽 열에서 메뉴 아이콘을 선택합니다.
    7. **Stop mirroring**을 선택합니다.

=== "CLI"

    Docker 자격 증명, **Read & Write** 권한이 있는 [개인용 액세스 토큰(PAT)](../../security/access-tokens/personal-access-tokens.md) 또는 관련 저장소에 대한 푸시 권한이 있는 [조직 액세스 토큰(OAT)](../../security/access-tokens/organization-access-tokens.md)을 사용하여 `docker login`으로 인증합니다.

    [`docker dhi mirror`](../../reference/cli/docker/dhi/mirror/index.md) 명령을 사용합니다.

    ```console
    $ docker dhi mirror stop --org my-org dhi-golang
    ```

=== "Terraform"

    미러링을 중지하려면 Terraform 구성에서 `dhi_mirror` 리소스를 제거하고 `terraform apply`를 실행합니다. 저장소는 조직에 남아 있지만 더 이상 업데이트를 받지 않습니다.

## 서드파티 레지스트리로 DHI 저장소 미러링하기

DHI 저장소를 Docker Hub의 조직으로 미러링한 후, 선택적으로 Amazon ECR, Google Artifact Registry, GitHub Container Registry, 비공개 Harbor 인스턴스 같은 다른 컨테이너 레지스트리로 미러링할 수 있습니다.

[Docker CLI](../../reference/cli/docker/index.md), [Docker Hub Registry API](https://docs.docker.com/reference/api/registry/latest/), 서드파티 레지스트리 도구, CI/CD 자동화 등 어떤 표준 워크플로로도 이미지를 미러링할 수 있습니다.

이미지를 미러링하려면 이미지와 함께 SBOM, 출처 증명, VEX를 포함한 관련 서명된 증명을 모두 복사해야 합니다. 이미지만 복사하면 대상 레지스트리에 이러한 증명이 보존되지 않습니다.

`dhi.io` 프록시는 DHI 카탈로그 이미지와 관련 증명에 대한 접근을 제공합니다. 이미지 매니페스트와 레이어는 Docker Hub에서, 증명은 `registry.scout.docker.com`에서 가져옵니다.

고객 미러와 사용자 지정한 이미지는 Docker Hub에 있는 조직의 저장소를 통해 접근합니다. 이러한 저장소는 `dhi.io`를 통해서는 사용할 수 없습니다. 따라서 다음 예시에서는 두 개의 원본 위치를 사용합니다. 이미지는 `docker.io/<your-org>/<repository>`, 이미지의 증명은 `registry.scout.docker.com/<your-org>/<repository>`입니다. 둘 다 대상 레지스트리의 같은 저장소로 복사됩니다.

둘 다 복사하려면 SBOM, 취약점 보고서, SLSA 출처 증명 같은 첨부된 아티팩트와 함께 이미지를 미러링할 수 있는 OCI 인식 CLI인 [`regctl`](https://regclient.org/cli/regctl/)을 사용할 수 있습니다. 지속적으로 동기화하려면 [`regsync`](https://regclient.org/cli/regsync/)를 사용할 수 있습니다.

### 웹훅으로 동기화 자동화하기

외부 레지스트리나 시스템을 미러링된 Docker Hardened Images와 동기화된 상태로 유지하고 업데이트가 발생할 때 알림을 받으려면, Docker Hub의 미러링된 저장소에 [웹훅](../../docker-hub/repos/manage/webhooks.md)을 구성할 수 있습니다. 웹훅은 새 이미지 태그가 푸시되거나 업데이트될 때마다 정의한 URL로 `POST` 요청을 보냅니다.

예를 들어 새 태그가 미러링될 때마다 `https://ci.example.com/hooks/dhi-sync`의 CI/CD 시스템을 호출하도록 웹훅을 구성할 수 있습니다. 이 웹훅으로 트리거된 자동화는 Docker Hub에서 업데이트된 이미지를 풀하여 Amazon ECR, Google Artifact Registry, GitHub Container Registry 같은 내부 레지스트리에 푸시할 수 있습니다.

웹훅의 다른 일반적인 사용 사례는 다음과 같습니다.

- 유효성 검사 또는 취약점 스캔 워크플로 트리거하기
- 이미지 서명 또는 승격하기
- 다운스트림 시스템에 알림 보내기

웹훅이 실행되면 Docker Hub는 표준 [웹훅 페이로드](../../docker-hub/repos/manage/webhooks.md#example-webhook-payload)를 보냅니다. 미러링된 DHI 저장소의 경우 페이로드에 `dhi_metadata` 객체도 추가로 포함됩니다. 이 객체는 새로 푸시된 빌드와 같은 태그의 이전 빌드 사이에 무엇이 변경되었는지를 취약점 수정, 패키지 변경, 구성 변경을 포함하여 설명합니다.

!!! note "Note"

    Docker Hub는 미러링된 DHI 저장소에 대한 푸시에만 `dhi_metadata`를 추가합니다. 다른 저장소의 웹훅은 표준 페이로드를 전달합니다.

각 DHI 빌드는 서명된 변경 로그 증명을 생성합니다. 웹훅을 전달할 때 Docker Hub는 푸시된 이미지의 변경 로그를 가져와 페이로드에 `dhi_metadata`로 포함합니다.

DHI 변경 로그는 아키텍처별로 생성되므로, `dhi_metadata`는 아키텍처별 매니페스트 다이제스트를 키로 하는 맵입니다. 멀티 플랫폼 이미지 푸시에는 변경 로그가 있는 각 플랫폼의 항목이 포함됩니다. 항목이 하나뿐이라고 가정하지 말고, 다이제스트 키를 원하는 플랫폼과 대조하세요.

#### `dhi_metadata` 필드

각 플랫폼 항목에는 다음 필드가 포함됩니다.

| 필드 | 유형 | 설명 |
| :---- | :---- | :---- |
| `schema_version` | integer | `dhi_metadata` 스키마의 버전. |
| `change_categories` | array of strings | 이 빌드에서 변경된 내용의 개략적인 요약. [변경 범주](#change-categories)를 참고하세요. |
| `previous_version` | object | 이 빌드의 비교 대상인 이전 빌드. `tag`와 `digest`를 포함합니다. |
| `changes` | object | 이전 버전과의 자세한 차이. 다음 표를 참고하세요. |

`changes` 객체에는 다음이 포함됩니다.

| 필드 | 유형 | 설명 |
| :---- | :---- | :---- |
| `vulnerabilities_fixed` | array | 이 빌드에서 해결된 CVE. 각 항목에는 `cve_id`, `severity`, `package`, `fixed_in_version`이 있습니다. |
| `packages_updated` | array | 버전이 변경된 패키지. 각 항목에는 `name`, `type`, `old_version`, `new_version`이 있습니다. |
| `packages_added` | array | 이 빌드에서 추가된 패키지. 각 항목에는 `name`, `type`, `version`이 있습니다. |
| `packages_removed` | array | 이 빌드에서 제거된 패키지. 각 항목에는 `name`, `type`, `version`이 있습니다. |
| `environment_variables_changed` | array | 환경 변수의 변경 사항. 각 항목에는 `change`, `key`와, 해당하는 경우 `from_value` 또는 `to_value`가 있습니다. |
| `labels_changed` | array | 이미지 레이블의 변경 사항으로, 환경 변수 변경과 같은 형태입니다. |
| `configuration_changed` | array | 기타 이미지 구성의 변경 사항. 예를 들면 진입점입니다. |

어떤 변경 유형에 항목이 없으면 해당 배열은 존재하지만 비어 있으며 `[]`로 표시됩니다.

#### 변경 범주

`change_categories`는 빌드에 대한 간략하고 기계가 읽을 수 있는 요약을 제공합니다.

| 값 | 의미 |
| :---- | :---- |
| `vulnerability_fix` | 빌드가 하나 이상의 CVE를 해결합니다. `changes.vulnerabilities_fixed`를 참고하세요. |
| `version_upgrade` | 하나 이상의 패키지 버전이 변경되었습니다. `changes.packages_updated`를 참고하세요. |
| `other` | 빌드에 위의 두 범주에 속하지 않는 패키지, 환경 변수, 레이블 또는 구성 변경이 있습니다. |

빌드에는 둘 이상의 범주가 있을 수 있습니다. 예를 들어 CVE를 수정하면서 패키지 버전도 올리는 빌드는 `vulnerability_fix`와 `version_upgrade`를 모두 반환합니다. 변경 사항이 전혀 없는 빌드는 빈 배열을 반환합니다.

#### 예시: 취약점 수정 및 버전 업그레이드

다음 발췌문은 미러링된 DHI 저장소에 대한 푸시의 웹훅 페이로드에서 `dhi_metadata` 객체를 보여 줍니다. 읽기 쉽도록 예시를 단일 플랫폼과 일부 변경 사항으로 줄였습니다. 실제 페이로드에는 아키텍처마다 `dhi_metadata` 항목이 하나씩 포함됩니다.

```json
{
  ...
  "dhi_metadata": {
    "sha256:04639747b6d72bcf1d0322f2a5b122ee76d963e31bb4a070891b25f15a5001c5": {
      "schema_version": 1,
      "change_categories": ["vulnerability_fix", "version_upgrade"],
      "previous_version": {
        "tag": "2-compat-fips-dev",
        "digest": "sha256:1738aa35838f520431c898b85d7cd60da71d8f997965287db4f3be27c1df32a1"
      },
      "changes": {
        "vulnerabilities_fixed": [
          {
            "cve_id": "CVE-2019-9192",
            "severity": "low",
            "package": "glibc",
            "fixed_in_version": "2.41-12+deb13u4+dhi0"
          },
          {
            "cve_id": "CVE-2018-20796",
            "severity": "low",
            "package": "glibc",
            "fixed_in_version": "2.41-12+deb13u4+dhi0"
          }
        ],
        "packages_updated": [
          {
            "name": "glibc",
            "type": "deb",
            "old_version": "2.41-12+deb13u4",
            "new_version": "2.41-12+deb13u4+dhi0"
          },
          {
            "name": "libc6",
            "type": "deb",
            "old_version": "2.41-12+deb13u4",
            "new_version": "2.41-12+deb13u4+dhi0"
          }
        ],
        "packages_added": [],
        "packages_removed": [],
        "environment_variables_changed": [],
        "labels_changed": [
          {
            "change": "changed",
            "key": "com.docker.dhi.chain-id",
            "from_value": "sha256:4567092c648d813b8c4c60c7d100fc34df817dd5cb4c7968e9a5c43bafb9e7a5",
            "to_value": "sha256:62d4e2090951e812a87fb599db362677f72dee095f85889ea56df63c0999b02a"
          }
        ],
        "configuration_changed": []
      }
    }
  }
}
```

#### 예시: CVE가 없는 버전 올리기

빌드가 패키지 버전만 올리는 경우 `change_categories`에는 `version_upgrade`가 포함되고 `vulnerabilities_fixed`는 비어 있습니다.

```json
{
  ...
  "dhi_metadata": {
    "sha256:2982980b6bb3cdedafa9377bcc37405c20ed48702deef11faf13ec99d596057d": {
      "schema_version": 1,
      "change_categories": ["version_upgrade"],
      "previous_version": {
        "tag": "5-fips-dev",
        "digest": "sha256:81355a1301ecc5f78dd87b68a284642d7b6bfbd86f3a37f3932fad7ecf1141e6"
      },
      "changes": {
        "vulnerabilities_fixed": [],
        "packages_updated": [
          {
            "name": "sqlite3",
            "type": "deb",
            "old_version": "3.46.1-7+deb13u2+dhi0",
            "new_version": "3.46.1-7+deb13u2+dhi1"
          }
        ],
        "packages_added": [],
        "packages_removed": [],
        "environment_variables_changed": [],
        "labels_changed": [],
        "configuration_changed": []
      }
    }
  }
}
```

### `regctl`을 사용한 미러링 예시

다음 예시는 `regctl`을 사용하여 Docker Hardened Image의 특정 태그를 관련 증명과 함께 Docker Hub에서 다른 레지스트리로 미러링하는 방법을 보여 줍니다. 먼저 [`regctl`을 설치](https://github.com/regclient/regclient)해야 합니다.

이 예시에서는 이전 섹션에서 설명한 대로 DHI 저장소를 Docker Hub에 있는 조직의 네임스페이스로 미러링했다고 가정합니다. `SRC_ATT_REPO`와 `SRC_REPO` 변수를 알맞게 업데이트하면 미러링되지 않은 이미지에도 같은 단계를 적용할 수 있습니다.

1. 사용 중인 환경에 맞게 환경 변수를 설정합니다. 자리 표시자를 실제 값으로 바꾸세요.

    이 예시에서는 [조직 액세스 토큰(OAT)](../../security/access-tokens/organization-access-tokens.md)을 사용하여 Docker 조직으로 인증합니다. OAT에는 미러링하려는 모든 DHI 저장소에 대해 최소한 풀 권한이 있어야 합니다. 토큰의 범위에 포함된 저장소에만 접근할 수 있습니다. 또는 `read only` 권한이 있는 [개인용 액세스 토큰(PAT)](../../security/access-tokens/personal-access-tokens.md)을 사용하여 Docker Hub 사용자로 인증할 수도 있습니다.

    !!! warning "Warning"

        다음 예시는 시연을 위해 명령줄에서 자격 증명을 직접 내보냅니다. 이렇게 하면 민감한 토큰이 셸 기록과 프로세스 목록에 노출됩니다. 프로덕션 환경에서는 권한이 제한된 파일에서 읽기, 런타임에 불러오는 환경 파일, 시크릿 관리 도구 같은 안전한 방법을 사용하세요.

    ```console
    $ export DOCKER_ORG="YOUR_DOCKER_ORG"
    $ export DOCKER_OAT="YOUR_DOCKER_OAT"
    $ export DEST_REG="registry.example.com"
    $ export DEST_REPO="mirror/dhi-python"
    $ export DEST_REG_USERNAME="YOUR_DESTINATION_REGISTRY_USERNAME"
    $ export DEST_REG_TOKEN="YOUR_DESTINATION_REGISTRY_TOKEN"
    $ export SRC_REPO="docker.io/${DOCKER_ORG}/dhi-python"
    $ export SRC_ATT_REPO="registry.scout.docker.com/${DOCKER_ORG}/dhi-python"
    $ export TAG="3.13-alpine3.21"
    ```

2. `regctl`을 통해 Docker Hub, 증명이 들어 있는 Scout 레지스트리, 대상 레지스트리에 로그인합니다.

    ```console
    $ echo $DOCKER_OAT | regctl registry login -u "$DOCKER_ORG" --pass-stdin docker.io
    $ echo $DOCKER_OAT | regctl registry login -u "$DOCKER_ORG" --pass-stdin registry.scout.docker.com
    $ echo $DEST_REG_TOKEN | regctl registry login -u "$DEST_REG_USERNAME" --pass-stdin "$DEST_REG"
    ```

3. `--referrers`와 referrer 엔드포인트를 사용하여 이미지와 증명을 미러링합니다.

    ```console
    $ regctl image copy \
         "${SRC_REPO}:${TAG}" \
         "${DEST_REG}/${DEST_REPO}:${TAG}" \
         --referrers \
         --referrers-src "${SRC_ATT_REPO}" \
         --referrers-tgt "${DEST_REG}/${DEST_REPO}" \
         --force-recursive
    ```

4. 아티팩트가 보존되었는지 확인합니다.

    먼저 특정 태그와 플랫폼의 다이제스트를 가져옵니다. 예를 들면 `linux/amd64`입니다.

    ```console
    DIGEST="$(regctl manifest head "${DEST_REG}/${DEST_REPO}:${TAG}" --platform linux/amd64)"
    ```

    첨부된 아티팩트(SBOM, 출처 증명, VEX, 취약점 보고서)를 나열합니다.

    ```console
    $ regctl artifact list "${DEST_REG}/${DEST_REPO}@${DIGEST}"
    ```

    또는 `docker scout`로 첨부된 아티팩트를 나열합니다.

    ```console
    $ docker scout attest list "registry://${DEST_REG}/${DEST_REPO}@${DIGEST}"
    ```

### `regsync`를 사용한 지속적인 미러링 예시

`regsync`는 Docker Hub에 있는 조직의 미러링된 DHI 저장소에서 풀하여 증명을 포함해 외부 레지스트리에 푸시하는 작업을 자동화합니다. YAML 구성 파일을 읽으며 태그를 필터링할 수 있습니다.

다음 예시에서는 Alpine과 Debian 12를 제외하고 Node 24와 Python 3.12의 Debian 13 변형을 동기화하는 `regsync.yaml` 파일을 사용합니다.

```yaml title="regsync.yaml"
version: 1
# Optional: inline creds if not relying on prior CLI logins
# creds:
#   - registry: docker.io
#     user: <your-docker-org>
#     pass: "{{file \"/run/secrets/docker_oat\"}}"
#   - registry: registry.scout.docker.com
#     user: <your-docker-org>
#     pass: "{{file \"/run/secrets/docker_oat\"}}"
#   - registry: registry.example.com
#     user: <service-user>
#     pass: "{{file \"/run/secrets/dest_token\"}}"

sync:
  - source: docker.io/<your-org>/dhi-node
    target: registry.example.com/mirror/dhi-node
    type: repository
    fastCopy: true
    referrers: true
    referrerSource: registry.scout.docker.com/<your-org>/dhi-node
    referrerTarget: registry.example.com/mirror/dhi-node
    tags:
      allow: [ "24.*" ]
      deny: [ ".*alpine.*", ".*debian12.*" ]

  - source: docker.io/<your-org>/dhi-python
    target: registry.example.com/mirror/dhi-python
    type: repository
    fastCopy: true
    referrers: true
    referrerSource: registry.scout.docker.com/<your-org>/dhi-python
    referrerTarget: registry.example.com/mirror/dhi-python
    tags:
      allow: [ "3.12.*" ]
      deny: [ ".*alpine.*", ".*debian12.*" ]
```

구성 파일로 모의 실행을 하려면 다음 명령을 실행합니다. 먼저 [`regsync`를 설치](https://github.com/regclient/regclient)해야 합니다.

```console
$ regsync check -c regsync.yaml
```

구성 파일로 동기화를 실행하려면 다음을 실행합니다.

```console
$ regsync once -c regsync.yaml
```

## 다음 단계

미러링한 후에는 [DHI 풀하기](use.md#pull-a-dhi)에서 미러링된 이미지를 풀하고 사용하는 방법을 알아보세요.
