<!-- 원문: https://docs.docker.com/reference/cli/docker/dhi/customization/edit/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker dhi customization edit

| 설명 | YAML 파일로 기존 사용자 지정 편집 |
| - | - |
| **사용법** | `docker dhi customization edit <file>` |
| **별칭** | `docker dhi customization update` |

## 설명

YAML 파일을 입력으로 사용해 기존 Docker Hardened Images 사용자 지정을 편집합니다. 파일에는 업데이트할 사용자 지정을 식별하는 'id' 필드를 포함한 전체 사용자 지정 구조가 들어 있어야 합니다. 사용자 지정의 이름은 변경할 수 없습니다. 파일의 'name'이 기존 이름과 다르면 무시됩니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--json` |  | JSON 형식으로 출력 |
