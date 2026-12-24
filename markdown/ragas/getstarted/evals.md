<!-- 원문: https://docs.ragas.io/en/stable/getstarted/evals/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 간단한 LLM 애플리케이션 평가하기

이 안내서의 목적은 `ragas`로 LLM 애플리케이션을 테스트하고 평가하는 간단한 워크플로를 보여 주는 것입니다. AI 애플리케이션 구축과 평가에 대한 최소한의 지식이 있다고 가정합니다. `ragas` 설치는 [설치 안내](install.md)를 참고하세요.

!!! tip "동작하는 예제 받기"
    이 개념들이 동작하는 모습을 가장 빨리 보는 방법은 quickstart 명령으로 프로젝트를 만드는 것입니다.

    === "uvx (Recommended)"
        ```sh
        uvx ragas quickstart rag_eval
        cd rag_eval
        uv sync
        ```

    === "Install Ragas First"
        ```sh
        pip install ragas
        ragas quickstart rag_eval
        cd rag_eval
        uv sync
        ```

    이 명령은 샘플 코드가 있는 완전한 프로젝트를 생성합니다. 생성된 코드에서 무슨 일이 일어나는지 이해하려면 이 안내서를 따라 하세요. 시작해 보겠습니다!

## 프로젝트 구조

다음과 같은 항목이 만들어집니다.

```sh
rag_eval/
├── README.md             # Project documentation and setup instructions
├── pyproject.toml        # Project configuration for uv and pip
├── evals.py              # Your evaluation workflow
├── rag.py                # Your RAG/LLM application
├── __init__.py           # Makes this a Python package
└── evals/                # Evaluation artifacts
    ├── datasets/         # Test data files (optional)
    ├── experiments/      # Results from running evaluations (CSV files saved here)
    └── logs/             # Evaluation execution logs
```

**주목해야 할 핵심 파일:**

- **`evals.py`** - 데이터셋 불러오기와 평가 로직이 있는 평가 워크플로
- **`rag.py`** - RAG/LLM 애플리케이션 코드(쿼리 엔진, 검색 등)

## 코드 이해하기

생성된 프로젝트의 `evals.py` 파일에서 주요 워크플로 패턴을 볼 수 있습니다.

1. **데이터셋 불러오기** - `SingleTurnSample`로 테스트 케이스를 정의합니다
2. **RAG 시스템에 쿼리하기** - 애플리케이션에서 응답을 받습니다
3. **응답 평가하기** - 정답을 기준으로 응답을 검증합니다
4. **결과 표시하기** - 콘솔에 평가 요약을 보여 줍니다
5. **결과 저장하기** - `evals/experiments/` 디렉터리에 CSV로 자동 저장됩니다

템플릿은 사용자 지정할 수 있는 모듈식 함수를 제공합니다.

```python
from ragas.dataset_schema import SingleTurnSample
from ragas import EvaluationDataset


def load_dataset():
    """Load test dataset for evaluation."""
    data_samples = [
        SingleTurnSample(
            user_input="What is Ragas?",
            response="",  # Will be filled by querying RAG
            reference="Ragas is an evaluation framework for LLM applications",
            retrieved_contexts=[],
        ),
        # Add more test cases...
    ]
    return EvaluationDataset(samples=data_samples)
```

[지표](../concepts/metrics/available_metrics/index.md)와 더 정교한 평가 로직으로 이를 확장할 수 있습니다. [Ragas의 평가](../concepts/index.md)에 대해 더 알아보세요.

### LLM 공급자 선택하기

빠른 시작 프로젝트는 기본적으로 `_init_clients()` 함수에서 OpenAI LLM을 초기화합니다. `llm_factory`를 통해 어떤 공급자로든 쉽게 바꿀 수 있습니다.

=== "OpenAI"
    OpenAI API 키를 설정합니다.

    ```sh
    export OPENAI_API_KEY="your-openai-key"
    ```

    `evals.py`의 `_init_clients()` 함수에서 다음과 같이 합니다.

    ```python
    from openai import OpenAI
    from ragas.llms import llm_factory

    client = OpenAI()
    llm = llm_factory("gpt-4o", client=client)
    ```

    빠른 시작 프로젝트에는 이미 이렇게 설정되어 있습니다!

=== "Anthropic Claude"
    Anthropic API 키를 설정합니다.

    ```sh
    export ANTHROPIC_API_KEY="your-anthropic-key"
    ```

    `evals.py`의 `_init_clients()` 함수에서 다음과 같이 합니다.

    ```python
    import os
    from anthropic import Anthropic
    from ragas.llms import llm_factory

    client = Anthropic(api_key=os.environ.get("ANTHROPIC_API_KEY"))
    llm = llm_factory("claude-3-5-sonnet-20241022", provider="anthropic", client=client)
    ```

=== "Google Gemini"
    Google 자격 증명을 설정합니다.

    ```sh
    export GOOGLE_API_KEY="your-google-api-key"
    ```

    `evals.py`의 `_init_clients()` 함수에서 다음과 같이 합니다.

    ```python
    import os
    import google.generativeai as genai
    from ragas.llms import llm_factory

    genai.configure(api_key=os.environ.get("GOOGLE_API_KEY"))
    client = genai.GenerativeModel("gemini-2.0-flash")
    llm = llm_factory("gemini-2.0-flash", provider="google", client=client)
    ```

