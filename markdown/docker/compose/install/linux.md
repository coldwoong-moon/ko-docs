<!-- 원문: https://docs.docker.com/compose/install/linux/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Compose 플러그인 설치하기

이 페이지에서는 Linux에서 명령줄로 Docker Compose 플러그인을 설치하는 방법을 안내합니다.

Linux에 Docker Compose 플러그인을 설치하려면 다음 가운데 하나를 선택합니다.

- [Linux 시스템에 Docker의 저장소를 설정합니다](#install-using-the-repository).
- [수동으로 설치합니다](#install-the-plugin-manually).

!!! note "Note"

    이 안내는 Docker Engine과 Docker CLI가 이미 설치되어 있고 이제 Docker Compose 플러그인을 설치하려 한다고 가정합니다.

## 저장소를 사용해 설치하기

1. 저장소를 설정합니다. 배포판별 안내는 다음에서 찾을 수 있습니다.

    [Ubuntu](../../engine/install/ubuntu.md#install-using-the-repository) |
    [CentOS](../../engine/install/centos.md#set-up-the-repository) |
    [Debian](../../engine/install/debian.md#install-using-the-repository) |
    [Raspberry Pi OS](../../engine/install/raspberry-pi-os.md#install-using-the-repository) |
    [Fedora](../../engine/install/fedora.md#set-up-the-repository) |
    [RHEL](../../engine/install/rhel.md#set-up-the-repository) |
    [AlmaLinux](../../engine/install/almalinux.md#set-up-the-repository) |
    [Oracle Linux](../../engine/install/oraclelinux.md#set-up-the-repository) |
    [Rocky Linux](../../engine/install/rockylinux.md#set-up-the-repository).

2. 패키지 색인을 업데이트하고 Docker Compose의 최신 버전을 설치합니다.

    * Ubuntu와 Debian에서는 다음을 실행합니다.

        ```console
        $ sudo apt-get update
        $ sudo apt-get install docker-compose-plugin
        ```

    * RPM 기반 배포판에서는 다음을 실행합니다.

        ```console
        $ sudo yum update
        $ sudo yum install docker-compose-plugin
        ```

3. 버전을 확인해 Docker Compose가 올바르게 설치되었는지 확인합니다.

    ```console
    $ docker compose version
    ```

### Docker Compose 업데이트하기

Docker Compose 플러그인을 업데이트하려면 다음 명령을 실행합니다.

* Ubuntu와 Debian에서는 다음을 실행합니다.

    ```console
    $ sudo apt-get update
    $ sudo apt-get install docker-compose-plugin
    ```

* RPM 기반 배포판에서는 다음을 실행합니다.

    ```console
    $ sudo yum update
    $ sudo yum install docker-compose-plugin
    ```

## 플러그인 수동으로 설치하기

!!! warning "Warning"

    수동 설치는 자동으로 업데이트되지 않습니다. 유지 관리를 쉽게 하려면 Docker 저장소 방법을 사용하세요.

1. Docker Compose CLI 플러그인을 내려받아 설치하려면 다음을 실행합니다.

    ```console
    $ DOCKER_CONFIG=${DOCKER_CONFIG:-$HOME/.docker}
    $ mkdir -p $DOCKER_CONFIG/cli-plugins
    $ curl -SL https://github.com/docker/compose/releases/download/v5.6.0/docker-compose-linux-x86_64 -o $DOCKER_CONFIG/cli-plugins/docker-compose
    ```

    이 명령은 현재 사용자를 위해 `$HOME` 디렉터리 아래에 Docker Compose의 최신 릴리스를 내려받아 설치합니다.

    설치 대상을 바꾸려면 다음과 같이 합니다.

    - 시스템의 *모든 사용자*를 위해 Docker Compose를 설치하려면 `~/.docker/cli-plugins`를 `/usr/local/lib/docker/cli-plugins`로 바꿉니다.
    - 다른 버전의 Compose를 설치하려면 `v5.6.0`을 사용하려는 Compose 버전으로 바꿉니다.
    - 다른 아키텍처용으로 설치하려면 `x86_64`를 [원하는 아키텍처](https://github.com/docker/compose/releases)로 바꿉니다.

2. 바이너리에 실행 권한을 적용합니다.

    ```console
    $ chmod +x $DOCKER_CONFIG/cli-plugins/docker-compose
    ```

    또는 모든 사용자를 위해 Compose를 설치하기로 했다면 다음과 같이 합니다.

    ```console
    $ sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-compose
    ```

3. 설치를 테스트합니다.

    ```console
    $ docker compose version
    ```

## 다음 단계

- [Compose의 동작 방식 이해하기](../intro/compose-application-model.md)
- [빠른 시작 가이드 따라 하기](../gettingstarted.md)
