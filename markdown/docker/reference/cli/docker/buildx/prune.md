<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/prune/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx prune

| 설명 | 빌드 캐시 제거 |
| - | - |
| **사용법** | `docker buildx prune` |

## 설명

선택한 빌더의 빌드 캐시를 지웁니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-a, --all`](#all) |  | 내부/프런트엔드 이미지 포함 |
| [`--filter`](#filter) |  | 필터 값 제공 |
| `-f, --force` |  | 확인 메시지를 표시하지 않음 |
| [`--max-used-space`](#max-used-space) |  | 캐시로 유지할 수 있는 최대 디스크 공간 |
| [`--min-free-space`](#min-free-space) |  | 정리 후 목표 여유 디스크 공간 |
| [`--reserved-space`](#reserved-space) |  | 캐시로 항상 유지할 수 있는 디스크 공간 |
| `--timeout` | `20s` | 빌더 상태를 로드하는 기본 타임아웃 재정의 |
| `--verbose` |  | 더 자세한 출력 제공 |

## 예제

### 내부/프런트엔드 이미지 포함(--all) {#all}

`--all` 플래그는 내부 헬퍼 이미지와, `#syntax=` 지시자 또는 `BUILDKIT_SYNTAX` 빌드 인수로 설정한 프런트엔드 이미지를 지울 수 있게 합니다.

### 필터 값 제공(--filter) {#filter}

`--filter` 플래그를 사용하여 삭제할 캐시 레코드를 세밀하게 제어할 수 있습니다.

필터 형식은 `<key><op><value>` 형태이며 셀렉터라고 합니다. 필터가 참이 되려면 모든 셀렉터가 대상 객체와 일치해야 합니다. 연산자는 같음을 나타내는 `=`, 같지 않음을 나타내는 `!=`, 정규식을 나타내는 `~=`로 정의됩니다.

유효한 필터 키는 다음과 같습니다.

- `until` 플래그는 최근 지정한 기간 안에 사용된 레코드를 유지합니다.
    값은 `24h` 또는 `2h30m` 같은 기간 문자열이며, 허용되는 단위는
    `(h)ours`, `(m)inutes`, `(s)econds`입니다.
- `id` 플래그는 특정 이미지 ID를 대상으로 합니다.
- `parents` 플래그는 지정한 이미지 ID의 부모인 레코드를
    대상으로 합니다. 여러 부모 ID는 세미콜론(`;`)으로 구분합니다.
- `description` 플래그는 설명에 지정한 부분 문자열이 있는 레코드를
    대상으로 합니다.
- `inuse` 플래그는 현재 사용 중이어서 회수할 수 없는 레코드를
    대상으로 합니다.
- `mutable` 플래그는 변경 가능한 레코드를 대상으로 합니다.
- `immutable` 플래그는 변경 불가능한 레코드를 대상으로 합니다.
- `shared` 플래그는 다른 리소스(보통 이미지)와 공유되는 레코드를
    대상으로 합니다.
- `private` 플래그는 공유되지 않는 레코드를 대상으로 합니다.
- `type` 플래그는 유형별로 레코드를 대상으로 합니다. 유효한 유형은 다음과 같습니다.

    - `internal`
    - `frontend`
    - `source.local`
    - `source.git.checkout`
    - `exec.cachemount`
    - `regular`

예는 다음과 같습니다.

```console
docker buildx prune --filter "until=24h"
docker buildx prune --filter "description~=golang"
docker buildx prune --filter "parents=dpetmoi6n0yqanxjqrbnofz9n;kgoj0q6g57i35gdyrv546alz7"
docker buildx prune --filter "type=source.local"
docker buildx prune --filter "type!=exec.cachemount"
```

!!! note "Note"

    여러 `--filter` 플래그는 AND로 결합됩니다.

### 캐시로 유지할 수 있는 최대 디스크 공간(--max-used-space) {#max-used-space}

`--max-used-space` 플래그를 사용하면 빌드 캐시가 사용할 수 있는 최대 디스크 공간을 설정할 수 있습니다. 캐시가 이 값보다 많은 디스크 공간을 사용하고 있으면, 총 사용 공간이 지정한 값 이하가 될 때까지 가장 오랫동안 사용되지 않은 캐시 레코드부터 삭제됩니다.

값은 바이트 단위로 지정합니다. `128mb`, `2gb` 등 사람이 읽기 쉬운 메모리 문자열을 사용할 수 있습니다. 단위는 대소문자를 구분하지 않습니다.

### 정리 후 목표 여유 디스크 공간(--min-free-space) {#min-free-space}

`--min-free-space` 플래그를 사용하면 정리 후 확보되어야 하는 목표 여유 디스크 공간을 설정할 수 있습니다. 사용 가능한 디스크 공간이 이 값보다 적으면, 사용 가능한 여유 공간이 지정한 값 이상이 될 때까지 가장 오랫동안 사용되지 않은 캐시 레코드부터 삭제됩니다.

값은 바이트 단위로 지정합니다. `128mb`, `2gb` 등 사람이 읽기 쉬운 메모리 문자열을 사용할 수 있습니다. 단위는 대소문자를 구분하지 않습니다.

### 캐시로 항상 유지할 수 있는 디스크 공간(--reserved-space) {#reserved-space}

`--reserved-space` 플래그를 사용하면 빌드 캐시용으로 항상 유지되어야 하는 디스크 공간을 설정할 수 있습니다. 사용 가능한 디스크 공간이 이 값보다 적으면, 사용 가능한 여유 공간이 지정한 값 이상이 될 때까지 가장 오랫동안 사용되지 않은 캐시 레코드부터 삭제됩니다.

값은 바이트 단위로 지정합니다. `128mb`, `2gb` 등 사람이 읽기 쉬운 메모리 문자열을 사용할 수 있습니다. 단위는 대소문자를 구분하지 않습니다.

### 구성된 빌더 인스턴스 재정의(--builder) {#builder}

[`buildx --builder`](index.md#builder)와 같습니다.
