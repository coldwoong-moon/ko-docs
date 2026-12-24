<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/ | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 명세

[Model Context Protocol](https://modelcontextprotocol.io)(MCP)은 LLM 애플리케이션과 외부 데이터 소스 및 도구를 매끄럽게 통합할 수 있게 하는 개방형 프로토콜입니다. AI 기반 IDE를 만들든, 채팅 인터페이스를 개선하든, 사용자 정의 AI 워크플로를 만들든, MCP는 LLM을 필요한 컨텍스트에 연결하는 표준화된 방법을 제공합니다.

이 명세는 [schema.ts](https://github.com/modelcontextprotocol/specification/blob/main/schema/2026-07-28/schema.ts)의 TypeScript 스키마를 기반으로 권위 있는 프로토콜 요구 사항을 정의합니다.

구현 가이드와 예제는 [modelcontextprotocol.io](https://modelcontextprotocol.io)를 방문하세요.

이 문서의 핵심 단어 "MUST", "MUST NOT", "REQUIRED", "SHALL", "SHALL NOT", "SHOULD", "SHOULD NOT", "RECOMMENDED", "NOT RECOMMENDED", "MAY", "OPTIONAL"은 여기에 표시된 것처럼 모두 대문자로 나타날 때, 그리고 그때에만 [BCP 14](https://datatracker.ietf.org/doc/html/bcp14) [[RFC2119](https://datatracker.ietf.org/doc/html/rfc2119)] [[RFC8174](https://datatracker.ietf.org/doc/html/rfc8174)]에 설명된 대로 해석해야 합니다.

## 개요

MCP는 애플리케이션이 다음을 수행하는 표준화된 방법을 제공합니다.

- 언어 모델과 컨텍스트 정보 공유하기
- AI 시스템에 도구와 기능 노출하기
- 조합 가능한 통합과 워크플로 만들기

프로토콜은 [JSON-RPC](https://www.jsonrpc.org/) 2.0 메시지를 사용해 다음 구성 요소 사이의 통신을 설정합니다.

- **호스트**: 연결을 시작하는 LLM 애플리케이션
- **클라이언트**: 호스트 애플리케이션 안의 커넥터
- **서버**: 컨텍스트와 기능을 제공하는 서비스

MCP는 개발 도구 생태계 전체에 프로그래밍 언어 지원을 추가하는 방법을 표준화한 [Language Server Protocol](https://microsoft.github.io/language-server-protocol/)에서 일부 영감을 받았습니다. 이와 비슷하게 MCP는 AI 애플리케이션 생태계에 추가 컨텍스트와 도구를 통합하는 방법을 표준화합니다.

## 주요 세부 사항

### 기본 프로토콜

- [JSON-RPC](https://www.jsonrpc.org/) 메시지 형식
- 무상태의 독립적인 요청
- 요청별 지원 기능 협상

### 기능

서버는 클라이언트에 다음 기능 중 어떤 것이든 제공합니다.

- **리소스**: 사용자나 AI 모델이 사용할 컨텍스트와 데이터
- **프롬프트**: 사용자를 위한 템플릿 메시지와 워크플로
- **도구**: AI 모델이 실행할 함수

클라이언트는 서버에 다음 기능을 제공할 수 있습니다.

- **사용자 입력 요청(Elicitation)**: 사용자에게 추가 정보를 요청하는 서버의 요청

### 추가 유틸리티

- 진행 상황 추적
- 취소
- 구독
- 자동 완성
- 페이지네이션
- 캐싱
- 오류 보고

### 확장

핵심 프로토콜 외에도 MCP는 모듈식 기능, 특화된 기능, 실험적 기능을 추가하는 선택적 [확장](../../extensions/overview.md)을 정의합니다. 확장은 항상 선택 사항이며 클라이언트와 서버 양쪽의 명시적인 지원이 필요합니다. 클라이언트가 각 요청에서 선언하고 서버가 `server/discover` 결과에서 선언하는 [지원 기능을 통해 협상](../../extensions/overview.md#negotiation)합니다. 주요 확장은 다음과 같습니다.

- **[Tasks](../../extensions/tasks/overview.md)**: 폴링, 진행 중 입력, 지속되는 핸들을 갖춘 오래 실행되는 작업의 비동기 실행
- **[Skills over MCP](../../extensions/skills/overview.md)**: MCP를 통해 탐색하고 사용하는, 에이전트 워크플로를 위한 풍부하고 구조화된 지침
- **[MCP Apps](../../extensions/apps/overview.md)**: 대화 안에 인라인으로 렌더링되는 대화형 UI 요소(차트, 폼, 동영상 플레이어)

## 보안과 신뢰 및 안전

Model Context Protocol은 임의의 데이터 접근과 코드 실행 경로를 통해 강력한 기능을 제공합니다. 이러한 힘에는 모든 구현자가 신중하게 다루어야 하는 중요한 보안 및 신뢰 고려 사항이 따릅니다.

### 핵심 원칙

1. **사용자 동의와 제어**
    - 사용자는 모든 데이터 접근과 작업을 이해하고 이에 명시적으로 동의해야 합니다
    - 사용자는 어떤 데이터를 공유하고 어떤 작업을 수행할지에 대한 제어권을 유지해야 합니다
    - 구현자는 활동을 검토하고 인가하는 명확한 UI를 제공하는 것이 좋습니다

2. **데이터 개인 정보 보호**
    - 호스트는 사용자 데이터를 서버에 노출하기 전에 명시적인 사용자 동의를 얻어야 합니다
    - 호스트는 사용자 동의 없이 리소스 데이터를 다른 곳으로 전송해서는 안 됩니다
    - 사용자 데이터는 적절한 접근 제어로 보호하는 것이 좋습니다

3. **도구 안전**
    - 도구는 임의 코드 실행에 해당하므로 적절히 주의해서 다루어야 합니다.
        - 특히 어노테이션 같은 도구 동작 설명은 신뢰할 수 있는 서버에서 얻은 것이 아니면 신뢰할 수 없는 것으로 간주하는 것이 좋습니다.
    - 호스트는 도구를 호출하기 전에 명시적인 사용자 동의를 얻어야 합니다
    - 사용자는 도구 사용을 인가하기 전에 각 도구가 하는 일을 이해하는 것이 좋습니다

### 구현 지침

MCP 자체는 프로토콜 수준에서 이러한 보안 원칙을 강제할 수 없지만, 구현자는 다음을 수행하는 것이 좋습니다(**SHOULD**).

1. 애플리케이션에 견고한 동의 및 인가 흐름을 구축합니다
2. 보안상의 영향을 명확히 문서화합니다
3. 적절한 접근 제어와 데이터 보호를 구현합니다
4. 통합에서 보안 모범 사례를 따릅니다
5. 기능을 설계할 때 개인 정보에 미치는 영향을 고려합니다

## 더 알아보기

각 프로토콜 구성 요소의 자세한 명세를 살펴보세요.

- **[아키텍처](architecture/index.md)**
- **[기본 프로토콜](basic/index.md)**
- **[서버 기능](server/index.md)**
- **[클라이언트 기능](client/elicitation.md)**
- **[기여하기](https://modelcontextprotocol.io/community/contributing)**
