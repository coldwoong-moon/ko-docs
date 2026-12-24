<!-- 원문: https://docs.docker.com/engine/install/binaries/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 바이너리로 Docker Engine 설치하기

!!! important "Important"

    이 페이지에는 바이너리를 사용해 Docker를 설치하는 방법에 대한 정보가 있습니다. 이 안내는 주로 테스트 목적에 적합합니다. 바이너리에는 자동 보안 업데이트가 없으므로 프로덕션 환경에서 바이너리로 Docker를 설치하는 것은 권장하지 않습니다. 이 페이지에서 설명하는 Linux 바이너리는 정적으로 링크되어 있으므로, 빌드 시점 의존성의 취약점이 Linux 배포판의 보안 업데이트로 자동 패치되지 않습니다.

    또한 새 Docker 릴리스가 나올 때마다 설치된 버전을 (수동으로) 업데이트해야 하므로, 패키지 관리자나 Docker Desktop으로 설치한 Docker 패키지에 비해 바이너리를 업데이트하는 일이 조금 더 번거롭습니다.

    그리고 정적 바이너리에는 동적 패키지가 제공하는 기능이 모두 들어 있지 않을 수 있습니다.

    Windows와 Mac에서는 대신 [Docker Desktop](https://docs.docker.com/desktop/)을 설치하는 것이 좋습니다. Linux에서는 사용하는 배포판에 해당하는 안내를 따르는 것이 좋습니다.

Docker를 시험해 보거나 테스트 환경에서 사용하고 싶지만 지원되는 플랫폼이 아니라면 정적 바이너리로 설치해 볼 수 있습니다. 가능하면 운영 체제용으로 빌드된 패키지를 사용하고, 운영 체제의 패키지 관리 시스템으로 Docker 설치와 업그레이드를 관리해야 합니다.

Docker 데몬 바이너리의 정적 바이너리는 Linux(`dockerd`)와 Windows(`dockerd.exe`)에서만 사용할 수 있습니다. Docker 클라이언트의 정적 바이너리는 Linux, Windows, macOS에서 사용할 수 있습니다(`docker`).

이 주제에서는 Linux, Windows, macOS에서 바이너리로 설치하는 방법을 다룹니다.

- [Linux에 데몬과 클라이언트 바이너리 설치하기](#install-daemon-and-client-binaries-on-linux)
- [macOS에 클라이언트 바이너리 설치하기](#install-client-binaries-on-macos)
- [Windows에 서버와 클라이언트 바이너리 설치하기](#install-server-and-client-binaries-on-windows)

## Linux에 데몬과 클라이언트 바이너리 설치하기

### 사전 요구 사항

바이너리로 Docker를 설치하기 전에 호스트 머신이 다음 전제 조건을 충족하는지 확인하세요.

- 64비트 설치
- 버전 3.10 이상의 Linux 커널. 사용하는 플랫폼에서 제공되는 최신 버전의 커널을 권장합니다.
- `iptables` 버전 1.4 이상
- `git` 버전 1.7 이상
- `ps` 실행 파일. 보통 `procps`나 비슷한 패키지가 제공합니다.
- [XZ Utils](https://tukaani.org/xz/) 4.9 이상
- [제대로 마운트된](https://github.com/tianon/cgroupfs-mount/blob/master/cgroupfs-mount) `cgroupfs` 계층 구조. 모든 것을 포괄하는 단일 `cgroup` 마운트 지점으로는 충분하지 않습니다. Github 이슈 [#2683](https://github.com/moby/moby/issues/2683), [#3485](https://github.com/moby/moby/issues/3485), [#4568](https://github.com/moby/moby/issues/4568)을 참고하세요.

#### 환경을 최대한 안전하게 보호하기

##### OS 고려 사항

가능하면 SELinux나 AppArmor를 활성화하세요.

사용하는 Linux 배포판이 AppArmor나 SELinux 가운데 하나를 지원한다면 이를 사용하는 것이 좋습니다. 보안을 강화하고 특정 유형의 악용을 차단하는 데 도움이 됩니다. AppArmor나 SELinux를 활성화하고 구성하는 방법은 사용하는 Linux 배포판의 문서를 확인하세요.

> **보안 경고**
>
> 두 보안 메커니즘 가운데 하나라도 활성화되어 있다면 Docker나 컨테이너를 실행하기 위한 우회 방법으로 비활성화하지 마세요. 대신 올바르게 구성해 문제를 해결하세요.

##### Docker 데몬 고려 사항

- 가능하면 `seccomp` 보안 프로필을 활성화하세요. [Docker에서 `seccomp` 활성화하기](../security/seccomp.md)를 참고하세요.

- 가능하면 사용자 네임스페이스를 활성화하세요. [데몬 사용자 네임스페이스 옵션](https://docs.docker.com/reference/cli/dockerd/#daemon-user-namespace-options)을 참고하세요.

### 정적 바이너리 설치하기

1. 정적 바이너리 아카이브를 내려받습니다. [https://download.docker.com/linux/static/stable/](https://download.docker.com/linux/static/stable/)로 이동해 하드웨어 플랫폼을 선택하고, 설치할 Docker Engine 버전에 해당하는 `.tgz` 파일을 내려받습니다.

2. `tar` 유틸리티로 아카이브를 풉니다. `dockerd`와 `docker` 바이너리가 추출됩니다.

    ```console
    $ tar xzvf /path/to/<FILE>.tar.gz
    ```

3. **선택 사항**: 바이너리를 `/usr/bin/`처럼 실행 파일 경로에 있는 디렉터리로 옮깁니다. 이 단계를 건너뛰면 `docker`나 `dockerd` 명령을 호출할 때 실행 파일의 경로를 지정해야 합니다.

    ```console
    $ sudo cp docker/* /usr/bin/
    ```

4. Docker 데몬을 시작합니다.

    ```console
    $ sudo dockerd &
    ```

    추가 옵션으로 데몬을 시작해야 한다면 위 명령을 알맞게 수정하거나, `/etc/docker/daemon.json` 파일을 만들고 편집해 사용자 지정 구성 옵션을 추가하세요.

5. `hello-world` 이미지를 실행해 Docker가 올바르게 설치되었는지 확인합니다.

    ```console
    $ sudo docker run hello-world
    ```

    이 명령은 테스트 이미지를 내려받아 컨테이너에서 실행합니다. 컨테이너가 실행되면 메시지를 출력하고 종료합니다.

이제 Docker Engine을 성공적으로 설치하고 시작했습니다.

!!! tip "Tip"

    root 없이 실행하려고 할 때 오류가 발생하나요?

    `docker` 사용자 그룹은 있지만 사용자가 없으므로 Docker 명령을 실행하려면 `sudo`를 사용해야 합니다. 권한이 없는 사용자가 Docker 명령을 실행할 수 있게 하고 그 밖의 선택적 구성 단계를 진행하려면 [Linux 설치 후 단계](linux-postinstall.md)로 계속하세요.

## macOS에 클라이언트 바이너리 설치하기

!!! note "Note"

    다음 안내는 주로 테스트 목적에 적합합니다. macOS 바이너리에는 Docker 클라이언트만 들어 있습니다. 컨테이너를 실행하는 데 필요한 `dockerd` 데몬은 들어 있지 않습니다. 따라서 대신 [Docker Desktop](https://docs.docker.com/desktop/)을 설치하는 것이 좋습니다.

Mac용 바이너리에는 다음 항목도 들어 있지 않습니다.

- 런타임 환경. 가상 머신이나 원격 Linux 머신에 동작하는 엔진을 설정해야 합니다.
- `buildx`와 `docker compose` 같은 Docker 구성 요소.

클라이언트 바이너리를 설치하려면 다음 단계를 수행합니다.

1. 정적 바이너리 아카이브를 내려받습니다. [https://download.docker.com/mac/static/stable/](https://download.docker.com/mac/static/stable/)로 이동해 `x86_64`(Intel 칩 Mac) 또는 `aarch64`(Apple silicon Mac)를 선택한 다음, 설치할 Docker Engine 버전에 해당하는 `.tgz` 파일을 내려받습니다.

2. `tar` 유틸리티로 아카이브를 풉니다. `docker` 바이너리가 추출됩니다.

    ```console
    $ tar xzvf /path/to/<FILE>.tar.gz
    ```

3. 실행할 수 있도록 확장 속성을 지웁니다.

    ```console
    $ sudo xattr -rc docker
    ```

    이제 다음 명령을 실행하면 Docker CLI 사용 안내를 볼 수 있습니다.

    ```console
    $ docker/docker
    ```

4. **선택 사항**: 바이너리를 `/usr/local/bin/`처럼 실행 파일 경로에 있는 디렉터리로 옮깁니다. 이 단계를 건너뛰면 `docker`나 `dockerd` 명령을 호출할 때 실행 파일의 경로를 지정해야 합니다.

    ```console
    $ sudo cp docker/docker /usr/local/bin/
    ```

5. `hello-world` 이미지를 실행해 Docker가 올바르게 설치되었는지 확인합니다. `<hostname>` 값은 Docker 데몬을 실행하고 클라이언트가 접근할 수 있는 호스트 이름이나 IP 주소입니다.

    ```console
    $ sudo docker -H <hostname> run hello-world
    ```

    이 명령은 테스트 이미지를 내려받아 컨테이너에서 실행합니다. 컨테이너가 실행되면 메시지를 출력하고 종료합니다.

## Windows에 서버와 클라이언트 바이너리 설치하기

!!! note "Note"

    다음 절에서는 Windows 컨테이너만 실행할 수 있는 Windows Server에 Docker 데몬을 설치하는 방법을 설명합니다. Windows Server에 Docker 데몬을 설치하면 데몬에 `buildx`와 `compose` 같은 Docker 구성 요소가 들어 있지 않습니다. Windows 10이나 11을 실행한다면 대신 [Docker Desktop](https://docs.docker.com/desktop/)을 설치하는 것이 좋습니다.

Windows용 바이너리 패키지에는 `dockerd.exe`와 `docker.exe`가 모두 들어 있습니다. Windows에서 이 바이너리는 네이티브 Windows 컨테이너를 실행하는 기능만 제공합니다(Linux 컨테이너는 실행할 수 없음).

서버와 클라이언트 바이너리를 설치하려면 다음 단계를 수행합니다.

1. 정적 바이너리 아카이브를 내려받습니다. [https://download.docker.com/win/static/stable/x86_64](https://download.docker.com/win/static/stable/x86_64)로 이동해 목록에서 최신 버전을 선택합니다.

2. 다음 PowerShell 명령을 실행해 아카이브를 프로그램 파일 디렉터리에 설치하고 풉니다.

    ```powershell
    PS C:\> Expand-Archive /path/to/<FILE>.zip -DestinationPath $Env:ProgramFiles
    ```

3. 서비스를 등록하고 Docker Engine을 시작합니다.

    ```powershell
    PS C:\> &$Env:ProgramFiles\Docker\dockerd --register-service
    PS C:\> Start-Service docker
    ```

4. `hello-world` 이미지를 실행해 Docker가 올바르게 설치되었는지 확인합니다.

    ```powershell
    PS C:\> &$Env:ProgramFiles\Docker\docker run hello-world:nanoserver
    ```

    이 명령은 테스트 이미지를 내려받아 컨테이너에서 실행합니다. 컨테이너가 실행되면 메시지를 출력하고 종료합니다.

## 정적 바이너리 업그레이드하기

수동으로 설치한 Docker Engine을 업그레이드하려면 먼저 로컬에서 실행 중인 `dockerd`나 `dockerd.exe` 프로세스를 모두 중지한 다음, 일반 설치 단계에 따라 기존 버전 위에 새 버전을 설치합니다.

## 다음 단계

- [Linux 설치 후 단계](linux-postinstall.md)로 계속합니다.
