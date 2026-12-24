<!-- 원문: https://docs.docker.com/reference/cli/docker/model/reinstall-runner/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker model reinstall-runner

| 설명 | Docker Model Runner 재설치(Docker Engine 전용) |
| - | - |
| **사용법** | `docker model reinstall-runner` |

## 설명

이 명령은 기존 Docker Model Runner 컨테이너를 제거하고 지정한 구성으로 다시 설치합니다. 재설치하는 동안 모델과 이미지는 보존됩니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--backend` |  | 백엔드 지정(llama.cpp\|vllm\|diffusers). 기본값: llama.cpp |
| `--debug` |  | 디버그 로깅 활성화 |
| `--do-not-track` |  | Docker Model Runner에서 모델 사용을 추적하지 않기 |
| `--gpu` | `auto` | GPU 지원 지정(none\|auto\|cuda\|rocm\|musa\|cann) |
| `--host` | `127.0.0.1` | Docker Model Runner를 바인딩할 호스트 주소 |
| `--port` |  | Docker Model Runner의 Docker 컨테이너 포트(기본값: Docker Engine은 12434, Cloud 모드는 12435) |
| `--proxy-cert` |  | 프록시 SSL 검사용 CA 인증서 파일의 경로 |
| `--tls` |  | Docker Model Runner API에 TLS/HTTPS 활성화 |
| `--tls-cert` |  | TLS 인증서 파일의 경로(제공하지 않으면 자동 생성) |
| `--tls-key` |  | TLS 개인 키 파일의 경로(제공하지 않으면 자동 생성) |
| `--tls-port` |  | Docker Model Runner의 TLS 포트(기본값: Docker Engine은 12444, Cloud 모드는 12445) |
