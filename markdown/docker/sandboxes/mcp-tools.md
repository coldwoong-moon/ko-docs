<!-- 원문: https://docs.docker.com/sandboxes/mcp-tools/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MCP 도구

Model Context Protocol(MCP) 서버는 에이전트가 샌드박스에서 호출할 수 있는 도구를 제공합니다. 샌드박스의 MCP 게이트웨이는 각 도구 호출을 서버로 보내고 결과를 에이전트에 반환합니다.

## 에이전트가 서버에 접근하는 방식

샌드박스에 서버를 연결하면 에이전트가 그 서버의 도구에 접근할 수 있습니다. 서비스에 로그인이 필요한 경우 에이전트에 필요한 데이터에 접근할 수 있는 계정으로 연결을 승인하세요.

### 로컬 샌드박스

로컬 게이트웨이는 기본적으로 동적 모드로 시작합니다. 샌드박스는 연결된 서버가 없는 상태로 시작합니다. 에이전트는 도구가 필요해지면 컴퓨터에 등록된 서버를 찾아 연결할 수 있습니다. 등록된 HTTP 서버가 요청 헤더에 API 키를 요구하는 경우 [해당 서버의 헤더 시크릿을 저장](../sandboxes-cli/mcp-gateway.md#manage-header-secrets)하세요.

서버를 직접 선택하려면 정적 모드를 사용하세요. 게이트웨이는 시작할 때 선택한 서버를 로드하며 에이전트는 다른 서버를 찾을 수 없습니다. [CLI로 MCP 모드 선택하기](../sandboxes-cli/mcp-gateway.md#choose-an-mcp-mode)를 참고하세요.

### 클라우드 샌드박스

클라우드 샌드박스는 기본적으로 게이트웨이 없이 시작합니다. 에이전트에 MCP 도구를 제공하려면 시작할 때 서버를 선택하세요. [웹 콘솔](../sandboxes-web/mcp.md#select-tools-for-a-sandbox)에서는 미리 정의된 서버를 선택하거나 사용자 지정 URL을 연결할 수 있습니다. [CLI](../sandboxes-cli/mcp-gateway.md#quick-start)에서는 Docker MCP Catalog의 원격 서버를 선택합니다.

## 도구 접근과 네트워크 접근

에이전트는 게이트웨이를 통해 이슈 트래커의 MCP 도구를 호출하여 티켓을 읽을 수 있습니다. 에이전트가 트래커에 직접 접속하는 명령을 실행하면 샌드박스의 [아웃바운드 네트워크 정책](network-access.md)에 따라 그 직접 연결의 허용 여부가 결정됩니다.

조직이 관리하는 로컬 샌드박스의 경우 관리자는 [MCP 접근 정책을 설정](../ai-governance/organization/policies/mcp.md)하여 개발자가 등록할 수 있는 서버와 에이전트가 게이트웨이를 통해 호출할 수 있는 도구를 제어할 수도 있습니다.
