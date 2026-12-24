<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/develop/build-with-agent-skills | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 에이전트 스킬로 만들기

에이전트 스킬을 사용해 AI 코딩 어시스턴트가 MCP 서버를 설계하고 구현하도록 안내합니다

[에이전트 스킬](https://agentskills.io/home)은 AI 코딩 어시스턴트에 작업에 필요한 도메인 지식을 제공하는 이식 가능한 지침 모음입니다. MCP 개발에서는 설계 결정(배포 모델, 도구 패턴, 인증)을 담고 있어, 에이전트가 사용 사례를 질문하고 그에 맞는 서버의 뼈대를 만들 수 있습니다.

## 사용 가능한 스킬

MCP 개발 스킬의 레퍼런스 모음은 [`mcp-server-dev` 플러그인](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/mcp-server-dev)으로 제공됩니다. 함께 조합되는 세 가지 스킬을 제공합니다.

| 스킬 | 목적 |
| --- | --- |
| `build-mcp-server` | 진입점입니다. 사용 사례를 질문하고, 배포 모델과 도구 설계 패턴을 고르고, 특화된 스킬로 연결합니다. |
| `build-mcp-app` | 채팅 안에 인라인으로 렌더링되는 대화형 UI 위젯(폼, 선택기, 대시보드)을 추가합니다. |
| `build-mcpb` | 사용자가 Node나 Python 없이 설치할 수 있도록 로컬 stdio 서버를 런타임과 함께 패키징합니다. |

각 스킬은 `SKILL.md` 파일과, 에이전트가 필요할 때 읽는 보조 자료(인증 흐름, 도구 설계 패턴, 위젯 템플릿, 매니페스트 스키마)가 담긴 `references/` 폴더로 구성됩니다. 파일은 공개 형식을 따르므로 이 표준을 구현한 모든 에이전트에서 동작합니다. 예를 들어 Claude Code에 설치하려면 다음과 같이 합니다.

```bash
/plugin marketplace add anthropics/claude-plugins-official
/plugin install mcp-server-dev
```

다른 에이전트의 경우 스킬이나 확장 카탈로그를 확인하거나, [스킬 디렉터리](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/mcp-server-dev/skills)(`SKILL.md`와 `references/`)를 에이전트의 스킬 위치에 복제하세요.

## 빌드 시작하기

스킬을 설치한 뒤 에이전트에 MCP 서버를 만드는 것을 도와 달라고 요청하세요. 진입 스킬은 자연어 요청에 반응해 실행되며, 에이전트의 스킬 호출 문법을 사용해 직접 호출할 수도 있습니다.

스킬은 코드를 작성하기 전에 짧은 탐색 단계를 거칩니다. 다음에 대한 질문을 받게 됩니다.

- **무엇에 연결하는가**: 클라우드 API, 로컬 프로세스, 파일 시스템, 하드웨어
- **누가 사용하는가**: 본인만, 팀, 또는 설치하는 누구나
- **작업 범위의 크기**: 소수의 작업인지, 큰 API를 감싸는지
- **사용자 상호작용 요구 사항**: 일반 텍스트 결과, [사용자 입력 요청(elicitation)](../../../specification/2026-07-28/client/elicitation.md)을 통한 구조화된 입력, 또는 풍부한 UI 위젯
- **업스트림 인증**: API 키, OAuth 2.0, 또는 없음

처음 보내는 메시지에 이미 이 내용이 담겨 있으면 에이전트는 곧바로 권장 사항으로 넘어갑니다.

## 배포 경로

탐색 결과를 바탕으로 스킬은 네 가지 경로 중 하나를 권장하고 그에 맞는 뼈대를 만듭니다.

**원격 [Streamable HTTP](../../../specification/2026-07-28/basic/transports/streamable-http.md)** 는 클라우드 API를 감싸는 모든 경우의 기본값입니다. 설치 부담이 전혀 없고, 하나의 배포로 모든 사용자를 처리하며, 서버가 리디렉션과 토큰 저장을 처리할 수 있으므로 OAuth 흐름이 제대로 동작합니다. 레퍼런스 스킬에는 Cloudflare Workers와 이식 가능한 Express/FastMCP 구성을 위한 뼈대가 포함되어 있습니다.

**[MCP Apps](../../../extensions/apps/overview.md)** 는 검색 가능한 선택기, 차트, 실시간 대시보드처럼 채팅에 렌더링되는 대화형 위젯으로 서버를 확장합니다. [사용자 입력 요청](../../../specification/2026-07-28/client/elicitation.md)의 평면적인 폼 제약이 맞지 않으면 스킬은 `build-mcp-app`으로 작업을 넘깁니다.

**[MCP Bundles(MCPB)](https://github.com/modelcontextprotocol/mcpb)** 는 로컬 서버를 런타임과 함께 하나의 `.mcpb` 아카이브로 패키징하므로, 사용자는 Node나 Python을 설정하지 않고 설치할 수 있습니다. 로컬 파일을 읽거나, 데스크톱 앱을 구동하거나, localhost 서비스와 통신하는 등 서버가 사용자의 컴퓨터를 다뤄야 할 때 이 경로를 사용하세요. 스킬은 `build-mcpb`로 작업을 넘깁니다.

**로컬 [stdio](../../../specification/2026-07-28/basic/transports/stdio.md)** 는 프로토타이핑용으로 계속 사용할 수 있으며, 배포할 준비가 되면 MCPB로 업그레이드하는 경로가 안내되어 있습니다.

## 다음 단계

에이전트가 서버의 뼈대를 만들면 도구 설명과 오류 처리를 반복해서 다듬은 뒤, 테스트하고 배포하세요.

- **[MCP Inspector](../tools/inspector.md)**: 서버의 도구, 리소스, 프롬프트를 대화형으로 테스트합니다
- **[클라이언트에 연결하기](connect-local-servers.md)**: 로컬 또는 원격 설정을 통해 서버를 MCP 클라이언트에 연결합니다
- **[Registry에 게시하기](../../../registry/quickstart.md)**: MCP Registry에서 서버를 찾을 수 있게 합니다
