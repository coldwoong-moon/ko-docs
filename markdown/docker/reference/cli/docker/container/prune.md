<!-- 원문: https://docs.docker.com/reference/cli/docker/container/prune/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container prune

| 설명 | 중지된 모든 컨테이너 제거 |
| - | - |
| **사용법** | `docker container prune [OPTIONS]` |

## 설명

중지된 모든 컨테이너를 제거합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--filter`](#filter) |  | 필터 값 제공(예: `until=<timestamp>`) |
| `-f, --force` |  | 확인 메시지를 표시하지 않음 |

## 예제

### 컨테이너 정리

```console
$ docker container prune
WARNING! This will remove all stopped containers.
Are you sure you want to continue? [y/N] y
Deleted Containers:
4a7f7eebae0f63178aff7eb0aa39cd3f0627a203ab2df258c1a00b456cf20063
f98f9c2aa1eaf727e4ec9c0283bc7d4aa4762fbdba7f26191f26c97f64090360

Total reclaimed space: 212 B
```

### 필터링(--filter) {#filter}

필터링 플래그(`--filter`)의 형식은 "key=value"입니다. 필터가 둘 이상이면 플래그를 여러 번 전달합니다(예: `--filter "foo=bar" --filter "bif=baz"`).

여러 필터를 제공하면 다음과 같이 결합됩니다.

- **서로 다른 키**를 가진 여러 필터는 AND 논리로 결합됩니다.
    컨테이너가 정리되려면 모든 필터 조건을 만족해야 합니다.
- **같은 키**를 가진 여러 필터는 OR 논리로 결합됩니다.
    컨테이너가 해당 키의 값 중 하나라도 일치하면 정리됩니다.

예를 들어 `--filter "label=foo" --filter "until=24h"`는 `foo` 레이블이 있고 **동시에** 24시간보다 더 전에 생성된 컨테이너를 정리합니다. 반대로 `--filter "label=foo" --filter "label=bar"`는 `foo` **또는** `bar` 레이블 중 **하나라도** 있는 컨테이너를 정리합니다.

현재 지원되는 필터는 다음과 같습니다.

* until (`<timestamp>`) - 지정한 타임스탬프 이전에 생성된 컨테이너만 제거합니다
* label (`label=<key>`, `label=<key>=<value>`, `label!=<key>` 또는 `label!=<key>=<value>`) - 지정한 레이블이 있는(또는 `label!=...`를 사용하는 경우 없는) 컨테이너만 제거합니다.

`until` 필터는 Unix 타임스탬프, 날짜 형식의 타임스탬프 또는 [ParseDuration](https://pkg.go.dev/time#ParseDuration)이 지원하는 Go 기간 문자열(예: `10m`, `1h30m`)일 수 있으며, 데몬 머신의 시간을 기준으로 계산됩니다. 날짜 형식의 타임스탬프에 지원되는 형식에는 RFC3339Nano, RFC3339, `2006-01-02T15:04:05`, `2006-01-02T15:04:05.999999999`, `2006-01-02T07:00`, `2006-01-02`가 있습니다. 타임스탬프 끝에 `Z`나 `+-00:00` 시간대 오프셋을 제공하지 않으면 데몬의 로컬 시간대가 사용됩니다. Unix 타임스탬프를 제공할 때는 seconds[.nanoseconds] 형식으로 입력합니다. 여기서 seconds는 윤초를 제외하고 1970년 1월 1일(UTC/GMT 자정) 이후 경과한 초 수(Unix epoch 또는 Unix 시간이라고도 함)이고, 선택적인 .nanoseconds 필드는 아홉 자리를 넘지 않는 초의 소수 부분입니다.

`label` 필터는 두 가지 형식을 받습니다. 하나는 `label=...`(`label=<key>` 또는 `label=<key>=<value>`)이며, 지정한 레이블이 있는 컨테이너를 제거합니다. 다른 형식은 `label!=...`(`label!=<key>` 또는 `label!=<key>=<value>`)이며, 지정한 레이블이 없는 컨테이너를 제거합니다.

다음은 5분보다 더 전에 생성된 컨테이너를 제거합니다.

```console
$ docker ps -a --format 'table {{.ID}}\t{{.Image}}\t{{.Command}}\t{{.CreatedAt}}\t{{.Status}}'

CONTAINER ID        IMAGE               COMMAND             CREATED AT                      STATUS
61b9efa71024        busybox             "sh"                2017-01-04 13:23:33 -0800 PST   Exited (0) 41 seconds ago
53a9bc23a516        busybox             "sh"                2017-01-04 13:11:59 -0800 PST   Exited (0) 12 minutes ago

$ docker container prune --force --filter "until=5m"

Deleted Containers:
53a9bc23a5168b6caa2bfbefddf1b30f93c7ad57f3dec271fd32707497cb9369

Total reclaimed space: 25 B

$ docker ps -a --format 'table {{.ID}}\t{{.Image}}\t{{.Command}}\t{{.CreatedAt}}\t{{.Status}}'

CONTAINER ID        IMAGE               COMMAND             CREATED AT                      STATUS
61b9efa71024        busybox             "sh"                2017-01-04 13:23:33 -0800 PST   Exited (0) 44 seconds ago
```

다음은 `2017-01-04T13:10:00` 이전에 생성된 컨테이너를 제거합니다.

```console
$ docker ps -a --format 'table {{.ID}}\t{{.Image}}\t{{.Command}}\t{{.CreatedAt}}\t{{.Status}}'

CONTAINER ID        IMAGE               COMMAND             CREATED AT                      STATUS
53a9bc23a516        busybox             "sh"                2017-01-04 13:11:59 -0800 PST   Exited (0) 7 minutes ago
4a75091a6d61        busybox             "sh"                2017-01-04 13:09:53 -0800 PST   Exited (0) 9 minutes ago

$ docker container prune --force --filter "until=2017-01-04T13:10:00"

Deleted Containers:
4a75091a6d618526fcd8b33ccd6e5928ca2a64415466f768a6180004b0c72c6c

Total reclaimed space: 27 B

$ docker ps -a --format 'table {{.ID}}\t{{.Image}}\t{{.Command}}\t{{.CreatedAt}}\t{{.Status}}'

CONTAINER ID        IMAGE               COMMAND             CREATED AT                      STATUS
53a9bc23a516        busybox             "sh"                2017-01-04 13:11:59 -0800 PST   Exited (0) 9 minutes ago
```
