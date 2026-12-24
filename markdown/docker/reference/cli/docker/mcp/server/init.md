<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/server/init/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp server init

| 설명 | 새 MCP 서버 프로젝트 초기화 |
| - | - |
| **사용법** | `docker mcp server init <directory>` |

## 설명

지정한 디렉터리에 상용구 코드, Dockerfile, compose.yaml이 포함된 새 MCP 서버 프로젝트를 초기화합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--language` | `go` | 서버의 프로그래밍 언어(현재 'go'만 지원) |
| `--template` | `basic` | 사용할 템플릿(basic, chatgpt-app-basic) |
