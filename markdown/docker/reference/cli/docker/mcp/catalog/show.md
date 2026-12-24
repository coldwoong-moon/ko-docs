<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/catalog/show/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp catalog show

| 설명 | 카탈로그 표시 |
| - | - |
| **사용법** | `docker mcp catalog show <oci-reference> [--pull <pull-option>]` |

## 설명

카탈로그를 표시합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--format` | `human` | 지원되는 값: json, yaml, human. |
| `--no-tools` |  | 출력에서 도구 제외(사용 중단, 대신 --yq 사용) |
| `--pull` | `never` | 지원되는 값: missing, never, always, initial, exists 또는 기간(예: '1h', '1d'). 기간은 마지막 업데이트 이후의 시간을 나타냅니다. |
| `--yq` |  | 출력에 적용할 YQ 표현식 |
