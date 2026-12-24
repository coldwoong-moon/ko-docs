<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/export/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose export

| 설명 | 서비스 컨테이너의 파일 시스템을 tar 아카이브로 내보내기 |
| - | - |
| **사용법** | `docker compose export [OPTIONS] SERVICE` |

## 설명

서비스 컨테이너의 파일 시스템을 tar 아카이브로 내보냅니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--index` |  | 서비스에 레플리카가 여러 개인 경우 컨테이너의 인덱스입니다. |
| `-o, --output` |  | STDOUT 대신 파일에 쓰기 |
