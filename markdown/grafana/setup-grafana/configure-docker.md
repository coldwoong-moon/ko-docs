<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-docker/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana Docker 이미지 설정하기

!!! caution

    Grafana 릴리스 `12.4.0`부터 `grafana/grafana-oss` Docker Hub 저장소는 더 이상 업데이트되지 않습니다.
    대신 `grafana/grafana` Docker Hub 저장소를 사용하는 것을 권장합니다. 이 두 저장소에는 같은 Grafana OSS Docker 이미지가 있습니다.

# Grafana Docker 이미지 설정하기

이 주제에서는 다음이 필요한 복잡한 환경에서 Docker로 Grafana를 실행하는 방법을 설명합니다.

- 다른 이미지 사용하기
- 로깅 수준 변경하기
- 클라우드에 시크릿 정의하기
- 플러그인 설정하기

> **참고:** 이 주제의 예제는 Grafana Enterprise Docker 이미지를 사용합니다. Docker 이미지를 `grafana/grafana`로 변경하여 Grafana 오픈 소스 에디션을 사용할 수 있습니다.

## 지원되는 Docker 이미지 변형

다음 공식 Docker 이미지를 사용하여 Grafana를 설치하고 실행할 수 있습니다.

- **Grafana Enterprise**: `grafana/grafana-enterprise`

- **Grafana Open Source**: `grafana/grafana`

각 에디션은 Alpine, Ubuntu 또는 Distroless 기본 이미지로 제공됩니다. 각 기본 이미지에는 slim 변형도 있습니다.

이미지 태그의 Grafana 버전에 변형 접미사를 추가합니다.

| 기본 이미지 | 표준 태그           | Slim 태그                    |
| ---------- | ---------------------- | --------------------------- |
| Alpine     | `<version>`            | `<version>-slim`            |
| Ubuntu     | `<version>-ubuntu`     | `<version>-ubuntu-slim`     |
| Distroless | `<version>-distroless` | `<version>-distroless-slim` |

## Alpine 이미지(권장)

