<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/stop/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx stop

| 설명 | 빌더 인스턴스 중지 |
| - | - |
| **사용법** | `docker buildx stop [NAME]` |

## 설명

지정한 빌더 또는 현재 빌더를 중지합니다. 그렇더라도 buildx build가 빌더를 다시 시작하는 것을 막지는 않습니다. 중지의 구현은 드라이버에 따라 다릅니다.

## 예제

### 구성된 빌더 인스턴스 재정의(--builder) {#builder}

[`buildx --builder`](index.md#builder)와 같습니다.
