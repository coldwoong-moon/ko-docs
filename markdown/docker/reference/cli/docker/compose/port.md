<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/port/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose port

| 설명 | 서비스의 포트 매핑 목록 표시 또는 특정 매핑의 공개 포트 출력 |
| - | - |
| **사용법** | `docker compose port [OPTIONS] SERVICE [PRIVATE_PORT]` |

## 설명

서비스의 포트 매핑을 나열하거나 특정 매핑의 공개 포트를 출력합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--index` |  | 서비스에 레플리카가 여러 개인 경우 컨테이너의 인덱스 |
| `--protocol` | `tcp` | tcp 또는 udp |
