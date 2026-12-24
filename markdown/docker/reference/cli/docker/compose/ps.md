<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/ps/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose ps

| 설명 | 컨테이너 목록 표시 |
| - | - |
| **사용법** | `docker compose ps [OPTIONS] [SERVICE...]` |

## 설명

Compose 프로젝트의 컨테이너를 현재 상태 및 노출된 포트와 함께 나열합니다.

```console
$ docker compose ps
NAME            IMAGE     COMMAND           SERVICE    CREATED         STATUS          PORTS
example-foo-1   alpine    "/entrypoint.…"   foo        4 seconds ago   Up 2 seconds    0.0.0.0:8080->80/tcp
```

기본적으로 실행 중인 컨테이너만 표시됩니다. `--all` 플래그를 사용하여 중지된 컨테이너를 포함할 수 있습니다.

```console
$ docker compose ps --all
NAME            IMAGE     COMMAND           SERVICE    CREATED         STATUS          PORTS
example-foo-1   alpine    "/entrypoint.…"   foo        4 seconds ago   Up 2 seconds    0.0.0.0:8080->80/tcp
example-bar-1   alpine    "/entrypoint.…"   bar        4 seconds ago   exited (0)
```

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-a, --all` |  | 중지된 모든 컨테이너 표시(run 명령으로 생성된 컨테이너 포함) |
| [`--filter`](#filter) |  | 속성으로 서비스 필터링(지원되는 필터: status) |
| [`--format`](#format) |  | 사용자 지정 템플릿을 사용하여 출력 형식 지정:<br>'table':            열 머리글이 있는 표 형식으로 출력(기본값)<br>'table TEMPLATE':   지정한 Go 템플릿을 사용하여 표 형식으로 출력<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿을 사용하여 출력합니다.<br>템플릿을 사용한 출력 형식 지정에 대한 자세한 내용은 <https://docs.docker.com/go/formatting/>을 참고하세요 |
| `--no-trunc` |  | 출력을 자르지 않음 |
| `--orphans` | `true` | 고아 서비스 포함(프로젝트에서 선언하지 않은 서비스) |
| `-q, --quiet` |  | ID만 표시 |
| `--services` |  | 서비스 표시 |
| [`--status`](#status) |  | 상태로 서비스를 필터링합니다. 값: [paused \| restarting \| removing \| running \| dead \| created \| exited] |

## 예제

### 출력 형식 지정(--format) {#format}

기본적으로 `docker compose ps` 명령은 표("pretty") 형식을 사용하여 컨테이너를 표시합니다. `--format` 플래그를 사용하면 출력의 다른 표현 방식을 지정할 수 있습니다. 현재 지원되는 옵션은 `pretty`(기본값)와 `json`이며, 후자는 컨테이너에 대한 정보를 `docker ps --format json`의 출력에 맞추어 JSON Lines(한 줄에 JSON 객체 하나)로 출력합니다.

```console
$ docker compose ps --format json
{"ID":"1553b0236cf4d2715845f053a4ee97042c4f9a2ef655731ee34f1f7940eaa41a","Name":"example-bar-1","Command":"/docker-entrypoint.sh nginx -g 'daemon off;'","Project":"example","Service":"bar","State":"exited","Health":"","ExitCode":0,"Publishers":null}
{"ID":"f02a4efaabb67416e1ff127d51c4b5578634a0ad5743bd65225ff7d1909a3fa0","Name":"example-foo-1","Command":"/docker-entrypoint.sh nginx -g 'daemon off;'","Project":"example","Service":"foo","State":"running","Health":"","ExitCode":0,"Publishers":[{"URL":"0.0.0.0","TargetPort":80,"PublishedPort":8080,"Protocol":"tcp"}]}
```

JSON 출력을 사용하면 다른 도구에서 정보를 추가로 처리할 수 있습니다. 예를 들어 [`jq` 유틸리티](https://stedolan.github.io/jq/)를 사용하여 각 객체를 보기 좋게 출력할 수 있습니다.

```console
$ docker compose ps --format json | jq .
{
  "ID": "1553b0236cf4d2715845f053a4ee97042c4f9a2ef655731ee34f1f7940eaa41a",
  "Name": "example-bar-1",
  "Command": "/docker-entrypoint.sh nginx -g 'daemon off;'",
  "Project": "example",
  "Service": "bar",
  "State": "exited",
  "Health": "",
  "ExitCode": 0,
  "Publishers": null
}
{
  "ID": "f02a4efaabb67416e1ff127d51c4b5578634a0ad5743bd65225ff7d1909a3fa0",
  "Name": "example-foo-1",
  "Command": "/docker-entrypoint.sh nginx -g 'daemon off;'",
  "Project": "example",
  "Service": "foo",
  "State": "running",
  "Health": "",
  "ExitCode": 0,
  "Publishers": [
    {
      "URL": "0.0.0.0",
      "TargetPort": 80,
      "PublishedPort": 8080,
      "Protocol": "tcp"
    }
  ]
}
```

### 상태로 컨테이너 필터링(--status) {#status}

`--status` 플래그를 사용하여 상태별로 컨테이너 목록을 필터링합니다. 예를 들어 실행 중인 컨테이너만 표시하거나 종료된 컨테이너만 표시하려면 다음과 같이 합니다.

```console
$ docker compose ps --status=running
NAME            IMAGE     COMMAND           SERVICE    CREATED         STATUS          PORTS
example-foo-1   alpine    "/entrypoint.…"   foo        4 seconds ago   Up 2 seconds    0.0.0.0:8080->80/tcp

$ docker compose ps --status=exited
NAME            IMAGE     COMMAND           SERVICE    CREATED         STATUS          PORTS
example-bar-1   alpine    "/entrypoint.…"   bar        4 seconds ago   exited (0)
```

### 상태로 컨테이너 필터링(--filter) {#filter}

[`--status` 플래그](#status)는 `--filter status=<status>` 플래그의 편리한 축약형입니다. 아래 예제는 이전 섹션의 예제와 동일하며, 이번에는 `--filter` 플래그를 사용합니다.

```console
$ docker compose ps --filter status=running
NAME            IMAGE     COMMAND           SERVICE    CREATED         STATUS          PORTS
example-foo-1   alpine    "/entrypoint.…"   foo        4 seconds ago   Up 2 seconds    0.0.0.0:8080->80/tcp
```

`docker compose ps` 명령은 현재 `--filter status=<status>` 옵션만 지원하지만, 향후 추가 필터 옵션이 추가될 수 있습니다.
