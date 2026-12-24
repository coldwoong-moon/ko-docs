<!-- 원문: https://docs.ragas.io/en/stable/getstarted/quickstart/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빠른 시작: 순식간에 평가 실행하기

몇 분 만에 Ragas를 시작하세요. 명령 몇 개로 완전한 평가 프로젝트를 만들 수 있습니다.

## 1단계: 프로젝트 만들기

다음 방법 중 하나를 선택하세요.

=== "uvx(권장)"
    설치가 필요 없습니다. `uvx`가 ragas를 자동으로 다운로드하고 실행합니다.

    ```sh
    uvx ragas quickstart rag_eval
    cd rag_eval
    ```

=== "Ragas 먼저 설치하기"
    먼저 ragas를 설치한 다음 프로젝트를 만듭니다.

    ```sh
    pip install ragas
    ragas quickstart rag_eval
    cd rag_eval
    ```

## 2단계: 의존성 설치하기

프로젝트 의존성을 설치합니다.

```sh
uv sync
```

`pip`를 선호한다면 다음과 같이 합니다.

```sh
pip install -e .
```

## 3단계: API 키 설정하기

기본적으로 빠른 시작 예제는 OpenAI를 사용합니다. API 키를 설정하면 준비가 끝납니다. 조금만 변경하면 다른 공급자도 사용할 수 있습니다.

=== "OpenAI (Default)"
    ```sh
    export OPENAI_API_KEY="your-openai-key"
    ```

    빠른 시작 프로젝트는 이미 OpenAI를 사용하도록 구성되어 있습니다. 준비가 끝났습니다!

=== "Anthropic Claude"
    Anthropic API 키를 설정합니다.

    ```sh
    export ANTHROPIC_API_KEY="your-anthropic-key"
    ```

    그런 다음 `evals.py`의 LLM 초기화를 업데이트합니다.

    ```python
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

    그런 다음 `evals.py`의 LLM 초기화를 업데이트합니다.

    **방법 1: Google의 공식 라이브러리 사용하기(권장)**

    ```python
    import google.generativeai as genai
    from ragas.llms import llm_factory

    genai.configure(api_key=os.environ.get("GOOGLE_API_KEY"))
    client = genai.GenerativeModel("gemini-2.0-flash")
    llm = llm_factory("gemini-2.0-flash", provider="google", client=client)
    # Adapter is auto-detected as "litellm" for google provider
    ```

    Gemini의 더 많은 옵션과 자세한 설정은 [Google Gemini 통합 안내서](../howtos/integrations/gemini.md)를 참고하세요.

=== "로컬 모델(Ollama)"
    Ollama를 로컬에 설치하고 실행한 다음 `evals.py`의 LLM 초기화를 업데이트합니다.

    ```python
    from openai import OpenAI
    from ragas.llms import llm_factory

    # Create an OpenAI-compatible client for Ollama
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

## 프로젝트 구조

생성된 프로젝트에는 다음이 포함됩니다.

```sh
rag_eval/
├── README.md              # Project documentation
├── pyproject.toml         # Project configuration
├── rag.py                 # Your RAG application
├── evals.py               # Evaluation workflow
├── __init__.py            # Makes this a Python package
└── evals/
    ├── datasets/          # Test data files
    ├── experiments/       # Evaluation results
    └── logs/              # Execution logs
```

## 4단계: 평가 실행하기

평가 스크립트를 실행합니다.

```sh
uv run python evals.py
```

`pip`로 설치했다면 다음과 같이 합니다.

```sh
python evals.py
```

평가는 다음을 수행합니다.

- `evals.py`의 `load_dataset()` 함수에서 테스트 데이터 불러오기
- 테스트 질문으로 RAG 애플리케이션에 쿼리하기
- 응답 평가하기
- 콘솔에 결과 표시하기
- `evals/experiments/` 디렉터리에 결과를 CSV로 저장하기

![](../../../ragas/_static/imgs/results/rag_eval_result.png.webp)

축하합니다! 완전한 평가 설정이 실행되고 있습니다. 🎉

---

## 평가 사용자 지정하기

### 테스트 케이스 더 추가하기

테스트 질문을 더 추가하려면 `evals.py`의 `load_dataset()` 함수를 편집하세요.

```python
from ragas import Dataset


def load_dataset():
    """Load test dataset for evaluation."""
    dataset = Dataset(
        name="test_dataset",
        backend="local/csv",
        root_dir=".",
    )

    data_samples = [
        {
            "question": "What is Ragas?",
            "grading_notes": "Ragas is an evaluation framework for LLM applications",
        },
        {
            "question": "How do metrics work?",
            "grading_notes": "Metrics evaluate the quality and performance of LLM responses",
        },
        # Add more test cases here
    ]

    for sample in data_samples:
        dataset.append(sample)

    dataset.save()
    return dataset
```

### 평가 지표 사용자 지정하기

템플릿에는 사용자 지정 평가 로직을 위한 `DiscreteMetric`이 포함되어 있습니다. 다음과 같은 방법으로 평가를 사용자 지정할 수 있습니다.

1. **지표 프롬프트 수정** - 평가 기준을 변경합니다
2. **허용 값 조정** - 유효한 출력 범주를 업데이트합니다
3. **지표 추가** - 여러 측면에 대한 지표를 더 만듭니다

지표를 수정하는 예:

```python
from ragas.metrics import DiscreteMetric
from ragas.llms import llm_factory

my_metric = DiscreteMetric(
    name="custom_evaluation",
    prompt="Evaluate this response: {response} based on: {context}. Return 'excellent', 'good', or 'poor'.",
    allowed_values=["excellent", "good", "poor"],
)
```

## 다음 단계

- **개념 배우기**: 더 깊이 이해하려면 [간단한 LLM 애플리케이션 평가하기](evals.md) 안내서를 읽으세요
- **사용자 지정 지표**: 간단한 데코레이터로 [나만의 지표를 만드세요](../concepts/metrics/overview/index.md#output-types)
- **운영 환경 통합**: [평가를 CI/CD 파이프라인에 통합하세요](../howtos/index.md)
- **RAG 평가**: 전문 지표로 [RAG 시스템](rag_eval.md)을 평가하세요
- **에이전트 평가**: [AI 에이전트 평가](../howtos/applications/text2sql.md)를 살펴보세요
- **테스트 데이터 생성**: 평가를 위한 [합성 테스트 데이터셋을 생성하세요](rag_testset_generation.md)

## 도움 받기

- 📚 [전체 문서](https://docs.ragas.io/)
- 💬 [Discord 커뮤니티 참여하기](https://discord.gg/5djav8GGNZ)
- 🐛 [이슈 보고하기](https://github.com/vibrantlabsai/ragas/issues)
