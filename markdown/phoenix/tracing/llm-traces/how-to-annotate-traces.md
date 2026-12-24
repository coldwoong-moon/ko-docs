<!-- 원문: https://arize.com/docs/phoenix/tracing/llm-traces/how-to-annotate-traces | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 주석

[동영상: support-agent 트레이스에 직접 주석을 다는 모습. 같은 스팬의 LLM 및 코드 주석 옆에서 resolved를 설명과 함께 unresolved로, helpfulness를 2로 설정합니다](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/tracing/llm-traces/annotations.mp4)

*사람과 LLM의 피드백을 주석 형태로 캡처합니다*

LLM 애플리케이션을 반복적으로 개선하려면 피드백을 수집하고, 사람이 검토하는 동안 데이터에 주석을 달고, 애플리케이션을 모니터링할 수 있도록 평가 파이프라인을 구축하는 것이 중요합니다. Phoenix에서는 이러한 유형의 피드백을 **주석** 형태로 캡처합니다.

Phoenix를 사용하면 UI, 애플리케이션 또는 평가를 수행하려는 어디에서든 피드백으로 트레이스에 주석을 달 수 있습니다. 주석은 스팬 같은 엔터티에 `label`, `score` 또는 둘 다를 지정합니다.

## 다음 단계

- [트레이스에 주석 달기](../how-to-tracing/feedback-and-annotations.md): UI에서, 애플리케이션에서, 또는 평가로 주석을 추가합니다.
- [주석 개념](../concepts-tracing/annotations-concepts.md): 주석자 종류, 소스, 주석 설정을 다룹니다.
