<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/bridge/convert/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose bridge convert

| 설명 | compose 파일을 Kubernetes 매니페스트, Helm 차트 또는 다른 모델로 변환 |
| - | - |
| **사용법** | `docker compose bridge convert` |

## 설명

compose 파일을 Kubernetes 매니페스트, Helm 차트 또는 다른 모델로 변환합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-o, --output` | `out` | Kubernetes 리소스의 출력 디렉터리 |
| `--templates` |  | 변환 템플릿이 있는 디렉터리 |
| `-t, --transformation` |  | compose 모델에 적용할 변환(기본값: docker/compose-bridge-kubernetes) |
| `-y, --yes` |  | 출력 디렉터리 덮어쓰기 확인 메시지에 "yes"로 응답한 것으로 간주합니다. 대화형 확인이 불가능한 스크립트/CI용 |