=== "로컬 모델(Ollama)"
    Ollama를 로컬에 설치하고 실행한 다음, `evals.py`의 `_init_clients()` 함수에서 다음과 같이 합니다.

    ```python
    from openai import OpenAI
    from ragas.llms import llm_factory

    client = OpenAI(
        api_key="ollama",  # Ollama doesn't require a real key
        base_url="http://localhost:11434/v1",
    )
    llm = llm_factory("mistral", provider="openai", client=client)
    ```

=== "사용자 지정/기타 공급자"
    OpenAI 호환 API를 제공하는 모든 LLM의 경우:

    ```python
    from openai import OpenAI
    from ragas.llms import llm_factory

    client = OpenAI(api_key="your-api-key", base_url="https://your-api-endpoint")
    llm = llm_factory("model-name", provider="openai", client=client)
    ```

    자세한 내용은 [LLM 통합](../concepts/metrics/index.md)에서 알아보세요.

### 미리 만들어진 지표 사용하기

`ragas`에는 흔한 평가 작업을 위해 미리 만들어진 지표가 들어 있습니다. 예를 들어 [측면 비평(Aspect Critique)](../concepts/metrics/available_metrics/aspect_critic.md)은 `DiscreteMetric`을 사용해 출력의 어떤 측면이든 평가합니다.

```python
import asyncio
from openai import AsyncOpenAI
from ragas.metrics import DiscreteMetric
from ragas.llms import llm_factory

# Setup your evaluator LLM
client = AsyncOpenAI()
evaluator_llm = llm_factory("gpt-4o", client=client)

# Create a custom aspect evaluator
metric = DiscreteMetric(
    name="summary_accuracy",
    allowed_values=["accurate", "inaccurate"],
    prompt="""Evaluate if the summary is accurate and captures key information.

Response: {response}

Answer with only 'accurate' or 'inaccurate'.""",
)


# Score your application's output
async def main():
    score = await metric.ascore(
        llm=evaluator_llm, response="The summary of the text is..."
    )
    print(f"Score: {score.value}")  # 'accurate' or 'inaccurate'
    print(f"Reason: {score.reason}")


if __name__ == "__main__":
    asyncio.run(main())
```

이처럼 미리 만들어진 지표를 사용하면 평가 로직을 처음부터 정의하지 않아도 됩니다. [사용 가능한 모든 지표](../concepts/metrics/available_metrics/index.md)를 살펴보세요.

!!! info
    `ragas`에는 (`reference`가 있는 것과 없는 것을 포함해) 다른 유형의 지표도 많이 있으며, 자신의 사례에 맞는 것이 없다면 직접 지표를 만들 수도 있습니다. 더 살펴보려면 [지표에 대한 자세한 내용](../concepts/metrics/index.md)을 확인하세요.

### 데이터셋으로 평가하기

빠른 시작 프로젝트에서 여러 샘플로 테스트 데이터를 만드는 `load_dataset()` 함수를 볼 수 있습니다.

```python
from ragas import Dataset

# Create a dataset with multiple test samples
dataset = Dataset(
    name="test_dataset",
    backend="local/csv",  # Can also use JSONL, Google Drive, or in-memory
    root_dir=".",
)

# Add samples to the dataset
data_samples = [
    {
        "user_input": "What is ragas?",
        "response": "Ragas is an evaluation framework...",
        "expected": "Ragas provides objective metrics...",
    },
    {
        "user_input": "How do metrics work?",
        "response": "Metrics score your application...",
        "expected": "Metrics evaluate performance...",
    },
]

for sample in data_samples:
    dataset.append(sample)

# Save to disk
dataset.save()
```

이렇게 하면 한 번에 예시 하나를 평가하는 대신 여러 테스트 케이스를 사용할 수 있습니다. [데이터셋과 실험](../concepts/components/eval_dataset.md)에 대해 더 알아보세요.

생성된 프로젝트의 `evals/datasets/` 폴더에는 샘플 데이터가 들어 있습니다. 이 파일들을 편집해 테스트 케이스를 더 추가할 수 있습니다.

### 평가를 사용해 AI 애플리케이션을 개선하는 데 도움이 필요하신가요?

지난 2년 동안 저희는 평가를 사용하는 많은 AI 애플리케이션을 보아 왔고 개선을 도왔습니다.

여러분이 훌륭한 AI 애플리케이션을 만드는 데 집중할 수 있도록, 감에 의존한 확인을 평가 루프로 대체하는 제품에 이 지식을 압축해 담고 있습니다.

평가를 사용해 AI 애플리케이션을 개선하고 확장하는 데 도움이 필요하다면 연락해 주세요.


🔗 [시간](https://bit.ly/3EBYq4J)을 예약하거나 [founders@vibrantlabs.com](mailto:founders@vibrantlabs.com)으로 메일을 보내 주세요.


![](../../../ragas/_static/ragas_app.gif.webp)


## 다음 내용

- [간단한 RAG 애플리케이션 평가하기](rag_eval.md)
