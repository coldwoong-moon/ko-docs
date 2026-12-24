<!-- 원문: https://modelcontextprotocol.io/specification/2024-11-05/basic/ | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 개요

MCP 클라이언트와 서버 사이의 모든 메시지는 반드시 [JSON-RPC 2.0](https://www.jsonrpc.org/specification) 명세를 따라야 합니다(**MUST**). 프로토콜은 세 가지 기본 메시지 타입을 정의합니다.

| 타입 | 설명 | 요구 사항 |
| --- | --- | --- |
| `Requests` | 작업을 시작하기 위해 보내는 메시지 | 고유한 ID와 메서드 이름을 포함해야 함 |
| `Responses` | 요청에 대한 답으로 보내는 메시지 | 요청과 같은 ID를 포함해야 함 |
| `Notifications` | 답이 없는 단방향 메시지 | ID를 포함해서는 안 됨 |

**응답**은 다시 **성공 결과**와 **오류**로 나뉩니다. 결과는 어떤 JSON 객체 구조든 따를 수 있지만, 오류는 최소한 오류 코드와 메시지를 포함해야 합니다.

## 프로토콜 계층

Model Context Protocol은 함께 동작하는 몇 가지 핵심 구성 요소로 이루어집니다.

- **기본 프로토콜**: 핵심 JSON-RPC 메시지 타입
- **수명 주기 관리**: 연결 초기화, 지원 기능 협상, 세션 제어
- **서버 기능**: 서버가 노출하는 리소스, 프롬프트, 도구
- **클라이언트 기능**: 클라이언트가 제공하는 샘플링과 루트 디렉터리 목록
- **유틸리티**: 로깅과 인수 자동 완성 같은 공통 관심사

모든 구현은 기본 프로토콜과 수명 주기 관리 구성 요소를 반드시 지원해야 합니다(**MUST**). 다른 구성 요소는 애플리케이션의 구체적인 필요에 따라 구현할 수 있습니다(**MAY**).

이러한 프로토콜 계층은 관심사를 명확히 분리하면서 클라이언트와 서버 사이의 풍부한 상호작용을 가능하게 합니다. 모듈식 설계 덕분에 구현은 필요한 기능만 정확히 지원할 수 있습니다.

각 구성 요소에 대한 자세한 내용은 다음 페이지를 참고하세요.

- **[수명 주기](lifecycle.md)**
- **[리소스](../server/resources.md)**
- **[프롬프트](../server/prompts.md)**
- **[도구](../server/tools.md)**
- **[로깅](../server/utilities/logging.md)**
- **[샘플링](../client/sampling.md)**

## 인증

인증과 인가는 현재 핵심 MCP 명세의 일부가 아니지만, 향후 이를 도입할 방법을 검토하고 있습니다. [GitHub 토론](https://github.com/modelcontextprotocol/specification/discussions)에 참여해 프로토콜의 미래를 함께 만들어 주세요!

클라이언트와 서버는 자체적인 사용자 정의 인증 및 인가 전략을 협상할 수 있습니다(**MAY**).

## 스키마

프로토콜의 전체 명세는 [TypeScript 스키마](http://github.com/modelcontextprotocol/specification/tree/main/schema/2024-11-05/schema.ts)로 정의되어 있습니다. 이것이 모든 프로토콜 메시지와 구조의 신뢰할 수 있는 원천입니다.

다양한 자동화 도구에서 사용할 수 있도록 TypeScript 원천에서 자동으로 생성되는 [JSON Schema](http://github.com/modelcontextprotocol/specification/tree/main/schema/2024-11-05/schema.json)도 있습니다.
