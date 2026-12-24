<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/start-restart-grafana/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 서버 시작하기

이 주제에는 Grafana 서버를 시작하는 방법이 포함되어 있습니다. 특정 설정 변경의 경우 변경 사항을 적용하려면 Grafana 서버를 다시 시작해야 할 수 있습니다.

다음 방법은 패키지 설치 중에 만들어진 `grafana` 사용자로 `grafana-server` 프로세스를 시작합니다.

Debian 패키지에는 `systemd` 서비스가 포함되어 있습니다. `systemd`가 없는 시스템에서는 `sudo -u grafana grafana server`를 실행하거나 자체 서비스를 설정합니다. `.tar.gz` 파일로 설치했다면 바이너리를 직접 실행합니다.

## Linux

다음 하위 절에서는 systemd, initd, 바이너리 직접 실행이라는 Grafana 서버를 시작하고 다시 시작하는 세 가지 방법을 설명합니다. 컴퓨터의 설정에 따라 한 가지 방법만 따라야 합니다.

### systemd로 Grafana 서버 시작하기

systemd를 사용하여 Grafana 서버를 시작하고 실행 중인지 확인하려면 다음 단계를 완료하세요.

1. 서비스를 시작하려면 다음 명령을 실행합니다.

    ```bash
    sudo systemctl daemon-reload
    sudo systemctl start grafana-server
    ```

1. 서비스가 실행 중인지 확인하려면 다음 명령을 실행합니다.

    ```bash
    sudo systemctl status grafana-server
    ```

### systemd를 사용하여 부팅 시 시작하도록 Grafana 서버 설정하기 {#configure-the-grafana-server-to-start-at-boot-using-systemd}

부팅 시 시작하도록 Grafana 서버를 설정하려면 다음 명령을 실행합니다.

```bash
sudo systemctl enable grafana-server.service
```

#### 1024 미만의 포트에서 Grafana 제공하기

`systemd`를 사용하고 1024보다 낮은 포트에서 Grafana를 시작하려면 `systemd` 유닛 재정의를 추가해야 합니다.

1. 다음 명령을 실행하여 설정된 편집기에서 재정의 파일을 만듭니다.

    ```bash
    # Alternatively, create a file in /etc/systemd/system/grafana-server.service.d/override.conf
    sudo systemctl edit grafana-server.service
    ```

