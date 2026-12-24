<!-- 원문: https://docs.docker.com/engine/install/fedora/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Fedora에 Docker Engine 설치하기

Fedora에서 Docker Engine을 시작하려면 [전제 조건을 충족](#prerequisites)하는지 확인한 다음 [설치 단계](#installation-methods)를 따르세요.

## 사전 요구 사항

### OS 요구 사항

Docker Engine을 설치하려면 다음 Fedora 버전 가운데 유지 관리되는 버전이 필요합니다.

- Fedora 45
- Fedora 44
- Fedora 43

### 이전 버전 제거하기

Docker Engine을 설치하기 전에 충돌하는 패키지를 모두 제거해야 합니다.

Linux 배포판이 비공식 Docker 패키지를 제공할 수 있으며, 이는 Docker가 제공하는 공식 패키지와 충돌할 수 있습니다. Docker Engine의 공식 버전을 설치하기 전에 이런 패키지를 제거해야 합니다.

```console
$ sudo dnf remove docker \
                  docker-client \
                  docker-client-latest \
                  docker-common \
                  docker-latest \
                  docker-latest-logrotate \
                  docker-logrotate \
                  docker-selinux \
                  docker-engine-selinux \
                  docker-engine
```

`dnf`가 이 패키지들이 하나도 설치되어 있지 않다고 보고할 수도 있습니다.

Docker를 제거해도 `/var/lib/docker/`에 저장된 이미지, 컨테이너, 볼륨, 네트워크는 자동으로 제거되지 않습니다.

## 설치 방법

필요에 따라 여러 방법으로 Docker Engine을 설치할 수 있습니다.

- [Docker의 저장소를 설정](#install-using-the-repository)하고 그 저장소에서 설치할 수 있습니다. 설치와 업그레이드 작업이 쉬우며 권장하는 방법입니다.

- RPM 패키지를 내려받아 [수동으로 설치](#install-from-a-package)하고 업그레이드도 전부 수동으로 관리할 수 있습니다. 인터넷에 접근할 수 없는 폐쇄망 시스템에 Docker를 설치하는 경우 등에 유용합니다.

- 테스트 환경과 개발 환경에서는 자동화된 [편의 스크립트](#install-using-the-convenience-script)를 사용해 Docker를 설치할 수 있습니다.

Apache License, Version 2.0. 전체 라이선스는 [LICENSE](https://github.com/moby/moby/blob/master/LICENSE)를 참고하세요.

### rpm 저장소를 사용해 설치하기 {#install-using-the-repository}

새 호스트 머신에 Docker Engine을 처음 설치하기 전에 Docker 저장소를 설정해야 합니다. 그다음에는 저장소에서 Docker를 설치하고 업데이트할 수 있습니다.

#### 저장소 설정하기

```console
$ sudo dnf config-manager addrepo --from-repofile https://download.docker.com/linux/fedora/docker-ce.repo
```

#### Docker Engine 설치하기

1. Docker 패키지를 설치합니다.

    === "Latest"

        최신 버전을 설치하려면 다음을 실행합니다.

        ```console
        $ sudo dnf install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
        ```

        GPG 키를 수락하라는 메시지가 표시되면 지문이 `060A 61C5 1B55 8A7F 742B 77AA C52F EB6B 621E 9F35`와 일치하는지 확인하고, 일치하면 수락합니다.

        이 명령은 Docker를 설치하지만 시작하지는 않습니다. 또한 `docker` 그룹을 만들지만 기본적으로 그룹에 사용자를 추가하지는 않습니다.

    === "Specific version"

        특정 버전을 설치하려면 먼저 저장소에서 사용 가능한 버전을 나열합니다.

        ```console
        $ dnf list docker-ce --showduplicates | sort -r

        docker-ce.x86_64    3:29.10.2-1.fc41    docker-ce-stable
        docker-ce.x86_64    3:29.10.1-1.fc41    docker-ce-stable
        <...>
        ```

        반환되는 목록은 활성화된 저장소에 따라 다르며 Fedora 버전에 맞게 표시됩니다(이 예에서는 `.fc40` 접미사로 나타납니다).

        정규화된 패키지 이름으로 특정 버전을 설치합니다. 이 이름은 패키지 이름(`docker-ce`)에 버전 문자열(두 번째 열)을 하이픈(`-`)으로 연결한 것입니다. 예를 들면 `docker-ce-3:29.10.2-1.fc41`입니다.

        `<VERSION_STRING>`을 원하는 버전으로 바꾼 다음 아래 명령을 실행해 설치합니다.

        ```console
        $ sudo dnf install docker-ce-<VERSION_STRING> docker-ce-cli-<VERSION_STRING> containerd.io docker-buildx-plugin docker-compose-plugin
        ```

        이 명령은 Docker를 설치하지만 시작하지는 않습니다. 또한 `docker` 그룹을 만들지만 기본적으로 그룹에 사용자를 추가하지는 않습니다.

2. Docker Engine을 시작합니다.

    ```console
    $ sudo systemctl enable --now docker
    ```

    이 명령은 시스템을 부팅할 때 Docker가 자동으로 시작되도록 Docker systemd 서비스를 구성합니다. Docker가 자동으로 시작되지 않게 하려면 대신 `sudo systemctl start docker`를 사용하세요.

    !!! note "Note"

        Docker 서비스가 시작되지 않고 `journalctl -u docker`에 `failed to find iptables`가 표시되면 `alternatives`를 사용해 `iptables` 명령이 `iptables-nft`를 가리키게 하고 서비스를 다시 시작합니다.

        ```console
        $ sudo alternatives --set iptables /usr/bin/iptables-nft
        $ sudo systemctl restart docker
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

Docker Engine을 업그레이드하려면 [설치 안내](#install-using-the-repository)를 따르고 설치할 새 버전을 선택합니다.

### 패키지로 설치하기

Docker의 `rpm` 저장소를 사용해 Docker Engine을 설치할 수 없다면 해당 릴리스의 `.rpm` 파일을 내려받아 수동으로 설치할 수 있습니다. Docker Engine을 업그레이드할 때마다 새 파일을 내려받아야 합니다.

1. [https://download.docker.com/linux/fedora/](https://download.docker.com/linux/fedora/)로 이동해 사용하는 Fedora 버전을 선택합니다. 그런 다음 `x86_64/stable/Packages/`로 이동해 설치할 Docker 버전의 `.rpm` 파일을 내려받습니다.

2. Docker Engine을 설치합니다. 다음 경로를 Docker 패키지를 내려받은 경로로 바꾸세요.

    ```console
    $ sudo dnf install /path/to/package.rpm
    ```

    Docker가 설치되었지만 시작되지는 않았습니다. `docker` 그룹이 만들어졌지만 그룹에 추가된 사용자는 없습니다.

3. Docker Engine을 시작합니다.

    ```console
    $ sudo systemctl enable --now docker
    ```

    이 명령은 시스템을 부팅할 때 Docker가 자동으로 시작되도록 Docker systemd 서비스를 구성합니다. Docker가 자동으로 시작되지 않게 하려면 대신 `sudo systemctl start docker`를 사용하세요.

    !!! note "Note"

        Docker 서비스가 시작되지 않고 `journalctl -u docker`에 `failed to find iptables`가 표시되면 `alternatives`를 사용해 `iptables` 명령이 `iptables-nft`를 가리키게 하고 서비스를 다시 시작합니다.

        ```console
        $ sudo alternatives --set iptables /usr/bin/iptables-nft
        $ sudo systemctl restart docker
        ```

4. `hello-world` 이미지를 실행해 설치가 성공했는지 확인합니다.

    ```console
    $ sudo docker run hello-world
    ```

    이 명령은 테스트 이미지를 내려받아 컨테이너에서 실행합니다. 컨테이너가 실행되면 확인 메시지를 출력하고 종료합니다.

이제 Docker Engine을 성공적으로 설치하고 시작했습니다.

!!! tip "Tip"

    root 없이 실행하려고 할 때 오류가 발생하나요?

    `docker` 사용자 그룹은 있지만 사용자가 없으므로 Docker 명령을 실행하려면 `sudo`를 사용해야 합니다. 권한이 없는 사용자가 Docker 명령을 실행할 수 있게 하고 그 밖의 선택적 구성 단계를 진행하려면 [Linux 설치 후 단계](linux-postinstall.md)로 계속하세요.

#### Docker Engine 업그레이드하기

Docker Engine을 업그레이드하려면 더 새로운 패키지 파일을 내려받고 `dnf install` 대신 `dnf upgrade`를 사용해 새 파일을 가리키면서 [설치 절차](#install-from-a-package)를 반복합니다.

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
    $ sudo dnf remove docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin docker-ce-rootless-extras
    ```

2. 호스트의 이미지, 컨테이너, 볼륨, 사용자 지정 구성 파일은 자동으로 제거되지 않습니다. 모든 이미지, 컨테이너, 볼륨을 삭제하려면 다음과 같이 합니다.

    ```console
    $ sudo rm -rf /var/lib/docker
    $ sudo rm -rf /var/lib/containerd
    ```

편집한 구성 파일은 수동으로 삭제해야 합니다.

## 다음 단계

- [Linux 설치 후 단계](linux-postinstall.md)로 계속합니다.
