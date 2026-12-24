<!-- 원문: https://opentelemetry.io/docs/demo/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 오픈텔레메트리 데모 문서

이 문서는 [오픈텔레메트리(OpenTelemetry) 데모](https://opentelemetry.io/ecosystem/demo/)를 설치하고
실행하는 방법과 오픈텔레메트리의 실제 동작을 확인할 수 있는 시나리오를 소개한다.

## 데모 실행하기 {#running-the-demo}

데모를 배포하고 실제 동작을 확인하려면 다음 문서부터 살펴본다.

- [도커](docker-deployment.md)
- [쿠버네티스](kubernetes-deployment.md)

## 언어별 특징 참조 {#language-feature-reference}

특정 언어에서 계측(instrumentation)이 어떻게 동작하는지 알아보려면 여기서
시작하면 된다.

| 언어 | 자동 계측 | 계측 라이브러리 | 수동 계측 |
| --- | --- | --- | --- |
| .NET | [회계 서비스](services/accounting.md) | [장바구니 서비스](services/cart/index.md) | [장바구니 서비스](services/cart/index.md) |
| C++ | | | [통화 서비스](services/currency.md) |
| Elixir | | [Flagd-UI 서비스](services/flagd-ui.md) | |
| Go | [주문 처리 서비스](services/checkout.md) | [상품 카탈로그 서비스](services/product-catalog.md) | [주문 처리 서비스](services/checkout.md), [상품 카탈로그 서비스](services/product-catalog.md) |
| Java | [광고 서비스](services/ad.md), [추천 서비스](services/recommendation.md) | | [광고 서비스](services/ad.md), [추천 서비스](services/recommendation.md) |
| JavaScript | [결제 서비스](services/payment.md) | | [결제 서비스](services/payment.md) |
| TypeScript | | [프론트엔드](services/frontend.md), [React Native 앱](services/react-native-app.md) | [프론트엔드](services/frontend.md) |
| Kotlin | | [사기 탐지 서비스](services/fraud-detection.md) | |
| PHP | | [견적 서비스](services/quote.md) | [견적 서비스](services/quote.md) |
| Python | [에이전트 서비스](services/agent.md), [챗봇 서비스](services/chatbot.md), [MCP 서비스](services/mcp.md) | | |
| Ruby | | [이메일 서비스](services/email.md) | [이메일 서비스](services/email.md) |
| Rust | | [배송 서비스](services/shipping.md) | [배송 서비스](services/shipping.md) |

## 서비스 문서 {#service-documentation}

각 서비스에 오픈텔레메트리가 어떻게 배포되는지에 대한 자세한 내용은 다음
문서에서 확인할 수 있다.

- [회계 서비스](services/accounting.md)
- [광고 서비스](services/ad.md)
- [에이전트 서비스](services/agent.md)
- [장바구니 서비스](services/cart/index.md)
- [챗봇 서비스](services/chatbot.md)
- [주문 처리 서비스](services/checkout.md)
- [이메일 서비스](services/email.md)
- [프론트엔드](services/frontend.md)
- [부하 생성기](services/load-generator.md)
- [MCP 서비스](services/mcp.md)
- [결제 서비스](services/payment.md)
- [상품 카탈로그 서비스](services/product-catalog.md)
- [견적 서비스](services/quote.md)
- [추천 서비스](services/recommendation.md)
- [배송 서비스](services/shipping.md)
- [이미지 제공 서비스](services/image-provider.md)
- [React Native 앱](services/react-native-app.md)

## 피처 플래그 시나리오 {#feature-flag-scenarios}

오픈텔레메트리로 어떻게 문제를 해결할 수 있는가?
[피처 플래그(feature flag)로 활성화하는 시나리오](feature-flags/index.md)에서는 미리
구성된 문제 상황을 살펴보고, 해당 문제를 해결하기 위해 오픈텔레메트리 데이터를
어떻게 해석해야 하는지 보여준다.

## 참조 {#reference}

다음은 요구 사항과 기능 지원 현황 등 프로젝트 관련 참고 문서이다.

- [아키텍처](architecture.md)
- [개발](development.md)
- [피처 플래그](feature-flags/index.md)
- [메트릭 기능 지원 현황](telemetry-features/metric-coverage.md)
- [요구 사항](requirements/index.md)
- [스크린샷](screenshots/index.md)
- [서비스](services/index.md)
- [스팬 속성 참고 자료](telemetry-features/manual-span-attributes.md)
- [테스트](tests.md)
- [트레이스 기능 지원 현황](telemetry-features/trace-coverage.md)
