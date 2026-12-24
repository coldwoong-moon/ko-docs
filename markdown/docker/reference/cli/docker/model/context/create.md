<!-- 원문: https://docs.docker.com/reference/cli/docker/model/context/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker model context create

| 설명 | 이름이 있는 Model Runner 컨텍스트 생성 |
| - | - |
| **사용법** | `docker model context create NAME` |

## 설명

이름이 있는 Model Runner 컨텍스트를 만듭니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--description` |  | 이 컨텍스트에 대한 사람이 읽기 쉬운 설명(선택 사항) |
| `--host` |  | Model Runner API 기본 URL(예: <http://192.168.1.100:12434>) |
| `--tls` |  | 이 컨텍스트에 대한 연결에 TLS 활성화 |
| `--tls-ca-cert` |  | TLS 검증에 사용할 사용자 지정 CA 인증서 PEM 파일의 경로 |
| `--tls-skip-verify` |  | TLS 서버 인증서 검증 건너뛰기 |
