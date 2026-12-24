<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/wait/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose wait

| 설명 | 모든(또는 지정한) 서비스의 컨테이너가 중지될 때까지 대기합니다. |
| - | - |
| **사용법** | `docker compose wait SERVICE [SERVICE...] [OPTIONS]` |

## 설명

모든(또는 지정한) 서비스의 컨테이너가 중지될 때까지 대기합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--down-project` |  | 첫 번째 컨테이너가 중지되면 프로젝트 제거 |
