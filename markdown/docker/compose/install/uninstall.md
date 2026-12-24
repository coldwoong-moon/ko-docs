<!-- 원문: https://docs.docker.com/compose/install/uninstall/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Compose 제거하기

Docker Compose를 제거하는 방법은 설치 방법에 따라 다릅니다. 이 가이드에서는 다음 경우의 제거 방법을 다룹니다.

- Docker Desktop을 통해 설치한 Docker Compose
- CLI 플러그인으로 설치한 Docker Compose

## Docker Desktop과 함께 Docker Compose 제거하기

Docker Desktop을 설치했고 Docker Compose를 제거하려면 [Docker Desktop 제거하기](https://docs.docker.com/desktop/uninstall/)를 참고하세요.

!!! warning "Warning"

    해당 환경에 다른 Docker 인스턴스가 설치되어 있지 않은 한 Docker Desktop을 제거하면 Docker Engine, Docker CLI, Docker Compose를 포함한 모든 Docker 구성 요소가 제거됩니다.

## Docker Compose CLI 플러그인 제거하기

패키지 관리자로 Docker Compose를 설치했다면 다음을 실행합니다.

Ubuntu나 Debian에서는 다음과 같습니다.

```console
$ sudo apt-get remove docker-compose-plugin
```

RPM 기반 배포판에서는 다음과 같습니다.

```console
$ sudo yum remove docker-compose-plugin
```

### 수동으로 설치한 경우

(curl을 사용해) Docker Compose를 수동으로 설치했다면 바이너리를 삭제해 제거합니다.

```console
$ rm $DOCKER_CONFIG/cli-plugins/docker-compose
```

### 모든 사용자에서 제거하기

모든 사용자를 위해 설치했다면 시스템 디렉터리에서 제거합니다.

```console
$ rm /usr/local/lib/docker/cli-plugins/docker-compose
```

!!! note "Note"

    앞의 방법 가운데 하나를 사용했을 때 **Permission denied** 오류가 발생하면 Docker Compose를 제거하는 데 필요한 권한이 없는 것입니다. 강제로 제거하려면 앞의 명령 앞에 `sudo`를 붙여 다시 실행하세요.

### Compose CLI 플러그인의 위치 확인하기

Compose가 설치된 위치를 확인하려면 다음을 사용합니다.

```console
$ docker info --format '{{range .ClientInfo.Plugins}}{{if eq .Name "compose"}}{{.Path}}{{end}}{{end}}'
```