[Alpine Linux](https://alpinelinux.org/about/)는 상업적 단체와 제휴하지 않은 Linux 배포판입니다. 보안, 효율성, 사용자 친화성을 우선시하는 사용자를 위한 다재다능한 운영 체제입니다. Alpine Linux는 다른 배포판 기본 이미지보다 훨씬 작아 더 가볍고 안전한 이미지를 만들 수 있습니다.

기본적으로 이미지는 [Alpine docker 저장소](https://hub.docker.com/_/alpine)에서 찾을 수 있는, 널리 사용되는 [Alpine Linux 프로젝트](http://alpinelinux.org/) 기본 이미지를 사용하여 빌드됩니다.
보안을 우선시하고 이미지 크기를 최소화하려면 Alpine 변형을 사용하는 것이 권장됩니다. 하지만 Alpine 변형은 [glibc 등](http://www.etalabs.net/compare_libcs.html) 대신 [musl libc](http://www.musl-libc.org/)를 사용한다는 점에 유의해야 합니다. 그 결과 일부 소프트웨어는 libc 요구 사항에 따라 문제가 발생할 수 있습니다. 그렇더라도 대부분의 소프트웨어에는 문제가 없으므로 Alpine 변형은 일반적으로 안정적입니다.

## Ubuntu 이미지

Ubuntu 기반 Grafana Enterprise 및 OSS 이미지는 [Ubuntu docker 저장소](https://hub.docker.com/_/ubuntu)에서 찾을 수 있는 [Ubuntu](https://ubuntu.com/) 기본 이미지를 사용하여 빌드됩니다. Ubuntu 기반 이미지는 Ubuntu 기반 이미지를 선호하거나 Alpine에서 사용할 수 없는 특정 도구가 필요한 사용자에게 좋은 선택이 될 수 있습니다.

- **Grafana Enterprise**: `grafana/grafana-enterprise:<version>-ubuntu`

- **Grafana Open Source**: `grafana/grafana:<version>-ubuntu`

## Distroless 이미지

Distroless 기반 Grafana Enterprise 및 OSS 이미지는 [Distroless](https://github.com/GoogleContainerTools/distroless) 기본 이미지를 사용합니다. Distroless 이미지에는 Alpine과 Ubuntu 이미지보다 적은 운영 체제 패키지가 포함됩니다. 셸, 패키지 관리자 또는 기타 범용 운영 체제 유틸리티가 포함되지 않아 차지하는 공간이 더 작습니다.

- **Grafana Enterprise**: `grafana/grafana-enterprise:<version>-distroless`

- **Grafana Open Source**: `grafana/grafana:<version>-distroless`

## Slim 이미지

Slim 이미지에는 Grafana가 표준 이미지에 번들로 포함하는 플러그인이 없습니다. `GF_PLUGINS_PREINSTALL` 환경 변수를 설정하여 컨테이너가 시작될 때 플러그인을 설치할 수 있습니다. 방법은 [Docker 컨테이너에 플러그인 설치하기](installation/docker/index.md#install-plugins-in-the-docker-container)를 참고하세요.

slim 이미지를 사용하려면 기본 이미지 접미사에 `-slim`을 추가합니다. 예를 들어 Alpine에는 `<version>-slim`, Ubuntu에는 `<version>-ubuntu-slim`, Distroless에는 `<version>-distroless-slim`을 사용합니다.

## Grafana의 특정 버전 실행하기

Grafana의 특정 버전이나 [`grafana/grafana` GitHub 저장소](https://github.com/grafana/grafana)의 main 브랜치를 기반으로 하는 베타 버전을 실행할 수도 있습니다.

> **참고:** Debian이나 Ubuntu 같은 Linux 운영 체제를 사용하고 Docker 명령을 실행할 때 권한 오류가 발생하면 명령 앞에 `sudo`를 붙이거나 사용자를 `docker` 그룹에 추가해야 할 수 있습니다. 공식 Docker 문서는 [루트가 아닌 사용자 없이 Docker를 실행](https://docs.docker.com/engine/install/linux-postinstall/)하는 방법을 제공합니다.

Grafana의 특정 버전을 실행하려면 명령의 &lt;version number&gt; 부분에 추가합니다.

```bash
docker run -d -p 3000:3000 --name grafana grafana/grafana-enterprise:<version number>
```

예:

다음 명령은 Grafana Enterprise 컨테이너를 실행하며 버전 9.4.7을 지정합니다. 다른 버전을 실행하려면 버전 번호 부분을 수정합니다.

```bash
docker run -d -p 3000:3000 --name grafana grafana/grafana-enterprise:9.4.7
```

Grafana의 최근 릴리스에는 `grafana/grafana`와 `grafana/grafana-enterprise` Docker 저장소에 `minor` 버전 태그도 있습니다. 예를 들어 항상 최신 `12.1` 버전을 사용하려면 `grafana/grafana-enterprise:12.1` 또는 `grafana/grafana-enterprise:12.1-ubuntu`를 사용할 수 있습니다.

## Grafana main 브랜치 실행하기

main 브랜치가 성공적으로 빌드될 때마다 `grafana/grafana:main`과 `grafana/grafana:main-ubuntu`라는 두 태그가 업데이트됩니다. 또한 `grafana/grafana-dev:<version>`과 `grafana/grafana-dev:<version>-ubuntu`라는 두 개의 새 태그가 만들어지며, 여기서 `version`은 Grafana의 프리릴리스 버전입니다. 예를 들어 `1234`가 빌드의 GitHub Run ID이면 `12.2.0-1234`입니다. 이러한 태그는 가장 최근의 Grafana main 빌드에 접근할 수 있게 합니다. 자세한 내용은 [`grafana/grafana-dev`](https://hub.docker.com/r/grafana/grafana-dev/tags)를 참고하세요.

안정성과 일관성을 보장하려면 프로덕션 환경에서 Grafana main 브랜치를 실행할 때 `grafana/grafana-dev:<version>` 태그를 사용하는 것을 강력히 권장합니다. 이 태그를 사용하면 버그나 문제를 일으킬 수 있는 가장 최근 커밋 대신 Grafana의 특정 버전을 사용하게 됩니다. 또한 수천 개의 프리릴리스 태그로 기본 Grafana 이미지의 태그 네임스페이스가 어지럽혀지는 것을 방지합니다.

사용할 수 있는 태그 목록은 [`grafana/grafana`](https://hub.docker.com/r/grafana/grafana/tags/)와 [`grafana/grafana-dev`](https://hub.docker.com/r/grafana/grafana-dev/tags/)를 참고하세요.

## 기본 경로

Grafana에는 운영 체제나 환경(예: 가상 머신, Docker, Kubernetes 등)과 관계없이 버전 간에 동일하게 유지되는 기본 설정 매개변수가 있습니다. 모든 기본 설정을 보려면 [Grafana 구성하기](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/) 문서를 참고하세요.

Grafana Docker 컨테이너를 시작하면 다음 설정이 기본적으로 지정됩니다. Docker에서 실행할 때는 `conf/grafana.ini` 파일을 편집하여 설정을 변경할 수 없습니다. 대신 [환경 변수](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#override-configuration-with-environment-variables)를 사용하여 설정을 수정할 수 있습니다.

| 설정 | 기본값 |
| --------------------- | ------------------------- |
| GF_PATHS_CONFIG       | /etc/grafana/grafana.ini  |
| GF_PATHS_DATA         | /var/lib/grafana          |
| GF_PATHS_HOME         | /usr/share/grafana        |
| GF_PATHS_LOGS         | /var/log/grafana          |
| GF_PATHS_PLUGINS      | /var/lib/grafana/plugins  |
| GF_PATHS_PROVISIONING | /etc/grafana/provisioning |

## Docker 컨테이너에 플러그인 설치하기

공개적으로 사용할 수 있는 플러그인과 비공개이거나 조직 내부에서 사용되는 플러그인을 설치할 수 있습니다. 플러그인 설치 방법은 [Docker 컨테이너에 플러그인 설치하기](installation/docker/index.md#install-plugins-in-the-docker-container)를 참고하세요.

### 다른 출처의 플러그인 설치하기

다른 출처의 플러그인을 설치하려면 사용자 지정 URL을 정의하고 `GF_PLUGINS_PREINSTALL` 환경 변수에서 플러그인 이름 바로 앞에 지정해야 합니다. 형식은 `GF_PLUGINS_PREINSTALL=<plugin ID>@[<plugin version>]@<url to plugin zip>`입니다.

예:

다음 명령은 **포트 3000**에서 분리 모드로 Grafana Enterprise를 실행하고 `GF_PLUGINS_PREINSTALL` 환경 변수에 URL 매개변수로 지정된 사용자 지정 플러그인을 설치합니다.

```bash
docker run -d -p 3000:3000 --name=grafana \
  -e "GF_PLUGINS_PREINSTALL=custom-plugin@@http://plugin-domain.com/my-custom-plugin.zip,grafana-clock-panel" \
  grafana/grafana-enterprise
```

## 사용자 지정 Grafana Docker 이미지 빌드하기

Grafana GitHub 저장소의 `packaging/docker/custom/` 폴더에는 사용자 지정 Grafana 이미지를 빌드하는 데 사용할 수 있는 `Dockerfile`이 있습니다. `Dockerfile`은 `GRAFANA_VERSION`과 `GF_INSTALL_PLUGINS`를 빌드 인수로 받습니다.

`GRAFANA_VERSION` 빌드 인수는 유효한 `grafana/grafana` Docker 이미지 태그여야 합니다. 기본적으로 Grafana는 Alpine 기반 이미지를 빌드합니다. Ubuntu 기반 이미지를 빌드하려면 `GRAFANA_VERSION` 빌드 인수에 `-ubuntu`를 추가합니다.

예:

다음 예제는 최신 공식 Ubuntu 기반 Grafana Docker 이미지를 기반으로 사용자 지정 Grafana Docker 이미지를 빌드하고 실행하는 방법을 보여 줍니다.

```bash
# go to the custom directory
cd packaging/docker/custom

# run the docker build command to build the image
docker build \
  --build-arg "GRAFANA_VERSION=latest-ubuntu" \
  -t grafana-custom .

# run the custom grafana container using docker run command
docker run -d -p 3000:3000 --name=grafana grafana-custom
```

### 플러그인이 미리 설치된 Grafana Docker 이미지 빌드하기

같은 플러그인으로 여러 Grafana 설치를 실행하는 경우 [Grafana 플러그인 다운로드 페이지](https://grafana.com/grafana/plugins)에서 사용할 수 있는 플러그인을 포함하는 맞춤형 이미지를 빌드하여 시간을 절약할 수 있습니다. 맞춤형 이미지를 빌드하면 Grafana가 시작될 때마다 플러그인을 설치할 필요가 없으므로 시작 과정이 더 효율적입니다.

> **참고:** 플러그인의 버전을 지정하려면 `GF_INSTALL_PLUGINS` 빌드 인수를 사용하고 버전 번호를 추가합니다. 버전 번호를 지정하지 않으면 최신 버전이 사용됩니다. 예를 들어 `--build-arg "GF_INSTALL_PLUGINS=grafana-clock-panel 1.0.1,yesoreyeram-infinity-datasource 3.8.0"`을 사용하여 두 플러그인의 버전을 지정할 수 있습니다.

예:

다음 예제는 플러그인이 미리 설치된 사용자 지정 Grafana Docker 이미지를 빌드하고 실행하는 방법을 보여 줍니다.

```bash
# go to the custom directory
cd packaging/docker/custom

# running the build command
# include the plugins you want e.g. clock planel etc
docker build \
  --build-arg "GRAFANA_VERSION=latest" \
  --build-arg "GF_INSTALL_PLUGINS=grafana-clock-panel,yesoreyeram-infinity-datasource" \
  -t grafana-custom .

# running the custom Grafana container using the docker run command
docker run -d -p 3000:3000 --name=grafana grafana-custom
```

### 다른 출처의 플러그인이 미리 설치된 Grafana Docker 이미지 빌드하기

일반에 공개되지 않은, 조직 전용 플러그인이 포함된 Docker 이미지를 만들 수 있습니다. `GF_INSTALL_PLUGINS=<url to plugin zip>;<plugin install folder name>`처럼 `GF_INSTALL_PLUGINS` 빌드 인수를 사용하여 플러그인의 URL과 설치 폴더 이름을 지정하면 됩니다.

다음 예제는 URL 링크의 사용자 지정 플러그인, 시계 패널 플러그인, simple-json-datasource 플러그인이 포함된 맞춤형 Grafana Docker 이미지를 만드는 방법을 보여 줍니다. Grafana 플러그인 환경 변수를 사용하여 빌드 인수에서 이러한 플러그인을 정의할 수 있습니다.

```bash
# go to the folder
cd packaging/docker/custom

# running the build command
docker build \
  --build-arg "GRAFANA_VERSION=latest" \
  --build-arg "GF_INSTALL_PLUGINS=http://plugin-domain.com/my-custom-plugin.zip;my-custom-plugin,grafana-clock-panel,yesoreyeram-infinity-datasource" \
  -t grafana-custom .

# running the docker run command
docker run -d -p 3000:3000 --name=grafana grafana-custom
```

## 로깅

기본적으로 Docker 컨테이너 로그는 Docker 커뮤니티의 일반적인 관행대로 `STDOUT`으로 전달됩니다. `console`, `file`, `syslog` 같은 다른 [로그 모드](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#mode)를 설정하여 이를 변경할 수 있습니다. 공백으로 구분하여 하나 이상의 모드를 사용할 수 있습니다(예: `console file`). 기본적으로 `console`과 `file` 모드가 모두 활성화되어 있습니다.

예:

다음 예제는 `GF_LOG_MODE` 환경 변수에 설정된 `console file` 로그 모드를 사용하여 Grafana를 실행합니다.

```bash
# Run Grafana while logging to both standard out
# and /var/log/grafana/grafana.log

docker run -p 3000:3000 -e "GF_LOG_MODE=console file" grafana/grafana-enterprise
```

## Docker Secrets로 Grafana 설정하기

설정 파일을 사용하여 로그인 자격 증명과 시크릿 같은 기밀 데이터를 Grafana에 입력할 수 있습니다. 시크릿이 컨테이너 안의 `/run/secrets/` 위치에 자동으로 매핑되므로 이 방법은 [Docker Secrets](https://docs.docker.com/engine/swarm/secrets/)와 잘 동작합니다.

시크릿 정보가 포함된 파일 경로를 `GF_<SectionName>_<KeyName>__FILE`에 설정하여 `conf/grafana.ini`의 모든 설정 옵션에 이 기법을 적용할 수 있습니다. Docker secret 명령 사용에 대한 자세한 내용은 [docker secret](https://docs.docker.com/engine/reference/commandline/secret/)을 참고하세요.

다음 예제는 관리자 비밀번호를 설정하는 방법을 보여 줍니다.

- 관리자 비밀번호 시크릿: `/run/secrets/admin_password`
- 환경 변수: `GF_SECURITY_ADMIN_PASSWORD__FILE=/run/secrets/admin_password`

### AWS CloudWatch용 Docker secrets 자격 증명 설정하기

Grafana에는 [Amazon CloudWatch 데이터 소스](https://grafana.com/docs/grafana/latest/datasources/aws-cloudwatch/)에 대한 내장 지원이 포함되어 있습니다. 데이터 소스를 설정하려면 AWS ID-Key, 시크릿 접근 키, 리전 같은 정보를 제공해야 합니다. 이 정보를 제공하는 방법으로 Docker secrets를 사용할 수 있습니다.

예:

아래 예제는 AWS ID-Key, 시크릿 접근 키, 리전, 프로필에 대해 Docker Secrets를 통해 Grafana 환경 변수를 사용하는 방법을 보여 줍니다.

이 예제는 AWS Cloudwatch 데이터 소스에 다음 값을 사용합니다.

```bash
AWS_default_ACCESS_KEY_ID=aws01us02
AWS_default_SECRET_ACCESS_KEY=topsecret9b78c6
AWS_default_REGION=us-east-1
```

1. 위에 언급된 각 값에 대해 Docker 시크릿을 만듭니다.

    ```bash
    echo "aws01us02" | docker secret create aws_access_key_id -
    ```

    ```bash
    echo "topsecret9b78c6" | docker secret create aws_secret_access_key -
    ```

    ```bash
    echo "us-east-1" | docker secret create aws_region -
    ```

1. 다음 명령을 실행하여 시크릿이 만들어졌는지 확인합니다.

    ```bash
    $ docker secret ls
    ```

    명령의 출력은 다음과 비슷해야 합니다.

    ```
    ID                          NAME           DRIVER    CREATED              UPDATED
    i4g62kyuy80lnti5d05oqzgwh   aws_access_key_id             5 minutes ago        5 minutes ago
    uegit5plcwodp57fxbqbnke7h   aws_secret_access_key         3 minutes ago        3 minutes ago
    fxbqbnke7hplcwodp57fuegit   aws_region                    About a minute ago   About a minute ago
    ```

    각 항목의 의미는 다음과 같습니다.

    ID = docker run 명령에 사용할 시크릿 고유 ID

    NAME = 각 시크릿에 정의된 논리적 이름

1. Docker를 실행할 때 명령줄에 시크릿을 추가합니다.

    ```bash
    docker run -d -p 3000:3000 --name grafana \
      -e "GF_DEFAULT_INSTANCE_NAME=my-grafana" \
      -e "GF_AWS_PROFILES=default" \
      -e "GF_AWS_default_ACCESS_KEY_ID__FILE=/run/secrets/aws_access_key_id" \
      -e "GF_AWS_default_SECRET_ACCESS_KEY__FILE=/run/secrets/aws_secret_access_key" \
      -e "GF_AWS_default_REGION__FILE=/run/secrets/aws_region" \
      -v grafana-data:/var/lib/grafana \
      grafana/grafana-enterprise
    ```

`GF_AWS_PROFILES`에 여러 프로필을 지정할 수도 있습니다(예: `GF_AWS_PROFILES=default another`).

지원되는 환경 변수는 다음 목록과 같습니다.

- `GF_AWS_${profile}_ACCESS_KEY_ID`: AWS 접근 키 ID(필수).
- `GF_AWS_${profile}_SECRET_ACCESS_KEY`: AWS 시크릿 접근 키(필수).
- `GF_AWS_${profile}_REGION`: AWS 리전(선택 사항).

## Docker 배포 문제 해결하기

기본적으로 Grafana 로그 수준은 `INFO`로 설정되어 있지만 문제를 재현하려는 경우 로그 수준을 `DEBUG` 모드로 높일 수 있습니다.

로깅에 대한 자세한 내용은 [로그](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#log)를 참고하세요.

### Docker run(CLI) 명령을 사용하여 로그 수준 높이기

로그 수준을 `DEBUG` 모드로 높이려면 명령줄에 `GF_LOG_LEVEL` 환경 변수를 추가합니다.

```bash
docker run -d -p 3000:3000 --name=grafana \
  -e "GF_LOG_LEVEL=debug" \
  grafana/grafana-enterprise
```

### Docker Compose를 사용하여 로그 수준 높이기

로그 수준을 `DEBUG` 모드로 높이려면 `docker-compose.yaml` 파일에 `GF_LOG_LEVEL` 환경 변수를 추가합니다.

```yaml
version: '3.8'
services:
  grafana:
    image: grafana/grafana-enterprise
    container_name: grafana
    restart: unless-stopped
    environment:
      # increases the log level from info to debug
      - GF_LOG_LEVEL=debug
    ports:
      - '3000:3000'
    volumes:
      - 'grafana_storage:/var/lib/grafana'
volumes:
  grafana_storage: {}
```

### Docker Compose YAML 파일 유효성 검사하기

YAML 파일이 복잡해질수록 구문 오류가 나타날 가능성이 커집니다. 다음 명령을 사용하여 구문 오류를 확인할 수 있습니다.

```bash
# go to your docker-compose.yaml directory
cd /path-to/docker-compose/file

# run the validation command
docker compose config
```

YAML 파일에 오류가 있으면 명령 출력은 오류가 포함된 줄을 강조 표시합니다. YAML 파일에 오류가 없으면 출력에 상세한 YAML 형식의 `docker-compose.yaml` 파일 내용이 포함됩니다.
