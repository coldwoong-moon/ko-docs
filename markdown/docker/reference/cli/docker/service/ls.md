<!-- 원문: https://docs.docker.com/reference/cli/docker/service/ls/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker service ls

| 설명 | 서비스 목록 표시 |
| - | - |
| **사용법** | `docker service ls [OPTIONS]` |
| **별칭** | `docker service list` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

이 명령은 swarm에서 실행 중인 서비스를 나열합니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-f, --filter`](#filter) |  | 제공된 조건에 따라 출력 필터링 |
| [`--format`](#format) |  | 사용자 지정 템플릿을 사용하여 출력 형식 지정:<br>'table':            열 머리글이 있는 표 형식으로 출력(기본값)<br>'table TEMPLATE':   지정한 Go 템플릿을 사용하여 표 형식으로 출력<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿을 사용하여 출력합니다.<br>템플릿을 사용한 출력 형식 지정에 대한 자세한 내용은 <https://docs.docker.com/go/formatting/>을 참고하세요 |
| `-q, --quiet` |  | ID만 표시 |

## 예제

매니저 노드에서:

```console
$ docker service ls

ID            NAME      MODE            REPLICAS             IMAGE
c8wgl7q4ndfd  frontend  replicated      5/5                  nginx:alpine
dmu1ept4cxcf  redis     replicated      3/3                  redis:7.4.1
iwe3278osahj  mongo     global          7/7                  mongo:3.3
hh08h9uu8uwr  job       replicated-job  1/1 (3/5 completed)  nginx:latest
```

`REPLICAS` 열에는 서비스의 실제 태스크 수와 원하는 태스크 수가 모두 표시됩니다. 서비스가 `replicated-job` 또는 `global-job`이면 작업의 완료 상태도 작업이 실행할 총 태스크 수 대비 완료된 태스크 수로 추가로 표시됩니다.

### 필터링(--filter) {#filter}

필터링 플래그(`-f` 또는 `--filter`)의 형식은 "key=value"입니다. 필터가 둘 이상이면 플래그를 여러 번 전달합니다(예: `--filter "foo=bar" --filter "bif=baz"`).

현재 지원되는 필터는 다음과 같습니다.

* [id](#id)
* [label](#label)
* [mode](#mode)
* [name](#name)

#### id

`id` 필터는 서비스 ID의 전체 또는 접두사와 일치합니다.

다음 필터는 ID가 `0bcjw`로 시작하는 서비스와 일치합니다.

```console
$ docker service ls -f "id=0bcjw"
ID            NAME   MODE        REPLICAS  IMAGE
0bcjwfh8ychr  redis  replicated  1/1       redis:7.4.1
```

#### label

`label` 필터는 `label`의 존재 여부만으로, 또는 `label`과 값으로 서비스를 일치시킵니다.

다음 필터는 값과 관계없이 `project` 레이블이 있는 모든 서비스와 일치합니다.

```console
$ docker service ls --filter label=project
ID            NAME       MODE        REPLICAS  IMAGE
01sl1rp6nj5u  frontend2  replicated  1/1       nginx:alpine
36xvvwwauej0  frontend   replicated  5/5       nginx:alpine
74nzcxxjv6fq  backend    replicated  3/3       redis:7.4.1
```

다음 필터는 값이 `project-a`인 `project` 레이블이 있는 서비스와만 일치합니다.

```console
$ docker service ls --filter label=project=project-a
ID            NAME      MODE        REPLICAS  IMAGE
36xvvwwauej0  frontend  replicated  5/5       nginx:alpine
74nzcxxjv6fq  backend   replicated  3/3       redis:7.4.1
```

#### mode

`mode` 필터는 서비스의 모드(`replicated` 또는 `global`)와 일치합니다.

다음 필터는 `global` 서비스만 일치시킵니다.

```console
$ docker service ls --filter mode=global
ID                  NAME                MODE                REPLICAS            IMAGE
w7y0v2yrn620        top                 global              1/1                 busybox
```

#### name

`name` 필터는 서비스 이름의 전체 또는 접두사와 일치합니다.

다음 필터는 이름이 `redis`로 시작하는 서비스와 일치합니다.

```console
$ docker service ls --filter name=redis
ID            NAME   MODE        REPLICAS  IMAGE
0bcjwfh8ychr  redis  replicated  1/1       redis:7.4.1
```

### 출력 형식 지정(--format) {#format}

서식 옵션(`--format`)은 Go 템플릿을 사용해 서비스 출력을 보기 좋게 표시합니다.

Go 템플릿에 사용할 수 있는 유효한 자리 표시자는 다음과 같습니다.

| 플레이스홀더 | 설명                                    |
|-------------|-----------------------------------------|
| `.ID`       | 서비스 ID                               |
| `.Name`     | 서비스 이름                             |
| `.Mode`     | 서비스 모드(replicated, global)         |
| `.Replicas` | 서비스 레플리카                         |
| `.Image`    | 서비스 이미지                           |
| `.Ports`    | ingress 모드로 게시된 서비스 포트       |

`--format` 옵션을 사용하면 `service ls` 명령은 템플릿에 선언된 그대로 데이터를 출력하거나, `table` 지시문을 사용하는 경우 열 제목도 함께 포함합니다.

다음 예시는 제목이 없는 템플릿을 사용하며, 모든 서비스의 `ID`, `Mode`, `Replicas` 항목을 콜론(`:`)으로 구분해 출력합니다.

```console
$ docker service ls --format "{{.ID}}: {{.Mode}} {{.Replicas}}"

0zmvwuiu3vue: replicated 10/10
fm6uf97exkul: global 5/5
```

모든 서비스를 JSON 형식으로 나열하려면 `json` 지시문을 사용합니다.

```console
$ docker service ls --format json
{"ID":"ssniordqolsi","Image":"hello-world:latest","Mode":"replicated","Name":"hello","Ports":"","Replicas":"0/1"}
```
