<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/stats/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose stats

| 설명 | 컨테이너 리소스 사용량 통계의 라이브 스트림 표시 |
| - | - |
| **사용법** | `docker compose stats [OPTIONS] [SERVICE]` |

## 설명

컨테이너 리소스 사용량 통계의 라이브 스트림을 표시합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--aggregate` |  | 컨테이너의 리소스 사용량을 합산하여 프로젝트당 한 줄 표시('table' 및 'json' 형식만) |
| `-a, --all` |  | 모든 컨테이너 표시(기본값은 실행 중인 컨테이너만 표시) |
| `--all-projects` |  | 현재 프로젝트 대신 모든 프로젝트의 컨테이너를 해당 프로젝트와 함께 표시('table' 및 'json' 형식만) |
| `--format` |  | 사용자 지정 템플릿을 사용하여 출력 형식 지정:<br>'table':            열 머리글이 있는 표 형식으로 출력(기본값)<br>'table TEMPLATE':   지정한 Go 템플릿을 사용하여 표 형식으로 출력<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿을 사용하여 출력합니다.<br>템플릿을 사용한 출력 형식 지정에 대한 자세한 내용은 <https://docs.docker.com/engine/cli/formatting/>을 참고하세요 |
| `--no-stream` |  | 통계 스트리밍을 비활성화하고 첫 번째 결과만 가져오기 |
| `--no-trunc` |  | 출력을 자르지 않음 |
