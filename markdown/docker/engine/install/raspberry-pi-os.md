<!-- 원문: https://docs.docker.com/engine/install/raspberry-pi-os/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Raspberry Pi OS(32비트 / armhf)에 Docker Engine 설치하기

!!! warning "Warning"

    **Raspberry Pi OS 32비트(armhf) 지원 중단**

    Docker Engine v28은 Raspberry Pi OS 32비트(armhf)를 지원하는 마지막 메이저 버전입니다. Docker Engine v29부터는 새 메이저 버전이 Raspberry Pi OS 32비트(armhf)용 패키지를 더 이상 제공하지 않습니다.

    **마이그레이션 옵션**

    - **64비트 ARM:** Debian `arm64` 패키지를 설치하세요(완전히 지원됨). [Debian 설치 안내](debian.md)를 참고하세요.
    - **32비트 ARM(v7):** Debian `armhf` 패키지를 설치하세요(ARMv7 CPU 대상).

    **참고:** ARMv6 아키텍처 기반의 구형 기기는 공식 패키지에서 더 이상 지원하지 않습니다. 해당 기기는 다음과 같습니다.

    - Raspberry Pi 1(모델 A/B/A+/B+)
    - Raspberry Pi Zero와 Zero W

Raspberry Pi OS에서 Docker Engine을 시작하려면 [전제 조건을 충족](#prerequisites)하는지 확인한 다음 [설치 단계](#installation-methods)를 따르세요.

!!! important "Important"

    이 설치 안내는 Raspberry Pi OS의 32비트(armhf) 버전을 대상으로 합니다. 64비트(arm64) 버전을 사용한다면 [Debian](debian.md) 안내를 따르세요.

## 사전 요구 사항

### 방화벽 제한 사항

!!! warning "Warning"

    Docker를 설치하기 전에 다음 보안 영향과 방화벽 비호환성을 고려하세요.

- ufw나 firewalld로 방화벽 설정을 관리한다면, Docker를 사용해 컨테이너 포트를 노출할 때 이 포트가 방화벽 규칙을 우회한다는 점에 유의하세요. 자세한 내용은 [Docker와 ufw](../network/packet-filtering-firewalls.md#docker-and-ufw)를 참고하세요.
- Docker는 `iptables-nft`와 `iptables-legacy`하고만 호환됩니다. `nft`로 만든 방화벽 규칙은 Docker가 설치된 시스템에서 지원되지 않습니다. 사용하는 모든 방화벽 규칙 집합을 `iptables`나 `ip6tables`로 만들고 `DOCKER-USER` 체인에 추가하세요. [패킷 필터링과 방화벽](../network/packet-filtering-firewalls.md)을 참고하세요.

### OS 요구 사항

Docker Engine을 설치하려면 다음 OS 버전 가운데 하나가 필요합니다.

- 32비트 Raspberry Pi OS Bookworm 12(stable)
- 32비트 Raspberry Pi OS Bullseye 11(oldstable)

!!! warning "Warning"

    Docker Engine v28은 Raspberry Pi OS 32비트(armhf)를 지원하는 마지막 메이저 버전입니다. v29부터는 32비트 Raspberry Pi OS용 새 패키지가 제공되지 않습니다.

    마이그레이션 옵션은 다음과 같습니다.

    - 64비트 ARM: Debian `arm64` 패키지를 사용하세요. [Debian 설치 안내](debian.md)를 참고하세요.
    - 32비트 ARM(v7): Debian `armhf` 패키지를 사용하세요(ARMv7 CPU 대상).

    참고: ARMv6 기반 기기(Raspberry Pi 1 모델과 Raspberry Pi Zero/Zero W)는 공식 패키지에서 지원하지 않습니다.

### 이전 버전 제거하기

Docker Engine을 설치하기 전에 충돌하는 패키지를 모두 제거해야 합니다.

Linux 배포판이 비공식 Docker 패키지를 제공할 수 있으며, 이는 Docker가 제공하는 공식 패키지와 충돌할 수 있습니다. Docker Engine의 공식 버전을 설치하기 전에 이런 패키지를 제거해야 합니다.

제거해야 할 비공식 패키지는 다음과 같습니다.

- `docker.io`
- `docker-compose`
- `docker-doc`
- `podman-docker`

또한 Docker Engine은 `containerd`와 `runc`에 의존합니다. Docker Engine은 이 의존성을 `containerd.io`라는 하나의 번들로 묶습니다. 이전에 `containerd`나 `runc`를 설치했다면 Docker Engine에 번들로 포함된 버전과 충돌하지 않도록 제거하세요.

충돌하는 패키지를 모두 제거하려면 다음 명령을 실행합니다.

```console
$ for pkg in docker.io docker-doc docker-compose podman-docker containerd runc; do sudo apt-get remove $pkg; done
```

`apt-get`이 이 패키지들이 하나도 설치되어 있지 않다고 보고할 수도 있습니다.

Docker를 제거해도 `/var/lib/docker/`에 저장된 이미지, 컨테이너, 볼륨, 네트워크는 자동으로 제거되지 않습니다. 깨끗하게 새로 설치하고 기존 데이터를 정리하려면 [Docker Engine 제거하기](#uninstall-docker-engine) 절을 읽어 보세요.

## 설치 방법

필요에 따라 여러 방법으로 Docker Engine을 설치할 수 있습니다.

- Docker Engine은 [Linux용 Docker Desktop](https://docs.docker.com/desktop/setup/install/linux/)에 함께 들어 있습니다. 가장 쉽고 빠르게 시작하는 방법입니다.

- [Docker의 `apt` 저장소](#install-using-the-repository)를 설정하고 그 저장소에서 Docker Engine을 설치합니다.

- [수동으로 설치](#install-from-a-package)하고 업그레이드도 수동으로 관리합니다.

- [편의 스크립트](#install-using-the-convenience-script)를 사용합니다. 테스트 환경과 개발 환경에만 권장됩니다.

Apache License, Version 2.0. 전체 라이선스는 [LICENSE](https://github.com/moby/moby/blob/master/LICENSE)를 참고하세요.

### `apt` 저장소를 사용해 설치하기 {#install-using-the-repository}

새 호스트 머신에 Docker Engine을 처음 설치하기 전에 Docker `apt` 저장소를 설정해야 합니다. 그다음에는 저장소에서 Docker를 설치하고 업데이트할 수 있습니다.

1. Docker의 `apt` 저장소를 설정합니다.

    ```bash
    # Add Docker's official GPG key:
    sudo apt-get update
    sudo apt-get install ca-certificates curl
    sudo install -m 0755 -d /etc/apt/keyrings
    sudo curl -fsSL https://download.docker.com/linux/raspbian/gpg -o /etc/apt/keyrings/docker.asc
    sudo chmod a+r /etc/apt/keyrings/docker.asc

    # Add the repository to Apt sources:
    echo \
      "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/raspbian \
      $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
      sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
    sudo apt-get update
    ```

2. Docker 패키지를 설치합니다.

    === "Latest"

        최신 버전을 설치하려면 다음을 실행합니다.

        ```console
        $ sudo apt-get install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
        ```

    === "Specific version"

        Docker Engine의 특정 버전을 설치하려면 먼저 저장소에서 사용 가능한 버전을 나열합니다.

        ```console
        # List the available versions:
        $ apt-cache madison docker-ce | awk '{ print $3 }'

        5:29.10.2-1~raspbian.12~bookworm
        5:29.10.1-1~raspbian.12~bookworm
        ...
        ```

        원하는 버전을 선택해 설치합니다.

        ```console
        $ VERSION_STRING=5:29.10.2-1~raspbian.12~bookworm
        $ sudo apt-get install docker-ce=$VERSION_STRING docker-ce-cli=$VERSION_STRING containerd.io docker-buildx-plugin docker-compose-plugin
        ```

    !!! note "Note"

        설치한 뒤 Docker가 실행 중인지 확인합니다.

        ```console
        $ sudo systemctl status docker
        ```

        Docker가 실행 중이 아니면 수동으로 시작합니다.

        ```console
        $ sudo systemctl start docker
        ```

3. `hello-world` 이미지를 실행해 설치가 성공했는지 확인합니다.

    ```console
    $ sudo docker run hello-world
    ```

    이 명령은 테스트 이미지를 내려받아 컨테이너에서 실행합니다. 컨테이너가 실행되면 확인 메시지를 출력하고 종료합니다.

이제 Docker Engine을 성공적으로 설치하고 시작했습니다.

!!! tip "Tip"

    root 없이 실행하려고 할 때 오류가 발생하나요?

    `docker` 사용자 그룹은 있지만 사용자가 없으므로 Docker 명령을 실행하려면 `sudo`를 사용해야 합니다. 권한이 없는 사용자가 Docker 명령을 실행할 수 있게 하고 그 밖의 선택적 구성 단계를 진행하려면 [Linux 설치 후 단계](linux-postinstall.md)로 계속하세요.

#### Docker Engine 업그레이드하기

Docker Engine을 업그레이드하려면 [설치 안내](#install-using-the-repository)의 2단계를 따르고 설치할 새 버전을 선택합니다.

### 패키지로 설치하기

Docker의 `apt` 저장소를 사용해 Docker Engine을 설치할 수 없다면 해당 릴리스의 `deb` 파일을 내려받아 수동으로 설치할 수 있습니다. Docker Engine을 업그레이드할 때마다 새 파일을 내려받아야 합니다.

1. [`https://download.docker.com/linux/raspbian/dists/`](https://download.docker.com/linux/raspbian/dists/)로 이동합니다.

2. 목록에서 Raspberry Pi OS 버전을 선택합니다.

3. `pool/stable/`로 이동해 해당 아키텍처(`amd64`, `armhf`, `arm64`, `s390x`)를 선택합니다.

4. Docker Engine, CLI, containerd, Docker Compose 패키지의 다음 `deb` 파일을 내려받습니다.

    - `containerd.io_<version>_<arch>.deb`
    - `docker-ce_<version>_<arch>.deb`
    - `docker-ce-cli_<version>_<arch>.deb`
    - `docker-buildx-plugin_<version>_<arch>.deb`
    - `docker-compose-plugin_<version>_<arch>.deb`

5. `.deb` 패키지를 설치합니다. 다음 예의 경로를 Docker 패키지를 내려받은 위치로 바꾸세요.

    ```console
    $ sudo dpkg -i ./containerd.io_<version>_<arch>.deb \
      ./docker-ce_<version>_<arch>.deb \
      ./docker-ce-cli_<version>_<arch>.deb \
      ./docker-buildx-plugin_<version>_<arch>.deb \
      ./docker-compose-plugin_<version>_<arch>.deb
    ```

    !!! note "Note"

        설치한 뒤 Docker가 실행 중인지 확인합니다.

        ```console
        $ sudo systemctl status docker
        ```

        Docker가 실행 중이 아니면 수동으로 시작합니다.

        ```console
        $ sudo systemctl start docker
        ```

6. `hello-world` 이미지를 실행해 설치가 성공했는지 확인합니다.

    ```console
    $ sudo docker run hello-world
    ```

    이 명령은 테스트 이미지를 내려받아 컨테이너에서 실행합니다. 컨테이너가 실행되면 확인 메시지를 출력하고 종료합니다.

이제 Docker Engine을 성공적으로 설치하고 시작했습니다.

!!! tip "Tip"

    root 없이 실행하려고 할 때 오류가 발생하나요?

    `docker` 사용자 그룹은 있지만 사용자가 없으므로 Docker 명령을 실행하려면 `sudo`를 사용해야 합니다. 권한이 없는 사용자가 Docker 명령을 실행할 수 있게 하고 그 밖의 선택적 구성 단계를 진행하려면 [Linux 설치 후 단계](linux-postinstall.md)로 계속하세요.

#### Docker Engine 업그레이드하기

Docker Engine을 업그레이드하려면 더 새로운 패키지 파일을 내려받고 새 파일을 가리켜 [설치 절차](#install-from-a-package)를 반복합니다.

### 편의 스크립트를 사용해 설치하기

Docker는 개발 환경에 비대화형으로 Docker를 설치하는 편의 스크립트를 [https://get.docker.com/](https://get.docker.com/)에서 제공합니다. 편의 스크립트는 프로덕션 환경에는 권장되지 않지만, 필요에 맞는 프로비저닝 스크립트를 만드는 데 유용합니다. 패키지 저장소를 사용해 설치하는 단계는 [저장소를 사용해 설치하기](#install-using-the-repository) 단계도 참고하세요. 스크립트의 소스 코드는 오픈 소스이며 [GitHub의 `docker-install` 저장소](https://github.com/docker/docker-install)에서 찾을 수 있습니다.

인터넷에서 내려받은 스크립트는 로컬에서 실행하기 전에 항상 내용을 살펴보세요. 설치하기 전에 편의 스크립트의 잠재적인 위험과 제한 사항을 숙지하세요.

- 스크립트를 실행하려면 `root` 권한이나 `sudo` 권한이 필요합니다.
- 스크립트는 Linux 배포판과 버전을 감지해 패키지 관리 시스템을 자동으로 구성하려고 시도합니다.
- 스크립트에서는 대부분의 설치 매개변수를 사용자 지정할 수 없습니다.
- 스크립트는 확인을 요청하지 않고 의존성과 권장 패키지를 설치합니다. 호스트 머신의 현재 구성에 따라 많은 패키지가 설치될 수 있습니다.
- 기본적으로 스크립트는 Docker, containerd, runc의 최신 안정 릴리스를 설치합니다. 이 스크립트로 머신을 프로비저닝하면 예기치 않게 Docker의 메이저 버전이 업그레이드될 수 있습니다. 프로덕션 시스템에 배포하기 전에 항상 테스트 환경에서 업그레이드를 테스트하세요.
- 스크립트는 기존 Docker 설치를 업그레이드하도록 설계되지 않았습니다. 스크립트로 기존 설치를 업데이트하면 의존성이 예상 버전으로 업데이트되지 않아 오래된 버전이 남을 수 있습니다.

!!! tip "Tip"

    실행하기 전에 스크립트 단계를 미리 확인하세요. `--dry-run` 옵션으로 스크립트를 실행하면 스크립트를 호출했을 때 어떤 단계를 실행하는지 알 수 있습니다.

    ```console
    $ curl -fsSL https://get.docker.com -o get-docker.sh
    $ sudo sh ./get-docker.sh --dry-run
    ```

이 예는 [https://get.docker.com/](https://get.docker.com/)에서 스크립트를 내려받아 실행해 Linux에 Docker의 최신 안정 릴리스를 설치합니다.

```console
$ curl -fsSL https://get.docker.com -o get-docker.sh
$ sudo sh get-docker.sh
Executing docker install script, commit: 7cae5f8b0decc17d6571f9f52eb840fbc13b2737
<...>
```

이제 Docker Engine을 성공적으로 설치하고 시작했습니다. Debian 기반 배포판에서는 `docker` 서비스가 자동으로 시작됩니다. CentOS, Fedora, RHEL 같은 `RPM` 기반 배포판에서는 적절한 `systemctl` 명령이나 `service` 명령을 사용해 수동으로 시작해야 합니다. 메시지에 표시된 것처럼 root가 아닌 사용자는 기본적으로 Docker 명령을 실행할 수 없습니다.

> **권한이 없는 사용자로 Docker를 사용하거나 루트리스 모드로 설치하려면?**
>
> 설치 스크립트로 Docker를 설치하고 사용하려면 `root` 권한이나 `sudo` 권한이 필요합니다. root가 아닌 사용자에게 Docker 접근 권한을 부여하려면 [Linux 설치 후 단계](linux-postinstall.md#manage-docker-as-a-non-root-user)를 참고하세요. `root` 권한 없이 Docker를 설치하거나 루트리스 모드로 실행하도록 구성할 수도 있습니다. 루트리스 모드로 Docker를 실행하는 방법은 [root가 아닌 사용자로 Docker 데몬 실행하기(루트리스 모드)](../security/rootless/index.md)를 참고하세요.

#### 시험판 설치하기

Docker는 Linux에 Docker 시험판을 설치하는 편의 스크립트도 [https://test.docker.com/](https://test.docker.com/)에서 제공합니다. 이 스크립트는 `get.docker.com`의 스크립트와 같지만, Docker 패키지 저장소의 test 채널을 사용하도록 패키지 관리자를 구성합니다. test 채널에는 Docker의 안정판과 시험판(베타 버전, 릴리스 후보)이 모두 포함됩니다. 이 스크립트를 사용해 새 릴리스를 미리 접하고, 안정판으로 릴리스되기 전에 테스트 환경에서 평가하세요.

test 채널에서 Linux에 Docker 최신 버전을 설치하려면 다음을 실행합니다.

```console
$ curl -fsSL https://test.docker.com -o test-docker.sh
$ sudo sh test-docker.sh
```

#### 편의 스크립트를 사용한 뒤 Docker 업그레이드하기

편의 스크립트로 Docker를 설치했다면 패키지 관리자를 직접 사용해 Docker를 업그레이드해야 합니다. 편의 스크립트를 다시 실행해도 이점은 없습니다. 호스트 머신에 이미 있는 저장소를 다시 설치하려고 하면 문제가 생길 수 있습니다.

## Docker Engine 제거하기

1. Docker Engine, CLI, containerd, Docker Compose 패키지를 제거합니다.

    ```console
    $ sudo apt-get purge docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin docker-ce-rootless-extras
    ```

2. 호스트의 이미지, 컨테이너, 볼륨, 사용자 지정 구성 파일은 자동으로 제거되지 않습니다. 모든 이미지, 컨테이너, 볼륨을 삭제하려면 다음과 같이 합니다.

    ```console
    $ sudo rm -rf /var/lib/docker
    $ sudo rm -rf /var/lib/containerd
    ```

3. 소스 목록과 키링을 제거합니다.

    ```console
    $ sudo rm /etc/apt/sources.list.d/docker.list
    $ sudo rm /etc/apt/keyrings/docker.asc
    ```

편집한 구성 파일은 수동으로 삭제해야 합니다.

## 다음 단계

- [Linux 설치 후 단계](linux-postinstall.md)로 계속합니다.
