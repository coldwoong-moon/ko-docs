<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/attach/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose attach

| 설명 | 로컬 표준 입력, 출력, 오류 스트림을 서비스의 실행 중인 컨테이너에 연결 |
| - | - |
| **사용법** | `docker compose attach [OPTIONS] SERVICE` |

## 설명

로컬 표준 입력, 출력, 오류 스트림을 서비스의 실행 중인 컨테이너에 연결합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--detach-keys` |  | 컨테이너에서 분리하는 키 시퀀스를 재정의합니다. |
| `--index` |  | 서비스에 레플리카가 여러 개인 경우 컨테이너의 인덱스입니다. |
| `--no-stdin` |  | STDIN을 연결하지 않음 |
| `--sig-proxy` | `true` | 받은 모든 시그널을 프로세스로 프록시 |
