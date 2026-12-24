<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/volumes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose volumes

| 설명 | 볼륨 목록 표시 |
| - | - |
| **사용법** | `docker compose volumes [OPTIONS] [SERVICE...]` |

## 설명

볼륨을 나열합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--format` | `table` | 사용자 지정 템플릿을 사용하여 출력 형식 지정:<br>'table':            열 머리글이 있는 표 형식으로 출력(기본값)<br>'table TEMPLATE':   지정한 Go 템플릿을 사용하여 표 형식으로 출력<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿을 사용하여 출력합니다.<br>템플릿을 사용한 출력 형식 지정에 대한 자세한 내용은 <https://docs.docker.com/go/formatting/>을 참고하세요 |
| `-q, --quiet` |  | 볼륨 이름만 표시 |
