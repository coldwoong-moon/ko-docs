<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/catalog/server/ls/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp catalog server ls

| 설명 | 카탈로그의 서버 목록 표시 |
| - | - |
| **사용법** | `docker mcp catalog server ls <oci-reference>` |
| **별칭** | `docker mcp catalog server list` |

## 설명

카탈로그의 모든 서버를 나열합니다.

--filter를 사용해 쿼리와 일치하는 서버를 검색합니다(서버 이름에 대해 대소문자를 구분하지 않는 부분 문자열 일치). 필터는 key=value 형식을 사용합니다(예: name=github).

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-f, --filter` |  | 출력 필터링(예: name=github) |
| `--format` | `human` | 지원되는 값: json, yaml, human. |

## 예제

# 카탈로그의 모든 서버 나열하기

docker mcp catalog server ls mcp/docker-mcp-catalog:latest

# 이름으로 서버 필터링하기

docker mcp catalog server ls mcp/docker-mcp-catalog:latest --filter name=github

# 여러 필터 결합하기(짧은 플래그 사용)

docker mcp catalog server ls mcp/docker-mcp-catalog:latest -f name=slack -f name=github

# JSON 형식으로 출력하기

docker mcp catalog server ls mcp/docker-mcp-catalog:latest --format json
