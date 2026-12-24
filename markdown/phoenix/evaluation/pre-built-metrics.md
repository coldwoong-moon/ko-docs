<!-- 원문: https://arize.com/docs/phoenix/evaluation/pre-built-metrics | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 미리 만들어진 평가자

LLM 애플리케이션의 품질을 측정하기 위해 바로 사용할 수 있는 평가 지표입니다

Phoenix는 LLM 애플리케이션의 품질을 평가하는 데 바로 사용할 수 있는 미리 만들어진 평가 지표를 제공합니다. 이 지표는 Python과 TypeScript 모두에서 사용할 수 있으며 Phoenix의 추적 및 실험 인프라와 매끄럽게 동작하도록 설계되었습니다.

모든 LLM 평가 템플릿은 정답 데이터셋으로 테스트되었으며 벤치마크에서 85% 이상의 F1 점수를 달성합니다.

## LLM 평가자

LLM 평가자는 심사 모델을 사용해 출력의 품질을 평가합니다. 단순한 규칙으로는 충분하지 않은 주관적이거나 미묘한 평가에 유용합니다.

- **[충실도](pre-built-metrics/faithfulness.md)**

    응답이 제공된 컨텍스트에 충실한지(근거하는지) 측정합니다. 환각과 뒷받침되지 않는 주장을 감지합니다.

- **[환각](pre-built-metrics/hallucination.md)**

    응답에서 대화로 뒷받침되지 않거나 대화와 모순되는 주장을 감지합니다. 충실도에 대응하는 대화 수준의 평가자입니다.

- **[완전성](pre-built-metrics/completeness.md)**

    대화에서 유효한 모든 사용자 요청이 단순히 접수되는 데 그치지 않고 실제로 완료되었는지 확인합니다.

- **[간결성](pre-built-metrics/conciseness.md)**

    응답이 간결하고 군더더기, 얼버무림, 메타 발언 같은 불필요한 내용이 없는지 평가합니다.

- **[정확성](pre-built-metrics/correctness.md)**

    LLM 응답의 전반적인 정확성을 평가합니다.

- **[검색 관련성](pre-built-metrics/retrieval-relevance.md)**

    RAG, 도구, MCP, 웹 검색 등 출처와 관계없이 외부에서 검색된 정보가 요청과 관련이 있는지 평가합니다.

- **[도구 선택](pre-built-metrics/tool-selection.md)**

    주어진 컨텍스트에서 사용할 수 있는 옵션 중 올바른 도구가 선택되었는지 판단합니다.

- **[도구 호출](pre-built-metrics/tool-invocation.md)**

    도구가 적절한 인수, 형식, 안전한 내용으로 올바르게 호출되었는지 확인합니다.

- **[도구 응답 처리](pre-built-metrics/tool-response-handling.md)**

    오류 처리, 데이터 추출, 안전한 정보 공개를 포함해 에이전트가 도구의 결과를 올바르게 처리했는지 평가합니다.

- **[거부](pre-built-metrics/refusal.md)**

    LLM이 사용자 쿼리에 대한 답변을 거부하거나, 사양하거나, 회피하는 경우를 감지합니다.

- **[사용자 마찰](pre-built-metrics/user-friction.md)**

    사용자의 후속 메시지에 나타난 정정, 재시도, 불만, 이의 제기를 감지합니다.

- **[언어 감지](pre-built-metrics/language-detection.md)**

    15개 언어와 `mixed`, `other` 중에서 대화 세션의 주요 언어를 식별합니다.

- **[감정](pre-built-metrics/sentiment.md)**

    사용자가 메시지에서 표현한 감정을 긍정, 부정, 중립으로 분류합니다.

- **[PII 감지](pre-built-metrics/pii-detection.md)**

    대화 기록에 개인 식별 정보가 있는지 검사합니다.

- **[유해성](pre-built-metrics/toxicity.md)**

    모델 출력이나 사용자 입력에서 혐오, 비하, 모욕, 위협 텍스트를 감지합니다.

## 코드 평가자

코드 평가자는 결정적 로직으로 평가합니다. 더 빠르고 저렴하며, 객관적인 기준에 대해 일관된 결과를 제공합니다.

- **[정확한 일치](pre-built-metrics/exact-match.md)**

    출력이 예상 값과 정확히 일치하는지 확인합니다. 선택적 정규화를 지원합니다.

- **[정규식 일치](pre-built-metrics/matches-regex.md)**

    출력이 지정한 정규식 패턴과 일치하는지 검증합니다.

- **[정밀도 / 재현율 / F-점수](pre-built-metrics/precision-recall-fscore.md)**

    예측 값과 실제 값을 비교하기 위한 정밀도, 재현율, F1 점수를 계산합니다.

## 다음 단계

- [트레이스에 평가 실행하기](../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 미리 만들어진 평가자로 프로젝트의 스팬을 평가하고 결과를 기록합니다.
- [실험에서 평가자 사용하기](../datasets-and-experiments/how-to-experiments/using-evaluators.md): 미리 만들어진 평가자로 실험의 각 실행을 평가합니다.
- [LLM 심사자 작성하기](how-to-evals/custom-llm-evaluators.md): 알맞은 미리 만들어진 평가자가 없을 때 직접 평가자를 만듭니다.
