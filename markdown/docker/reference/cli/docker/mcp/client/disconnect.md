<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/client/disconnect/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp client disconnect

| 설명 | 클라이언트에서 Docker MCP Toolkit 연결 해제. 지원되는 클라이언트: claude-code claude-desktop cline codex continue crush cursor gemini goose gordon kiro lmstudio opencode sema4 vscode zed |
| - | - |
| **사용법** | `docker mcp client disconnect [OPTIONS] <mcp-client>  Supported clients: claude-code claude-desktop cline codex continue crush cursor gemini goose gordon kiro lmstudio opencode sema4 vscode zed` |

## 설명

클라이언트에서 Docker MCP Toolkit의 연결을 해제합니다. 지원되는 클라이언트: claude-code claude-desktop cline codex continue crush cursor gemini goose gordon kiro lmstudio opencode sema4 vscode zed

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-g, --global` |  | 시스템 전체 구성 또는 현재 git 저장소의 클라이언트 설정을 변경합니다. |
| `-q, --quiet` |  | 오류만 표시합니다. |
