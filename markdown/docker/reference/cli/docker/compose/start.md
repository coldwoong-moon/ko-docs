<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/start/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose start

| 설명 | 서비스 시작 |
| - | - |
| **사용법** | `docker compose start [SERVICE...]` |

## 설명

서비스의 기존 컨테이너를 시작합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--wait` |  | 서비스가 running\|healthy 상태가 될 때까지 기다립니다. 분리 모드가 적용됩니다. |
| `--wait-timeout` |  | 프로젝트가 running\|healthy 상태가 될 때까지 기다리는 최대 시간(초) |
