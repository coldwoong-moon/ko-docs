<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/history/trace/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx history trace

| 설명 | 빌드 레코드의 OpenTelemetry 트레이스 표시 |
| - | - |
| **사용법** | `docker buildx history trace [OPTIONS] [REF]` |

## 설명

완료된 빌드의 OpenTelemetry 트레이스를 봅니다. 이 명령은 트레이스를 Jaeger UI 뷰어에 로드하고 브라우저에서 엽니다.

이는 빌드 성능, 단계별 소요 시간, 내부 실행 흐름을 분석하는 데 도움이 됩니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--addr`](#addr) | `127.0.0.1:0` | UI 서버를 바인딩할 주소 |
| [`--compare`](#compare) |  | 다른 빌드 레코드와 비교 |

## 예제

### 가장 최근 빌드의 OpenTelemetry 트레이스 열기

이 명령은 임시 Jaeger UI 서버를 시작하고 기본 브라우저를 열어 트레이스를 표시합니다.

```console
docker buildx history trace
```

### 특정 빌드의 트레이스 열기

```console
# Using a build ID
docker buildx history trace qu2gsuo8ejqrwdfii23xkkckt

# Or using a relative offset
docker buildx history trace ^1
```

### 특정 포트에서 Jaeger UI 실행(--addr) {#addr}

```console
# Using a build ID
docker buildx history trace qu2gsuo8ejqrwdfii23xkkckt --addr 127.0.0.1:16686

# Or using a relative offset
docker buildx history trace ^1 --addr 127.0.0.1:16686
```

### 두 빌드 트레이스 비교(--compare) {#compare}

특정 빌드 두 개를 이름으로 비교합니다.

```console
# Using build IDs
docker buildx history trace --compare=qu2gsuo8ejqrwdfii23xkkckt qsiifiuf1ad9pa9qvppc0z1l3

# Or using a single relative offset
docker buildx history trace --compare=^1
```

`--compare`와 함께 참조를 하나만 사용하면 해당 빌드를 가장 최근 빌드와 비교합니다.
