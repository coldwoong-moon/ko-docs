<!-- 원문: https://docs.docker.com/reference/cli/docker/model/uninstall-runner/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker model uninstall-runner

| 설명 | Docker Model Runner 제거(Docker Engine 전용) |
| - | - |
| **사용법** | `docker model uninstall-runner` |

## 설명

Docker Model Runner를 제거합니다(Docker Engine 전용).

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--backend` |  | 지연 설치된 백엔드 제거(예: vllm, diffusers) |
| `--images` |  | docker/model-runner 이미지 제거 |
| `--models` |  | 모델 스토리지 볼륨 제거 |
