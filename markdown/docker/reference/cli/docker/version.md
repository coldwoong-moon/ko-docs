<!-- 원문: https://docs.docker.com/reference/cli/docker/version/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker version

| 설명 | Docker 버전 정보 표시 |
| - | - |
| **사용법** | `docker version [OPTIONS]` |

## 설명

version 명령은 독립적으로 버전이 관리되는 모든 Docker 구성 요소의 현재 버전 번호를 출력합니다. 출력을 사용자 지정하려면 [`--format`](#format) 옵션을 사용합니다.

version 명령(`docker version`)은 Docker 구성 요소의 버전 번호를 출력하고, `--version` 플래그(`docker --version`)는 사용 중인 Docker CLI의 버전 번호를 출력합니다.

### 기본 출력

기본 출력은 모든 버전 정보를 두 섹션으로 나누어 렌더링합니다. `Client` 섹션에는 Docker CLI와 클라이언트 구성 요소에 대한 정보가 포함되고, `Server` 섹션에는 Docker Engine과 containerd 및 runc OCI 런타임처럼 Docker Engine이 사용하는 구성 요소에 대한 정보가 포함됩니다.

표시되는 정보는 Docker를 설치한 방법과 사용 중인 구성 요소에 따라 다를 수 있습니다. 다음 예시는 Docker Desktop을 실행하는 macOS 머신의 출력을 보여 줍니다.

```console
$ docker version

Client: Docker Engine - Community
 Version:           28.5.1
 API version:       1.51
 Go version:        go1.24.8
 Git commit:        e180ab8
 Built:             Wed Oct  8 12:16:17 2025
 OS/Arch:           darwin/arm64
 Context:           remote-test-server

Server: Docker Desktop 4.19.0 (12345)
 Engine:
  Version:          27.5.1
  API version:      1.47 (minimum version 1.24)
  Go version:       go1.22.11
  Git commit:       4c9b3b0
  Built:            Wed Jan 22 13:41:24 2025
  OS/Arch:          linux/amd64
  Experimental:     true
 containerd:
  Version:          v1.7.25
  GitCommit:        bcc810d6b9066471b0b6fa75f557a15a1cbf31bb
 runc:
  Version:          1.2.4
  GitCommit:        v1.2.4-0-g6c52b3f
 docker-init:
  Version:          0.19.0
  GitCommit:        de40ad0
```

### 클라이언트 및 서버 버전

Docker는 클라이언트/서버 아키텍처를 사용하므로, 로컬 머신의 Docker CLI를 사용해 원격 머신에서 실행 중인 Docker Engine을 제어할 수 있습니다. 원격 머신은 예를 들어 클라우드나 가상 머신 안에서 실행되는 머신일 수 있습니다.

다음 예시는 Linux 서버에서 이전 버전의 Docker Engine을 실행하는 `remote-test-server`라는 [컨텍스트](context/index.md)를 사용하도록 Docker CLI를 전환합니다.

```console
$ docker context use remote-test-server
remote-test-server

$ docker version

Client: Docker Engine - Community
 Version:           28.5.1
 API version:       1.51
 Go version:        go1.24.8
 Git commit:        e180ab8
 Built:             Wed Oct  8 12:16:17 2025
 OS/Arch:           darwin/arm64
 Context:           remote-test-server

Server: Docker Engine - Community
 Engine:
  Version:          27.5.1
  API version:      1.47 (minimum version 1.24)
  Go version:       go1.22.11
  Git commit:       4c9b3b0
  Built:            Wed Jan 22 13:41:24 2025
  OS/Arch:          linux/amd64
  Experimental:     true
 containerd:
  Version:          v1.7.25
  GitCommit:        bcc810d6b9066471b0b6fa75f557a15a1cbf31bb
 runc:
  Version:          1.2.4
  GitCommit:        v1.2.4-0-g6c52b3f
 docker-init:
  Version:          0.19.0
  GitCommit:        de40ad0
```

### API 버전과 버전 협상

클라이언트가 사용하는 API 버전은 Docker CLI가 연결하는 Docker Engine에 따라 달라집니다. Docker Engine에 연결할 때 Docker CLI와 Docker Engine은 API 버전 협상을 수행하고, Docker CLI와 Docker Engine이 모두 지원하는 가장 높은 API 버전을 선택합니다.

예를 들어 CLI가 Docker Engine 버전 27.5에 연결하면 API 버전 1.47로 다운그레이드합니다(Docker Engine이 지원하는 API 버전에 대해 알아보려면 [API 버전 매트릭스](https://docs.docker.com/reference/api/engine/#api-version-matrix)를 참고하세요).

```console
$ docker version --format '{{.Client.APIVersion}}'

1.47
```

`DOCKER_API_VERSION` 환경 변수를 사용해 API 버전을 재정의할 수도 있습니다. 이는 디버깅에 유용할 수 있으며, API 버전 협상을 비활성화합니다. 다음 예시는 `DOCKER_API_VERSION` 환경 변수가 설정된 환경을 보여 줍니다. 환경 변수를 해제하면 재정의가 제거되고 API 버전 협상이 다시 활성화됩니다.

```console
$ env | grep DOCKER_API_VERSION
DOCKER_API_VERSION=1.50

$ docker version --format '{{.Client.APIVersion}}'
1.50

$ unset DOCKER_API_VERSION
$ docker version --format '{{.Client.APIVersion}}'
1.51
```

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-f, --format`](#format) |  | 사용자 지정 템플릿으로 출력 형식 지정:<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿으로 출력<br>템플릿으로 출력 형식을 지정하는 방법은 <https://docs.docker.com/go/formatting/> 참고 |

## 예제

### 출력 형식 지정(--format) {#format}

서식 옵션(`--format`)은 Go 템플릿을 사용해 출력을 보기 좋게 표시하며, 이를 통해 출력 형식을 사용자 지정하거나 출력에서 특정 정보를 얻을 수 있습니다. 형식에 대한 자세한 내용은 [명령 및 로그 출력 서식 지정하기](../../../engine/cli/formatting.md) 페이지를 참고하세요.

### 서버 버전 가져오기

```console
$ docker version --format '{{.Server.Version}}'

28.5.1
```

### 클라이언트 API 버전 가져오기

다음 예시는 클라이언트가 사용하는 API 버전을 출력합니다.

```console
$ docker version --format '{{.Client.APIVersion}}'

1.51
```

표시되는 버전은 클라이언트와 Docker Engine 사이에 협상된 API 버전입니다. 자세한 내용은 위의 [API 버전과 버전 협상](#api-version-and-version-negotiation)을 참고하세요.

### 원시 JSON 데이터 덤프하기

```console
$ docker version --format '{{json .}}'

{"Client":"Version":"28.5.1","ApiVersion":"1.51", ...}
```
