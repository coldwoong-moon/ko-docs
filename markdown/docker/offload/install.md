<!-- 원문: https://docs.docker.com/offload/install/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop 없이 Docker Offload 설치하기

**구독:** Docker Sandboxes

Docker Offload는 Docker CLI 플러그인인 `docker-offload`입니다. Docker Desktop에는 이 플러그인이 포함되어 있습니다. Linux 서버나 CI 러너처럼 Docker Desktop이 없는 호스트에서는 패키지, macOS의 Homebrew 또는 정적 아카이브를 사용해 플러그인을 설치하세요.

## 지원되는 플랫폼

다음 배포판의 `amd64`와 `arm64`용 패키지가 빌드됩니다.

- Debian 12 및 13
- Ubuntu 22.04, 24.04, 26.04 및 26.10
- AlmaLinux 8, 9 및 10
- CentOS Stream 9 및 10
- Fedora 43, 44 및 45
- Oracle Linux 8, 9 및 10
- RHEL 8, 9 및 10
- Rocky Linux 8, 9 및 10

정적 아카이브는 `amd64`와 `arm64` 기반의 macOS, Linux, Windows용으로 제공됩니다.

## 사전 요구 사항

- Docker CLI. Debian, Ubuntu, Fedora, RHEL 단계에서는 플러그인과 함께 설치합니다. 컨테이너는 클라우드 샌드박스에서 실행되므로 호스트에 Docker Engine이 필요하지 않습니다.
- Docker 계정.
- Docker Sandboxes 구독. 구독하려면 [가입 및 결제](../sandboxes-web/signup.md)를 참고하세요.

## 플러그인 설치하기

