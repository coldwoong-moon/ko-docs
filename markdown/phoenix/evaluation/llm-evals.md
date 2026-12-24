<!-- 원문: https://arize.com/docs/phoenix/evaluation/llm-evals | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 평가

평가자는 애플리케이션 출력의 품질을 확인합니다. 예를 들어 답변이 정확한지, 검색된 문서로 뒷받침되는지를 확인합니다. 결과는 레이블, 점수 또는 둘 다입니다.

## 평가자

| 평가자 | 실행 위치 | 용도 |
| --- | --- | --- |
| [프로젝트 평가자](project-evaluators/overview.md) | Phoenix에서 프로젝트의 새 스팬, 트레이스, 세션에 대해 실행. | 실시간 트래픽의 품질을 측정합니다. |
| [데이터셋 평가자](../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md) | Phoenix에서 플레이그라운드로 실행한 실험에 대해 실행. | 데이터셋에서 프롬프트와 모델을 비교합니다. |
| [SDK 평가자](how-to-evals.md) | 자체 코드에서 Python 또는 TypeScript SDK로 실행. | 스크립트, 노트북, CI에서 평가를 실행합니다. |

프로젝트 평가자와 데이터셋 평가자는 서버 평가자입니다. Phoenix에서 만들고 Phoenix가 실행합니다. SDK 평가자는 자체 코드에서 실행되며 결과를 Phoenix로 보냅니다.

```mermaid
flowchart LR
  subgraph code["Your code"]
    S["SDK evaluator"]
  end
  subgraph px["Phoenix"]
    P["Project evaluator"]
    D["Dataset evaluator"]
    A[("Annotations")]
  end
  S -- results --> A
  P -- results --> A
  D -- results --> A
```

## 평가자 유형

| 유형 | 설명 |
| --- | --- |
| [LLM](concepts-evals/llm-as-a-judge.md) | 모델이 출력에 대한 프롬프트에 답합니다. 결과는 레이블이며 점수와 설명을 포함할 수 있습니다. |
| [결정](concepts-evals/decision-models-as-a-judge.md) | 결정 모델이 정해진 답변 집합에서 하나를 고릅니다. 결과는 레이블과 각 레이블의 확률입니다. |
| [코드](https://arize.com/docs/phoenix/evaluation/concepts-evals/code-evaluators) | 정확히 일치하는지, 정규식과 맞는지 등을 코드로 확인합니다. |

바로 사용할 수 있는 평가자는 [미리 만들어진 평가자](pre-built-metrics.md)를 참고하세요.

## 다음 단계

- [서버 평가자](server-evals/overview.md): Phoenix에서 만들고 Phoenix가 실행하는 평가자입니다.
- [SDK 평가자](how-to-evals.md): 자체 코드에서 실행하는 평가자입니다.
