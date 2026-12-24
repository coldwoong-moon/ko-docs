<!-- 원문: https://docs.docker.com/dhi/how-to/customize/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hardened Image 또는 차트 사용자 지정하기

**구독:** Docker Hardened Images Select or Enterprise

DHI Select 또는 DHI Enterprise 구독이 있으면 Docker Hub 웹 인터페이스를 사용하여 Docker Hardened Images(DHI)와 차트를 특정 요구에 맞게 사용자 지정할 수 있습니다. 이미지의 경우 기본 이미지를 선택하고, 패키지를 추가하고, OCI 아티팩트(사용자 지정 인증서나 추가 도구 등)를 추가하고, 설정을 구성할 수 있습니다. 차트의 경우 이미지 참조와 차트 참조를 사용자 지정할 수 있습니다.

사용자 지정은 자동으로 안전하게 유지됩니다. 기본 Docker Hardened Image나 차트가 보안 패치를 받거나, OCI 아티팩트가 업데이트되거나, 추가한 [강화된 시스템 패키지](hardened-packages.md)가 업데이트되면 Docker가 백그라운드에서 사용자 지정을 자동으로 다시 빌드합니다. 이를 통해 수동 작업 없이 기본적으로 지속적인 규정 준수와 보호가 보장됩니다. 다시 빌드된 아티팩트는 기본 이미지 및 차트와 동일한 SLSA Build Level 3 표준에 따라 서명되고 증명되므로 안전하고 검증 가능한 공급망이 보장됩니다.

## Docker Hardened Image 사용자 지정하기

사용자 지정한 Docker Hardened Image를 조직에 추가하려면 먼저 조직 소유자가 DHI 저장소를 Docker Hub의 조직으로 [미러링](mirror.md)해야 합니다. 저장소가 미러링되면 미러링된 DHI 저장소에 접근할 수 있는 모든 사용자가 사용자 지정 이미지를 만들 수 있습니다.

DHI CLI 또는 Docker Hub 웹 인터페이스를 사용하여 사용자 지정을 만들 수 있습니다.

