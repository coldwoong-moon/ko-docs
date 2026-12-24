<!-- 원문: https://docs.docker.com/reference/cli/docker/stack/services/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker stack services

| 설명 | 스택의 서비스 목록 표시 |
| - | - |
| **사용법** | `docker stack services [OPTIONS] STACK` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

지정한 스택의 일부로 실행 중인 서비스를 나열합니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-f, --filter`](#filter) |  | 제공된 조건에 따라 출력 필터링 |
| [`--format`](#format) |  | 사용자 지정 템플릿을 사용하여 출력 형식 지정:<br>'table':            열 머리글이 있는 표 형식으로 출력(기본값)<br>'table TEMPLATE':   지정한 Go 템플릿을 사용하여 표 형식으로 출력<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿을 사용하여 출력합니다.<br>템플릿을 사용한 출력 형식 지정에 대한 자세한 내용은 <https://docs.docker.com/go/formatting/>을 참고하세요 |
| `-q, --quiet` |  | ID만 표시 |

## 예제

다음 명령은 `myapp` 스택의 모든 서비스를 표시합니다.

```console
$ docker stack services myapp

ID            NAME            REPLICAS  IMAGE                                                                          COMMAND
7be5ei6sqeye  myapp_web       1/1       nginx@sha256:23f809e7fd5952e7d5be065b4d3643fbbceccd349d537b62a123ef2201bc886f
dn7m7nhhfb9y  myapp_db        1/1       mysql@sha256:a9a5b559f8821fe73d58c3606c812d1c044868d42c63817fa5125fd9d8b7b539
```

### 필터링(--filter) {#filter}

필터링 플래그(`-f` 또는 `--filter`)의 형식은 `key=value` 쌍입니다. 필터가 둘 이상이면 플래그를 여러 개 전달합니다(예: `--filter "foo=bar" --filter "bif=baz"`). 여러 필터 플래그는 `OR` 필터로 결합됩니다.

다음 명령은 `web` 서비스와 `db` 서비스를 모두 표시합니다.

```console
$ docker stack services --filter name=myapp_web --filter name=myapp_db myapp

ID            NAME            REPLICAS  IMAGE                                                                          COMMAND
7be5ei6sqeye  myapp_web       1/1       nginx@sha256:23f809e7fd5952e7d5be065b4d3643fbbceccd349d537b62a123ef2201bc886f
dn7m7nhhfb9y  myapp_db        1/1       mysql@sha256:a9a5b559f8821fe73d58c3606c812d1c044868d42c63817fa5125fd9d8b7b539
```

현재 지원되는 필터는 다음과 같습니다.

* id / ID(`--filter id=7be5ei6sqeye` 또는 `--filter ID=7be5ei6sqeye`)
* label(`--filter label=key=value`)
* mode(`--filter mode=replicated` 또는 `--filter mode=global`)

    * Swarm: 지원되지 않음

* name(`--filter name=myapp_web`)
* node(`--filter node=mynode`)

    * Swarm: 지원되지 않음

* service(`--filter service=web`)

    * Swarm: 지원되지 않음

### 출력 형식 지정(--format) {#format}

서식 옵션(`--format`)은 Go 템플릿을 사용해 서비스 출력을 보기 좋게 표시합니다.

Go 템플릿에 사용할 수 있는 유효한 자리 표시자는 다음과 같습니다.

| 플레이스홀더 | 설명                              |
|-------------|-----------------------------------|
| `.ID`       | 서비스 ID                         |
| `.Name`     | 서비스 이름                       |
| `.Mode`     | 서비스 모드(replicated, global)   |
| `.Replicas` | 서비스 레플리카                   |
| `.Image`    | 서비스 이미지                     |

`--format` 옵션을 사용하면 `stack services` 명령은 템플릿에 선언된 그대로 데이터를 출력하거나, `table` 지시문을 사용하는 경우 열 제목도 함께 포함합니다.

다음 예시는 제목이 없는 템플릿을 사용하며, 모든 서비스의 `ID`, `Mode`, `Replicas` 항목을 콜론(`:`)으로 구분해 출력합니다.

```console
$ docker stack services --format "{{.ID}}: {{.Mode}} {{.Replicas}}"

0zmvwuiu3vue: replicated 10/10
fm6uf97exkul: global 5/5
```

모든 서비스를 JSON 형식으로 나열하려면 `json` 지시문을 사용합니다.

```console
$ docker stack services ls --format json
{"ID":"0axqbl293vwm","Image":"localstack/localstack:latest","Mode":"replicated","Name":"myapp_localstack","Ports":"*:4566-\u003e4566/tcp, *:8080-\u003e8080/tcp","Replicas":"0/1"}
{"ID":"384xvtzigz3p","Image":"redis:6.0.9-alpine3.12","Mode":"replicated","Name":"myapp_redis","Ports":"*:6379-\u003e6379/tcp","Replicas":"1/1"}
{"ID":"hyujct8cnjkk","Image":"postgres:13.2-alpine","Mode":"replicated","Name":"myapp_repos-db","Ports":"*:5432-\u003e5432/tcp","Replicas":"0/1"}
```
