<!-- 원문: https://docs.docker.com/reference/cli/docker/model/start-runner/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker model start-runner

| 설명 | Docker Model Runner 시작(Docker Engine 전용) |
| - | - |
| **사용법** | `docker model start-runner` |

## 설명

이 명령은 컨테이너 이미지를 풀하지 않고 Docker Model Runner를 시작합니다. 필요한 이미지가 이미 로컬에 있을 때 이 명령을 사용해 러너를 시작합니다.

처음 설정하거나 최신 이미지를 사용하도록 하려면 대신 `docker model install-runner`를 사용합니다.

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
