<!-- 원문: https://docs.docker.com/reference/cli/docker/mcp/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker mcp

| 설명 | MCP 서버와 클라이언트 관리 |
| - | - |

## 설명

MCP Gateway는 Model Context Protocol(MCP) 서버와 클라이언트를 오케스트레이션하기 위한 Docker의 오픈 소스 엔터프라이즈 솔루션입니다.

자세한 내용은 [Docker MCP](../../../../desktop/features/mcp-catalog-and-toolkit/mcp-gateway.md)와 공개 [GitHub 저장소](https://github.com/docker/mcp-gateway)를 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-v, --version` |  | 버전 정보를 출력하고 종료 |

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker mcp catalog`](catalog/index.md) | MCP 서버 OCI 카탈로그 관리 |
| [`docker mcp client`](client/index.md) | MCP 클라이언트 관리 |
| [`docker mcp feature`](feature/index.md) | 실험적 기능 관리 |
| [`docker mcp gateway`](gateway/index.md) | MCP Server 게이트웨이 관리 |
| [`docker mcp profile`](profile/index.md) | 프로필 관리 |
| [`docker mcp secret`](secret/index.md) | 로컬 OS 키체인의 시크릿 관리 |
| [`docker mcp server`](server/index.md) | 서버 관리 |
| [`docker mcp tools`](tools/index.md) | 도구 관리 |
| [`docker mcp version`](version.md) | 버전 정보 표시 |
