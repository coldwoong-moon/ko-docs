<!-- 원문: https://docs.docker.com/reference/cli/docker/model/launch/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker model launch

| 설명 | Docker Model Runner를 사용하도록 구성된 앱 실행 |
| - | - |
| **사용법** | `docker model launch [APP] [-- APP_ARGS...]` |

## 설명

Docker Model Runner를 사용하도록 구성된 앱을 실행합니다.

인수 없이 실행하면 지원되는 모든 앱을 나열합니다.

지원되는 앱: anythingllm, claude, codex, openclaw, opencode, openwebui

예:
docker model launch
docker model launch opencode
docker model launch claude -- --help
docker model launch openwebui --port 3000
docker model launch claude --config

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--config` |  | 앱을 실행하지 않고 구성 출력 |
| `--detach` |  | 컨테이너화된 앱을 백그라운드에서 실행 |
| `--dry-run` |  | 실행하지 않고 실행될 내용 출력 |
| `--image` |  | 컨테이너화된 앱의 컨테이너 이미지 재정의 |
| `--model` |  | 사용할 모델(opencode용) |
| `--port` |  | 노출할 호스트 포트(웹 UI) |
