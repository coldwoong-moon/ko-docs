<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/installation/docker/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana Docker 이미지 실행하기

!!! caution

    Grafana 릴리스 `12.4.0`부터 `grafana/grafana-oss` Docker Hub 저장소는 더 이상 업데이트되지 않습니다.
    대신 `grafana/grafana` Docker Hub 저장소를 사용하는 것을 권장합니다. 이 두 저장소에는 같은 Grafana OSS Docker 이미지가 있습니다.

# Grafana Docker 이미지 실행하기

이 주제에서는 공식 Docker 이미지를 통해 Grafana를 설치하는 방법을 안내합니다. 구체적으로 Docker 명령줄 인터페이스(CLI)와 docker-compose를 통해 Grafana를 실행하는 방법을 다룹니다.

[동영상](https://www.youtube.com/watch?v=FlDfcMbSLXs&t=703s)

Grafana Docker 이미지는 두 가지 에디션으로 제공됩니다.

- **Grafana Enterprise**: `grafana/grafana-enterprise`
- **Grafana Open Source**: `grafana/grafana`

> **참고:** 권장되는 기본 Grafana 에디션은 Grafana Enterprise입니다. 무료이며 OSS 에디션의 모든 기능을 포함합니다. 또한 [Enterprise 플러그인](https://grafana.com/grafana/plugins/?enterprise=1&utcm_source=grafana-install-page) 지원을 포함하는 [전체 Enterprise 기능](https://grafana.com/products/enterprise/?utm_source=grafana-install-page)으로 업그레이드할 수도 있습니다.

Grafana의 기본 이미지는 Alpine Linux 프로젝트를 사용하여 만들어지며 Alpine 공식 이미지에서 찾을 수 있습니다. Grafana용 Docker 이미지를 설정하는 방법은 [Grafana Docker 이미지 설정하기](../../configure-docker.md)를 참고하세요.

## Docker CLI로 Grafana 실행하기

이 절에서는 Docker CLI를 사용하여 Grafana를 실행하는 방법을 보여 줍니다.

> **참고:** Linux 시스템(예: Debian 또는 Ubuntu)을 사용하는 경우 명령 앞에 `sudo`를 추가하거나 사용자를 `docker` 그룹에 추가해야 할 수 있습니다. 자세한 내용은 [Docker Engine의 Linux 설치 후 단계](https://docs.docker.com/engine/install/linux-postinstall/)를 참고하세요.

Grafana의 최신 안정 버전을 실행하려면 다음 명령을 실행합니다.

```bash
docker run -d -p 3000:3000 --name=grafana grafana/grafana-enterprise
```

각 항목의 의미는 다음과 같습니다.

- [`docker run`](https://docs.docker.com/engine/reference/commandline/run/)은 이미지에서 새 컨테이너를 실행하는 Docker CLI 명령입니다.
- `-d`(`--detach`)는 컨테이너를 백그라운드에서 실행합니다.
- `-p <host-port>:<container-port>`(`--publish`)는 컨테이너의 포트를 호스트에 게시하여 호스트 포트를 통해 컨테이너의 포트에 접근할 수 있게 합니다. 이 경우 호스트의 포트 `3000`을 통해 컨테이너의 포트 `3000`에 접근할 수 있습니다.
- `--name`은 컨테이너에 논리적 이름(예: `grafana`)을 지정합니다. 이를 통해 ID 대신 이름으로 컨테이너를 참조할 수 있습니다.
- `grafana/grafana-enterprise`는 실행할 이미지입니다.

### Grafana 컨테이너 중지하기

Grafana 컨테이너를 중지하려면 다음 명령을 실행합니다.

```bash
# The `docker ps` command shows the processes running in Docker
docker ps

# This will display a list of containers that looks like the following:
CONTAINER ID   IMAGE  COMMAND   CREATED  STATUS   PORTS    NAMES
cd48d3994968   grafana/grafana-enterprise   "/run.sh"   8 seconds ago   Up 7 seconds   0.0.0.0:3000->3000/tcp   grafana

# To stop the grafana container run the command
# docker stop CONTAINER-ID or use
# docker stop NAME, which is `grafana` as previously defined
docker stop grafana
```

### Grafana 데이터 저장하기

기본적으로 Grafana는 내장 SQLite 버전 3 데이터베이스를 사용하여 설정, 사용자, 대시보드, 기타 데이터를 저장합니다. Docker 이미지를 컨테이너로 실행하면 이러한 Grafana 데이터의 변경 사항은 컨테이너 안의 파일 시스템에 기록되며 컨테이너가 존재하는 동안에만 유지됩니다. 컨테이너를 중지하고 제거하면 모든 파일 시스템 변경 사항(즉 Grafana 데이터)이 버려집니다. 데이터 손실을 방지하려면 [Docker 볼륨](https://docs.docker.com/storage/volumes/)이나 [바인드 마운트](https://docs.docker.com/storage/bind-mounts/)를 사용하여 컨테이너의 영구 저장소를 설정할 수 있습니다.

> **참고:** 두 방법은 비슷하지만 약간의 차이가 있습니다. 저장소를 Docker가 완전히 관리하고 Docker 컨테이너와 Docker CLI를 통해서만 접근하게 하려면 영구 저장소를 사용해야 합니다. 하지만 저장소를 완전히 제어해야 하고 Docker 이외의 다른 프로세스가 저장소 계층에 접근하거나 수정할 수 있게 하려면 바인드 마운트가 환경에 적합한 선택입니다.

#### Docker 볼륨 사용하기(권장)

Docker Engine이 저장소 볼륨을 관리하게 하려면 Docker 볼륨을 사용합니다.

영구 저장소에 Docker 볼륨을 사용하려면 다음 단계를 완료하세요.

1. 설명적인 이름(예: `grafana-storage`)을 지정하여 Grafana 컨테이너에서 사용할 Docker 볼륨을 만듭니다. 다음 명령을 실행합니다.

    ```bash
    # create a persistent volume for your data
    docker volume create grafana-storage

    # verify that the volume was created correctly
    # you should see some JSON output
    docker volume inspect grafana-storage
    ```

1. 다음 명령을 실행하여 Grafana 컨테이너를 시작합니다.

    ```bash
    # start grafana
    docker run -d -p 3000:3000 --name=grafana \
      --volume grafana-storage:/var/lib/grafana \
      grafana/grafana-enterprise
    ```

#### 바인드 마운트 사용하기

Docker에서 Grafana를 실행할 때 데이터베이스나 설정에 호스트의 디렉터리를 사용하려면 매핑하는 디렉터리에 접근하고 쓸 권한이 있는 사용자로 컨테이너를 시작해야 합니다.

바인드 마운트를 사용하려면 다음 명령을 실행합니다.

```bash
# create a directory for your data
mkdir data

# start grafana with your user id and using the data directory
docker run -d -p 3000:3000 --name=grafana \
  --user "$(id -u)" \
  --volume "$PWD/data:/var/lib/grafana" \
  grafana/grafana-enterprise
```

### 환경 변수를 사용하여 Grafana 설정하기

Grafana는 [환경 변수](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#override-configuration-with-environment-variables)를 사용하여 사용자 지정 설정을 지정하는 것을 지원합니다.

```bash
# enable debug logs

docker run -d -p 3000:3000 --name=grafana \
  -e "GF_LOG_LEVEL=debug" \
  grafana/grafana-enterprise
```

## Docker 컨테이너에 플러그인 설치하기 {#install-plugins-in-the-docker-container}

공식 및 커뮤니티 [플러그인 페이지](https://grafana.com/grafana/plugins)에서 Grafana에 플러그인을 설치하거나 사용자 지정 URL을 사용하여 비공개 플러그인을 설치할 수 있습니다. 이러한 플러그인을 사용하면 새 시각화 유형, 데이터 소스, 애플리케이션을 추가하여 데이터를 더 잘 시각화할 수 있습니다.

Grafana는 현재 패널, 데이터 소스, 앱이라는 세 가지 유형의 플러그인을 지원합니다. 플러그인 관리에 대한 자세한 내용은 [플러그인 관리](https://grafana.com/docs/grafana/latest/administration/plugin-management/)를 참고하세요.

Docker 컨테이너에 플러그인을 설치하려면 다음 단계를 완료하세요.

1. 설치하려는 플러그인을 쉼표로 구분된 목록으로 `GF_PLUGINS_PREINSTALL` 환경 변수를 사용하여 Docker에 전달합니다.

    그러면 Grafana 서버가 시작되는 동안 플러그인 목록을 설치하는 백그라운드 프로세스가 시작됩니다.

    예를 들면 다음과 같습니다.

    ```bash
    docker run -d -p 3000:3000 --name=grafana \
      -e "GF_PLUGINS_PREINSTALL=grafana-clock-panel, yesoreyeram-infinity-datasource" \
      grafana/grafana-enterprise
    ```

1. 플러그인의 버전을 지정하려면 `GF_PLUGINS_PREINSTALL` 환경 변수에 버전 번호를 추가합니다.

    예를 들면 다음과 같습니다.

    ```bash
    docker run -d -p 3000:3000 --name=grafana \
      -e "GF_PLUGINS_PREINSTALL=grafana-clock-panel@1.0.1" \
      grafana/grafana-enterprise
    ```

    > **참고:** 버전 번호를 지정하지 않으면 최신 버전이 사용됩니다.

1. 사용자 지정 URL에서 플러그인을 설치하려면 `<plugin ID>@[<plugin version>]@<url to plugin zip>` 규칙을 사용하여 URL을 지정합니다.

    예를 들면 다음과 같습니다.

    ```bash
    docker run -d -p 3000:3000 --name=grafana \
      -e "GF_PLUGINS_PREINSTALL=custom-plugin@@https://github.com/VolkovLabs/custom-plugin.zip" \
      grafana/grafana-enterprise
    ```

## 예제

다음 예제는 포트 3000에서 수신 대기하고, 컨테이너 이름이 `grafana`이고, `grafana-storage` Docker 볼륨에 영구 저장소가 있고, 서버 루트 URL이 설정되고, 공식 [시계 패널](https://grafana.com/grafana/plugins/grafana-clock-panel) 플러그인이 설치된 Grafana의 최신 안정 버전을 실행합니다.

```bash
# create a persistent volume for your data
docker volume create grafana-storage

# start grafana by using the above persistent storage
# and defining environment variables

docker run -d -p 3000:3000 --name=grafana \
  --volume grafana-storage:/var/lib/grafana \
  -e "GF_SERVER_ROOT_URL=http://my.grafana.server/" \
  -e "GF_PLUGINS_PREINSTALL=grafana-clock-panel" \
  grafana/grafana-enterprise
```

## Docker Compose로 Grafana 실행하기

Docker Compose는 여러 컨테이너로 구성된 애플리케이션을 쉽게 정의하고 공유할 수 있게 하는 소프트웨어 도구입니다. 애플리케이션을 구성하는 모든 서비스를 나열하는, 일반적으로 `docker-compose.yaml`이라고 하는 YAML 파일을 사용하여 동작합니다. 단일 명령으로 컨테이너를 올바른 순서로 시작하고 다른 명령으로 종료할 수 있습니다. Docker Compose 사용의 이점과 사용 방법에 대한 자세한 내용은 [Docker Compose 사용하기](https://docs.docker.com/get-started/08_using_compose/)를 참고하세요.

### 시작하기 전에

Docker Compose로 Grafana를 실행하려면 컴퓨터에 compose 도구를 설치합니다. compose 도구를 사용할 수 있는지 확인하려면 다음 명령을 실행합니다.

```bash
docker compose version
```

compose 도구를 사용할 수 없으면 [Docker Compose 설치하기](https://docs.docker.com/compose/install/)를 참고하세요.

### Grafana의 최신 안정 버전 실행하기

이 절에서는 Docker Compose를 사용하여 Grafana를 실행하는 방법을 보여 줍니다. 이 절의 예제는 Compose 버전 3을 사용합니다. 호환성에 대한 자세한 내용은 [Compose 및 Docker 호환성 매트릭스](https://docs.docker.com/compose/compose-file/compose-file-v3/)를 참고하세요.

> **참고:** Linux 시스템(예: Debian 또는 Ubuntu)을 사용하는 경우 명령 앞에 `sudo`를 추가하거나 사용자를 `docker` 그룹에 추가해야 할 수 있습니다. 자세한 내용은 [Docker Engine의 Linux 설치 후 단계](https://docs.docker.com/engine/install/linux-postinstall/)를 참고하세요.

Docker Compose를 사용하여 Grafana의 최신 안정 버전을 실행하려면 다음 단계를 완료하세요.

1. `docker-compose.yaml` 파일을 만듭니다.

    ```bash
    # first go into the directory where you have created this docker-compose.yaml file
    cd /path/to/docker-compose-directory

    # now create the docker-compose.yaml file
    touch docker-compose.yaml
    ```

1. 이제 `docker-compose.yaml` 파일에 다음 코드를 추가합니다.

    예를 들면 다음과 같습니다.

    ```yaml
    services:
      grafana:
        image: grafana/grafana-enterprise
        container_name: grafana
        restart: unless-stopped
        ports:
          - '3000:3000'
    ```

1. `docker-compose.yaml`을 실행하려면 다음 명령을 실행합니다.

    ```bash
    # start the grafana container
    docker compose up -d
    ```

    각 항목의 의미는 다음과 같습니다.

    d = 분리 모드

    up = 컨테이너를 시작하여 실행

Grafana가 실행 중인지 확인하려면 브라우저 창을 열고 `IP_ADDRESS:3000`을 입력합니다. 로그인 화면이 나타나야 합니다.

### Grafana 컨테이너 중지하기

Grafana 컨테이너를 중지하려면 다음 명령을 실행합니다.

```bash
docker compose down
```

> **참고:** Docker Compose 명령 사용에 대한 자세한 내용은 [docker compose](https://docs.docker.com/engine/reference/commandline/compose/)를 참고하세요.

### Grafana 데이터 저장하기

기본적으로 Grafana는 내장 SQLite 버전 3 데이터베이스를 사용하여 설정, 사용자, 대시보드, 기타 데이터를 저장합니다. Docker 이미지를 컨테이너로 실행하면 이러한 Grafana 데이터의 변경 사항은 컨테이너 안의 파일 시스템에 기록되며 컨테이너가 존재하는 동안에만 유지됩니다. 컨테이너를 중지하고 제거하면 모든 파일 시스템 변경 사항(즉 Grafana 데이터)이 버려집니다. 데이터 손실을 방지하려면 [Docker 볼륨](https://docs.docker.com/storage/volumes/)이나 [바인드 마운트](https://docs.docker.com/storage/bind-mounts/)를 사용하여 컨테이너의 영구 저장소를 설정할 수 있습니다.

#### Docker 볼륨 사용하기(권장)

Docker Engine이 저장소 볼륨을 관리하게 하려면 Docker 볼륨을 사용합니다.

영구 저장소에 Docker 볼륨을 사용하려면 다음 단계를 완료하세요.

1. `docker-compose.yaml` 파일을 만듭니다.

    ```bash
    # first go into the directory where you have created this docker-compose.yaml file
    cd /path/to/docker-compose-directory

    # now create the docker-compose.yaml file
    touch docker-compose.yaml
    ```

1. `docker-compose.yaml` 파일에 다음 코드를 추가합니다.

    ```yaml
    services:
      grafana:
        image: grafana/grafana-enterprise
        container_name: grafana
        restart: unless-stopped
        ports:
          - '3000:3000'
        volumes:
          - grafana-storage:/var/lib/grafana
    volumes:
      grafana-storage: {}
    ```

1. 파일을 저장하고 다음 명령을 실행합니다.

    ```bash
    docker compose up -d
    ```

#### 바인드 마운트 사용하기

Docker에서 Grafana를 실행할 때 데이터베이스나 설정에 호스트의 디렉터리를 사용하려면 매핑하는 디렉터리에 접근하고 쓸 권한이 있는 사용자로 컨테이너를 시작해야 합니다.

바인드 마운트를 사용하려면 다음 단계를 완료하세요.

1. `docker-compose.yaml` 파일을 만듭니다.

    ```bash
    # first go into the directory where you have created this docker-compose.yaml file
    cd /path/to/docker-compose-directory

    # now create the docker-compose.yaml file
    touch docker-compose.yaml
    ```

1. 데이터를 마운트할 디렉터리를 만듭니다. 이 경우 예를 들어 현재 작업 디렉터리의 `/data`입니다.

    ```bash
    mkdir $PWD/data
    ```

1. 이제 `docker-compose.yaml` 파일에 다음 코드를 추가합니다.

    ```yaml
    services:
      grafana:
        image: grafana/grafana-enterprise
        container_name: grafana
        restart: unless-stopped
        # if you are running as root then set it to 0
        # else find the right id with the id -u command
        user: '0'
        ports:
          - '3000:3000'
        # adding the mount volume point which we create earlier
        volumes:
          - '$PWD/data:/var/lib/grafana'
    ```

1. 파일을 저장하고 다음 명령을 실행합니다.

    ```bash
    docker compose up -d
    ```

### 예제

다음 예제는 포트 3000에서 수신 대기하고, 컨테이너 이름이 `grafana`이고, `grafana-storage` Docker 볼륨에 영구 저장소가 있고, 서버 루트 URL이 설정되고, 공식 [시계 패널](https://grafana.com/grafana/plugins/grafana-clock-panel/) 플러그인이 설치된 Grafana의 최신 안정 버전을 실행합니다.

```yaml
services:
  grafana:
    image: grafana/grafana-enterprise
    container_name: grafana
    restart: unless-stopped
    environment:
      - GF_SERVER_ROOT_URL=http://my.grafana.server/
      - GF_PLUGINS_PREINSTALL=grafana-clock-panel
    ports:
      - '3000:3000'
    volumes:
      - 'grafana_storage:/var/lib/grafana'
volumes:
  grafana_storage: {}
```

!!! note

    플러그인의 버전을 지정하려면 `GF_PLUGINS_PREINSTALL` 환경 변수에 버전 번호를 추가합니다. 예: `-e "GF_PLUGINS_PREINSTALL=grafana-clock-panel@1.0.1,yesoreyeram-infinity-datasource@3.8.0"`. 버전 번호를 지정하지 않으면 최신 버전이 사용됩니다.

## 다음 단계

로그인, 데이터 소스 설정 등에 대한 정보는 [시작하기](../../../fundamentals/getting-started/first-dashboards/index.md) 가이드를 참고하세요.

## Docker 이미지 설정하기

환경, 로깅, 데이터베이스 등을 사용자 지정하는 옵션에 대한 자세한 내용은 [Grafana Docker 이미지 설정하기](../../configure-docker.md) 페이지를 참고하세요.

## Grafana 설정하기

환경, 로깅, 데이터베이스 등을 사용자 지정하는 옵션에 대한 자세한 내용은 [설정](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/) 페이지를 참고하세요.
