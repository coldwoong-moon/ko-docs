<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용 가능한 지표 목록

Ragas는 LLM 애플리케이션의 성능을 측정하는 데 사용할 수 있는 평가 지표 모음을 제공합니다. 이 지표들은 애플리케이션의 성능을 객관적으로 측정하도록 돕기 위해 설계되었습니다. RAG와 에이전트 워크플로 같은 여러 애플리케이션과 작업에 대한 지표가 있습니다.

각 지표는 본질적으로 애플리케이션의 특정 측면을 평가하도록 설계된 패러다임입니다. LLM 기반 지표는 점수나 결과에 이르기 위해 하나 이상의 LLM 호출을 사용할 수 있습니다. ragas를 사용해 직접 지표를 수정하거나 작성할 수도 있습니다.

## 검색 증강 생성(RAG)
- [컨텍스트 정밀도(Context Precision)](context_precision.md)
- [컨텍스트 재현율(Context Recall)](context_recall.md)
- [컨텍스트 엔티티 재현율(Context Entities Recall)](context_entities_recall.md)
- [노이즈 민감도(Noise Sensitivity)](noise_sensitivity.md)
- [응답 관련성(Response Relevancy)](answer_relevance.md)
- [충실성(Faithfulness)](faithfulness.md)
- [멀티모달 충실성(Multimodal Faithfulness)](multi_modal_faithfulness.md)
- [멀티모달 관련성(Multimodal Relevance)](multi_modal_relevance.md)

## Nvidia 지표
- [답변 정확도(Answer Accuracy)](nvidia_metrics.md#answer-accuracy)
- [컨텍스트 관련성(Context Relevance)](nvidia_metrics.md#context-relevance)
- [응답 근거성(Response Groundedness)](nvidia_metrics.md#response-groundedness)

## 에이전트 또는 도구 사용 사례

- [주제 준수(Topic adherence)](agents.md#topic-adherence)
- [도구 호출 정확도(Tool call Accuracy)](agents.md#tool-call-accuracy)
- [도구 호출 F1(Tool Call F1)](agents.md#tool-call-f1)
- [에이전트 목표 정확도(Agent Goal Accuracy)](agents.md#agent-goal-accuracy)

## 자연어 비교

- [사실 정확성(Factual Correctness)](factual_correctness.md)
- [의미 유사도(Semantic Similarity)](semantic_similarity.md)
- [비LLM 문자열 유사도(Non LLM String Similarity)](traditional.md#non-llm-string-similarity)
- [BLEU 점수](traditional.md#bleu-score)
- [CHRF 점수](traditional.md#chrf-score)
- [ROUGE 점수](traditional.md#rouge-score)
- [문자열 존재 여부(String Presence)](traditional.md#string-presence)
- [완전 일치(Exact Match)](traditional.md#exact-match)


## SQL

- [실행 기반 Datacompy 점수](sql.md#execution-based-metrics)
- [SQL 쿼리 동등성](sql.md#sql-query-semantic-equivalence)

## 범용

- [측면 비평(Aspect critic)](general_purpose.md#aspect-critic)
- [단순 기준 채점(Simple Criteria Scoring)](general_purpose.md#simple-criteria-scoring)
- [루브릭 기반 채점(Rubrics based scoring)](general_purpose.md#rubrics-based-scoring)
- [인스턴스별 루브릭 채점(Instance specific rubrics scoring)](general_purpose.md#instance-specific-rubrics-scoring)

## 그 밖의 작업

- [요약(Summarization)](summarization_score.md)
