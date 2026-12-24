<!-- 원문: https://docs.ragas.io/en/stable/howtos/cli/llamaIndex_agent_evals/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LlamaIndex 에이전트 평가 빠른 시작

`llamaIndex_agent_evals` 템플릿은 도구 호출 정확도 지표로 LlamaIndex 워크플로 에이전트를 평가합니다.

## 프로젝트 만들기

```sh
ragas quickstart llamaIndex_agent_evals
cd llamaIndex_agent_evals
```

## 의존성 설치하기

```sh
uv sync
```

## API 키 설정하기

```sh
export OPENAI_API_KEY="your-openai-key"
export GOOGLE_API_KEY="your-google-key"  # For evaluator LLM
```

## 평가 실행하기

```sh
uv run python evals.py
```

## 프로젝트 구조

```
llamaIndex_agent_evals/
├── README.md              # Project documentation
├── pyproject.toml         # Project configuration
├── llamaindex_agent.py    # LlamaIndex agent with tools
├── evals.py               # Evaluation workflow
├── __init__.py            # Python package marker
└── evals/
    ├── datasets/
    │   └── contexts/      # Test context files (JSON)
    ├── experiments/       # Evaluation results
    └── logs/              # Execution logs
```

## 평가 대상

이 템플릿은 LlamaIndex 에이전트의 도구 호출 정확도를 평가합니다.

- **에이전트**: 목록 관리 도구(항목 추가, 제거, 나열)가 있는 LlamaIndex `FunctionAgent`
- **테스트 케이스**: 중복 추가, 모호한 제거 요청 같은 복잡한 시나리오
- **지표**: 도구 호출 정확도, 응답 정확성

## 코드 이해하기

### 에이전트(`llamaindex_agent.py`)

간단한 도구가 있는 LlamaIndex 에이전트입니다.

```python
from llama_index.core.agent.workflow import FunctionAgent

agent = FunctionAgent(
    name="list_manager", tools=[add_item, remove_item, list_items], llm=llm
)
```

### 평가(`evals.py`)

F1 점수를 사용해 도구 호출 정확도를 테스트합니다.

```python
@numeric_metric(name="tool_call_accuracy")
def tool_call_accuracy_metric(predicted_calls: List[Dict], ground_truth_calls: List[Dict]):
    # Compares predicted vs ground truth tool calls
    # Returns F1 score between 0.0 and 1.0
```

## 테스트 데이터

템플릿의 `evals/datasets/contexts/`에는 JSON 테스트 컨텍스트가 포함되어 있습니다.

- `ambiguous_removal_request.json` - 모호한 요청의 처리를 테스트합니다
- `duplicate_addition.json` - 중복 작업의 처리를 테스트합니다
- `repeated_removal.json` - 반복되는 작업을 테스트합니다

## 다음 단계

- [에이전트 평가](agent_evals.md) - 일반적인 AI 에이전트를 평가합니다
- [워크플로 평가](workflow_eval.md) - 복잡한 워크플로를 평가합니다
