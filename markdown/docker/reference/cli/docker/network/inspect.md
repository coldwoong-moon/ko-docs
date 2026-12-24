<!-- 원문: https://docs.docker.com/reference/cli/docker/network/inspect/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker network inspect

| 설명 | 하나 이상의 네트워크에 대한 자세한 정보 표시 |
| - | - |
| **사용법** | `docker network inspect [OPTIONS] NETWORK [NETWORK...]` |

## 설명

하나 이상의 네트워크에 대한 정보를 반환합니다. 기본적으로 이 명령은 모든 결과를 JSON 객체로 표시합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-f, --format` |  | 사용자 지정 템플릿으로 출력 형식 지정:<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿을 사용해 출력<br>템플릿으로 출력 형식을 지정하는 방법은 <https://docs.docker.com/go/formatting/>을 참고하세요 |
| `-v, --verbose` |  | 진단을 위한 자세한 출력 |
