<!-- 원문: https://docs.docker.com/desktop/setup/install/linux/rhel/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# RHEL에 Docker Desktop 설치하기

> **Docker Desktop 약관**
>
> 대규모 엔터프라이즈(직원 250명 초과 또는 연간 매출 미화 1,000만 달러 초과)에서
> Docker Desktop을 상업적으로 사용하려면 [유료
> 구독](https://www.docker.com/pricing?ref=Docs&refAction=DocsDesktopRhelInstall)이 필요합니다.

이 페이지에는 Red Hat Enterprise Linux(RHEL) 배포판에서 Docker Desktop을 설치, 실행, 업그레이드하는 방법에 대한 정보가 있습니다.

## 사전 요구 사항

Docker Desktop을 성공적으로 설치하려면 다음 조건을 갖추어야 합니다.

- [일반 시스템 요구 사항](index.md#general-system-requirements)을 충족해야 합니다.
- 64비트 버전의 RHEL 9 또는 RHEL 10이 있어야 합니다.

- `pass`가 설치되어 있지 않거나 설치할 수 없는 경우 [CodeReady Linux Builder(CRB) 저장소](https://access.redhat.com/articles/4348511)와 [EPEL(Extra Packages for Enterprise Linux)](https://docs.fedoraproject.org/en-US/epel/)을 활성화해야 합니다.

    === "RHEL 10"

        ```console
        $ sudo subscription-manager repos --enable codeready-builder-for-rhel-10-$(arch)-rpms
        $ sudo dnf install https://dl.fedoraproject.org/pub/epel/epel-release-latest-10.noarch.rpm
        $ sudo dnf install pass
        ```

    === "RHEL 9"

        ```console
        $ sudo subscription-manager repos --enable codeready-builder-for-rhel-9-$(arch)-rpms
        $ sudo dnf install https://dl.fedoraproject.org/pub/epel/epel-release-latest-9.noarch.rpm
        $ sudo dnf install pass
        ```

- GNOME 데스크톱 환경에서는 AppIndicator 및 KStatusNotifierItem [GNOME 확장](https://extensions.gnome.org/extension/615/appindicator-support/)을 설치해야 합니다. EPEL도 활성화해야 합니다.

    === "RHEL 10"

        ```console
        $ # enable EPEL as described above
        $ sudo dnf install gnome-shell-extension-appindicator
        $ sudo gnome-extensions enable appindicatorsupport@rgcjonas.gmail.com
        ```

    === "RHEL 9"

        ```console
        $ # enable EPEL as described above
        $ sudo dnf install gnome-shell-extension-appindicator
        $ sudo gnome-extensions enable appindicatorsupport@rgcjonas.gmail.com
        ```

- GNOME을 사용하지 않는 경우 Docker Desktop에서 터미널에 접근할 수 있도록 `gnome-terminal`을 설치해야 합니다.

    ```console
    $ sudo dnf install gnome-terminal
    ```

## Docker Desktop 설치하기

RHEL에 Docker Desktop을 설치하려면 다음과 같이 합니다.

1. 다음과 같이 Docker의 패키지 저장소를 설정합니다.

    ```console
    $ sudo dnf config-manager --add-repo https://download.docker.com/linux/rhel/docker-ce.repo
    ```

2. 최신 [RPM 패키지](https://desktop.docker.com/linux/main/amd64/docker-desktop-x86_64-rhel.rpm?utm_source=docker&utm_medium=webreferral&utm_campaign=docs-driven-download-linux-amd64)를 다운로드합니다.

3. 다음과 같이 dnf로 패키지를 설치합니다.

    ```console
    $ sudo dnf install ./docker-desktop-x86_64-rhel.rpm
    ```

RPM 패키지에는 추가 설정 단계를 자동으로 완료하는 설치 후 스크립트가 포함되어 있습니다.

설치 후 스크립트는 다음을 수행합니다.

- 특권 포트를 매핑하고 리소스 제한을 설정할 수 있도록 Docker Desktop 바이너리에 권한(capability)을 설정합니다.
- `/etc/hosts`에 Kubernetes용 DNS 이름을 추가합니다.
- `/usr/local/bin/com.docker.cli`에서 `/usr/bin/docker`로 심볼릭 링크를 만듭니다.
    클래식 Docker CLI가 `/usr/bin/docker`에 설치되기 때문입니다. Docker Desktop 설치 프로그램은 클라우드 통합 기능을 포함하고 사실상 Compose CLI의 래퍼인 Docker CLI 바이너리도 `/usr/local/bin/com.docker.cli`에 설치합니다. 심볼릭 링크는 래퍼가 클래식 Docker CLI에 접근할 수 있도록 합니다.
- `/usr/libexec/qemu-kvm`에서 `/usr/local/bin/qemu-system-x86_64`로 심볼릭 링크를 만듭니다.

## Docker Desktop 실행하기

Linux용 Docker Desktop을 시작하려면 다음과 같이 합니다.

1. Gnome/KDE 데스크톱에서 Docker Desktop 애플리케이션으로 이동합니다.

2. **Docker Desktop**을 선택하여 Docker를 시작합니다.

    Docker Subscription Service Agreement가 표시됩니다.

3. 계속하려면 **Accept**를 선택합니다. 약관에 동의하면 Docker Desktop이 시작됩니다.

    약관에 동의하지 않으면 Docker Desktop이 실행되지 않습니다. 나중에 Docker Desktop을 열어 약관에 동의할 수도 있습니다.

    자세한 내용은 [Docker Desktop Subscription Service Agreement](https://www.docker.com/legal/docker-subscription-service-agreement)를 참고하세요. [FAQ](https://www.docker.com/pricing/faq)도 읽어 보는 것이 좋습니다.

또는 터미널을 열고 다음을 실행합니다.

```console
$ systemctl --user start docker-desktop
```

Docker Desktop이 시작되면 Docker CLI가 대상으로 사용할 수 있는 전용 [컨텍스트](../../../../engine/manage-resources/contexts.md)를 만들고 이를 현재 사용 중인 컨텍스트로 설정합니다. 이는 Linux 호스트에서 기본 컨텍스트를 사용하며 실행 중일 수 있는 로컬 Docker Engine과의 충돌을 피하기 위한 것입니다. 종료할 때 Docker Desktop은 현재 컨텍스트를 이전 컨텍스트로 재설정합니다.

Docker Desktop 설치 프로그램은 호스트의 Docker Compose와 Docker CLI 바이너리를 업데이트합니다. Docker Compose V2를 설치하며, 사용자는 Settings 패널에서 이를 docker-compose로 연결할지 선택할 수 있습니다. Docker Desktop은 클라우드 통합 기능이 포함된 새 Docker CLI 바이너리를 `/usr/local/bin/com.docker.cli`에 설치하고, `/usr/local/bin`에 클래식 Docker CLI에 대한 심볼릭 링크를 만듭니다.

Docker Desktop을 성공적으로 설치한 후에는 다음 명령을 실행하여 이러한 바이너리의 버전을 확인할 수 있습니다.

```console
$ docker compose version
Docker Compose version v2.39.4

$ docker --version
Docker version 28.4.0, build d8eb465

$ docker version
Client:
 Version:           28.4.0
 API version:       1.51
 Go version:        go1.24.7
<...>
```

로그인할 때 Docker Desktop이 시작되도록 하려면 Docker 메뉴에서 **Settings** > **General** > **Start Docker Desktop when you sign in to your computer**를 선택합니다.

또는 터미널을 열고 다음을 실행합니다.

```console
$ systemctl --user enable docker-desktop
```

Docker Desktop을 중지하려면 Docker 메뉴 아이콘을 선택하여 Docker 메뉴를 열고 **Quit Docker Desktop**을 선택합니다.

또는 터미널을 열고 다음을 실행합니다.

```console
$ systemctl --user stop docker-desktop
```

!!! tip "Tip"

    컨테이너에 Red Hat 구독 데이터를 연결하려면 [Red Hat 검증 솔루션](https://access.redhat.com/solutions/5870841)을 참고하세요.

    예를 들면 다음과 같습니다.

    ```console
    $ docker run --rm -it -v "/etc/pki/entitlement:/etc/pki/entitlement" -v "/etc/rhsm:/etc/rhsm-host" -v "/etc/yum.repos.d/redhat.repo:/etc/yum.repos.d/redhat.repo" registry.access.redhat.com/ubi9
    ```

## Docker Desktop 업그레이드하기

Docker Desktop의 새 버전이 릴리스되면 Docker UI에 알림이 표시됩니다.
Docker Desktop을 업그레이드할 때마다 먼저 이전 버전을 제거한 다음 새 패키지를 다운로드해야 합니다. 다음을 실행합니다.

```console
$ sudo dnf remove docker-desktop
$ sudo dnf install ./docker-desktop-<arch>-rhel.rpm
```

## 다음 단계

- [Docker의 구독](https://www.docker.com/pricing?ref=Docs&refAction=DocsDesktopRhelInstall)을 검토하여 Docker가 무엇을 제공하는지 알아보세요.
- [Docker 시작하기](https://docs.docker.com/learn/paths/get-started-with-docker-containers/)에서 이미지를 빌드하고 컨테이너화된 애플리케이션으로 실행하는 방법을 알아보세요.
- [Docker Desktop](../../../use-desktop/index.md)과 모든 기능을 살펴보세요.
- [문제 해결](../../../troubleshoot-and-support/troubleshoot/index.md)에서는 일반적인 문제, 해결 방법, 진단을 실행하고 제출하는 방법, 이슈를 제출하는 방법을 설명합니다.
- [FAQ](../../../troubleshoot-and-support/faqs/general.md)에서는 자주 묻는 질문에 대한 답변을 제공합니다.
- [릴리스 노트](https://docs.docker.com/desktop/release-notes/)에는 Docker Desktop 릴리스와 관련된 구성 요소 업데이트, 새로운 기능, 개선 사항이 나열되어 있습니다.
- [데이터 백업 및 복원](../../../settings-and-maintenance/backup-and-restore.md)에서는 Docker와 관련된 데이터를
    백업하고 복원하는 방법을 안내합니다.
