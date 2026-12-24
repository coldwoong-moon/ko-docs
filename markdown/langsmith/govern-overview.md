<!-- 원문: https://docs.langchain.com/langsmith/govern-overview | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 거버넌스

LangSmith 조직의 사용자, 접근 제어, 조직 구조, 규정 준수 정책을 관리합니다.

LangSmith 조직을 관리합니다. 사용자와 접근 제어를 관리하고, 워크스페이스와 애플리케이션을 구성하고, 정책과 규정 준수를 설정하세요.

거버넌스는 에이전트가 런타임에 하는 일에도 적용됩니다. 모델 호출에 대한 [지출 및 데이터 보호 정책](https://docs.langchain.com/langsmith/llm-gateway-spend-policies), 도구 호출에 대한 [차단 및 승인 정책](https://docs.langchain.com/langsmith/tool-gateway-policies), 에이전트 코드의 [샌드박스 실행](https://docs.langchain.com/langsmith/sandboxes), 민감한 작업 전의 [사람 승인](add-human-in-the-loop.md)이 있습니다.

## 살펴보기

- **[조직 관리](administration-overview.md)**

    조직, 워크스페이스, 애플리케이션, 청구, 사용량.

- **[사용자와 접근 제어](https://docs.langchain.com/langsmith/user-management)**

    사용자, 역할(RBAC), 어트리뷰트 기반 접근(ABAC), 인증을 관리합니다.

- **[감사와 규정 준수](https://docs.langchain.com/langsmith/audit-logs)**

    감사 로그, 데이터 저장과 개인정보 보호, 규정 준수 제어.

## 관련 문서

- **[계정 설정](admin.md)**

    계정을 만들고, API 키를 관리하고, 요금 등급을 검토합니다.

- **[LLM Gateway](https://docs.langchain.com/langsmith/llm-gateway)**

    LLM 호출을 프록시해 지출 한도를 강제하고, 민감한 데이터를 가리고, 제공자 자격 증명을 중앙에서 관리합니다.

- **[Tool Gateway](https://docs.langchain.com/langsmith/tool-gateway)**

    MCP 서버의 자격 증명을 LangSmith에 저장하고, 도구 호출을 차단하거나 승인을 요구하는 정책을 설정합니다.
