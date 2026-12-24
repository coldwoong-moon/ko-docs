<!-- 원문: https://docs.docker.com/reference/cli/docker/desktop/auth/status/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker desktop auth status

| 설명 | 현재 Docker Hub 인증 상태 표시 |
| - | - |
| **사용법** | `docker desktop auth status` |

## 설명

Docker Hub에 로그인되어 있는지 표시하고, 로그인되어 있으면 사용자 이름, 이메일, 요금제, 조직, 정책 플래그를 표시합니다.

인증 토큰은 절대 출력되지 않습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--format` | `pretty` | 출력 형식 지정. 허용되는 값: pretty, json |