=== "Docker Hub"

    1. [Docker Hub](https://hub.docker.com)에 로그인합니다.
    1. **My Hub**를 선택합니다.
    1. 네임스페이스 드롭다운에서 미러링된 DHI 저장소가 있는 조직을 선택합니다.
    1. **Hardened Images** > **Manage** > **Mirrored Images**를 선택합니다.
    1. 사용자 지정하려는 미러링된 DHI 저장소의 맨 오른쪽 열에서 메뉴 아이콘을 선택합니다.
    1. **Customize**를 선택합니다.

        이제 화면의 안내에 따라 사용자 지정 과정을 진행할 수 있습니다. 더 자세한 내용은 다음 단계를 계속 참고하세요.

    1. 사용자 지정하려는 이미지와 버전을 하나 이상 선택합니다.

        여러 이미지와 버전을 선택할 때는 모든 선택 항목의 배포판과 배포판 버전이 같아야 합니다. 예를 들어 `dhi-node:22_alpine3.23`과 `dhi-python:3.13_alpine3.23`은 함께 선택할 수 있지만(둘 다 Alpine 3.23), `dhi-node:22_debian`을 Alpine 이미지와 섞거나 `alpine3.23`과 `alpine3.22`처럼 서로 다른 Alpine 버전을 섞을 수는 없습니다.

    1. **Next**를 선택합니다.
    1. 선택 사항입니다. 패키지를 추가합니다.

        1. 패키지 드롭다운에서 이미지에 추가할 패키지를 선택합니다.

            사용 가능한 패키지는 선택한 이미지 변형에 따라 다릅니다. Debian 13(Trixie), Alpine 3.23 또는 Alpine 3.24를 기반으로 하는 변형은 Docker가 소스에서 빌드하고 서명한 강화된 시스템 패키지를 제공할 수 있습니다. 여러 변형을 선택하면 목록에는 모든 변형에서 사용할 수 있는 패키지만 표시됩니다.

        1. **OCI artifacts** 드롭다운에서 먼저 OCI 아티팩트 이미지가 들어 있는 저장소를 선택합니다. 그런 다음 해당 저장소에서 사용할 태그를 선택합니다. 마지막으로 OCI 아티팩트 이미지에서 포함할 특정 경로를 지정합니다.

            OCI 아티팩트는 이전에 빌드하여 미러링된 DHI와 같은 네임스페이스의 저장소에 푸시한 이미지입니다. 예를 들어 사용자 지정 루트 CA 인증서를 추가하거나, Node.js 이미지에 Python을 추가하는 것처럼 필요한 도구가 들어 있는 다른 이미지를 추가할 수 있습니다.

            하나의 사용자 지정에 여러 OCI 아티팩트 이미지를 추가할 수 있습니다. 둘 이상을 추가하면 **OCI artifacts** 드롭다운에서 추가한 순서대로 적용됩니다. 여러 이미지에 같은 경로의 디렉터리나 파일이 있으면 나중에 추가한 이미지의 파일이 먼저 추가한 이미지의 파일을 덮어씁니다. 이를 관리하려면 각 OCI 아티팩트 이미지에서 포함할 경로를 선택하고, 선택적으로 제외할 경로를 선택해야 합니다. 이를 통해 최종 사용자 지정 이미지에 어떤 파일이 포함될지 제어할 수 있습니다.

            기본적으로 OCI 아티팩트 이미지에서는 어떤 파일도 포함되지 않습니다. 원하는 경로를 명시적으로 포함해야 합니다. 경로를 포함한 다음에는 그 아래의 파일이나 디렉터리를 명시적으로 제외할 수 있습니다.

            !!! note "Note"

                런타임에 필요한 파일이 OCI 아티팩트로 덮어쓰여도 이미지 빌드는 성공하지만, 이미지를 실행할 때 문제가 생길 수 있습니다.

            자세한 내용은 [OCI 아티팩트](#oci-artifacts)를 참고하세요.

        1. **Files** 섹션에서 파일을 추가, 편집 또는 제거할 수 있습니다.

            파일을 사용하면 구성 파일이나 설정 스크립트처럼 런타임에 접근할 수 있는 정적 콘텐츠를 컨테이너 이미지에 추가할 수 있습니다. 파일은 빌드 과정에서 실행되지 않습니다. 이 기능은 설정 스크립트나 `/var/lock` 또는 `/out` 같은 디렉터리에 대한 파일 쓰기처럼 시작하기 전에 초기화가 필요한 서비스에 유용합니다.

            다음을 지정해야 합니다.

            - 파일을 배치할 경로
            - 파일 내용
            - 파일의 UID 및 GID 소유권
            - 파일의 8진수 파일 권한

            !!! note "Note"

                조직의 DHI 구독이 EU 리전에 있으면 **Files** 섹션의 **Add** 옵션이 회색으로 비활성화됩니다. EU 리전에서는 파일 내용이 지원되지 않습니다. 자세한 내용은 [EU 데이터 상주](../explore/eu-region.md)를 참고하세요.

        1. **Symlinks** 섹션에서 심볼릭 링크를 추가, 편집 또는 제거할 수 있습니다.

            다음을 지정해야 합니다.

            - 심볼릭 링크를 배치할 경로
            - 심볼릭 링크가 가리키는 원본 경로

            선택적으로 심볼릭 링크의 UID 및 GID 소유권을 지정할 수 있습니다.

    1. **Next: Configure**를 선택하여 다음 이미지 설정을 구성합니다.

        !!! note "Note"

            여러 이미지를 한 번에 사용자 지정할 때는 이러한 구성 옵션 중 상당수가 기본적으로 제한되며 사용하지 못할 수도 있습니다.

        1. 이미지에 포함될 [환경 변수](../../reference/dockerfile.md#env)와 그 값을 지정합니다.
        1. 이미지에 [레이블](../../reference/dockerfile.md#label)을 추가합니다.
        1. 이미지에 [어노테이션](../../build/metadata/annotations.md)을 추가합니다.
        1. 이미지에 추가할 사용자를 지정합니다. 사용자를 추가하면 해당 사용자의 홈 디렉터리가 0755 권한으로 자동 생성됩니다.
        1. 이미지에 추가할 사용자 그룹을 지정합니다.
        1. 이미지를 실행할 [사용자](../../reference/dockerfile.md#user)를 선택합니다.
        1. 이미지에 [`ENTRYPOINT`](../../reference/dockerfile.md#entrypoint) 인수를 추가합니다. 이 인수는 기본 이미지의 진입점 뒤에 추가됩니다.
        1. 이미지에 [`CMD`](../../reference/dockerfile.md#cmd) 인수를 추가합니다. 이 인수는 기본 이미지의 명령 뒤에 추가됩니다.
        1. 이미지의 기본(`/`) [작업 디렉터리](../../reference/dockerfile.md#workdir)를 재정의합니다.
        1. 사용자 지정한 이미지의 태그 뒤에 붙는 사용자 지정 이름의 접미사를 지정합니다. 예를 들어 `dhi-python:3.13` 이미지를 사용자 지정할 때 `custom`을 지정하면 사용자 지정한 이미지의 태그는 `dhi-python:3.13_custom`이 됩니다.
        1. 이미지 레이어의 압축 형식을 선택합니다. **ZSTD**(기본값) 또는 **GZIP** 압축 중에서 선택할 수 있습니다. **ZSTD**는 일반적으로 이미지 풀 속도가 더 빠르고 압축률도 더 좋지만, 오래된 소프트웨어와 호환성 문제가 있을 수 있습니다. 오래된 Docker 버전과의 호환성이 필요하면 **GZIP**을 사용하세요.
        1. 이미지를 빌드할 플랫폼을 선택합니다. 플랫폼을 하나 이상 선택해야 합니다.

    1. **Next: Review customization**을 선택합니다.

    1. **Create Customization**을 선택합니다.

        사용자 지정의 요약이 나타납니다. 이미지를 빌드하는 데 시간이 걸릴 수 있습니다. 빌드가 끝나면 저장소의 **Tags** 탭에 나타나며, 팀 구성원이 다른 이미지와 똑같이 풀할 수 있습니다.

=== "CLI"

    Docker 자격 증명이나 **Read & Write** 권한이 있는 [개인용 액세스 토큰(PAT)](../../security/access-tokens/personal-access-tokens.md) 또는 [조직 액세스 토큰(OAT)](../../security/access-tokens/organization-access-tokens.md)을 사용하여 `docker login`으로 인증합니다. OAT를 사용할 때 수행할 수 있는 작업은 토큰의 권한 범위에 따라 다릅니다.

    - 사용자 지정을 나열하거나 가져오거나 빌드 로그를 보려면 OAT에 대상 저장소에 대한 읽기(풀) 권한이 있어야 합니다. 결과는 OAT가 접근할 수 있는 저장소로 제한됩니다.
    - 사용자 지정을 만들거나 업데이트하거나 삭제하려면 OAT에 대상 저장소에 대한 푸시 권한이 있어야 합니다. 일괄 작업에는 참조된 모든 대상 저장소에 대한 푸시 권한이 필요합니다.

    OIDC 자격 증명의 사용자 지정 쿼리와 변경에도 대상 저장소에 대한 동일한 권한이 적용됩니다. 읽기와 빌드 로그에는 풀 권한이, 변경에는 푸시 권한이 필요합니다. 빌드된 사용자 지정 이미지를 풀하고 그 증명을 읽는 데에도 풀 권한이 필요합니다. [OIDC로 DHI 이미지와 증명 읽기](use.md#authenticate-with-oidc-in-github-actions)를 참고하세요.

    [`docker dhi customization`](../../reference/cli/docker/dhi/customization/index.md) 명령을 사용합니다.

    ```console
    # Prepare a single customization scaffold
    $ docker dhi customization prepare golang 1.25 \
      --org my-org \
      --destination my-org/dhi-golang \
      --name "golang with git" \
      > my-customization.yaml

    # Prepare a bulk customization scaffold (pipe JSON array via stdin)
    $ echo '[{"destination":"my-org/dhi-golang","tag-definition-id":"golang/alpine-3.23/1.24-dev"}]' \
      | docker dhi customization prepare --name "golang with git" --org my-org \
      > my-customization.yaml

    # Create a customization
    $ docker dhi customization create my-customization.yaml --org my-org

    # List customizations
    $ docker dhi customization list --org my-org

    # Filter customizations by name, repository, or source
    $ docker dhi customization list --org my-org --filter git
    $ docker dhi customization list --org my-org --repo dhi-golang
    $ docker dhi customization list --org my-org --source golang

    # Get a customization by ID
    $ docker dhi customization get <id> --org my-org

    # Update a customization
    $ docker dhi customization edit my-customization.yaml --org my-org

    # Delete a customization by ID
    $ docker dhi customization delete <id> --org my-org

    # Delete without confirmation prompt
    $ docker dhi customization delete <id> --org my-org --force
    ```

    모든 YAML 필드의 전체 레퍼런스는 [이미지 사용자 지정 YAML 파일](#image-customization-yaml-file)을 참고하세요.

=== "Terraform"

    [DHI Terraform 프로바이더](../tools/terraform.md)를 사용하여 DHI 사용자 지정을 코드형 인프라로 관리할 수 있습니다. 아직 프로바이더를 구성하지 않았다면 [DHI Terraform 프로바이더](../tools/terraform.md)에서 설정 방법을 참고하세요.

    사용자 지정마다 `dhi_customization` 리소스를 정의합니다.

    ```hcl
    resource "dhi_customization" "golang_with_git" {
      name              = "golang with git"
      source            = "dhi/golang"
      destination       = "my-org/dhi-golang"
      tag_definition_id = "golang/alpine-3.23/1.25"
      platforms         = ["linux/amd64"]

      contents {
        packages = ["git", "curl"]
      }
    }
    ```

    `dhi_customization` 리소스는 `accounts`, `file`, `symlink`, `labels`, `annotations`, `environment`, `entrypoint`, `cmd`, `working_directory`, `compression`에 대한 선택적 설정도 지원합니다. 하나의 사용자 지정을 여러 태그 정의에 적용하려면 `source`, `destination`, `tag_definition_id` 대신 `target` 블록을 사용합니다.

    `terraform apply`를 실행하여 사용자 지정을 만듭니다.

    사용자 지정을 편집하려면 리소스 구성을 업데이트하고 `terraform apply`를 실행합니다. 사용자 지정을 삭제하려면 리소스를 제거하고 `terraform apply`를 실행합니다.

    리소스 어트리뷰트의 전체 목록은 [Terraform Registry 문서](https://registry.terraform.io/providers/docker-hardened-images/dhi/latest/docs/resources/customization)를 참고하세요.

    !!! note "Note"

        Terraform 프로바이더로는 사용자 지정 빌드를 모니터링할 수 없습니다. 빌드를 모니터링하려면 Docker Hub 웹 인터페이스나 DHI CLI를 사용하세요.

### 이미지 사용자 지정 YAML 파일

CLI를 사용할 때는 사용자 지정을 YAML 파일로 정의합니다. `docker dhi customization prepare`를 사용하면 사용 가능한 모든 필드와 주석 처리된 예시가 담긴 스캐폴드를 생성할 수 있습니다. 원하는 내용을 기술하도록 파일을 편집한 다음 `docker dhi customization create`에 전달하세요.

파일은 두 부분으로 이루어집니다. 하나는 사용자 지정과 그 대상을 식별하는 서두이고, 다른 하나는 변경할 내용을 지정하는 구성 섹션입니다.

#### `id` 필드 정보

`id` 필드는 `docker dhi customization create`를 실행할 때 Docker Hub가 자동으로 할당합니다. 새 사용자 지정을 만들 때는 `id`를 완전히 생략하세요. 이 필드는 읽기 전용입니다.

기존 사용자 지정의 ID를 찾으려면 다음을 실행합니다.

```console
$ docker dhi customization list --org my-org
```

`id`는 출력과 `docker dhi customization get <id> --org my-org`로 가져온 파일에 나타납니다. `docker dhi customization edit`는 이를 통해 업데이트할 사용자 지정을 식별합니다. `docker dhi customization prepare`로 생성한 스캐폴드에는 `id`가 포함되지 않으며, 이는 정상입니다.

#### 대상 설정하기

`name`과 `targets` 필드는 모든 사용자 지정 파일에 필수입니다. `targets` 배열은 사용자 지정을 적용할 이미지 버전을 지정합니다. 단일 이미지 사용자 지정에는 항목을 하나만 사용하고, 같은 구성을 여러 이미지에 한 번에 적용하는 일괄 사용자 지정에는 여러 항목을 사용합니다.

```yaml
name: golang with git

targets:
  - destination: my-org/dhi-golang
    tag_definition_id: golang/alpine-3.23/1.25
```

| 필드 | 설명 |
|:---|:---|
| `name` | 사람이 읽을 수 있는 이름. 문자, 숫자, 공백만 사용하세요. 소문자로 변환되고 하이픈으로 연결되어 이미지 태그 접미사가 됩니다. 예를 들어 `golang with git`은 `_golang-with-git`으로 끝나는 태그를 생성합니다. 사용자 지정을 만든 후에는 이름을 변경할 수 없습니다. `docker dhi customization edit`는 기존 이름과 다른 `name`을 무시합니다. |
| `targets[].destination` | `my-org/dhi-golang` 같은 Docker Hub의 대상 저장소. |
| `targets[].tag_definition_id` | `golang/alpine-3.23/1.25` 같은 사용자 지정할 태그 정의. 유효한 값을 찾으려면 탭 자동 완성과 함께 `docker dhi customization prepare`를 사용하세요. |

!!! note "Note"

    `targets`에 항목이 둘 이상 있으면 `accounts`, `entrypoint`, `cmd`, `working-directory` 필드가 지원되지 않습니다. 이 필드를 포함하면 `docker dhi customization create`가 오류를 반환합니다.

#### 패키지 추가하기

사용자 지정 이미지에 추가 OS 패키지를 설치하려면 `contents.packages` 아래에 나열합니다. 사용 가능한 패키지는 기본 이미지 변형에 따라 다릅니다.

```yaml
contents:
  packages:
    - git
    - curl
```

#### OCI 아티팩트 추가하기

사용자 지정 인증서, 내부 도구, 구성 파일 같은 추가 파일을 사용자 지정 이미지에 레이어로 추가하려면 `contents.artifacts` 아래에 OCI 아티팩트 이미지를 나열합니다.

```yaml
contents:
  artifacts:
    - name: my-org/my-certs:latest
      includes:
        - etc/ssl/certs
      excludes:
        - etc/ssl/certs/old
```

| 필드 | 설명 |
|:---|:---|
| `name` | OCI 아티팩트의 이미지 참조. 미러링된 DHI와 같은 Docker Hub 네임스페이스에 있어야 합니다. |
| `includes` | 아티팩트에서 복사할 경로. 기본적으로 어떤 파일도 포함되지 않습니다. 경로를 하나 이상 나열해야 합니다. |
| `excludes` | `includes`를 적용한 후 제외할 경로. |

OCI 아티팩트를 만드는 방법, 모범 사례, 환경 변수의 동작 방식 등 OCI 아티팩트에 대해 자세히 알아보려면 [OCI 아티팩트](#oci-artifacts)를 참고하세요.

#### 이미지에 파일 주입하기

구성 파일이나 시작 스크립트 같은 정적 파일을 빌드 시점에 추가하려면 `paths` 필드를 사용합니다. 파일은 정적 콘텐츠로 추가되며 빌드 중에 실행되지 않습니다.

```yaml
paths:
  - path: /etc/myconfig
    contents: |
      key=value
    mode: "0644"
    uid: 0
    gid: 0
```

| 필드 | 설명 |
|:---|:---|
| `path` | 이미지에서 파일을 배치할 절대 경로. |
| `contents` | 파일 내용. 여러 줄 내용에는 YAML 블록 스칼라(`\|`)를 사용하세요. |
| `mode` | `"0644"` 같은 8진수 파일 권한. YAML이 앞의 0을 8진수 표기로 처리하지 않도록 값을 따옴표로 묶으세요. |
| `uid` | 파일 소유자의 사용자 ID. 필수입니다. |
| `gid` | 파일 소유자의 그룹 ID. 필수입니다. |

!!! note "Note"

    조직의 DHI 구독이 EU 리전에 있으면 `paths` 필드에서 `contents`로 파일을 추가할 수 없습니다. EU 리전에서는 파일 내용이 지원되지 않습니다. 자세한 내용은 [EU 데이터 상주](../explore/eu-region.md)를 참고하세요.

#### 사용자 계정 구성하기

이미지에 사용자나 그룹을 추가하거나 컨테이너를 실행하는 사용자를 변경하려면 `accounts` 필드를 사용합니다.

!!! note "Note"

    일괄 사용자 지정(여러 `targets`)에서는 지원되지 않습니다.

```yaml
accounts:
  root: true
  runs-as: nonroot
  users:
    - name: nonroot
      uid: 65532
      gid: 65532
  groups:
    - name: nonroot
      gid: 65532
      members:
        - nonroot
```

| 필드 | 설명 |
|:---|:---|
| `root` | root 사용자를 활성화할지 여부. 기본값은 `false`입니다. `runs-as`를 `root`로 설정한 경우 필수입니다. |
| `runs-as` | 컨테이너를 실행하는 기본 사용자. |
| `users[].name` | 사용자 이름. 필수입니다. |
| `users[].uid` | 사용자 ID. 필수입니다. |
| `users[].gid` | 기본 그룹 ID. 선택 사항입니다. |
| `groups[].name` | 그룹 이름. 필수입니다. |
| `groups[].gid` | 그룹 ID. 필수입니다. |
| `groups[].members` | 이 그룹에 추가할 사용자 이름. 선택 사항입니다. |

#### 환경 변수 설정하기

이미지의 환경 변수를 추가하거나 재정의하려면 `environment` 필드를 사용합니다. 이 값은 기본 이미지의 기존 환경과 병합되며 기존 환경을 대체하지 않습니다.

```yaml
environment:
  MY_VAR: my_value
  DEBUG: "false"
```

`"false"`, `"0"`, `"null"`처럼 YAML 파서가 문자열이 아닌 유형으로 해석할 수 있는 값은 따옴표로 묶으세요. 변수는 빈 값을 가질 수 없습니다. 기본 이미지의 변수를 유지하려면 해당 변수를 생략하세요.

#### 레이블과 어노테이션 설정하기

이미지에 OCI 메타데이터를 추가하려면 `labels`와 `annotations`를 사용합니다. 레이블은 이미지 구성에 저장되고 어노테이션은 이미지 매니페스트에 저장됩니다. 해당하는 경우 [OCI 표준 키](https://specs.opencontainers.org/image-spec/annotations/)를 사용하세요.

```yaml
labels:
  org.opencontainers.image.authors: your-email@example.com
  org.opencontainers.image.version: "1.0.0"

annotations:
  org.opencontainers.image.title: Custom hardened image
  org.opencontainers.image.description: Customized Docker Hardened Image
```

#### 진입점과 명령 재정의하기

컨테이너가 시작되는 방식을 변경하려면 `entrypoint`와 `cmd`를 사용합니다. 어느 필드든 설정하면 기본 이미지의 기존 값을 대체하므로, 상속된 인수 중 계속 필요한 것은 포함하세요. 작업 디렉터리를 변경하려면 `working-directory`를 사용합니다.

!!! note "Note"

    일괄 사용자 지정(여러 `targets`)에서는 지원되지 않습니다.

```yaml
entrypoint:
  - /docker-entrypoint.sh

cmd:
  - /bin/bash

working-directory: /app
```

`entrypoint`와 `cmd` 목록은 비어 있거나 빈 인수를 포함할 수 없으며, `working-directory`는 비어 있을 수 없습니다. 기본 이미지의 값을 유지하려면 해당 필드를 생략하세요.

#### 플랫폼과 압축 설정하기

여러 아키텍처용으로 빌드하려면 `platforms` 아래에 나열합니다. 플랫폼이 하나 이상 필요합니다.

```yaml
platforms:
  - linux/amd64
  - linux/arm64
```

레이어 압축을 제어하려면 `compression`을 설정합니다. `ZSTD`(기본값)는 압축률이 더 좋고 풀 속도도 더 빠릅니다. 오래된 도구와의 호환성이 필요하면 `GZIP`을 사용하세요.

```yaml
compression: ZSTD
```

`docker dhi customization prepare`로 생성한 스캐폴드에는 `compression: ZSTD`가 설정되어 있습니다. 압축을 설정하지 않은 상태로 두려면 이 줄을 제거하세요.

## OCI 아티팩트

DHI 사용자 지정에서 OCI 아티팩트란 사용자 지정 인증서, 내부 도구, 구성 파일처럼 이미지에 레이어로 추가하려는 파일이 들어 있는 Docker 이미지입니다.

### OCI 아티팩트 이미지 만들기

아티팩트 이미지는 가능한 한 최소한으로 유지하고 필요한 파일만 포함하세요.

예를 들어 신뢰할 수 있는 CA 번들의 일부로 사용자 지정 루트 CA 인증서를 배포하려면 멀티 스테이지 빌드를 사용할 수 있습니다. 이 방법은 인증서를 시스템에 등록하고 업데이트된 CA 번들을 출력하며, 이 번들을 최소한의 최종 이미지로 추출할 수 있습니다.

```dockerfile
# syntax=docker/dockerfile:1

FROM dhi.io/bash:5-dev AS certs

ENV DEBIAN_FRONTEND=noninteractive

RUN mkdir -p /usr/local/share/ca-certificates/my-rootca
COPY certs/rootCA.crt /usr/local/share/ca-certificates/my-rootca

RUN update-ca-certificates

FROM scratch
COPY --from=certs /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
```

이 패턴에 따라 사용자 지정 DHI에 포함하려는 도구나 라이브러리가 들어 있는 이미지 같은 다른 OCI 아티팩트를 만들 수 있습니다. 첫 번째 스테이지에서 필요한 도구나 라이브러리를 설치한 다음, 관련 파일을 `FROM scratch`를 사용하는 최종 스테이지로 복사하세요. 이렇게 하면 OCI 아티팩트가 최소한으로 유지되고 필요한 파일만 포함됩니다.

DHI 사용자 지정에서 OCI 아티팩트를 사용하려면 OCI 아티팩트를 빌드하여 미러링된 DHI 저장소와 같은 네임스페이스의 저장소에 푸시해야 합니다.

여러 플랫폼(`linux/amd64`와 `linux/arm64` 등)용으로 DHI를 사용자 지정하는 경우 `--platform` 플래그를 사용하여 모든 플랫폼용으로 OCI 아티팩트를 빌드합니다.

```console
$ docker buildx build --platform linux/amd64,linux/arm64 \
  -t <your-namespace>/my-oci-artifact:latest \
  --push .
```

이렇게 하면 각 플랫폼에 사용할 수 있는 단일 이미지 매니페스트가 만들어집니다. 사용자 지정 빌드 시스템은 각 사용자 지정 이미지를 빌드할 때 올바른 플랫폼 변형을 자동으로 선택합니다.

!!! important "Important"

    사용자 지정 UI에서는 추가한 모든 OCI 아티팩트에서 사용할 수 있는 플랫폼만 선택할 수 있습니다. OCI 아티팩트 중 하나라도 특정 플랫폼이 없으면 사용자 지정에 해당 플랫폼을 선택할 수 없습니다.

조직의 네임스페이스에 있는 저장소에 푸시하고 나면, 사용자 지정 Docker Hardened Image에 추가할 OCI 아티팩트를 선택할 때 사용자 지정 워크플로에 해당 OCI 아티팩트가 자동으로 나타납니다.

### 환경 변수

사용자 지정에 OCI 아티팩트를 포함하면 해당 아티팩트에 정의된 환경 변수가 최종 이미지에 병합됩니다. 병합은 다음 규칙을 따릅니다.

- 사용자 지정의 환경 설정이 우선합니다. 아티팩트의 변수는 사용자 지정에 해당 키가 없거나 비어 있는 경우에만 적용됩니다.
- `PATH`는 예외입니다. 아티팩트의 `PATH` 항목은 기존 `PATH`의 앞에 추가되어 런타임에 우선합니다.

이는 원본 이미지에서 환경 변수를 상속하지 않고 파일만 복사하는 Dockerfile의 `COPY --from`과 다릅니다. 환경 변수를 상속하지 않으려면 `FROM scratch` 최종 스테이지를 사용하여 아티팩트를 빌드하세요. [OCI 아티팩트 이미지 만들기](#create-an-oci-artifact-image)를 참고하세요.

### 모범 사례

DHI 사용자 지정용 OCI 아티팩트를 만들 때는 다음 모범 사례를 따르세요.

- 멀티 스테이지 빌드 사용하기: 빌더 스테이지에서 의존성을 빌드하거나 설치한 다음, 필요한 파일만 `FROM scratch` 최종 스테이지로 복사합니다. 이렇게 하면 OCI 아티팩트가 최소한으로 유지되고 빌더 이미지의 환경 변수가 사용자 지정에 상속되지 않습니다.

- 필수 파일만 포함하기: OCI 아티팩트에는 사용자 지정 이미지에 추가해야 하는 파일만 들어 있어야 합니다. 최종 이미지에서 사용하지 않을 패키지 관리자, 셸, 기타 유틸리티는 포함하지 마세요.

- 대상 플랫폼 맞추기: 사용자 지정에 사용할 모든 플랫폼용으로 OCI 아티팩트를 빌드합니다. 필요하면 `docker buildx build --platform`을 사용하여 멀티 플랫폼 이미지를 만드세요.

- 구체적인 태그 사용하기: `latest`에만 의존하지 말고 구체적인 버전이나 날짜(`v1.0` 또는 `20250101` 등)로 OCI 아티팩트에 태그를 지정합니다. 이렇게 하면 재현 가능한 빌드가 보장되고 어떤 아티팩트가 어떤 사용자 지정에 사용되는지 추적하기 쉬워집니다.

- 변경 불가능한 태그 활성화하기: OCI 아티팩트 저장소에 [변경 불가능한 태그](../../docker-hub/repos/manage/hub-images/immutable-tags.md)를 활성화하는 것을 고려하세요. 이렇게 하면 실수로 덮어쓰는 일을 막고 OCI 아티팩트의 각 버전이 변경되지 않도록 보장하여 사용자 지정의 재현성과 신뢰성이 향상됩니다.

## DHI Helm 차트 사용자 지정하기

조직의 특정 요구에 맞게 DHI Helm 차트를 사용자 지정할 수 있습니다. Docker Hub 웹 인터페이스나 DHI CLI를 사용하여 이미지 참조와 차트 참조가 `dhi.io`의 기본 이미지와 차트, 미러링된 이미지, 또는 직접 만든 사용자 지정 이미지와 차트를 가리키도록 수정할 수 있습니다. 이를 통해 Docker Hub에 저장된 이미지와 차트를 참조하는, 안전하게 빌드된 사용자 지정 차트를 만들 수 있습니다. DHI는 기본적으로 사용자의 저장소를 참조하는 사용자 지정 Helm 차트를 안전하게 패키징합니다.

참조를 사용자 지정하려면 조직 소유자가 DHI 차트 저장소를 Docker Hub의 조직으로 [미러링](mirror.md)해야 합니다. `dhi.io`를 가리키는 참조에는 미러가 필요하지 않습니다. 참조가 미러링된 이미지, 사용자 지정 이미지 또는 사용자 지정 차트를 가리키게 하려면 조직에 해당 저장소의 미러도 있어야 합니다.

Helm 차트 저장소마다 차트 사용자 지정을 하나만 만들 수 있습니다. 이는 저장소마다 여러 사용자 지정을 만들 수 있는 이미지 사용자 지정과 다릅니다. 변경이 필요하면 기존 사용자 지정을 편집할 수 있습니다. 또는 같은 Helm 차트 저장소를 다시 미러링하고 새 미러에 새 사용자 지정을 추가할 수 있습니다.

!!! note "Note"

    다른 Helm 차트와 마찬가지로 Docker Hub 외부에서 `values.yaml` 파일 같은 표준 Helm 도구와 방법을 사용하여 Docker Hardened Image 차트를 사용자 지정할 수 있습니다. 다음 안내에서는 Docker Hub나 DHI CLI를 사용하여 차트의 참조를 사용자 지정하는 방법을 설명합니다.

Docker Hardened Image Helm 차트를 미러링한 후 사용자 지정하려면 다음과 같이 합니다.

1. [Docker Hub](https://hub.docker.com)에 로그인합니다.
1. **My Hub**를 선택합니다.
1. 네임스페이스 드롭다운에서 미러링된 DHI 저장소가 있는 조직을 선택합니다.
1. **Hardened Images** > **Manage** > **Mirrored Helm charts**를 선택합니다.
1. 사용자 지정하려는 미러링된 DHI 저장소의 **Name**을 선택합니다.
1. **Customizations** 탭을 선택합니다.
1. **Create customization**을 선택합니다.

    이제 화면의 안내에 따라 사용자 지정 과정을 진행할 수 있습니다. 더 자세한 내용은 다음 단계를 계속 참고하세요.

1. 사용자 지정하려는 Helm 차트 버전을 선택한 다음 **Next**를 선택합니다.

    한 번에 하나의 Helm 차트 버전만 사용자 지정할 수 있습니다.

1. **Helm chart references** 단계에서 차트의 각 의존성에 대해 **Source**를 설정합니다.

    - **DHI registry (dhi.io)**: 차트가 `dhi.io`에서 의존성의 기본 버전을 풀합니다.
    - **Mirrored / customized**: 차트가 조직의 저장소에서 의존성을 풀합니다. **Repository**를 선택한 다음 **Customized versions** 또는 **Mirrored versions**에서 **Version**을 선택합니다. 이 옵션은 조직에 해당 의존성 저장소의 미러가 있을 때 사용할 수 있습니다. 하위 차트는 사용자 지정된 버전만 사용할 수 있습니다.

    의존성의 기본값과 다른 배포판의 버전을 선택하면, 이 불일치로 인해 차트를 사용할 때 문제가 생길 수 있으므로 Docker Hub가 경고를 표시합니다.

1. 사용자 지정 이름을 입력합니다.

    Docker Hub는 이 이름을 사용자 지정된 태그의 접미사로 사용합니다. 예를 들어 `Testing`이라는 이름은 `-testing` 접미사를 추가합니다.

1. **Next**를 선택하고, 사용자 지정을 검토한 다음 만듭니다.

### Helm 차트 사용자 지정 YAML 파일

CLI를 사용할 때 Helm 차트 사용자 지정은 이미지 사용자 지정과 동일한 `prepare` / `create` 워크플로를 사용하지만, 구성 섹션에는 이미지 필드 대신 `variable_mappings`를 사용합니다.

차트 저장소와 태그 정의를 지정하여 `prepare`를 실행하면 스캐폴드가 생성됩니다. 스캐폴드에는 차트의 모든 변수가 `dhi.io`를 가리키도록 나열되고, 다른 옵션은 주석 처리되어 있습니다.

```console
$ docker dhi customization prepare redis-chart redis/helm/23 \
    --destination my-org/dhi-redis-chart \
    --name "my redis" \
    --org my-org \
    > customization.yaml
```

`variable_mappings`를 사용하여 차트의 각 참조가 가리킬 위치를 설정합니다. 다음 Redis 차트 예시에서는 참조 두 개를 `dhi.io`에 그대로 두고, 하나는 사용자 지정 이미지를, 다른 하나는 미러링된 이미지를 가리키게 합니다.

```yaml
name: my redis

targets:
  - destination: my-org/dhi-redis-chart
    tag_definition_id: redis/helm/23

variable_mappings:
  # Keep the chart's default image from dhi.io.
  - variable_name: BASH_REFERENCE
  - variable_name: KUBECTL_REFERENCE

  # Point at a customized image.
  - variable_name: REDIS_EXPORTER_REFERENCE
    repository: my-org/dhi-redis-exporter
    customization_id: "<redis-exporter-customization-id>"

  # Point at a mirrored image.
  - variable_name: REDIS_REFERENCE
    repository: my-org/dhi-redis
    tag_definition_id: redis/debian-13/8.10-compat
```

| 필드 | 설명 |
|:---|:---|
| `variable_mappings[].variable_name` | 설정할 차트 변수. 차트의 모든 변수를 한 번씩 나열하고 이름은 변경하지 마세요. 이름만 있는 변수는 `dhi.io`를 가리킵니다. |
| `variable_mappings[].repository` | 풀할 조직의 저장소. 생략하면 네임스페이스는 기본적으로 자신의 조직이 됩니다. `tag_definition_id` 또는 `customization_id`와 함께 사용할 때 필수입니다. |
| `variable_mappings[].tag_definition_id` | 사용할 미러링된 이미지의 태그 정의. 이 필드와 `customization_id` 중 하나만 설정하고 둘 다 설정하지는 마세요. 하위 차트는 태그 정의를 사용할 수 없습니다. |
| `variable_mappings[].customization_id` | 사용할 사용자 지정의 ID. 이 필드와 `tag_definition_id` 중 하나만 설정하고 둘 다 설정하지는 마세요. |

Helm 차트 사용자 지정은 단일 대상을 지원합니다.

`reference_mappings`로 만든 사용자 지정은 `reference_mappings`를 사용하여 계속 편집할 수 있지만, `variable_mappings`로 변환할 수는 없습니다. `variable_mappings`를 사용하려면 사용자 지정을 새로 만드세요.

## 사용자 지정 빌드 모니터링하기

사용자 지정을 만든 후에는 Docker Hub나 DHI CLI를 통해 빌드 상태를 추적하고 로그를 볼 수 있습니다.

=== "Docker Hub"

    1. [Docker Hub](https://hub.docker.com)에 로그인합니다.
    2. **My Hub**를 선택합니다.
    3. 네임스페이스 드롭다운에서 조직을 선택합니다.
    4. **Hardened Images** > **Manage**를 선택합니다.
    5. **Customizations** 탭을 선택합니다.

=== "CLI"

    사용자 지정의 빌드를 나열합니다.

    ```console
    $ docker dhi customization build list <customization-id> --org my-org
    ```

    특정 빌드의 세부 정보를 가져옵니다.

    ```console
    $ docker dhi customization build get <customization-id> <build-id> --org my-org
    ```

    빌드 로그를 봅니다.

    ```console
    $ docker dhi customization build logs <customization-id> <build-id> --org my-org
    ```

## 사용자 지정 편집 또는 삭제하기

=== "Docker Hub"

    1. [Docker Hub](https://hub.docker.com)에 로그인합니다.
    2. **My Hub**를 선택합니다.
    3. 네임스페이스 드롭다운에서 미러링된 저장소가 있는 조직을 선택합니다.
    4. **Hardened Images** > **Manage**를 선택합니다.
    5. **Customizations**를 선택합니다.

    6. 관리하려는 사용자 지정 DHI 저장소의 맨 오른쪽 열에서 메뉴 아이콘을 선택합니다. 여기에서 다음을 수행할 수 있습니다.

        - **Edit**: 사용자 지정을 편집합니다.
        - **Create new**: 원본 저장소를 기반으로 새 사용자 지정을 만듭니다.
        - **Delete**: 사용자 지정을 삭제합니다.

    7. 화면의 안내에 따라 편집이나 삭제를 완료합니다.

=== "CLI"

    사용자 지정을 편집하려면 YAML 파일을 업데이트하고 다음을 실행합니다.

    ```console
    $ docker dhi customization edit my-customization.yaml --org my-org
    ```

    YAML 파일에는 업데이트할 사용자 지정을 식별하는 `id` 필드가 포함되어야 합니다. ID를 찾으려면 `docker dhi customization list --org my-org`를 실행합니다.

    ID로 사용자 지정을 삭제하려면 다음을 실행합니다.

    ```console
    $ docker dhi customization delete <id> --org my-org
    $ docker dhi customization delete <id> --org my-org --force
    ```

    `--force` 플래그는 확인 프롬프트를 건너뜁니다.
