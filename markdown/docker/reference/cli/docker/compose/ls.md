<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/ls/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose ls

| 설명 | 실행 중인 compose 프로젝트 목록 표시 |
| - | - |
| **사용법** | `docker compose ls [OPTIONS]` |

## 설명

실행 중인 Compose 프로젝트를 나열합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-a, --all` |  | 중지된 모든 Compose 프로젝트 표시 |
| `--filter` |  | 제공된 조건에 따라 출력 필터링 |
| `--format` | `table` | 출력 형식을 지정합니다. 값: [table \| json] |
| `-q, --quiet` |  | 프로젝트 이름만 표시 |
