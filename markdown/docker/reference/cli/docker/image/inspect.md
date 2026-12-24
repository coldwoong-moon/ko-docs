<!-- 원문: https://docs.docker.com/reference/cli/docker/image/inspect/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker image inspect

| 설명 | 하나 이상의 이미지에 대한 자세한 정보 표시 |
| - | - |
| **사용법** | `docker image inspect [OPTIONS] IMAGE [IMAGE...]` |

## 설명

하나 이상의 이미지에 대한 자세한 정보를 표시합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-f, --format` |  | 사용자 지정 템플릿으로 출력 형식 지정:<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿을 사용해 출력<br>템플릿으로 출력 형식을 지정하는 방법은 <https://docs.docker.com/go/formatting/>을 참고하세요 |
| `--platform` |  | (API 1.49+) 멀티 플랫폼 이미지의 특정 플랫폼을 검사합니다.<br>이미지나 서버가 멀티 플랫폼을 지원하지 않는 경우 플랫폼이 일치하지 않으면 명령이 오류를 냅니다.<br>'os[/arch[/variant]]': 명시적 플랫폼(예: linux/amd64) |
