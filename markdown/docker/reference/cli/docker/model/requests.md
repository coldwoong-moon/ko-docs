<!-- 원문: https://docs.docker.com/reference/cli/docker/model/requests/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker model requests

| 설명 | Docker Model Runner에서 요청+응답 가져오기 |
| - | - |
| **사용법** | `docker model requests [OPTIONS]` |

## 설명

Docker Model Runner에서 요청+응답을 가져옵니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-f, --follow` |  | 요청 스트림 따라가기 |
| `--include-existing` |  | 따라가기를 시작할 때 기존 요청 포함(--follow와 함께만 사용 가능) |
| `--model` |  | 요청을 필터링할 모델 지정 |
