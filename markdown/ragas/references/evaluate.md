<!-- 원문: https://docs.ragas.io/en/stable/references/evaluate/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 평가

## evaluate()

<a id="ragas.evaluation.evaluate"></a>

여러 지표를 사용해 데이터셋에 대한 평가를 수행합니다

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `dataset` | `(Dataset, EvaluationDataset)` | 지표가 RAG 파이프라인을 평가하는 데 사용하는 데이터셋입니다. | *필수* |
| `metrics` | `list[Metric]` | 평가에 사용할 지표의 리스트입니다. 제공하지 않으면 ragas가 전체적인 모습을 보여 줄 수 있는 최적의 지표 집합으로 평가를 실행합니다. | `None` |
| `llm` | `BaseRagasLLM` | 지표를 계산하기 위한 점수를 생성하는 데 사용할 언어 모델(LLM)입니다. 제공하지 않으면 ragas는 LLM이 필요한 지표에 기본 언어 모델을 사용합니다. 지표 수준에서 `metric.llm`으로 지정한 LLM이 이를 재정의할 수 있습니다. | `None` |
| `embeddings` | `BaseRagasEmbeddings` | 지표에 사용할 임베딩 모델입니다. 제공하지 않으면 ragas는 임베딩이 필요한 지표에 기본 임베딩을 사용합니다. 지표 수준에서 `metric.embeddings`로 지정한 임베딩이 이를 재정의할 수 있습니다. | `None` |
| `experiment_name` | `str` | 추적할 실험의 이름입니다. 추적 도구에서 평가를 추적하는 데 사용합니다. | `None` |
| `callbacks` | `Callbacks` | 평가 중에 실행할 Langchain 수명 주기 콜백입니다. 자세한 내용은 [Langchain 문서](https://python.langchain.com/docs/modules/callbacks/)를 확인하세요. | `None` |
| `run_config` | `RunConfig` | 타임아웃과 재시도 같은 런타임 설정의 구성입니다. 제공하지 않으면 기본값을 사용합니다. | `None` |
| `token_usage_parser` | `TokenUsageParser` | LLM 결과에서 토큰 사용량을 가져오는 파서입니다. 제공하지 않으면 비용과 총 토큰 수를 계산하지 않습니다. 기본값은 None입니다. | `None` |
| `raise_exceptions` | `False` | 예외를 발생시킬지 여부입니다. True로 설정하면 지표 중 하나라도 실패할 때 평가에서 예외가 발생합니다. False로 설정하면 평가는 실패한 행에 대해 `np.nan`을 반환합니다. 기본값은 False입니다. | `False` |
| `column_map` | `dict[str, str]` | 평가에 사용할 데이터셋의 열 이름입니다. 데이터셋의 열 이름이 기본 이름과 다르면 여기에 매핑을 딕셔너리로 제공할 수 있습니다. 예: 데이터셋의 열 이름이 `contexts_v1`이면 column_map을 `{"contexts": "contexts_v1"}`로 전달할 수 있습니다. | `None` |
| `show_progress` | `bool` | 평가 중에 진행 표시줄을 표시할지 여부입니다. False로 설정하면 진행 표시줄이 비활성화됩니다. 기본값은 True입니다. | `True` |
| `batch_size` | `int` | 배치의 크기입니다. None(기본값)으로 설정하면 배치 처리를 하지 않습니다. | `None` |
| `return_executor` | `bool` | True이면 평가를 실행하는 대신 Executor 인스턴스를 반환합니다. 반환된 executor의 executor.cancel()을 호출해 실행을 취소할 수 있습니다. 결과를 얻으려면 executor.results()를 호출하세요. 기본값은 False입니다. | `False` |
| `allow_nest_asyncio` | `bool` | Jupyter 호환성을 위해 nest_asyncio 패치를 허용할지 여부입니다. 프로덕션의 비동기 애플리케이션에서는 이벤트 루프 충돌을 피하기 위해 False로 설정하세요. 기본값은 True입니다. | `True` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `EvaluationResult or Executor` | return_executor가 False이면 각 지표의 점수를 담은 EvaluationResult 객체를 반환합니다. return_executor가 True이면 취소할 수 있는 실행을 위해 Executor 인스턴스를 반환합니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 지표에 필요한 열이 없거나 열의 형식이 잘못되어 유효성 검사에 실패한 경우입니다. |

**예제:**

기본 사용법은 다음과 같습니다.
```
from ragas import evaluate

>>> dataset
Dataset({
    features: ['question', 'ground_truth', 'answer', 'contexts'],
    num_rows: 30
})

>>> result = evaluate(dataset)
>>> print(result)
{'context_precision': 0.817,
'faithfulness': 0.892,
'answer_relevancy': 0.874}
```

[`ragas/evaluation.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/evaluation.py#L348-L484)의 소스 코드

