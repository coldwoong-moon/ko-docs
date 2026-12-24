<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/history/rm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx history rm

| 설명 | 빌드 레코드 제거 |
| - | - |
| **사용법** | `docker buildx history rm [OPTIONS] [REF...]` |

## 설명

현재 빌더의 기록에서 하나 이상의 빌드 레코드를 제거합니다. ID 또는 오프셋으로 특정 빌드를 제거하거나, `--all` 플래그를 사용하여 모든 레코드를 한 번에 삭제할 수 있습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--all`](#all) |  | 모든 빌드 레코드 제거 |

## 예제

### 특정 빌드 제거

```console
# Using a build ID
docker buildx history rm qu2gsuo8ejqrwdfii23xkkckt

# Or using a relative offset
docker buildx history rm ^1
```

### 여러 빌드 제거

```console
# Using build IDs
docker buildx history rm qu2gsuo8ejqrwdfii23xkkckt qsiifiuf1ad9pa9qvppc0z1l3

# Or using relative offsets
docker buildx history rm ^1 ^2
```

### 현재 빌더에서 모든 빌드 레코드 제거(--all) {#all}

```console
docker buildx history rm --all
```
