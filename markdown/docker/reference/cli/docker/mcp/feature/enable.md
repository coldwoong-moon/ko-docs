<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/feature/enable/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp feature enable

| 설명 | 실험적 기능 활성화 |
| - | - |
| **사용법** | `docker mcp feature enable <feature-name>` |

## 설명

실험적 기능을 활성화합니다.

사용 가능한 기능:
oauth-interceptor      자동 인증을 위한 GitHub OAuth 흐름 가로채기 활성화
mcp-oauth-dcr          자동 OAuth 클라이언트 설정을 위한 Dynamic Client Registration(DCR) 활성화
dynamic-tools          내부 MCP 관리 도구 활성화(mcp-find, mcp-add, mcp-remove)
profiles               프로필 관리 활성화(docker mcp profile <subcommand>)
tool-name-prefix       충돌을 피하기 위해 모든 도구 이름 앞에 서버 이름 추가
