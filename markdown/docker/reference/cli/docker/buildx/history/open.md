<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/history/open/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx history open

| 설명 | Docker Desktop에서 빌드 레코드 열기 |
| - | - |
| **사용법** | `docker buildx history open [OPTIONS] [REF]` |

## 설명

시각적으로 검사할 수 있도록 Docker Desktop에서 빌드 레코드를 엽니다. 호스트 머신에 Docker Desktop이 설치되어 실행 중이어야 합니다.

## 예제

### Docker Desktop에서 가장 최근 빌드 열기

```console
docker buildx history open
```

기본적으로 현재 빌더에서 가장 최근 빌드를 엽니다.

### 특정 빌드 열기

```console
# Using a build ID
docker buildx history open qu2gsuo8ejqrwdfii23xkkckt

# Or using a relative offset
docker buildx history open ^1
```
