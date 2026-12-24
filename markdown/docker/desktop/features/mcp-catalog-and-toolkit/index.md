<!-- 원문: https://docs.docker.com/ai/mcp-catalog-and-toolkit/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker MCP Catalog and Toolkit

**제공 상태:** 베타

[Model Context Protocol](https://modelcontextprotocol.io/introduction)(MCP)은 AI 애플리케이션이 외부 도구와 데이터 소스에 접근하는 방식을 표준화하는 개방형 프로토콜입니다. MCP는 LLM을 로컬 개발 도구, 데이터베이스, API 및 기타 리소스에 연결하여 기본 학습 범위를 넘어 기능을 확장합니다.

문제는 MCP 서버를 로컬에서 실행하면 운영상의 번거로움이 생긴다는 점입니다. 각 서버는 사용하는 애플리케이션마다 별도로 설치하고 구성해야 합니다. 신뢰할 수 없는 코드를 머신에서 직접 실행하고, 업데이트를 수동으로 관리하고, 의존성 충돌을 직접 해결해야 합니다. Claude용으로 GitHub 서버를 구성한 다음, Cursor용으로 다시 구성하는 식입니다. 그때마다 자격 증명, 권한, 환경 설정을 관리해야 합니다.

## Docker MCP 기능

[MCP Toolkit](toolkit.md)과 [MCP Gateway](mcp-gateway.md)는 중앙 집중식 관리를 통해 이러한 문제를 해결합니다. AI 애플리케이션마다 각 서버를 따로 구성하는 대신, 한 번 설정하고 모든 클라이언트를 연결합니다. 워크플로는 카탈로그, 프로필, 클라이언트라는 세 가지 개념을 중심으로 이루어집니다.

![MCP 개요](../../../../../docker/desktop/features/mcp-catalog-and-toolkit/images/mcp_toolkit.avif)

[카탈로그](catalog.md)는 엄선된 MCP 서버 모음입니다. Docker MCP Catalog는 버전 관리, 출처 정보, 보안 업데이트가 포함된 컨테이너 이미지로 패키징된 300개 이상의 검증된 서버를 제공합니다. 조직은 팀에 승인된 서버로 [사용자 지정 카탈로그](catalog.md#custom-catalogs)를 만들 수 있습니다.

[프로필](profiles.md)은 서로 다른 프로젝트에 맞게 서버를 이름이 지정된 모음으로 정리합니다. "web-dev" 프로필은 GitHub와 Playwright를, "backend" 프로필은 데이터베이스 도구를 사용할 수 있습니다. 프로필은 카탈로그의 컨테이너화된 서버와 원격 MCP 서버를 모두 지원합니다. 프로필을 한 번 구성한 다음 여러 클라이언트에서 함께 사용하거나 팀과 공유하세요.

클라이언트는 프로필에 연결되는 AI 애플리케이션입니다. Claude Code, Cursor, Zed 등은 MCP Gateway를 통해 연결되며, MCP Gateway는 요청을 올바른 서버로 라우팅하고 인증과 수명 주기 관리를 처리합니다.

!!! note "Note"

    Docker AI Governance의 일부인 MCP Gateway는 초대받은 사용자만 사용할 수 있는 기능입니다. 자세한 내용은 [Docker 영업팀에 문의](https://www.docker.com/pricing/contact-sales/)하세요.

## 문서 둘러보기

- [MCP Toolkit 시작하기](get-started.md): MCP Toolkit을 빠르게 설치하고 사용하여 서버와 클라이언트를 설정하는 방법을 알아봅니다.
- [MCP Catalog](catalog.md): Docker가 엄선한 검증된 MCP 서버 모음을 둘러봅니다.
- [MCP 프로필](profiles.md): 서로 다른 프로젝트에 맞게 서버를 프로필로 정리하고 구성을 공유합니다.
- [MCP Toolkit](toolkit.md): Docker Desktop의 UI를 사용하여 MCP 서버를 찾고, 구성하고, 관리합니다.
- [MCP Gateway](mcp-gateway.md): CLI와 Gateway를 사용하여 사용자 지정 구성으로 MCP 서버를 실행합니다.
- [Dynamic MCP](dynamic-mcp.md): 자연어를 사용하여 필요에 따라 MCP 서버를 찾고 추가합니다. 이 기능은 실험적입니다.
- [보안 FAQ](faqs.md): MCP 보안, 자격 증명, 서버 검증에 관해 자주 묻는 질문입니다.
- [CLI 레퍼런스](../../../reference/cli/docker/mcp/index.md): 서버, 클라이언트, 프로필, 카탈로그를 관리하기 위한 MCP 명령과 옵션을 찾아봅니다.