1. 다음 추가 설정을 더하여 `CAP_NET_BIND_SERVICE` 기능을 부여합니다.

    기능(capability)에 대해 더 알아보려면 [capabilities(7) — Linux manual page](https://man7.org/linux/man-pages/man7/capabilities.7.html)를 참고하세요.

    ```ini
    [Service]
    # Give the CAP_NET_BIND_SERVICE capability
    CapabilityBoundingSet=CAP_NET_BIND_SERVICE
    AmbientCapabilities=CAP_NET_BIND_SERVICE

    # A private user cannot have process capabilities on the host's user
    # namespace and thus CAP_NET_BIND_SERVICE has no effect.
    PrivateUsers=false
    ```

### systemd를 사용하여 Grafana 서버 다시 시작하기

Grafana 서버를 다시 시작하려면 다음 명령을 실행합니다.

```bash
sudo systemctl restart grafana-server
```

!!! note

    SUSE 또는 openSUSE 사용자는 systemd 방법으로 서버를 시작한 다음 init.d 방법을 사용하여 부팅 시 시작하도록 Grafana를 설정해야 할 수 있습니다.

### init.d를 사용하여 Grafana 서버 시작하기

init.d를 사용하여 Grafana 서버를 시작하고 실행 중인지 확인하려면 다음 단계를 완료하세요.

1. Grafana 서버를 시작하려면 다음 명령을 실행합니다.

    ```bash
    sudo service grafana-server start
    ```

1. 서비스가 실행 중인지 확인하려면 다음 명령을 실행합니다.

    ```bash
    sudo service grafana-server status
    ```

### init.d를 사용하여 부팅 시 시작하도록 Grafana 서버 설정하기

부팅 시 시작하도록 Grafana 서버를 설정하려면 다음 명령을 실행합니다.

```bash
sudo update-rc.d grafana-server defaults
```

#### init.d를 사용하여 Grafana 서버 다시 시작하기

Grafana 서버를 다시 시작하려면 다음 명령을 실행합니다.

```bash
sudo service grafana-server restart
```

### 바이너리를 사용하여 서버 시작하기

`grafana` 바이너리 .tar.gz의 작업 디렉터리는 바이너리와 `public` 폴더가 있는 루트 설치 디렉터리여야 합니다.

Grafana 서버를 시작하려면 다음 명령을 실행합니다.

```bash
./bin/grafana server
```

## Docker

Grafana 서비스를 다시 시작하려면 `docker restart` 명령을 사용합니다.

`docker restart grafana`

또는 `docker compose restart` 명령을 사용하여 Grafana를 다시 시작할 수 있습니다. 자세한 내용은 [docker compose 문서](https://docs.docker.com/compose/)를 참고하세요.

### Docker compose 예제

`docker-compose.yml` 파일을 설정합니다. 예를 들면 다음과 같습니다.

```yml
version: '3.8'
services:
  grafana:
    image: grafana/grafana:latest
    container_name: grafana
    restart: unless-stopped
    environment:
      - TERM=linux
      - GF_PLUGINS_PREINSTALL=grafana-clock-panel,grafana-polystat-panel
    ports:
      - '3000:3000'
    volumes:
      - 'grafana_storage:/var/lib/grafana'
volumes:
  grafana_storage: {}
```

Grafana 서버를 시작합니다.

`docker compose up -d`

그러면 YAML 파일에 지정된 두 플러그인과 함께 분리 모드로 Grafana 서버 컨테이너가 시작됩니다.

실행 중인 컨테이너를 다시 시작하려면 다음 명령을 사용합니다.

`docker compose restart grafana`

## Windows

Windows에서 Grafana 서버를 시작하려면 다음 단계를 완료하세요.

1. `grafana.exe server`를 실행합니다. `grafana` 바이너리는 `bin` 디렉터리에 있습니다.

    명령줄에서 `grafana.exe server`를 실행하는 것을 권장합니다.

    Grafana를 Windows 서비스로 실행하려면 [NSSM](https://nssm.cc/)을 다운로드할 수 있습니다.

1. Grafana를 실행하려면 브라우저를 열고 Grafana 포트(http://localhost:3000/ 이 기본값)로 이동합니다.

    > **참고:** 기본 Grafana 포트는 `3000`입니다. 이 포트에는 Windows에서 추가 권한이 필요할 수 있습니다. 기본 포트에 나타나지 않으면 다른 포트로 변경해 볼 수 있습니다.

1. 포트를 변경하려면 다음 단계를 완료하세요.

    a. `conf` 디렉터리에서 `sample.ini`를 `custom.ini`로 복사합니다.

    > **참고:** `defaults.ini`가 아니라 `custom.ini`를 편집해야 합니다.

    b. `custom.ini`를 편집하고 `http_port` 설정 옵션(`;`은 ini 파일의 주석 문자)의 주석 처리를 해제한 다음 추가 Windows 권한이 필요하지 않은 `8080` 같은 값으로 변경합니다.

Grafana 서버를 다시 시작하려면 다음 단계를 완료하세요.

1. **Services** 앱을 엽니다.
1. **Grafana** 서비스를 마우스 오른쪽 버튼으로 클릭합니다.
1. 컨텍스트 메뉴에서 **Restart**를 클릭합니다.

## macOS

다시 시작하는 방법은 Homebrew로 Grafana를 설치했는지 독립 실행형 macOS 바이너리로 설치했는지에 따라 다릅니다.

### Homebrew를 사용하여 Grafana 시작하기

[Homebrew](http://brew.sh/)를 사용하여 Grafana를 시작하려면 다음 시작 명령을 실행합니다.

```bash
brew services start grafana
```

### Homebrew를 사용하여 Grafana 다시 시작하기

[Homebrew](http://brew.sh/) 다시 시작 명령을 사용합니다.

```bash
brew services restart grafana
```

### 독립 실행형 macOS 바이너리 다시 시작하기

Grafana를 다시 시작하려면 다음과 같이 합니다.

1. 터미널을 열고 설치 파일을 복사한 디렉터리로 이동합니다.
1. 다음 명령을 실행합니다.

```bash
./bin/grafana server
```

## 다음 단계

Grafana 서버가 실행되면 다음 단계를 진행해 보세요.

- 첫 번째 대시보드를 만드는 방법을 배우려면 [시작하기](../fundamentals/getting-started/index.md)를 참고하세요.
- 환경을 사용자 지정하는 방법을 배우려면 [설정](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/)을 참고하세요.
