<!-- 원문: https://docs.docker.com/reference/cli/docker/desktop/enable/model-runner/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker desktop enable model-runner

| 설명 | Docker Model Runner 설정 관리 |
| - | - |
| **사용법** | `docker desktop enable model-runner [OPTIONS]` |

## 설명

'docker model'에서 사용하는 Docker Model Runner 설정을 활성화하고 관리합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--no-tcp` |  | TCP 연결을 비활성화합니다. --tcp와 함께 사용할 수 없습니다. |
| `--tcp` | `12434` | 연결용 TCP 포트를 활성화하거나 변경합니다(1-65535). --no-tcp와 함께 사용할 수 없습니다. |
| `--cors` | `all` | CORS 구성입니다. `all`, `none` 또는 허용할 출처를 쉼표로 구분한 목록을 사용할 수 있습니다. |
| `--gpu` |  | Model Runner의 GPU 지원을 활성화합니다(Windows 전용). |
