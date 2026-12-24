<!-- 원문: https://docs.docker.com/desktop/setup/install/mac-install/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Mac에 Docker Desktop 설치하기

> **Docker Desktop 약관**
>
> 대규모 엔터프라이즈(직원 250명 초과 또는 연간 매출 미화 1,000만 달러 초과)에서
> Docker Desktop을 상업적으로 사용하려면 [유료
> 구독](https://www.docker.com/pricing?ref=Docs&refAction=DocsDesktopMacInstall)이 필요합니다.

이 페이지에서는 Mac용 Docker Desktop의 다운로드 링크, 시스템 요구 사항, 단계별 설치 안내를 제공합니다.

[Apple silicon Mac용 Docker Desktop](https://desktop.docker.com/mac/main/arm64/Docker.dmg?utm_source=docker&utm_medium=webreferral&utm_campaign=docs-driven-download-mac-arm64)
[Intel 칩 Mac용 Docker Desktop](https://desktop.docker.com/mac/main/amd64/Docker.dmg?utm_source=docker&utm_medium=webreferral&utm_campaign=docs-driven-download-mac-amd64)

*체크섬은 [릴리스 노트](https://docs.docker.com/desktop/release-notes/)를 참고하세요.*

## 시스템 요구 사항

=== "Mac with Apple silicon"

    - 지원되는 버전의 macOS.

        !!! important "Important"

            Docker Desktop은 현재 macOS 메이저 릴리스와 그 이전 두 개의 메이저 릴리스에서 지원됩니다. macOS의 새 메이저 버전이 정식 출시되면 Docker는 가장 오래된 버전의 지원을 중단하고 (이전 두 릴리스에 더해) 최신 버전의 macOS를 지원합니다.

    - 최소 4 GB의 RAM.
    - 선택 사항: Apple silicon에서는 Docker VMM을 사용할 수 있습니다. 자세한 내용은 [Virtual Machine Manager](../../features/vmm/index.md)를 참고하세요.
    - 최상의 경험을 위해 Rosetta 2를 설치하는 것이 좋습니다. Rosetta 2가 더 이상 반드시 필요한 것은 아니지만, Darwin/AMD64를 사용할 때 여전히 Rosetta 2가 필요한 선택적 명령줄 도구가 몇 가지 있습니다. 명령줄에서 Rosetta 2를 수동으로 설치하려면 다음 명령을 실행하세요.

        ```console
        $ softwareupdate --install-rosetta
        ```

=== "Mac with Intel chip"

    - 지원되는 버전의 macOS.

        !!! important "Important"

            Docker Desktop은 현재 macOS 메이저 릴리스와 그 이전 두 개의 메이저 릴리스에서 지원됩니다. macOS의 새 메이저 버전이 정식 출시되면 Docker는 가장 오래된 버전의 지원을 중단하고 (이전 두 릴리스에 더해) 최신 버전의 macOS를 지원합니다.

    - 최소 4 GB의 RAM.

> **설치 또는 업데이트하기 전에**
>
> - 백그라운드에서 Docker를 호출할 수 있는 도구(Visual Studio Code, 터미널, 에이전트 앱)를 종료하세요.
>
> - 여러 대의 기기를 관리하거나 MDM을 통해 설치하는 경우 [**PKG 설치 프로그램**](../../enterprise/enterprise-deployment/pkg-install-and-configure.md)을 사용하세요.
>
> - 설치가 완료될 때까지 설치 프로그램 볼륨을 마운트된 상태로 유지하세요.
>
> "Docker.app is damaged" 대화 상자가 나타나면 [macOS에서 "Docker.app is damaged" 해결하기](../../troubleshoot-and-support/troubleshoot/topics.md)를 참고하세요.

## Mac에 Docker Desktop 설치 및 실행하기

!!! tip "Tip"

    관리자 권한 없이 Docker Desktop을 설치하고 실행하는 방법은 [FAQ](../../troubleshoot-and-support/faqs/general.md#how-do-I-run-docker-desktop-without-administrator-privileges)를 참고하세요.

### 대화형으로 설치하기

1. 페이지 상단의 다운로드 버튼이나 [릴리스 노트](https://docs.docker.com/desktop/release-notes/)에서 설치 프로그램을 다운로드합니다.

1. `Docker.dmg`를 두 번 클릭하여 설치 프로그램을 연 다음 Docker 아이콘을 **Applications** 폴더로 드래그합니다. 기본적으로 Docker Desktop은 `/Applications/Docker.app`에 설치됩니다.

1. **Applications** 폴더에서 `Docker.app`을 두 번 클릭하여 Docker를 시작합니다.

1. Docker 메뉴에 Docker Subscription Service Agreement가 표시됩니다.

    핵심 사항을 요약하면 다음과 같습니다.

    - Docker Desktop은 소규모 기업(직원 250명 미만이면서 연간 매출 1,000만 달러 미만), 개인 용도, 교육, 비상업적 오픈 소스 프로젝트에 무료로 제공됩니다.
    - 그 외의 경우 전문적인 용도로 사용하려면 유료 구독이 필요합니다.
    - 정부 기관에도 유료 구독이 필요합니다.
    - Docker Pro, Team, Business 구독에는 Docker Desktop의 상업적 사용이 포함됩니다.

1. 계속하려면 **Accept**를 선택합니다.

    약관에 동의하지 않으면 Docker Desktop이 실행되지 않습니다. 나중에 Docker Desktop을 열어 약관에 동의할 수도 있습니다.

    자세한 내용은 [Docker Desktop Subscription Service Agreement](https://www.docker.com/legal/docker-subscription-service-agreement)를 참고하세요. [FAQ](https://www.docker.com/pricing/faq)도 읽어 보는 것이 좋습니다.

1. Docker Desktop이 시작됩니다. 추가 구성은 필요하지 않으며 비밀번호를 묻지 않습니다.

    Docker Desktop은 특권 접근이 필요 없는 기본 구성을 적용합니다. Docker CLI 도구는 `$HOME/.docker/bin`에 설치되어 `PATH`에 추가되며, 기본 Docker 소켓은 만들어지지 않습니다. 둘 중 하나를 변경하려면 설치 후 **Settings** > **Advanced**로 이동하세요. [고급(Mac 전용)](../../settings-and-maintenance/settings.md#advanced-mac-only)을 참고하세요.

    !!! note "Note"

        Docker Desktop 버전 4.88.0 이하에서는 이러한 옵션이 설치 중에 표시됩니다. 설치 창에서 다음 중 하나를 선택하세요.

        - **Use recommended settings (requires password)**. Docker Desktop이 필요한 구성 설정을 자동으로 지정합니다.
        - **Use advanced settings**. Docker CLI 도구의 위치를 시스템 또는 사용자 디렉터리로 설정하고, 기본 Docker 소켓을 활성화하고, 특권 포트 매핑을 활성화할 수 있습니다.

        그런 다음 **Finish**를 선택합니다. 비밀번호가 필요한 구성을 적용했다면 비밀번호를 입력하여 선택을 확인하세요.

### 명령줄에서 설치하기

페이지 상단의 다운로드 버튼이나 [릴리스 노트](https://docs.docker.com/desktop/release-notes/)에서 `Docker.dmg`를 다운로드한 후, 터미널에서 다음 명령을 실행하여 **Applications** 폴더에 Docker Desktop을 설치합니다.

```console
$ sudo hdiutil attach Docker.dmg
$ sudo /Volumes/Docker/Docker.app/Contents/MacOS/install
$ sudo hdiutil detach /Volumes/Docker
```

기본적으로 Docker Desktop은 `/Applications/Docker.app`에 설치됩니다. macOS는 일반적으로 애플리케이션을 처음 사용할 때 보안 검사를 수행하므로 `install` 명령을 실행하는 데 몇 분이 걸릴 수 있습니다.

#### 설치 프로그램 플래그

`install` 명령은 다음 플래그를 받습니다.

##### 설치 동작

- `--accept-license`: 애플리케이션을 처음 실행할 때 동의를 요구하는 대신 지금 [Docker Subscription Service Agreement](https://www.docker.com/legal/docker-subscription-service-agreement)에 동의합니다.
- `--user=<username>`: 설치 중에 특권 구성을 한 번 수행합니다. 이렇게 하면 사용자가 처음 실행할 때 root 권한을 부여할 필요가 없습니다. 자세한 내용은 [특권 헬퍼 권한 요구 사항](mac-permission-requirements.md#permission-requirements)을 참고하세요. 사용자 이름을 찾으려면 CLI에 `ls /Users`를 입력하세요.
- `--backend=docker-vmm`: 설치 시 Docker VMM 엔진을 선택합니다. Apple silicon이 필요합니다. Mac에서 지원되는 값은 `docker-vmm`뿐이며, 다른 값을 지정하면 설치가 실패합니다. 자세한 내용은 [Virtual Machine Manager](../../features/vmm/index.md)를 참고하세요.

##### 보안 및 접근

- `--allowed-org=<org namespace>`: 애플리케이션을 실행할 때 사용자가 로그인하고 지정된 Docker Hub [조직 네임스페이스](../../../accounts/organization/setup/index.md#names-versus-namespaces)의 멤버일 것을 요구합니다. 조직 표시 이름이 아니라 네임스페이스를 사용하세요. 구성에 대한 자세한 내용은 [로그인 강제 구성하기](../../enterprise/enforce-sign-in/methods.md)를 참고하세요.
- `--admin-settings`: 관리자가 조직 내 클라이언트 머신의 특정 Docker Desktop 설정을 제어하는 데 사용하는 `admin-settings.json` 파일을 자동으로 만듭니다. 자세한 내용은 [Settings Management](../../enterprise/hardened-desktop/settings-management/index.md)를 참고하세요.

    - `--allowed-org=<org namespace>` 플래그와 함께 사용해야 합니다.
    - 예: `--allowed-org=<org namespace> --admin-settings="{'configurationFileVersion': 2, 'enhancedContainerIsolation': {'value': true, 'locked': false}}"`

##### 프록시 구성

- `--proxy-http-mode=<mode>`: HTTP 프록시 모드를 설정합니다. 두 가지 모드는 `system`(기본값) 또는 `manual`입니다.
- `--override-proxy-http=<URL>`: 나가는 HTTP 요청에 사용해야 하는 HTTP 프록시의 URL을 설정합니다. `--proxy-http-mode`가 `manual`이어야 합니다.
- `--override-proxy-https=<URL>`: 나가는 HTTPS 요청에 사용해야 하는 HTTP 프록시의 URL을 설정합니다. `--proxy-http-mode`가 `manual`이어야 합니다.
- `--override-proxy-exclude=<hosts/domains>`: 해당 호스트와 도메인에 대해 프록시 설정을 우회합니다. 쉼표로 구분된 목록입니다.
- `--override-proxy-pac=<PAC file URL>`: PAC 파일 URL을 설정합니다. 이 설정은 `manual` 프록시 모드를 사용할 때만 적용됩니다.
- `--override-proxy-embedded-pac=<PAC script>`: 내장 PAC(Proxy Auto-Config) 스크립트를 지정합니다. 이 설정은 `manual` 프록시 모드를 사용할 때만 적용되며 `--override-proxy-pac` 플래그보다 우선합니다.
- `--proxy-enable-kerberosntlm`: Kerberos 및 NTLM 프록시 인증을 활성화합니다. 이를 활성화하는 경우 프록시 서버가 Kerberos/NTLM 인증용으로 올바르게 구성되어 있는지 확인하세요.

!!! important "Important"

    `--override-proxy-http`와 `--override-proxy-https`에 전달한 주소는 설치 중에 유효성 검사를 거치며, 유효하지 않은 값이 있으면 설치가 실패합니다.

    - 주소에는 `http://proxy.example.com:3128`과 같이 포트가 포함되어야 합니다. 포트가 없는 주소는 거부됩니다.
    - 주소에 자격 증명이 포함되어서는 안 됩니다. 인증이 필요한 프록시에는 `--proxy-enable-kerberosntlm`을 사용하세요.
    - 스킴을 생략하면 `http://`가 자동으로 추가됩니다. `http://`, `https://`, `socks5://`를 사용할 수 있습니다.

###### PAC 파일 지정 예

```console
$ sudo /Applications/Docker.app/Contents/MacOS/install --user testuser --proxy-http-mode="manual" --override-proxy-pac="http://localhost:8080/myproxy.pac"
```

###### PAC 스크립트 지정 예

```console
$ sudo /Applications/Docker.app/Contents/MacOS/install --user testuser --proxy-http-mode="manual" --override-proxy-embedded-pac="function FindProxyForURL(url, host) { return \"DIRECT\"; }"
```

!!! tip "Tip"

    IT 관리자는 엔드포인트 관리(MDM) 소프트웨어를 사용하여 환경 내 Docker Desktop 인스턴스의 수와 버전을 파악할 수 있습니다. 이를 통해 정확한 라이선스 보고를 제공하고, 머신이 최신 버전의 Docker Desktop을 사용하도록 하고, [로그인을 강제](../../enterprise/enforce-sign-in/index.md)할 수 있습니다.

    - [Intune](https://learn.microsoft.com/en-us/mem/intune/apps/app-discovered-apps)
    - [Jamf](https://docs.jamf.com/10.25.0/jamf-pro/administrator-guide/Application_Usage.html)
    - [Kandji](https://support.kandji.io/support/solutions/articles/72000559793-view-a-device-application-list)
    - [Kolide](https://www.kolide.com/features/device-inventory/properties/mac-apps)
    - [Workspace One](https://blogs.vmware.com/euc/2022/11/how-to-use-workspace-one-intelligence-to-manage-app-licenses-and-reduce-costs.html)

## 다음에 볼 내용

- [Docker의 구독](https://www.docker.com/pricing?ref=Docs&refAction=DocsDesktopMacInstall)을 살펴보고 Docker가 무엇을 제공하는지 알아보세요.
- [컨테이너화된 애플리케이션을 빌드하고 공유하세요](https://docs.docker.com/learn/paths/get-started-with-docker-containers/).
- [Docker Desktop](../../use-desktop/index.md)과 모든 기능을 살펴보세요.
- [문제 해결](../../troubleshoot-and-support/troubleshoot/index.md)에서는 일반적인 문제, 해결 방법, 진단을
    실행하고 제출하는 방법, 이슈를 제출하는 방법을 설명합니다.
- [FAQ](../../troubleshoot-and-support/faqs/general.md)에서는 자주 묻는 질문에 대한 답변을 제공합니다.
- [릴리스 노트](https://docs.docker.com/desktop/release-notes/)에는 Docker Desktop 릴리스와 관련된 구성 요소 업데이트, 새로운 기능, 개선 사항이 나열되어 있습니다.
- [데이터 백업 및 복원](../../settings-and-maintenance/backup-and-restore.md)에서는 Docker와 관련된 데이터를
    백업하고 복원하는 방법을 안내합니다.
