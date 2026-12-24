<!-- 원문: https://docs.docker.com/engine/daemon/proxy/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 데몬 프록시 구성

<a name="httphttps-proxy"><!-- included for deep-links to old section --></a>

조직에서 프록시 서버를 사용해 인터넷에 연결한다면 프록시 서버를 사용하도록 Docker 데몬을 구성해야 할 수 있습니다. 데몬은 Docker Hub와 다른 레지스트리에 저장된 이미지에 접근하고 Docker 스웜의 다른 노드에 연결하는 데 프록시 서버를 사용합니다.

이 페이지에서는 Docker 데몬의 프록시를 구성하는 방법을 설명합니다. Docker CLI의 프록시 설정을 구성하는 방법은 [프록시 서버를 사용하도록 Docker CLI 구성하기](../cli/proxy.md)를 참고하세요.

!!! important "Important"

    Docker Desktop은 `daemon.json`에 지정된 프록시 구성을 무시합니다. Docker Desktop을 사용한다면 [Docker Desktop 설정](https://docs.docker.com/desktop/settings-and-maintenance/settings/#proxies)에서 프록시를 구성할 수 있습니다.

이 설정을 구성하는 방법은 두 가지입니다.

- 구성 파일이나 CLI 플래그를 통해 [데몬 구성하기](#daemon-configuration)
- 시스템에 [환경 변수](#environment-variables) 설정하기

데몬을 직접 구성하는 것이 환경 변수보다 우선합니다.

## 데몬 구성

`daemon.json` 파일에서, 또는 `dockerd` 명령의 `--http-proxy`나 `--https-proxy` CLI 플래그를 사용해 데몬의 프록시 동작을 구성할 수 있습니다. `daemon.json`을 사용한 구성을 권장합니다.

```json
{
  "proxies": {
    "http-proxy": "http://proxy.example.com:3128",
    "https-proxy": "http://proxy.example.com:3128",
    "no-proxy": "*.test.example.com,.example.org,127.0.0.0/8"
  }
}
```

구성 파일을 변경한 뒤 프록시 구성을 적용하려면 데몬을 다시 시작합니다.

```console
$ sudo systemctl restart docker
```

## 환경 변수

Docker 데몬은 HTTP나 HTTPS 프록시 동작을 구성하기 위해 시작 환경에서 다음 환경 변수를 확인합니다.

- `HTTP_PROXY`
- `http_proxy`
- `HTTPS_PROXY`
- `https_proxy`
- `NO_PROXY`
- `no_proxy`

### systemd 유닛 파일

Docker 데몬을 systemd 서비스로 실행한다면 `docker` 서비스의 변수를 설정하는 systemd 드롭인 파일을 만들 수 있습니다.

> **루트리스 모드에 대한 참고 사항**
>
> [루트리스 모드](../security/rootless/index.md)로 Docker를 실행할 때는 systemd 구성 파일의 위치가 다릅니다. 루트리스 모드로 실행하면 Docker는 사용자 모드 systemd 서비스로 시작되며, 각 사용자의 홈 디렉터리에 있는 `~/.config/systemd/<user>/docker.service.d/`에 저장된 파일을 사용합니다. 또한 `systemctl`은 `sudo` 없이 `--user` 플래그와 함께 실행해야 합니다. 루트리스 모드로 Docker를 실행한다면 "Rootless mode" 탭을 선택하세요.

=== "Regular install"

    1. `docker` 서비스용 systemd 드롭인 디렉터리를 만듭니다.

        ```console
        $ sudo mkdir -p /etc/systemd/system/docker.service.d
        ```

    2. `HTTP_PROXY` 환경 변수를 추가하는 `/etc/systemd/system/docker.service.d/http-proxy.conf`라는 파일을 만듭니다.

        ```systemd
        [Service]
        Environment="HTTP_PROXY=http://proxy.example.com:3128"
        ```

        HTTPS 요청을 프록시하려면 `HTTPS_PROXY` 환경 변수를 설정합니다.

        ```systemd
        [Service]
        Environment="HTTPS_PROXY=http://proxy.example.com:3128"
        ```

        여러 환경 변수를 설정할 수 있습니다. HTTP와 HTTPS 프록시를 모두 설정하려면 다음과 같이 합니다.

        ```systemd
        [Service]
        Environment="HTTP_PROXY=http://proxy.example.com:3128"
        Environment="HTTPS_PROXY=http://proxy.example.com:3128"
        ```

        !!! note "Note"

            프록시 값에 있는 `#?!()[]{}` 같은 특수 문자는 `%%`를 사용해 이중으로 이스케이프해야 합니다. 예를 들면 다음과 같습니다.

            ```systemd
            [Service]
            Environment="HTTP_PROXY=http://domain%%5Cuser:complex%%23pass@proxy.example.com:3128/"
            ```

    3. 프록시 없이 연결해야 하는 내부 Docker 레지스트리가 있으면 `NO_PROXY` 환경 변수로 지정할 수 있습니다.

        `NO_PROXY` 변수는 프록시에서 제외해야 하는 호스트의 쉼표로 구분된 값이 들어 있는 문자열을 지정합니다. 호스트를 제외하기 위해 지정할 수 있는 옵션은 다음과 같습니다.

        - IP 주소 접두사(`1.2.3.4`)
        - 도메인 이름 또는 특수 DNS 레이블(`*`)
        - 도메인 이름은 그 이름과 모든 하위 도메인에 일치합니다. 앞에 "."이 있는 도메인 이름은 하위 도메인에만 일치합니다. 예를 들어 `foo.example.com`과 `example.com` 도메인이 있을 때 다음과 같습니다.

            - `example.com`은 `example.com`과 `foo.example.com`에 일치합니다.
            - `.example.com`은 `foo.example.com`에만 일치합니다.

        - 별표 하나(`*`)는 프록시를 전혀 사용하지 않음을 나타냅니다.
        - IP 주소 접두사(`1.2.3.4:80`)와 도메인 이름(`foo.example.com:80`)에는 리터럴 포트 번호를 사용할 수 있습니다.

        예를 들면 다음과 같습니다.

        ```systemd
        [Service]
        Environment="HTTP_PROXY=http://proxy.example.com:3128"
        Environment="HTTPS_PROXY=http://proxy.example.com:3128"
        Environment="NO_PROXY=localhost,127.0.0.1,docker-registry.example.com,.corp"
        ```

    4. 변경 사항을 반영하고 Docker를 다시 시작합니다.

        ```console
        $ sudo systemctl daemon-reload
        $ sudo systemctl restart docker
        ```

    5. 구성이 로드되었고 변경한 내용과 일치하는지 확인합니다. 예를 들면 다음과 같습니다.

        ```console
        $ sudo systemctl show --property=Environment docker

        Environment=HTTP_PROXY=http://proxy.example.com:3128 HTTPS_PROXY=http://proxy.example.com:3128 NO_PROXY=localhost,127.0.0.1,docker-registry.example.com,.corp
        ```

=== "Rootless mode"

    1. `docker` 서비스용 systemd 드롭인 디렉터리를 만듭니다.

        ```console
        $ mkdir -p ~/.config/systemd/user/docker.service.d
        ```

    2. `HTTP_PROXY` 환경 변수를 추가하는 `~/.config/systemd/user/docker.service.d/http-proxy.conf`라는 파일을 만듭니다.

        ```systemd
        [Service]
        Environment="HTTP_PROXY=http://proxy.example.com:3128"
        ```

        HTTPS 요청을 프록시하려면 `HTTPS_PROXY` 환경 변수를 설정합니다.

        ```systemd
        [Service]
        Environment="HTTPS_PROXY=http://proxy.example.com:3128"
        ```

        여러 환경 변수를 설정할 수 있습니다. HTTP와 HTTPS 프록시를 모두 설정하려면 다음과 같이 합니다.

        ```systemd
        [Service]
        Environment="HTTP_PROXY=http://proxy.example.com:3128"
        Environment="HTTPS_PROXY=http://proxy.example.com:3128"
        ```

        !!! note "Note"

            프록시 값에 있는 `#?!()[]{}` 같은 특수 문자는 `%%`를 사용해 이중으로 이스케이프해야 합니다. 예를 들면 다음과 같습니다.

            ```systemd
            [Service]
            Environment="HTTP_PROXY=http://domain%%5Cuser:complex%%23pass@proxy.example.com:3128/"
            ```

    3. 프록시 없이 연결해야 하는 내부 Docker 레지스트리가 있으면 `NO_PROXY` 환경 변수로 지정할 수 있습니다.

        `NO_PROXY` 변수는 프록시에서 제외해야 하는 호스트의 쉼표로 구분된 값이 들어 있는 문자열을 지정합니다. 호스트를 제외하기 위해 지정할 수 있는 옵션은 다음과 같습니다.

        - IP 주소 접두사(`1.2.3.4`)
        - 도메인 이름 또는 특수 DNS 레이블(`*`)
        - 도메인 이름은 그 이름과 모든 하위 도메인에 일치합니다. 앞에 "."이 있는 도메인 이름은 하위 도메인에만 일치합니다. 예를 들어 `foo.example.com`과 `example.com` 도메인이 있을 때 다음과 같습니다.

            - `example.com`은 `example.com`과 `foo.example.com`에 일치합니다.
            - `.example.com`은 `foo.example.com`에만 일치합니다.

        - 별표 하나(`*`)는 프록시를 전혀 사용하지 않음을 나타냅니다.
        - IP 주소 접두사(`1.2.3.4:80`)와 도메인 이름(`foo.example.com:80`)에는 리터럴 포트 번호를 사용할 수 있습니다.

        예를 들면 다음과 같습니다.

        ```systemd
        [Service]
        Environment="HTTP_PROXY=http://proxy.example.com:3128"
        Environment="HTTPS_PROXY=http://proxy.example.com:3128"
        Environment="NO_PROXY=localhost,127.0.0.1,docker-registry.example.com,.corp"
        ```

    4. 변경 사항을 반영하고 Docker를 다시 시작합니다.

        ```console
        $ systemctl --user daemon-reload
        $ systemctl --user restart docker
        ```

    5. 구성이 로드되었고 변경한 내용과 일치하는지 확인합니다. 예를 들면 다음과 같습니다.

        ```console
        $ systemctl --user show --property=Environment docker

        Environment=HTTP_PROXY=http://proxy.example.com:3128 HTTPS_PROXY=http://proxy.example.com:3128 NO_PROXY=localhost,127.0.0.1,docker-registry.example.com,.corp
        ```
