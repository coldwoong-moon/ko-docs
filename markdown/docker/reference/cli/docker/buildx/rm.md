<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/rm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx rm

| 설명 | 하나 이상의 빌더 인스턴스 제거 |
| - | - |
| **사용법** | `docker buildx rm [OPTIONS] [NAME...]` |

## 설명

지정한 빌더 또는 현재 빌더를 제거합니다. 기본 빌더를 제거하려고 하면 아무 동작도 하지 않습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--all-inactive`](#all-inactive) |  | 모든 비활성 빌더 제거 |
| [`-f, --force`](#force) |  | 확인 메시지를 표시하지 않음 |
| [`--keep-daemon`](#keep-daemon) |  | BuildKit 데몬을 계속 실행 |
| [`--keep-state`](#keep-state) |  | BuildKit 상태 유지 |
| `--timeout` | `20s` | 빌더 상태를 로드하는 기본 타임아웃 재정의 |

## 예제

### 모든 비활성 빌더 제거(--all-inactive) {#all-inactive}

실행 중 상태가 아닌 빌더를 제거합니다.

```console
$ docker buildx rm --all-inactive
WARNING! This will remove all builders that are not in running state. Are you sure you want to continue? [y/N] y
```

### 구성된 빌더 인스턴스 재정의(--builder) {#builder}

[`buildx --builder`](index.md#builder)와 같습니다.

### 확인 메시지를 표시하지 않음(--force) {#force}

비활성 빌더를 제거하기 전에 확인 메시지를 표시하지 않습니다.

```console
$ docker buildx rm --all-inactive --force
```

### BuildKit 데몬을 계속 실행(--keep-daemon) {#keep-daemon}

buildx 컨텍스트가 제거된 후에도 BuildKit 데몬을 계속 실행합니다. BuildKit 데몬과 buildx 컨텍스트를 독립적으로 관리할 때 유용합니다. [`docker-container`](../../../../build/builders/drivers/docker-container.md) 및 [`kubernetes`](../../../../build/builders/drivers/kubernetes.md) 드라이버에서만 지원됩니다.

### BuildKit 상태 유지(--keep-state) {#keep-state}

같은 이름의 새 빌더가 재사용할 수 있도록 BuildKit 상태를 유지합니다. 현재 [`docker-container` 드라이버](../../../../build/builders/drivers/docker-container.md)에서만 지원됩니다.
