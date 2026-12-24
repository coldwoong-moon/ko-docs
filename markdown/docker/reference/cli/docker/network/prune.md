<!-- 원문: https://docs.docker.com/reference/cli/docker/network/prune/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker network prune

| 설명 | 사용하지 않는 모든 네트워크 제거 |
| - | - |
| **사용법** | `docker network prune [OPTIONS]` |

## 설명

사용하지 않는 모든 네트워크를 제거합니다. 사용하지 않는 네트워크란 어떤 컨테이너에서도 참조하지 않는 네트워크입니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--filter`](#filter) |  | 필터 값 제공(예: `until=<timestamp>`) |
| `-f, --force` |  | 확인 메시지를 표시하지 않음 |

## 예제

```console
$ docker network prune

WARNING! This will remove all custom networks not used by at least one container.
Are you sure you want to continue? [y/N] y
Deleted Networks:
n1
n2
```

### 필터링(--filter) {#filter}

필터링 플래그(`--filter`)의 형식은 "key=value"입니다. 필터가 둘 이상이면 플래그를 여러 번 전달합니다(예: `--filter "foo=bar" --filter "bif=baz"`).

여러 필터를 제공하면 다음과 같이 결합됩니다.

- **서로 다른 키**를 사용하는 여러 필터는 AND 논리로 결합됩니다.
    네트워크가 정리되려면 모든 필터 조건을 충족해야 합니다.
- **같은 키**를 사용하는 여러 필터는 OR 논리로 결합됩니다.
    네트워크가 해당 키의 값 중 하나라도 일치하면 정리됩니다.

예를 들어 `--filter "label=foo" --filter "until=24h"`는 `foo` 레이블이 **있고** 만들어진 지 24시간이 넘은 네트워크를 정리합니다. 반대로 `--filter "label=foo" --filter "label=bar"`는 `foo` **또는** `bar` 레이블 중 **하나라도** 있는 네트워크를 정리합니다.

현재 지원되는 필터는 다음과 같습니다.

* until(`<timestamp>`) - 지정한 타임스탬프 이전에 만들어진 네트워크만 제거합니다.
* label(`label=<key>`, `label=<key>=<value>`, `label!=<key>` 또는 `label!=<key>=<value>`) - 지정한 레이블이 있는(`label!=...`을 사용한 경우에는 없는) 네트워크만 제거합니다.

`until` 필터에는 Unix 타임스탬프, 날짜 형식의 타임스탬프, 또는 [ParseDuration](https://pkg.go.dev/time#ParseDuration)이 지원하는 Go 기간 문자열(예: `10m`, `1h30m`)을 사용할 수 있으며, 기간은 데몬 머신의 시간을 기준으로 계산됩니다. 날짜 형식의 타임스탬프로 지원되는 형식은 RFC3339Nano, RFC3339, `2006-01-02T15:04:05`, `2006-01-02T15:04:05.999999999`, `2006-01-02T07:00`, `2006-01-02`입니다. 타임스탬프 끝에 `Z`나 `+-00:00` 시간대 오프셋을 제공하지 않으면 데몬의 로컬 시간대가 사용됩니다. Unix 타임스탬프를 제공할 때는 seconds[.nanoseconds]를 입력합니다. 여기서 seconds는 1970년 1월 1일(UTC/GMT 자정) 이후 경과한 초 수(윤초 제외, Unix epoch 또는 Unix 시간이라고도 함)이고, 선택적인 .nanoseconds 필드는 아홉 자리를 넘지 않는 초의 소수 부분입니다.

`label` 필터는 두 가지 형식을 받습니다. 하나는 `label=...`(`label=<key>` 또는 `label=<key>=<value>`)로, 지정한 레이블이 있는 네트워크를 제거합니다. 다른 하나는 `label!=...`(`label!=<key>` 또는 `label!=<key>=<value>`)로, 지정한 레이블이 없는 네트워크를 제거합니다.

다음은 만들어진 지 5분이 넘은 네트워크를 제거합니다. `bridge`, `host`, `none` 같은 시스템 네트워크는 절대 정리되지 않는다는 점에 유의하세요.

```console
$ docker network ls

NETWORK ID          NAME                DRIVER              SCOPE
7430df902d7a        bridge              bridge              local
ea92373fd499        foo-1-day-ago       bridge              local
ab53663ed3c7        foo-1-min-ago       bridge              local
97b91972bc3b        host                host                local
f949d337b1f5        none                null                local

$ docker network prune --force --filter until=5m

Deleted Networks:
foo-1-day-ago

$ docker network ls

NETWORK ID          NAME                DRIVER              SCOPE
7430df902d7a        bridge              bridge              local
ab53663ed3c7        foo-1-min-ago       bridge              local
97b91972bc3b        host                host                local
f949d337b1f5        none                null                local
```
