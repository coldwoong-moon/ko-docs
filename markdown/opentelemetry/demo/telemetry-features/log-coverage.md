<!-- 원문: https://opentelemetry.io/docs/demo/telemetry-features/log-coverage/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 서비스별 로그 지원 현황

| 서비스             | 언어       | OTLP 로그 |
| ------------------ | ---------- | --------- |
| 회계               | .NET       | ✅        |
| 광고               | Java       | ✅        |
| 에이전트           | Python     | 🚧        |
| 장바구니           | .NET       | ✅        |
| 챗봇               | Python     | 🚧        |
| 주문 처리          | Go         | ✅        |
| 통화               | C++        | ✅        |
| 이메일             | Ruby       | ✅        |
| Flagd              | Go         | 🚧        |
| Flagd-ui           | Elixir     | 🚧        |
| 사기 탐지          | Kotlin     | ✅        |
| 프론트엔드         | TypeScript | ✅        |
| 프론트엔드 프록시  | Envoy      | ✅        |
| 이미지 제공 서비스 | NGINX      | 🚧        |
| 부하 생성기        | Python     | ✅        |
| MCP                | Python     | 🚧        |
| 결제               | JavaScript | ✅        |
| 상품 카탈로그      | Go         | ✅        |
| 견적               | PHP        | ✅        |
| 추천 | Java | ✅ |
| 배송               | Rust       | ✅        |

프론트엔드 로그 지원은 서버(`frontend`)와 브라우저(`frontend-web`)에 모두 해당한다. 브라우저 계측은 클릭, 웹 바이탈, 오류와 같은 이벤트를 OTLP 로그로 내보낸다.

이모지 범례:

- 완료: ✅
- 해당 없음: 🔕
- 미구현: 🚧