=== "Debian and Ubuntu"

    1. Docker의 `apt` 저장소를 설정합니다. 사용 중인 배포판의 저장소 단계를 따른 다음 여기로 돌아오세요.

        - [Ubuntu](../engine/install/ubuntu.md#install-using-the-repository)
        - [Debian](../engine/install/debian.md#install-using-the-repository)

    2. Docker CLI와 Docker Offload 플러그인을 설치합니다.

        ```console
        $ sudo apt-get update
        $ sudo apt-get install docker-ce-cli docker-offload-plugin
        ```

=== "Fedora and RHEL"

    1. Docker의 `rpm` 저장소를 설정합니다. 사용 중인 배포판의 저장소 단계를 따른 다음 여기로 돌아오세요.

        - [Fedora](../engine/install/fedora.md#set-up-the-repository)
        - [RHEL](../engine/install/rhel.md#set-up-the-repository)

    2. Docker CLI와 Docker Offload 플러그인을 설치합니다.

        ```console
        $ sudo dnf install docker-ce-cli docker-offload-plugin
        ```

        저장소에서 처음 설치할 때 `dnf`가 Docker의 GPG 키를 수락할지 묻습니다.

=== "macOS (Homebrew)"

    Docker의 Homebrew tap에서 Docker Offload 플러그인을 설치하세요.

    ```console
    $ brew install docker/tap/offload
    ```

    cask는 플러그인을 `~/.docker/cli-plugins`에 링크합니다. Docker Desktop이나 수동 설치 등으로 플러그인이 이미 있는 경우, 기존 플러그인이 더 오래되었으면 cask가 교체합니다. 기존 플러그인이 더 최신이면 설치가 중단됩니다. `~/.docker/cli-plugins/docker-offload`를 삭제한 다음 다시 설치하세요.

    !!! note "Note"

        `DOCKER_CONFIG`가 설정되어 있으면 Docker는 `~/.docker/cli-plugins`를 찾아보지 않습니다.
        `brew info --cask offload`를 실행하고 주의 사항(caveats)에 따라 플러그인을 `$DOCKER_CONFIG/cli-plugins`에 링크하세요.

    !!! note "Note"

        Docker Desktop에는 자체 플러그인 사본이 포함되어 있습니다. Docker Desktop이 설치되어 있고 사용자의 플러그인이 Docker Desktop에 포함된 것보다 오래되었다면, Docker Desktop이 사용자의 플러그인을 자체 사본으로 교체합니다. 사용자의 플러그인이 더 최신이면 Docker Desktop은 그대로 둡니다.

=== "macOS archive"

    1. 아카이브와 체크섬 파일을 다운로드한 다음 체크섬을 확인합니다.

        ```console
        $ VERSION=0.8.0
        $ ARCH=aarch64
        $ BASE=https://download.docker.com/mac/static/stable/$ARCH/offload
        $ curl -fsSLO $BASE/docker-offload-plugin_$VERSION.tgz
        $ curl -fsSLO $BASE/docker-offload-plugin_$VERSION.tgz.sha256
        $ shasum -a 256 -c docker-offload-plugin_$VERSION.tgz.sha256
        ```

        Intel 칩이 탑재된 Mac에서는 `ARCH=x86_64`로 설정하세요.

    2. 아카이브의 압축을 풀고 플러그인을 Docker CLI 플러그인 디렉터리에 복사합니다.

        ```console
        $ tar -xzf docker-offload-plugin_$VERSION.tgz
        $ mkdir -p ~/.docker/cli-plugins
        $ cp cli-plugins/docker-offload ~/.docker/cli-plugins/
        $ chmod +x ~/.docker/cli-plugins/docker-offload
        ```

        `DOCKER_CONFIG`가 설정되어 있으면 `~/.docker` 대신 해당 디렉터리 안의 `cli-plugins`를 사용하세요.

    !!! note "Note"

        Docker Desktop에는 자체 플러그인 사본이 포함되어 있습니다. Docker Desktop이 설치되어 있고 사용자의 플러그인이 Docker Desktop에 포함된 것보다 오래되었다면, Docker Desktop이 사용자의 플러그인을 자체 사본으로 교체합니다. 사용자의 플러그인이 더 최신이면 Docker Desktop은 그대로 둡니다.

=== "Linux archive"

    1. 아카이브와 체크섬 파일을 다운로드한 다음 체크섬을 확인합니다.

        ```console
        $ VERSION=0.8.0
        $ ARCH=$(uname -m)
        $ BASE=https://download.docker.com/linux/static/stable/$ARCH/offload
        $ curl -fsSLO $BASE/docker-offload-plugin_$VERSION.tgz
        $ curl -fsSLO $BASE/docker-offload-plugin_$VERSION.tgz.sha256
        $ sha256sum -c docker-offload-plugin_$VERSION.tgz.sha256
        ```

        `uname -m`은 `x86_64` 또는 `aarch64`를 출력하며, 이는 다운로드 경로와 일치합니다.

    2. 아카이브의 압축을 풀고 플러그인을 Docker CLI 플러그인 디렉터리에 복사합니다.

        ```console
        $ tar -xzf docker-offload-plugin_$VERSION.tgz
        $ mkdir -p ~/.docker/cli-plugins
        $ cp cli-plugins/docker-offload ~/.docker/cli-plugins/
        $ chmod +x ~/.docker/cli-plugins/docker-offload
        ```

        `DOCKER_CONFIG`가 설정되어 있으면 `~/.docker` 대신 해당 디렉터리 안의 `cli-plugins`를 사용하세요.

=== "Windows archive"

    1. 아카이브와 체크섬 파일을 다운로드한 다음 아카이브의 해시를 출력합니다.

        ```powershell
        $Version = "0.8.0"
        $Arch = "x86_64"
        $Base = "https://download.docker.com/win/static/stable/$Arch/offload"
        $File = "docker-offload-plugin_$Version.zip"
        Invoke-WebRequest "$Base/$File" -OutFile $File
        Invoke-WebRequest "$Base/$File.sha256" -OutFile "$File.sha256"
        (Get-FileHash $File -Algorithm SHA256).Hash
        ```

        Arm 기반 PC에서는 `$Arch = "aarch64"`로 설정하세요. 출력된 해시를 `.sha256` 파일의 해시와 비교하세요.

    2. 아카이브의 압축을 풀고 `cli-plugins\docker-offload.exe`를 다음 디렉터리 중 하나에 복사합니다.

        - 현재 사용자용: `%USERPROFILE%\.docker\cli-plugins\`. `DOCKER_CONFIG`가 설정되어 있으면 해당 디렉터리 안의 `cli-plugins`를 사용하세요.
        - 모든 사용자용: `%ProgramFiles%\Docker\cli-plugins\`.

## 설치 확인하기

```console
$ docker offload version
```

Docker가 `offload` 명령을 인식하지 못하면 플러그인이 Docker CLI 플러그인 디렉터리에 있는지, 그리고 macOS와 Linux에서는 실행 가능한지 확인하세요.

## 샌드박스 만들기

Docker Offload는 인증에 Docker 계정을 사용합니다. `docker login`으로 로그인한 다음 샌드박스를 만드세요.

```console
$ docker login
$ docker offload create
```

계속하려면 [빠른 시작](quickstart.md#step-1-create-a-cloud-sandbox)을 참고하세요.

## 플러그인 업데이트 또는 제거하기

패키지로 플러그인을 설치했다면 `apt-get upgrade` 또는 `dnf upgrade`가 다른 패키지와 함께 플러그인을 업데이트합니다. 제거하려면 다음과 같이 하세요.

```console
$ sudo apt-get remove docker-offload-plugin
$ sudo dnf remove docker-offload-plugin
```

사용 중인 패키지 관리자에 맞는 명령을 사용하세요.

Homebrew로 플러그인을 설치했다면 다음과 같이 업데이트하세요.

```console
$ brew upgrade --cask offload
```

제거하려면 다음과 같이 하세요.

```console
$ brew uninstall --cask offload
```

아카이브로 설치했다면 새 버전의 `cli-plugins/docker-offload`를 설치된 파일 위에 복사해 업데이트하세요. 제거하려면 설치한 `cli-plugins` 디렉터리에서 해당 파일을 삭제하세요.
