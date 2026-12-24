<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# Model Context Protocol(MCP)이란?

MCP(Model Context Protocol)는 AI 애플리케이션을 외부 시스템에 연결하기 위한 오픈 소스 표준입니다.

Claude나 ChatGPT 같은 AI 애플리케이션은 MCP를 사용해 데이터 소스(예: 로컬 파일, 데이터베이스), 도구(예: 검색 엔진, 계산기), 워크플로(예: 특화된 프롬프트)에 연결할 수 있습니다. 그 결과 핵심 정보에 접근하고 작업을 수행할 수 있습니다.

MCP를 AI 애플리케이션을 위한 USB-C 포트라고 생각해 보세요. USB-C가 전자 기기를 연결하는 표준화된 방법을 제공하는 것처럼, MCP는 AI 애플리케이션을 외부 시스템에 연결하는 표준화된 방법을 제공합니다.

![AI 애플리케이션(채팅 인터페이스, IDE와 코드 편집기, 그 밖의 AI 애플리케이션)과 데이터 소스 및 도구(데이터와 파일 시스템, 개발 도구, 생산성 도구) 사이의 표준화된 프로토콜인 MCP를 나타낸 다이어그램. 양쪽으로 데이터가 양방향으로 흐른다](../../../../../mcp/images/mcp-simple-diagram.png.webp)

## MCP로 할 수 있는 일

- 에이전트가 Google Calendar와 Notion에 접근해 더욱 개인화된 AI 어시스턴트로 동작할 수 있습니다.
- Claude Code가 Figma 디자인을 사용해 웹 앱 전체를 생성할 수 있습니다.
- 기업용 챗봇이 조직 전체의 여러 데이터베이스에 연결되어 사용자가 채팅으로 데이터를 분석할 수 있습니다.
- AI 모델이 Blender에서 3D 디자인을 만들고 3D 프린터로 출력할 수 있습니다.

## MCP가 중요한 이유

생태계에서 어떤 위치에 있느냐에 따라 MCP는 다양한 이점을 줄 수 있습니다.

- **개발자**: MCP는 AI 애플리케이션이나 에이전트를 만들거나 이와 통합할 때 드는 개발 시간과 복잡성을 줄여 줍니다.
- **AI 애플리케이션 또는 에이전트**: MCP는 데이터 소스, 도구, 앱으로 이루어진 생태계에 접근하게 해 주어 기능을 강화하고 최종 사용자 경험을 개선합니다.
- **최종 사용자**: MCP 덕분에 AI 애플리케이션이나 에이전트의 능력이 향상되어, 필요할 때 사용자의 데이터에 접근하고 사용자를 대신해 작업을 수행할 수 있습니다.

## 폭넓은 생태계 지원

MCP는 다양한 클라이언트와 서버에서 지원하는 개방형 프로토콜입니다. [Claude](https://claude.com/docs/connectors/building)와 [ChatGPT](https://developers.openai.com/api/docs/mcp/) 같은 AI 어시스턴트, [Visual Studio Code](https://code.visualstudio.com/docs/copilot/chat/mcp-servers), [Cursor](https://cursor.com/docs/context/mcp), [MCPJam](https://docs.mcpjam.com/getting-started) 같은 개발 도구를 비롯해 많은 제품이 MCP를 지원하므로, 한 번 만들어 어디에나 통합하기 쉽습니다.

## 만들기 시작하기

- **[서버 만들기](../develop/build-server.md)**: 데이터와 도구를 노출하는 MCP 서버를 만듭니다

- **[클라이언트 만들기](../develop/build-client.md)**: MCP 서버에 연결하는 애플리케이션을 개발합니다

- **[MCP Apps 만들기](../../../extensions/apps/overview.md)**: AI 클라이언트 안에서 실행되는 대화형 앱을 만듭니다

## 더 알아보기

- **[아키텍처](../learn/architecture.md)**: MCP의 핵심 개념과 아키텍처를 알아봅니다

- **[보안](../tutorials/security/security_best_practices.md)**: MCP의 보안 고려 사항과 모범 사례를 이해합니다

## 커뮤니티

- **[기여하기](https://modelcontextprotocol.io/community/contributing)**: MCP에 참여하고 기여하는 방법을 알아봅니다
