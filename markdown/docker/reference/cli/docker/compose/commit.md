<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/commit/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose commit

| 설명 | 서비스 컨테이너의 변경 사항에서 새 이미지 생성 |
| - | - |
| **사용법** | `docker compose commit [OPTIONS] SERVICE [REPOSITORY[:TAG]]` |

## 설명

서비스 컨테이너의 변경 사항에서 새 이미지를 생성합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-a, --author` |  | 작성자(예: "John Hannibal Smith <hannibal@a-team.com>") |
| `-c, --change` |  | 생성된 이미지에 Dockerfile 명령어 적용 |
| `--index` |  | 서비스에 레플리카가 여러 개인 경우 컨테이너의 인덱스입니다. |
| `-m, --message` |  | 커밋 메시지 |
| `-p, --pause` | `true` | 커밋 중 컨테이너 일시 중지 |
