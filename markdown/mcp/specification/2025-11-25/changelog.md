<!-- 원문: https://modelcontextprotocol.io/specification/2025-11-25/changelog | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 주요 변경 사항

이 문서는 이전 리비전인 [2025-06-18](../2025-06-18/index.md) 이후 Model Context Protocol(MCP) 명세의 변경 사항을 나열합니다.

## 주요 변경

1. [OpenID Connect Discovery 1.0](https://openid.net/specs/openid-connect-discovery-1_0.html) 지원으로 인가 서버 탐색을 개선합니다. (PR [#797](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/797))
2. 서버가 도구, 리소스, 리소스 템플릿, 프롬프트의 추가 메타데이터로 아이콘을 노출할 수 있게 합니다([SEP-973](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/973)).
3. `WWW-Authenticate`를 통한 점진적 스코프 동의로 인가 흐름을 개선합니다([SEP-835](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/835))
4. 도구 이름에 관한 지침을 제공합니다([SEP-986](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1603))
5. 더 표준에 기반한 방식을 사용하고 제목 있음, 제목 없음, 단일 선택, 다중 선택 열거형을 지원하도록 `ElicitResult`와 `EnumSchema`를 업데이트합니다([SEP-1330](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1330)).
6. [URL 모드 사용자 입력 요청](client/elicitation.md#url-elicitation-requests) 지원을 추가했습니다([SEP-1036](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/887))
7. `tools`와 `toolChoice` 매개변수로 샘플링에 도구 호출 지원을 추가합니다([SEP-1577](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1577))
8. 권장 클라이언트 등록 메커니즘으로 OAuth 클라이언트 ID 메타데이터 문서 지원을 추가합니다([SEP-991](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/991), PR [#1296](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1296))
9. 폴링과 지연된 결과 조회로 영속적인 요청을 추적할 수 있도록 [작업](basic/utilities/tasks.md)에 대한 실험적 지원을 추가합니다([SEP-1686](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1686)).

## 사소한 변경

1. stdio 트랜스포트를 사용하는 서버가 오류 메시지뿐만 아니라 모든 유형의 로깅에 stderr를 사용할 수 있음을 명확히 합니다(PR [#670](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/670)).
2. MCP 레지스트리의 server.json 형식에 맞추고 초기화 중에 사람이 읽을 수 있는 맥락을 제공하기 위해 `Implementation` 인터페이스에 선택적 `description` 필드를 추가합니다.
3. Streamable HTTP 트랜스포트에서 유효하지 않은 Origin 헤더에 대해 서버가 HTTP 403 Forbidden으로 응답해야 함을 명확히 합니다. (PR [#1439](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1439))
4. [보안 모범 사례 지침](https://modelcontextprotocol.io/specification/draft/basic/security_best_practices)을 업데이트했습니다.
5. 모델이 스스로 수정할 수 있도록 입력 유효성 검사 오류를 프로토콜 오류가 아니라 도구 실행 오류로 반환해야 함을 명확히 합니다([SEP-1303](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1303)).
6. 서버가 원할 때 연결을 끊을 수 있게 해 SSE 스트림 폴링을 지원합니다([SEP-1699](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1699)).
7. SEP-1699를 명확히 합니다. GET 스트림은 폴링을 지원하고, 재개는 스트림의 출처와 관계없이 항상 GET으로 이루어지며, 이벤트 ID는 스트림의 정체를 인코딩하는 것이 좋고, 연결 해제에는 서버가 시작한 종료도 포함됩니다(이슈 [#1847](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1847)).
8. OAuth 2.0 보호된 리소스 메타데이터 탐색을 RFC 9728에 맞추어, `WWW-Authenticate` 헤더를 선택 사항으로 만들고 `.well-known` 엔드포인트로 대체할 수 있게 합니다([SEP-985](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/985)).
9. 사용자 입력 요청 스키마의 모든 기본 타입(문자열, 숫자, 열거형)에 기본값 지원을 추가합니다([SEP-1034](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1034)).
10. MCP 스키마 정의의 기본 방언으로 JSON Schema 2020-12를 확립합니다([SEP-1613](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1613)).

## 그 밖의 스키마 변경

1. 요청 페이로드를 RPC 메서드 정의에서 분리해 독립적인 매개변수 스키마로 만듭니다. ([SEP-1319](https://github.com/modelcontextprotocol/specification/issues/1319), PR [#1284](https://github.com/modelcontextprotocol/specification/pull/1284))

## 거버넌스와 절차 업데이트

1. Model Context Protocol 거버넌스 구조를 공식화합니다([SEP-932](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/932)).
2. MCP 커뮤니티의 공통 소통 관행과 지침을 확립합니다([SEP-994](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/994)).
3. MCP 거버넌스에서 워킹 그룹과 관심 그룹을 공식화합니다([SEP-1302](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1302)).
4. 기능 지원과 유지 관리 약속에 대한 명확한 요구 사항이 있는 SDK 등급 체계를 확립합니다([SEP-1730](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1730)).

## 전체 변경 로그

마지막 프로토콜 리비전 이후의 모든 변경 사항의 전체 목록은 [GitHub](https://github.com/modelcontextprotocol/specification/compare/2025-06-18...2025-11-25)에서 확인하세요.
