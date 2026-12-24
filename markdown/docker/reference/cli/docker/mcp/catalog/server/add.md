<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/catalog/server/add/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp catalog server add

| 설명 | 카탈로그에 MCP 서버 추가 |
| - | - |
| **사용법** | `docker mcp catalog server add <oci-reference> [--server <ref1> --server <ref2> ...]` |

## 설명

다양한 URI 스킴을 사용해 카탈로그에 MCP 서버를 추가합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--server` |  | 포함할 서버로, URI로 지정합니다. https:// (MCP Registry 참조), docker:// (Docker 이미지 참조), catalog:// (카탈로그 참조) 또는 file:// (로컬 파일 경로). 여러 번 지정할 수 있습니다. |

## 예제

# 다른 카탈로그에서 서버 추가하기

docker mcp catalog server add mcp/my-catalog:latest --server catalog://mcp/docker-mcp-catalog:latest/github

# OCI 참조로 서버 추가하기

docker mcp catalog server add mcp/my-catalog:latest --server docker://my-server:latest

# MCP Registry 참조로 서버 추가하기

docker mcp catalog server add mcp/my-catalog:latest --server <https://registry.modelcontextprotocol.io/v0/servers/71de5a2a-6cfb-4250-a196-f93080ecc860>

# 서버 참조 혼합하기

docker mcp catalog server add mcp/my-catalog:latest --server catalog://mcp/docker-mcp-catalog:latest/github --server docker://my-server:latest
