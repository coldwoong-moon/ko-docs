<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/cp/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose cp

| 설명 | 서비스 컨테이너와 로컬 파일 시스템 간에 파일/폴더 복사 |
| - | - |
| **사용법** | `docker compose cp [OPTIONS] SERVICE:SRC_PATH DEST_PATH\|- 	docker compose cp [OPTIONS] SRC_PATH\|- SERVICE:DEST_PATH` |

## 설명

서비스 컨테이너와 로컬 파일 시스템 간에 파일/폴더를 복사합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--all` |  | run 명령으로 생성된 컨테이너 포함 |
| `-a, --archive` |  | 아카이브 모드(모든 uid/gid 정보 복사) |
| `-L, --follow-link` |  | SRC_PATH의 심볼릭 링크를 항상 따라감 |
| `--index` |  | 서비스에 레플리카가 여러 개인 경우 컨테이너의 인덱스 |
