<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/catalog/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp catalog create

| 설명 | 프로필, 레거시 카탈로그 또는 커뮤니티 레지스트리에서 새 카탈로그 생성 |
| - | - |
| **사용법** | `docker mcp catalog create <oci-reference> [--server <ref1> --server <ref2> ...] [--from-profile <profile-id>] [--from-legacy-catalog <url>] [--from-community-registry <hostname>] [--title <title>]` |

## 설명

프로필, 레거시 카탈로그 또는 커뮤니티 레지스트리에서 새 카탈로그를 만듭니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--from-community-registry` |  | 서버를 가져올 커뮤니티 레지스트리 호스트 이름(예: registry.modelcontextprotocol.io) |
| `--from-legacy-catalog` |  | 카탈로그를 생성할 레거시 카탈로그 URL |
| `--from-profile` |  | 카탈로그를 생성할 프로필 ID |
| `--server` |  | 포함할 서버로, URI로 지정합니다. https:// (MCP Registry 참조), docker:// (Docker 이미지 참조), catalog:// (카탈로그 참조) 또는 file:// (로컬 파일 경로). 여러 번 지정할 수 있습니다. |
| `--title` |  | 카탈로그의 제목 |
