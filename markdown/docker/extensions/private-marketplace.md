<!-- 원문: https://docs.docker.com/extensions/private-marketplace/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 확장용 비공개 마켓플레이스 구성하기

**제공 상태:** 베타<br>
**대상:** 관리자

Docker Desktop 사용자를 위해 선별한 확장 목록으로 비공개 마켓플레이스를 구성하고 설정하는 방법을 알아봅니다.

Docker Extensions의 비공개 마켓플레이스는 개발자에게 머신의 루트 접근 권한을 주지 않는 조직을 위해 특별히 설계되었습니다. [Settings Management](../desktop/enterprise/hardened-desktop/settings-management/index.md)를 활용하므로 관리자가 비공개 마켓플레이스를 완전히 제어할 수 있습니다.

## 사전 요구 사항

- [Docker Desktop을 다운로드하고 설치합니다](https://docs.docker.com/desktop/release-notes/).
- 조직의 관리자여야 합니다.
- [Jamf](https://www.jamf.com/) 같은 기기 관리 소프트웨어를 통해 `extension-marketplace` 폴더와 `admin-settings.json` 파일을 아래에 명시된 위치로 푸시할 수 있어야 합니다.

## 1단계: 비공개 마켓플레이스 초기화하기

1. 개발자의 머신에 배포할 콘텐츠를 담을 폴더를 로컬에 만듭니다.

    ```console
    $ mkdir my-marketplace
    $ cd my-marketplace
    ```

2. 마켓플레이스의 구성 파일을 초기화합니다.

    === "Mac"

        ```console
        $ /Applications/Docker.app/Contents/Resources/bin/extension-admin init
        ```

    === "Windows"

        ```console
        # For all-user installations
        $ C:\Program Files\Docker\Docker\resources\bin\extension-admin init

        # For per-user installations
        $ %LOCALAPPDATA%\Programs\DockerDesktop\resources\bin\extension-admin init
        ```

    === "Linux"

        ```console
        $ /opt/docker-desktop/extension-admin init
        ```

그러면 파일 2개가 만들어집니다.

- `admin-settings.json`: 개발자 머신의 Docker Desktop에 적용되면 비공개 마켓플레이스 기능을 활성화합니다.
- `extensions.txt`: 비공개 마켓플레이스에 어떤 확장을 표시할지 결정합니다.

!!! important "Important"

    조직에서 [Docker Home](https://docs.docker.com/extensions/private-marketplace/manuals/desktop/enterprise/hardened-desktop/settings-management/configure-admin-console/)을 통해 [Settings Management](../desktop/enterprise/hardened-desktop/settings-management/index.md)를 사용한다면 `admin-settings.json` 파일이 필요하지 않습니다. 생성된 파일을 삭제하고 `extensions.txt` 파일만 남겨 두세요.

## 2단계: 동작 설정하기

생성된 `admin-settings.json` 파일에는 수정할 수 있는 여러 설정이 들어 있습니다.

!!! important "Important"

    조직에서 [Docker Home](https://docs.docker.com/extensions/private-marketplace/manuals/desktop/enterprise/hardened-desktop/settings-management/configure-admin-console/)을 통해 설정을 관리한다면 `admin-settings.json` 파일 대신 Docker Home에서 같은 설정을 정의합니다.

각 설정에는 지정할 수 있는 `value`가 있으며, 설정을 잠가 개발자가 변경할 수 없게 하는 `locked` 필드도 있습니다.

- `extensionsEnabled`는 Docker Extensions를 활성화합니다.
- `extensionsPrivateMarketplace`는 비공개 마켓플레이스를 활성화하고, Docker Desktop이 공개 Docker 마켓플레이스 대신 관리자가 정의하고 제어하는 콘텐츠에 연결되도록 합니다.
- `onlyMarketplaceExtensions`는 개발자가 명령줄을 사용해 다른 확장을 설치하는 것을 허용하거나 차단합니다. 새 확장을 개발하는 팀이 개발 중인 확장을 설치하고 테스트하려면 이 설정이 잠겨 있지 않아야 합니다(`"locked": false`).
- `extensionsPrivateMarketplaceAdminContactURL`은 개발자가 비공개 마켓플레이스에 새 확장을 요청할 수 있는 연락처 링크를 정의합니다. `value`가 비어 있으면 Docker Desktop에서 개발자에게 링크가 표시되지 않습니다. 그 외에는 HTTP 링크나 “mailto:” 링크를 사용할 수 있습니다. 예를 들면 다음과 같습니다.

    ```json
    "extensionsPrivateMarketplaceAdminContactURL": {
      "locked": true,
      "value": "mailto:admin@acme.com"
    }
    ```

`admin-settings.json` 파일에 대한 자세한 내용은 [Settings Management](../desktop/enterprise/hardened-desktop/settings-management/index.md)를 참고하세요.

## 3단계: 허용할 확장 나열하기

생성된 `extensions.txt` 파일은 비공개 마켓플레이스에서 사용할 수 있는 확장 목록을 정의합니다.

파일의 각 줄은 허용된 확장 하나를 나타내며 `org/repo:tag` 형식을 따릅니다.

예를 들어 Disk Usage 확장을 허용하려면 `extensions.txt` 파일에 다음을 입력합니다.

```console
docker/disk-usage-extension:0.2.8
```

태그를 지정하지 않으면 해당 이미지에서 사용할 수 있는 최신 태그가 사용됩니다. 줄을 `#`로 주석 처리해 확장을 무시하게 할 수도 있습니다.

이 목록에는 다음과 같은 여러 유형의 확장 이미지를 포함할 수 있습니다.

- 공개 마켓플레이스의 확장 또는 Docker Hub에 저장된 모든 공개 이미지.
- Docker Hub에 비공개 이미지로 저장된 확장 이미지. 개발자는 로그인되어 있고 이 이미지에 대한 풀 권한이 있어야 합니다.
- 비공개 레지스트리에 저장된 확장 이미지. 개발자는 로그인되어 있고 이 이미지에 대한 풀 권한이 있어야 합니다.

!!! important "Important"

    개발자는 목록에 지정한 버전의 확장만 설치할 수 있습니다.

## 4단계: 비공개 마켓플레이스 생성하기

`extensions.txt`의 목록이 준비되면 마켓플레이스를 생성할 수 있습니다.

=== "Mac"

    ```console
    $ /Applications/Docker.app/Contents/Resources/bin/extension-admin generate
    ```

=== "Windows"

    ```console
    # For all-user installations
    $ C:\Program Files\Docker\Docker\resources\bin\extension-admin generate

    # For per-user installations
    $ %LOCALAPPDATA%\Programs\DockerDesktop\resources\bin\extension-admin generate
    ```

=== "Linux"

    ```console
    $ /opt/docker-desktop/extension-admin generate
    ```

그러면 `extension-marketplace` 디렉터리가 만들어지고 허용된 모든 확장의 마켓플레이스 메타데이터가 다운로드됩니다.

마켓플레이스 콘텐츠는 이미지 레이블로 된 확장 이미지 정보에서 생성되며, 이는 [공개 확장과 같은 형식](extensions-sdk/extensions/labels.md)입니다. 여기에는 확장 제목, 설명, 스크린샷, 링크 등이 포함됩니다.

## 5단계: 비공개 마켓플레이스 설정 테스트하기

자신의 Docker Desktop 설치 환경에서 비공개 마켓플레이스를 시험해 보는 것이 좋습니다.

1. 터미널에서 다음 명령을 실행합니다. 이 명령은 생성된 파일을 Docker Desktop이 구성 파일을 읽는 위치로 자동으로 복사합니다. 운영 체제에 따라 위치는 다음과 같습니다.

    - Mac: `/Library/Application\ Support/com.docker.docker`
    - Windows: `C:\ProgramData\DockerDesktop`
    - Linux: `/usr/share/docker-desktop`

    === "Mac"

        ```console
        $ sudo /Applications/Docker.app/Contents/Resources/bin/extension-admin apply
        ```

    === "Windows (run as admin)"

        ```console
        # For all-user installations
        $ C:\Program Files\Docker\Docker\resources\bin\extension-admin apply

        # For per-user installations
        $ %LOCALAPPDATA%\Programs\DockerDesktop\resources\bin\extension-admin apply
        ```

    === "Linux"

        ```console
        $ sudo /opt/docker-desktop/extension-admin apply
        ```

2. Docker Desktop을 종료했다가 다시 엽니다.
3. Docker 계정으로 로그인합니다.

!!! important "Important"

    > 조직에서 [Docker Home](https://docs.docker.com/extensions/private-marketplace/manuals/desktop/enterprise/hardened-desktop/settings-management/configure-admin-console/)을 통해 설정을 관리한다면, Docker Desktop 4.59 이하에서는 2단계 전에 `apply` 명령이 대상 폴더에 만든 `admin-settings.json` 파일을 직접 삭제해야 합니다. Docker Desktop 4.60 이상에서는 이 단계가 더 이상 필요하지 않습니다.

**Extensions** 탭을 선택하면 `extensions.txt`에서 허용한 확장만 나열된 비공개 마켓플레이스가 표시되어야 합니다.

## 6단계: 비공개 마켓플레이스 배포하기

비공개 마켓플레이스 구성이 작동하는 것을 확인했다면, 마지막 단계는 조직에서 사용하는 MDM 소프트웨어로 파일을 개발자의 머신에 배포하는 것입니다. 예를 들어 [Jamf](https://www.jamf.com/)를 사용할 수 있습니다.

배포할 파일은 다음과 같습니다.

* `admin-settings.json`(조직에서 [Docker Home](https://docs.docker.com/extensions/private-marketplace/manuals/desktop/enterprise/hardened-desktop/settings-management/configure-admin-console/)을 통해 설정을 관리하는 경우는 제외)
* `extension-marketplace` 폴더 전체와 그 하위 폴더

이 파일들은 개발자의 머신에 있어야 합니다. 운영 체제에 따라 대상 위치는 다음과 같습니다(위에서 언급한 것과 같음).

- Mac: `/Library/Application\ Support/com.docker.docker`
- Windows: `C:\ProgramData\DockerDesktop`
- Linux: `/usr/share/docker-desktop`

비공개 마켓플레이스 구성이 적용되려면 개발자가 Docker Desktop에 로그인되어 있어야 합니다. 관리자는 [로그인을 강제](../desktop/enterprise/enforce-sign-in/index.md)하는 것이 좋습니다.

## 피드백

피드백을 보내거나 발견한 버그를 신고하려면 `extensions@docker.com`으로 이메일을 보내세요.
