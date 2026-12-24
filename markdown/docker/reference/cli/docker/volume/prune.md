<!-- 원문: https://docs.docker.com/reference/cli/docker/volume/prune/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker volume prune

| 설명 | 사용하지 않는 로컬 볼륨 제거 |
| - | - |
| **사용법** | `docker volume prune [OPTIONS]` |

## 설명

사용하지 않는 모든 로컬 볼륨을 제거합니다. 사용하지 않는 로컬 볼륨이란 어떤 컨테이너도 참조하지 않는 볼륨입니다. 기본적으로 익명 볼륨만 제거합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-a, --all`](#all) |  | (API 1.42+) 익명 볼륨뿐 아니라 사용하지 않는 모든 볼륨 제거 |
| [`--filter`](#filter) |  | 필터 값 제공(예: `label=<label>`) |
| `-f, --force` |  | 확인 메시지를 표시하지 않음 |

## 예제

```console
$ docker volume prune

WARNING! This will remove anonymous local volumes not used by at least one container.
Are you sure you want to continue? [y/N] y
Deleted Volumes:
07c7bdf3e34ab76d921894c2b834f073721fccfbbcba792aa7648e3a7a664c2e

Total reclaimed space: 36 B
```

### 필터링(--all, -a) {#all}

사용하지 않는 익명 볼륨과 명명된 볼륨을 모두 정리하려면 `--all` 플래그를 사용합니다.

### 필터링(--filter) {#filter}

필터링 플래그(`--filter`)의 형식은 "key=value"입니다. 필터가 둘 이상이면 플래그를 여러 번 전달합니다(예: `--filter "foo=bar" --filter "bif=baz"`).

여러 필터를 제공하면 다음과 같이 결합됩니다.

- **키가 다른** 여러 필터는 AND 논리로 결합됩니다. 볼륨이 모든 필터 조건을 만족해야 정리됩니다.
- **키가 같은** 여러 필터는 OR 논리로 결합됩니다. 볼륨이 해당 키의 값 중 하나라도 일치하면 정리됩니다.

예를 들어 `--filter "label=foo" --filter "label=bar"`는 `foo` **또는** `bar` 레이블 중 **하나라도** 있는 볼륨을 정리하고, `--filter "label=foo" --filter "label!=bar"`는 `foo` 레이블이 있고 **동시에** `bar` 레이블이 없는 볼륨을 정리합니다.

현재 지원되는 필터는 다음과 같습니다.

* label(`label=<key>`, `label=<key>=<value>`, `label!=<key>` 또는 `label!=<key>=<value>`) - 지정한 레이블이 있는(`label!=...`을 사용한 경우에는 없는) 볼륨만 제거합니다.

`label` 필터는 두 가지 형식을 받습니다. 하나는 `label=...`(`label=<key>` 또는 `label=<key>=<value>`)으로, 지정한 레이블이 있는 볼륨을 제거합니다. 다른 하나는 `label!=...`(`label!=<key>` 또는 `label!=<key>=<value>`)으로, 지정한 레이블이 없는 볼륨을 제거합니다.
