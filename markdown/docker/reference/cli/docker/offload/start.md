<!-- 원문: https://docs.docker.com/reference/cli/docker/offload/start/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker offload start

| 설명 | Docker Offload v1 세션 시작 |
| - | - |
| **사용법** | `docker offload start` |

## 설명

Docker Offload v1 세션을 시작합니다.

이 명령은 Docker Offload v1에 속하며, Docker Desktop 설정에서 **Enable Docker Offload**가 켜져 있을 때 동작합니다. 설정이 꺼져 있거나 표시되지 않으면 Docker 명령은 현재 버전의 Docker Offload를 사용하며, 이 버전에서는 대신 `docker offload create`를 사용합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-a, --account` |  | 사용할 Docker 계정 |
| `--timeout` | `10s` | 엔진이 준비될 때까지 기다리는 시간 |
