<!-- 원문: https://docs.docker.com/reference/cli/docker/node/ps/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker node ps

| 설명 | 하나 이상의 노드에서 실행 중인 태스크 목록 표시(기본값은 현재 노드) |
| - | - |
| **사용법** | `docker node ps [OPTIONS] [NODE...]` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

Docker가 알고 있는 노드의 모든 태스크를 나열합니다. `-f` 또는 `--filter` 플래그를 사용해 필터링할 수 있습니다. 사용 가능한 필터 옵션에 대한 자세한 내용은 [필터링](#filter) 절을 참고하세요.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-f, --filter`](#filter) |  | 제공된 조건에 따라 출력 필터링 |
| [`--format`](#format) |  | Go 템플릿을 사용해 태스크를 보기 좋게 출력 |
| `--no-resolve` |  | ID를 이름으로 매핑하지 않기 |
| `--no-trunc` |  | 출력을 자르지 않기 |
| `-q, --quiet` |  | 태스크 ID만 표시 |

## 예제

```console
$ docker node ps swarm-manager1

NAME                                IMAGE        NODE            DESIRED STATE  CURRENT STATE
redis.1.7q92v0nr1hcgts2amcjyqg3pq   redis:7.4.1  swarm-manager1  Running        Running 5 hours
redis.6.b465edgho06e318egmgjbqo4o   redis:7.4.1  swarm-manager1  Running        Running 29 seconds
redis.7.bg8c07zzg87di2mufeq51a2qp   redis:7.4.1  swarm-manager1  Running        Running 5 seconds
redis.9.dkkual96p4bb3s6b10r7coxxt   redis:7.4.1  swarm-manager1  Running        Running 5 seconds
redis.10.0tgctg8h8cech4w0k0gwrmr23  redis:7.4.1  swarm-manager1  Running        Running 5 seconds
```

### 필터링(--filter) {#filter}

필터링 플래그(`-f` 또는 `--filter`)의 형식은 "key=value"입니다. 필터가 둘 이상이면 플래그를 여러 번 전달합니다(예: `--filter "foo=bar"
--filter "bif=baz"`).

현재 지원되는 필터는 다음과 같습니다.

* [name](#name)
* [id](#id)
* [label](#label)
* [desired-state](#desired-state)

#### name

`name` 필터는 태스크 이름의 전체 또는 일부와 일치하는 태스크를 찾습니다.

다음 필터는 이름에 `redis` 문자열이 포함된 모든 태스크와 일치합니다.

```console
$ docker node ps -f name=redis swarm-manager1

NAME                                IMAGE        NODE            DESIRED STATE  CURRENT STATE
redis.1.7q92v0nr1hcgts2amcjyqg3pq   redis:7.4.1  swarm-manager1  Running        Running 5 hours
redis.6.b465edgho06e318egmgjbqo4o   redis:7.4.1  swarm-manager1  Running        Running 29 seconds
redis.7.bg8c07zzg87di2mufeq51a2qp   redis:7.4.1  swarm-manager1  Running        Running 5 seconds
redis.9.dkkual96p4bb3s6b10r7coxxt   redis:7.4.1  swarm-manager1  Running        Running 5 seconds
redis.10.0tgctg8h8cech4w0k0gwrmr23  redis:7.4.1  swarm-manager1  Running        Running 5 seconds
```

#### id

`id` 필터는 태스크의 ID와 일치하는 태스크를 찾습니다.

```console
$ docker node ps -f id=bg8c07zzg87di2mufeq51a2qp swarm-manager1

NAME                                IMAGE        NODE            DESIRED STATE  CURRENT STATE
redis.7.bg8c07zzg87di2mufeq51a2qp   redis:7.4.1  swarm-manager1  Running        Running 5 seconds
```

#### label

`label` 필터는 `label`의 존재 여부만으로, 또는 `label`과 값으로 태스크를 매칭합니다.

다음 필터는 값과 관계없이 `usage` 레이블이 있는 태스크와 일치합니다.

```console
$ docker node ps -f "label=usage"

NAME                               IMAGE        NODE            DESIRED STATE  CURRENT STATE
redis.6.b465edgho06e318egmgjbqo4o  redis:7.4.1  swarm-manager1  Running        Running 10 minutes
redis.7.bg8c07zzg87di2mufeq51a2qp  redis:7.4.1  swarm-manager1  Running        Running 9 minutes
```

#### desired-state

`desired-state` 필터에는 `running`, `shutdown`, `accepted` 값을 사용할 수 있습니다.

### 출력 형식 지정(--format) {#format}

형식 지정 옵션(`--format`)은 Go 템플릿을 사용해 태스크 출력을 보기 좋게 표시합니다.

Go 템플릿에 사용할 수 있는 유효한 자리 표시자는 다음과 같습니다.

| 플레이스홀더     | 설명                                                      |
|-----------------|------------------------------------------------------------------|
| `.ID`           | 태스크 ID                                                          |
| `.Name`         | 태스크 이름                                                        |
| `.Image`        | 태스크 이미지                                                       |
| `.Node`         | 노드 ID                                                          |
| `.DesiredState` | 태스크의 원하는 상태(`running`, `shutdown` 또는 `accepted`) |
| `.CurrentState` | 태스크의 현재 상태                                        |
| `.Error`        | 오류                                                            |
| `.Ports`        | 태스크가 게시한 포트                                             |

`--format` 옵션을 사용하면 `node ps` 명령은 템플릿에 선언된 그대로 데이터를 출력하거나, `table` 지시어를 사용한 경우 열 머리글도 함께 포함합니다.

다음 예제는 머리글이 없는 템플릿을 사용해 모든 태스크의 `Name`과 `Image` 항목을 콜론(`:`)으로 구분해 출력합니다.

```console
$ docker node ps --format "{{.Name}}: {{.Image}}"

top.1: busybox
top.2: busybox
top.3: busybox
```
