<!-- 원문: https://docs.langchain.com/langsmith/enterprise | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Enterprise용 LangSmith

Enterprise 사용자를 위한 호스팅 옵션, 접근 제어, 데이터 프라이버시, 비용 제어, 보안 규정 준수를 안내합니다.

이 페이지는 엔터프라이즈 팀을 위한 참조 허브이며, [호스팅 옵션](#hosting-options), [접근 제어](#access-control), [데이터 프라이버시](#data-privacy-and-pii), [비용 제어](#cost-controls-and-usage)처럼 조직에 중요한 기능에 대한 정보를 담고 있습니다.

!!! info

    Enterprise [가격](https://docs.langchain.com/langsmith/pricing-plans)에 대한 질문이 있거나 시작하려면 [영업 팀에 문의하세요](https://www.langchain.com/contact-sales).

## 호스팅 옵션

인프라와 데이터 상주 요구 사항에 맞게 LangSmith를 호스팅하는 방식을 선택하세요.

- **[Cloud](cloud.md)**

    미국, EU 또는 APAC에서 완전 관리형 LangSmith를 사용합니다.

- **[BYOC](byoc.md)**

    LangChain이 인프라를 운영하는 동안 자체 클라우드 환경에서 LangSmith 데이터 플레인을 실행합니다.

- **[셀프 호스팅](self-hosted.md)**

    Kubernetes를 사용하여 자체 인프라 안에서 LangSmith 전체를 호스팅합니다.

## 사용자 관리

조직 전체에서 사용자를 관리하고 프로비저닝을 자동화합니다.

- **[사용자 관리](user-management.md)**

    사용자를 초대하고, 역할을 할당하고, 자동 프로비저닝 및 프로비저닝 해제를 위해 SCIM을 구성합니다.

- **[SSO 및 JIT 프로비저닝](authentication-methods.md)**

    ID 제공자에 대한 SAML 또는 OIDC 싱글 사인온과 적시(just-in-time) 사용자 프로비저닝을 구성합니다.

- **[조직 설정](set-up-hierarchy.md)**

    기업 안에서 조직, 워크스페이스, 사용자 계층 구조를 만들고 구성합니다.

- **[API로 관리하기](https://docs.langchain.com/langsmith/manage-organization-by-api)**

    API를 통해 프로그래밍 방식으로 사용자를 관리하고, 보안 설정을 구성하고, 조직을 관리합니다.

## 접근 제어

조직 안에서 누가 무엇에 접근할 수 있는지 제어합니다.

- **[역할 기반 접근 제어(RBAC)](rbac.md)**

    기본 제공 역할이나 사용자 지정 역할을 사용하여 워크스페이스별 권한을 정의합니다. Enterprise 플랜에서만 사용할 수 있습니다.

- **[속성 기반 접근 제어(ABAC)](https://docs.langchain.com/langsmith/abac)**

    세분화된 태그 기반 접근 정책을 적용하여 리소스 접근을 제한합니다. 특정 사용자의 PII 데이터 접근을 차단하는 것도 포함됩니다.

- **[워크로드 격리](workload-isolation.md)**

    다중 워크스페이스 모델을 사용하여 팀을 격리하고, 신뢰 경계를 설정하고, 환경을 분리합니다.

- **[리소스 태그](set-up-resource-tags.md)**

    ABAC 정책에 사용하고 dev, staging, prod 같은 환경을 정리하기 위해 리소스에 태그를 지정합니다.

## 데이터 프라이버시와 PII

LangSmith가 저장된 데이터를 보호하는 방식을 살펴보고 민감한 데이터에 대한 접근을 제한합니다.

- **[데이터 보호](https://docs.langchain.com/langsmith/security-overview#data-protection)**

    전송 중 및 저장 시 암호화, 보존과 삭제, 트레이스의 민감한 데이터에 대한 통제를 살펴봅니다.

- **[ABAC를 사용한 PII 통제](https://docs.langchain.com/langsmith/abac)**

    ABAC 거부 정책을 사용하여 개인 식별 정보가 포함된 트레이스와 데이터세트에 대한 접근을 제한합니다.

## 데이터 보존 및 정리

데이터를 얼마나 오래 보존하고 어떻게 삭제할지 구성합니다.

- **[규정 준수를 위한 데이터 제거](data-purging-compliance.md)**

    사용자 지정 보존 기간을 설정하고, 특정 트레이스를 삭제하고, 삭제 요구 사항을 충족합니다.

- **[데이터 보존 설정](usage-and-billing.md#data-retention)**

    기본 보존 등급과 확장 보존 등급의 차이, 자동 업그레이드, 보존이 청구에 미치는 영향을 알아봅니다.

## 비용 제어 및 사용량

조직 전체의 지출을 추적하고 제한합니다.

- **[청구 및 지출 한도](https://docs.langchain.com/langsmith/billing)**

    월간 사용량 한도를 설정하고, 선불 계약 사용량을 추적하고, 추적 지출을 최적화합니다.

- **[세분화된 사용량 보고](https://docs.langchain.com/langsmith/granular-usage)**

    워크스페이스, 프로젝트, 사용자 또는 API 키별로 트레이스 사용량을 세분화하여 팀 간에 비용을 귀속시킵니다.

## 보안 및 규정 준수

LangSmith의 보안 태세와 규정 준수 인증을 살펴봅니다.

- **[보안 개요](https://docs.langchain.com/langsmith/security-overview)**

    인증, 배포 모델, 그리고 접근, API 키, 감사, 데이터 보호에 대한 보안 통제를 살펴봅니다.

- **[공동 책임 모델](shared-responsibility-model.md)**

    LangChain과 조직이 나누는 보안 책임을 살펴봅니다.

- **[확장성 및 복원력](scalability-and-resilience.md)**

    Agent Server와 그 큐가 확장되고 Postgres와 Redis의 장애를 처리하는 방식을 알아봅니다.
