<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/policy/eval/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx policy eval

| 설명 | 소스에 대한 정책 평가 |
| - | - |
| **사용법** | `docker buildx policy eval [OPTIONS] source` |

## 설명

소스에 대한 정책을 평가합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--fields` |  | 평가할 필드 |
| `-f, --file` | `Dockerfile` | 평가할 정책 파일 이름 |
| `--platform` |  | 정책 평가의 대상 플랫폼 |
| `--print` |  | 정책 출력 표시 |
