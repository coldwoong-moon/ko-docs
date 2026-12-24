<!-- 원문: https://docs.docker.com/reference/cli/docker/desktop/stop/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker desktop stop

| 설명 | Docker Desktop 중지 |
| - | - |
| **사용법** | `docker desktop stop [OPTIONS]` |

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-d, --detach` |  | 요청한 작업이 완료될 때까지 동기적으로 기다리지 않기 |
| `--force` |  | Docker Desktop 강제 중지 |
| `--timeout` |  | 지정한 타임아웃이 지나면 실행 중인 명령을 0이 아닌 종료 코드로 종료합니다. 값이 0(기본값) 또는 -1이면 타임아웃이 없습니다. |
