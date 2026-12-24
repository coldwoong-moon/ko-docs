<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/catalog/server/remove/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp catalog server remove

| 설명 | 카탈로그에서 MCP 서버 제거 |
| - | - |
| **사용법** | `docker mcp catalog server remove <oci-reference> --name <name1> --name <name2> ...` |
| **별칭** | `docker mcp catalog server rm` |

## 설명

서버 이름으로 카탈로그에서 MCP 서버를 제거합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--name` |  | 제거할 서버 이름(여러 번 지정 가능) |

## 예제

# 이름으로 서버 제거하기

docker mcp catalog server remove mcp/my-catalog:latest --name github --name slack

# 단일 서버 제거하기

docker mcp catalog server remove mcp/my-catalog:latest --name github
