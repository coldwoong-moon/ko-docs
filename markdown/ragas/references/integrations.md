<!-- 원문: https://docs.ragas.io/en/stable/references/integrations/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 통합


## `ragas.integrations.langchain` {#ragas.integrations.langchain}

### `EvaluatorChain` {#ragas.integrations.langchain.EvaluatorChain}

```python
EvaluatorChain(metric: Metric, **kwargs: t.Any)
```

기반 클래스: `Chain`, `RunEvaluator`

ragas 지표를 langsmith와 함께 사용하기 위한 래퍼입니다.

[`ragas/integrations/langchain.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/integrations/langchain.py#L39-L58)의 소스 코드

#### `evaluate_run` {#ragas.integrations.langchain.EvaluatorChain.evaluate_run}

```python
evaluate_run(run: Run, example: t.Optional[Example] = None) -> EvaluationResult
```

langsmith 실행을 평가합니다

[`ragas/integrations/langchain.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/integrations/langchain.py#L175-L206)의 소스 코드

## `ragas.integrations.langsmith` {#ragas.integrations.langsmith}

### `upload_dataset` {#ragas.integrations.langsmith.upload_dataset}

```python
upload_dataset(
    dataset: Testset,
    dataset_name: str,
    dataset_desc: str = '',
) -> LangsmithDataset
```

새 데이터셋을 LangSmith에 업로드합니다. 업로드하기 전에 TestDataset 객체를 pandas DataFrame으로 변환합니다. 지정한 이름의 데이터셋이 이미 있으면 함수에서 오류가 발생합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `dataset` | `TestDataset` | 업로드할 데이터셋입니다. | *필수* |
| `dataset_name` | `str` | LangSmith에서 사용할 새 데이터셋의 이름입니다. | *필수* |
| `dataset_desc` | `str` | 새 데이터셋의 설명입니다. 기본값은 빈 문자열입니다. | `''` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `LangsmithDataset` | 업로드 후 LangSmith에 저장된 데이터셋 객체입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 지정한 이름의 데이터셋이 LangSmith에 이미 있는 경우입니다. |

!!! note "참고"
    이 함수는 주어진 이름의 데이터셋을 읽어 존재 여부를 확인하려고 시도합니다. 찾지 못하면 데이터셋을 pandas DataFrame으로 변환한 후 업로드를 진행합니다. 이 과정에서 업로드하는 데이터셋의 입력 키와 출력 키를 지정합니다.

[`ragas/integrations/langsmith.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/integrations/langsmith.py#L23-L79)의 소스 코드

### `evaluate` {#ragas.integrations.langsmith.evaluate}

```python
evaluate(
    dataset_name: str,
    llm_or_chain_factory: t.Any,
    experiment_name: t.Optional[str] = None,
    metrics: t.Optional[list] = None,
    verbose: bool = False,
) -> t.Dict[str, t.Any]
```

LangSmith를 사용해 지정한 데이터셋에서 언어 모델이나 체인 팩토리를 평가합니다. 지표와 상세 출력 수준을 사용자 지정할 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `dataset_name` | `str` | 평가에 사용할 데이터셋의 이름입니다. 이 데이터셋은 LangSmith에 있어야 합니다. | *필수* |
| `llm_or_chain_factory` | `Any` | 평가할 언어 모델 또는 체인 팩토리입니다. 이 매개변수는 유연하며 구현에 따라 다양한 객체를 받을 수 있습니다. | *필수* |
| `experiment_name` | `Optional[str]` | 실험의 이름입니다. LangSmith에서 평가 실행을 분류하거나 식별하는 데 사용할 수 있습니다. 기본값은 None입니다. | `None` |
| `metrics` | `Optional[list]` | 평가에 사용할 사용자 지정 지표(함수 또는 평가자)의 리스트입니다. None이면 기본 지표 집합(답변 관련성, 컨텍스트 정밀도, 컨텍스트 재현율, 충실성)을 사용합니다. 기본값은 None입니다. | `None` |
| `verbose` | `bool` | True이면 평가 과정에서 자세한 진행 상황과 결과를 출력합니다. 기본값은 False입니다. | `False` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `Dict[str, Any]` | 평가 결과를 담은 딕셔너리입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 지정한 데이터셋이 LangSmith에 없는 경우입니다. |

!!! see-also "참고 항목"
    Client.read_dataset : 기존 데이터셋을 읽는 메서드입니다.  
    Client.run_on_dataset : 지정한 데이터셋에서 평가를 실행하는 메서드입니다.

**예제:**

```pycon
>>> results = evaluate(
...     dataset_name="MyDataset",
...     llm_or_chain_factory=my_llm,
...     experiment_name="experiment_1_with_vanila_rag",
...     verbose=True
... )
>>> print(results)
{'evaluation_result': ...}
```

!!! note "참고"
    이 함수는 LangSmith와 상호 작용할 클라이언트를 초기화하고, 지정한 데이터셋이 있는지 검증하고, 평가 지표를 준비하고, 평가를 실행한 다음 결과를 반환합니다. 사용자 지정 평가 지표를 지정할 수 있으며, 제공하지 않으면 기본 집합을 사용합니다.

[`ragas/integrations/langsmith.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/integrations/langsmith.py#L82-L180)의 소스 코드

## `ragas.integrations.llama_index` {#ragas.integrations.llama_index}

### `convert_to_ragas_messages` {#ragas.integrations.llama_index.convert_to_ragas_messages}

```python
convert_to_ragas_messages(events: t.List[Event]) -> t.List[Message]
```

LlamIndex 에이전트 이벤트의 시퀀스를 Ragas 메시지 객체로 변환합니다.

이 함수는 `Event` 객체(예: `AgentInput`, `AgentOutput`, `ToolCallResult`)의 리스트를 처리해 Ragas 프레임워크의 평가에 사용할 수 있는 `Message` 객체(`HumanMessage`, `AIMessage`, `ToolMessage`)의 리스트로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `events` | `List[Event]` | 대화 트레이스를 나타내는 에이전트 이벤트의 리스트입니다. 사용자 입력(`AgentInput`), 모델 출력(`AgentOutput`), 도구 응답(`ToolCallResult`)이 포함될 수 있습니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `List[Message]` | 구조화된 대화에 대응하는 Ragas `Message` 객체의 리스트입니다. 반복되는 항목을 피하기 위해 도구 ID를 사용해 도구 호출의 중복을 제거합니다. |

[`ragas/integrations/llama_index.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/integrations/llama_index.py#L120-L204)의 소스 코드

## `ragas.integrations.opik` {#ragas.integrations.opik}

### `OpikTracer` {#ragas.integrations.opik.OpikTracer}

기반 클래스: `LangchainOpikTracer`

트레이스와 평가 점수를 Opik 플랫폼에 기록하는 데 사용할 수 있는 Opik용 콜백입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `tags` | `list[string]` | 각 트레이스에 설정할 태그입니다. |
| `metadata` | `dict` | 각 트레이스에 기록할 추가 메타데이터입니다. |

## `ragas.integrations.helicone` {#ragas.integrations.helicone}

## `ragas.integrations.langgraph` {#ragas.integrations.langgraph}

### `convert_to_ragas_messages` {#ragas.integrations.langgraph.convert_to_ragas_messages}

```python
convert_to_ragas_messages(
    messages: List[Union[HumanMessage, SystemMessage, AIMessage, ToolMessage]],
    metadata: bool = False,
) -> List[Union[r.HumanMessage, r.AIMessage, r.ToolMessage]]
```

에이전트 평가를 위해 LangChain 메시지를 메타데이터가 포함된 Ragas 메시지로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `messages` | `List[Union[HumanMessage, SystemMessage, AIMessage, ToolMessage]]` | 변환할 LangChain 메시지 객체의 리스트입니다. | *필수* |
| `metadata` | `(bool, optional(default=False))` | 변환된 메시지에 메타데이터를 포함할지 여부입니다. | `False` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `List[Union[r.HumanMessage, r.AIMessage, r.ToolMessage]]` | 메타데이터가 포함된, 대응하는 Ragas 메시지 객체의 리스트입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 지원되지 않는 메시지 유형이 있는 경우입니다. |
| `TypeError` | 메시지 내용이 문자열이 아닌 경우입니다. |

!!! note "참고"
    SystemMessage는 변환 과정에서 건너뜁니다.

[`ragas/integrations/langgraph.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/integrations/langgraph.py#L9-L110)의 소스 코드

