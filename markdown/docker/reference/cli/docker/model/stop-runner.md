<!-- 원문: https://docs.docker.com/reference/cli/docker/model/stop-runner/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker model stop-runner

| 설명 | Docker Model Runner 중지(Docker Engine 전용) |
| - | - |
| **사용법** | `docker model stop-runner` |

## 설명

이 명령은 실행 중인 컨테이너를 제거해 Docker Model Runner를 중지하지만, 디스크의 컨테이너 이미지는 보존합니다. 러너를 일시적으로 중지하고 나중에 다시 시작할 계획일 때 이 명령을 사용합니다.

이미지를 포함해 러너를 완전히 제거하려면 대신 `docker model uninstall-runner --images`를 사용합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--models` |  | 모델 스토리지 볼륨 제거 |
