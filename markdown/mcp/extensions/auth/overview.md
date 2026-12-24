<!-- 원문: https://modelcontextprotocol.io/extensions/auth/overview | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 인가 확장

Model Context Protocol을 위한 보조 인가 메커니즘

[ext-auth 저장소](https://github.com/modelcontextprotocol/ext-auth)에는 핵심 MCP 명세를 넘어서는 인가 기능을 추가하는 공식 MCP 확장이 있습니다. 이 확장은 표준 OAuth 2.0 인가 코드 흐름이 맞지 않는 구체적인 실제 시나리오를 다룹니다.

- **[modelcontextprotocol/ext-auth](https://github.com/modelcontextprotocol/ext-auth)**: MCP 인가 확장의 소스 코드, 명세, 참조 구현입니다.

## 인가 확장이 필요한 이유

핵심 MCP 명세에는 OAuth 2.0을 기반으로 한 견고한 [인가 프레임워크](../../specification/2026-07-28/basic/authorization/index.md)가 있습니다. 이 프레임워크는 사용자가 자신을 대신해 서버에 접근할 권한을 MCP 클라이언트에 대화형으로 부여하는 일반적인 경우를 잘 처리합니다.

하지만 모든 MCP 배포가 이 패턴에 맞지는 않습니다.

- **기계 간 통합**에는 사람이 개입하지 않습니다. 백그라운드 서비스, CI 파이프라인, 자동화된 워크플로는 대화형 사용자 동의 흐름 없이 인증해야 합니다.
- **엔터프라이즈 환경**에는 모든 애플리케이션에 정책을 적용하는 중앙 집중식 ID 공급자(IdP)가 있는 경우가 많습니다. 직원에게 각 MCP 서버를 개별적으로 인가하도록 요구하면 불편이 생기고 기존 보안 통제를 우회하게 됩니다.

ext-auth 확장은 이런 공백을 메웁니다.

## 사용 가능한 확장

- **[OAuth 클라이언트 자격 증명](oauth-client-credentials.md)**: OAuth 2.0 클라이언트 자격 증명 흐름을 사용하는 기계 간 인증입니다. 사용자 상호 작용이 필요하지 않습니다.
- **[엔터프라이즈 관리형 인가](enterprise-managed-authorization.md)**: 엔터프라이즈 ID 공급자를 통한 중앙 집중식 접근 제어입니다. 직원은 조직의 IdP를 통해 MCP 서버에 접근합니다.

## 적합한 확장 선택하기

| 시나리오 | 권장 확장 |
| --- | --- |
| MCP 서버에 접근하는 백그라운드 서비스 또는 데몬 | [OAuth 클라이언트 자격 증명](oauth-client-credentials.md) |
| MCP 도구를 호출하는 CI/CD 파이프라인 | [OAuth 클라이언트 자격 증명](oauth-client-credentials.md) |
| 서버 간 API 통합 | [OAuth 클라이언트 자격 증명](oauth-client-credentials.md) |
| 업무에서 MCP 서버에 접근하는 기업 직원 | [엔터프라이즈 관리형 인가](enterprise-managed-authorization.md) |
| 조직 전체의 MCP 접근 정책 적용 | [엔터프라이즈 관리형 인가](enterprise-managed-authorization.md) |
| 표준 대화형 사용자 인가 | 핵심 MCP 명세(확장 필요 없음) |

## 클라이언트 지원

인가 확장 지원 여부는 클라이언트마다 다릅니다. 전체 내역은 [클라이언트 지원표](../client-matrix.md)를 참고하세요. 두 확장 모두 MCP 클라이언트의 명시적인 지원이 필요하며, 기본적으로 활성화되는 일은 없습니다.

## 명세

두 확장은 모두 [ext-auth 저장소](https://github.com/modelcontextprotocol/ext-auth/tree/main/specification/stable)에 명세되어 있습니다. 표준 MCP [확장 협상](../overview.md#negotiation) 메커니즘을 사용합니다. 클라이언트는 각 요청의 `_meta`에 담아 보내는 `io.modelcontextprotocol/clientCapabilities`의 `extensions` 필드에 지원을 선언하고, 서버는 [`server/discover`](https://modelcontextprotocol.io/specification/draft/server/discover)가 반환하는 지원 기능에 자신의 지원을 알립니다.
