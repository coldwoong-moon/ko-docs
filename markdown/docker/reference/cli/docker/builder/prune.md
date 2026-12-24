<!-- 원문: https://docs.docker.com/reference/cli/docker/builder/prune/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker builder prune

| 설명 | 빌드 캐시 제거 |
| - | - |
| **사용법** | `docker builder prune` |

## 설명

빌드 캐시를 제거합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-a, --all` |  | 댕글링 캐시뿐만 아니라 사용하지 않는 모든 빌드 캐시 제거 |
| `--filter` |  | 필터 값 제공(예: `until=24h`) |
| `-f, --force` |  | 확인 메시지를 표시하지 않음 |
| `--keep-storage` |  | 캐시용으로 유지할 디스크 공간의 양 |
