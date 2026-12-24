<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/feedback-and-annotations | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 트레이스에 주석 달기

주석은 스팬, 트레이스, 세션에 대한 피드백을 기록합니다. 시간에 따른 품질을 추적하고, 실패를 찾고, 프롬프트나 모델을 비교하고, 데이터셋을 만드는 데 사용하세요. UI, Python 또는 TypeScript 클라이언트, REST API로 주석을 달 수 있습니다.

## 안내

* 주석을 설정하고 UI로 주석을 다는 방법은 [UI에서 주석 달기](feedback-and-annotations/annotating-in-the-ui.md)를 참고하세요

* 수동 또는 프로그램으로 트레이스에 사람의 레이블을 추가하는 방법은 [클라이언트로 주석 달기](feedback-and-annotations/capture-feedback.md)를 참고하세요

* Phoenix에 캡처된 트레이스를 평가하는 방법은 [트레이스에 평가 실행하기](feedback-and-annotations/evaluating-phoenix-traces.md)를 참고하세요

* 자체 평가 레이블을 Phoenix에 업로드하는 방법은 [평가 결과 기록하기](feedback-and-annotations/llm-evaluations.md)를 참고하세요

주석의 개념은 [주석](../concepts-tracing/annotations-concepts.md)을 참고하세요.

[동영상: support-agent 트레이스에 직접 주석을 다는 모습. 같은 스팬의 LLM 및 코드 주석 옆에서 resolved를 설명과 함께 unresolved로, helpfulness를 2로 설정합니다](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/tracing/llm-traces/annotations.mp4)

*트레이스에 수동 주석 추가하기*

## 다음 단계

- [UI에서 주석 달기](feedback-and-annotations/annotating-in-the-ui.md): 주석 설정을 만들고 스팬에 직접 레이블을 붙입니다.
