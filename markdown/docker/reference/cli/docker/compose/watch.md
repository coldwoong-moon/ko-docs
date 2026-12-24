<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/watch/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose watch

| 설명 | 서비스의 빌드 컨텍스트를 감시하고 파일이 업데이트되면 컨테이너 재빌드/새로 고침 |
| - | - |
| **사용법** | `docker compose watch [SERVICE...]` |

## 설명

서비스의 빌드 컨텍스트를 감시하고 파일이 업데이트되면 컨테이너를 재빌드하거나 새로 고칩니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--no-up` |  | 감시하기 전에 서비스를 빌드 및 시작하지 않음 |
| `--prune` | `true` | 재빌드 시 댕글링 이미지 정리 |
| `--quiet` |  | 빌드 출력 숨기기 |
