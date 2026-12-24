<!-- 원문: https://arize.com/docs/phoenix/tracing/llm-traces | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 에이전트 관찰하기

텔레메트리로 LLM 애플리케이션의 실행을 추적합니다

Phoenix는 OpenTelemetry로 AI 애플리케이션을 추적합니다. 트레이스는 문서 검색, 임베딩, 모델 호출, 도구 호출, 응답까지 요청 하나가 애플리케이션을 지나는 경로를 기록합니다. Phoenix는 모든 프레임워크와 언어에서 OTLP로 트레이스를 받으며 LlamaIndex, LangChain, DSPy, OpenAI, Bedrock, Mistral, Vertex AI 등을 위한 [통합](../integrations.md)을 제공합니다.

!!! info

    **아직 트레이스가 없나요?** 직접 또는 코딩 에이전트로 먼저 [추적을 설정하세요](../get-started/get-started-tracing.md).

![support-agent 트레이스. 왼쪽의 스팬 트리는 모델 호출과 lookup_order, issue_refund(실패), escalate_to_human 도구를 나열합니다. 선택한 LLM 스팬은 모델, 호출 매개변수, 그리고 시스템, 사용자, 어시스턴트, 도구 메시지를 보여 줍니다.](../../../phoenix/img/assets_images_phoenix-docs-images_tracing_llm-traces_trace-detail-2026-12.webp)

*마지막 모델 호출을 선택한 지원 에이전트의 트레이스*

트레이스에서는 다음을 살펴볼 수 있습니다.

* **애플리케이션 지연 시간**: 애플리케이션 안에서 LLM, 검색기, 기타 구성 요소의 느린 호출을 찾아 해결해 성능과 응답성을 최적화합니다.

* **토큰 사용량**: LLM 호출의 토큰 사용량을 자세히 나눠 보고 가장 비용이 많이 드는 LLM 호출을 찾아 최적화합니다.

* **런타임 예외**: 속도 제한 이벤트 같은 중요한 런타임 예외를 캡처하고 살펴봐 잠재적인 문제를 미리 해결하고 완화합니다.

* **검색된 문서**: 검색기 호출에서 검색된 문서를 점수와 반환된 순서까지 살펴봐 검색 과정을 파악합니다.

* **임베딩**: 검색에 사용된 임베딩 텍스트와 기반 임베딩 모델을 살펴봐 임베딩 전략을 검증하고 다듬습니다.

* **LLM 매개변수**: 온도와 시스템 프롬프트처럼 LLM을 호출할 때 사용한 매개변수를 살펴봐 최적의 설정과 디버깅을 보장합니다.

* **프롬프트 템플릿**: 프롬프트 단계에서 사용된 프롬프트 템플릿과 적용된 변수를 이해해 프롬프트 전략을 세밀하게 조정하고 개선합니다.

* **도구 설명**: LLM에 접근 권한을 준 도구의 설명과 함수 시그니처를 확인해 LLM의 기능을 더 잘 이해하고 제어합니다.

* **LLM 함수 호출**: 함수 호출 기능이 있는 LLM(예: OpenAI)에서는 LLM 입력의 함수 선택과 함수 메시지를 살펴볼 수 있어 애플리케이션을 디버깅하고 최적화하는 능력이 더욱 향상됩니다.

## 기능

- **[프로젝트](llm-traces/projects.md)**

    애플리케이션별로 트레이스를 별도의 프로젝트로 정리합니다

- **[세션](llm-traces/sessions.md)**

    관련 트레이스를 대화와 사용자 세션으로 묶습니다

- **[주석](llm-traces/how-to-annotate-traces.md)**

    트레이스에 피드백, 레이블, 점수를 추가합니다

- **[지표](llm-traces/metrics.md)**

    지연 시간, 토큰 사용량, 오류율을 모니터링합니다

## 다음 단계

- [프로젝트](llm-traces/projects.md): 애플리케이션이 보내는 스팬, 트레이스, 세션을 봅니다.
- [추적 설정하기](../get-started/get-started-tracing.md): Phoenix에 첫 트레이스를 보냅니다.
- [트레이스](concepts-tracing/what-are-traces.md): 스팬, 트레이스, 그리고 이들이 담는 어트리뷰트입니다.
