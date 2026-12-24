<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/profile/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp profile create

| 설명 | 새 MCP 서버 프로필 생성 |
| - | - |
| **사용법** | `docker mcp profile create --name <name> [--id <id>] --server <ref1> --server <ref2> ... [--connect <client1> --connect <client2> ...]` |

## 설명

여러 MCP 서버를 함께 묶는 새 프로필을 만듭니다. 프로필을 사용하면 관련 서버를 하나의 단위로 구성하고 관리할 수 있습니다. 프로필은 카탈로그와 분리되어 있습니다. 서버는 다음 중 하나일 수 있습니다.

- MCP Registry 참조(예: <http://registry.modelcontextprotocol.io/v0/servers/312e45a4-2216-4b21-b9a8-0f1a51425073>)
- docker:// 접두사가 있는 OCI 이미지 참조(예: "docker://my-server:latest"). 이미지는 자체 설명(self-describing) 이미지여야 합니다.
- catalog:// 접두사가 있는 카탈로그 참조(예: "catalog://mcp/docker-mcp-catalog/github+obsidian").
- file:// 접두사가 있는 로컬 파일 참조(예: "file://./server.yaml").

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--connect` |  | 연결할 클라이언트: mcp-client(여러 번 지정 가능). 지원되는 클라이언트: [claude-code claude-desktop cline codex continue crush cursor gemini goose gordon kiro lmstudio opencode sema4 vscode zed] |
| `--id` |  | 프로필의 ID(기본값은 이름을 슬러그로 변환한 값) |
| `--name` |  | 프로필의 이름(필수) |
| `--server` |  | 포함할 서버로, URI로 지정합니다. https:// (MCP Registry 참조), docker:// (Docker 이미지 참조), catalog:// (카탈로그 참조) 또는 file:// (로컬 파일 경로). 여러 번 지정할 수 있습니다. |

## 예제

# 카탈로그의 서버로 프로필 만들기

docker mcp profile create --name dev-tools --server catalog://mcp/docker-mcp-catalog/github+obsidian

# 여러 서버로 프로필 만들기(OCI 참조)

docker mcp profile create --name my-profile --server docker://my-server:latest --server docker://my-other-server:latest

# MCP Registry 참조로 프로필 만들기

docker mcp profile create --name my-profile --server <http://registry.modelcontextprotocol.io/v0/servers/71de5a2a-6cfb-4250-a196-f93080ecc860>

# 생성 시 클라이언트에 연결하기

docker mcp profile create --name dev-tools --connect cursor
