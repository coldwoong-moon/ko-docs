<!-- 원문: https://docs.docker.com/reference/cli/docker/container/inspect/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container inspect

| 설명 | 하나 이상의 컨테이너에 대한 상세 정보 표시 |
| - | - |
| **사용법** | `docker container inspect [OPTIONS] CONTAINER [CONTAINER...]` |

## 설명

하나 이상의 컨테이너에 대한 상세 정보를 표시합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-f, --format` |  | 사용자 지정 템플릿을 사용하여 출력 형식 지정:<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿을 사용하여 출력합니다.<br>템플릿을 사용한 출력 형식 지정에 대한 자세한 내용은 <https://docs.docker.com/go/formatting/>을 참고하세요 |
| `-s, --size` |  | 총 파일 크기 표시 |
