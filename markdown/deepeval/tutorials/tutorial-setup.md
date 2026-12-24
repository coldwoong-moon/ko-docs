<!-- 원문: https://deepeval.com/tutorials/tutorial-setup | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DeepEval 설정하기

## DeepEval 설치하기

**DeepEval**은 강력한 LLM 평가 프레임워크입니다. DeepEval을 설치하고 첫 번째 평가를 실행해 쉽게 시작하는 방법은 다음과 같습니다.

먼저 pip로 DeepEval을 설치하세요.

```bash
pip install -U deepeval
```

### 첫 번째 테스트 작성하기

LLM-as-a-judge 평가를 기반으로 하는 강력한 지표인 [`GEval`](../docs/metrics-llm-evals.md)을 사용해 LLM 출력의 정확성을 평가해 보겠습니다.

!!! note "Note"
    파일을 명시적으로 전달하면(예: `deepeval test run evals/my_eval.py`) DeepEval은 이름과 관계없이 그 파일을 실행합니다. `test_` 접두사(예: `test_app.py`)는 디렉터리를 가리킬 때 pytest의 자동 검색에만 필요합니다.

```python title="test_app.py"
from deepeval import evaluate
from deepeval.test_case import LLMTestCase, SingleTurnParams
from deepeval.metrics import GEval

correctness_metric = GEval(
    name="Correctness",
    criteria="Determine if the 'actual output' is correct based on the 'expected output'.",
    evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.EXPECTED_OUTPUT],
    threshold=0.5
)

test_case = LLMTestCase(
    input="I have a persistent cough and fever. Should I be worried?",
    # Replace this with the actual output from your LLM application
    actual_output="A persistent cough and fever could signal various illnesses, from minor infections to more serious conditions like pneumonia or COVID-19. It's advisable to seek medical attention if symptoms worsen, persist beyond a few days, or if you experience difficulty breathing, chest pain, or other concerning signs.",
    expected_output="A persistent cough and fever could indicate a range of illnesses, from a mild viral infection to more serious conditions like pneumonia or COVID-19. You should seek medical attention if your symptoms worsen, persist for more than a few days, or are accompanied by difficulty breathing, chest pain, or other concerning signs."
)

evaluate([test_case], [correctness_metric])
```

첫 번째 평가를 실행하려면 터미널에 다음 명령을 입력하세요.

```bash
deepeval test run test_app.py
```

!!! note "Note"
    DeepEval의 강력한 **LLM-as-a-judge** 지표(이 예제에서 사용한 `GEval` 등)는 *평가 모델*이라고 하는 기반 LLM에 의존해 평가를 수행합니다. 기본적으로 DeepEval은 이를 위해 OpenAI의 모델을 사용합니다.

    따라서 아래와 같이 `OPENAI_API_KEY`를 환경 변수로 설정해야 합니다.

    ```bash
    export OPENAI_API_KEY="your_api_key"

    ```

    원하는 아무 사용자 지정 LLM이나 사용하려면 [사용자 지정 평가 모델 문서를 확인하세요](../guides/guides-using-custom-llms.md).

축하합니다! DeepEval로 첫 번째 LLM 평가를 성공적으로 실행했습니다.

## Confident AI 설정하기

DeepEval은 개발 중의 모든 일에 독립적으로 사용할 수 있습니다. 앱이 운영에 들어가면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 누군가 평가를 작성하기도 전에 실패한 운영 추적을 드러내고, 실패 모드로 묶고, 다음 DeepEval 실행을 위한 골든으로 바꿔 줍니다. **무료로 시작할 수 있습니다.**

[Confident AI 웹사이트에서 가입](https://www.confident-ai.com)하거나 다음을 실행하세요.

```bash
deepeval login
```

설정 페이지로 이동해 Project API Key 상자에서 Confident AI API 키를 복사하세요. `deepeval login` 명령으로 로그인했다면, 계정을 만든 후 Confident AI API 키를 붙여 넣으라는 메시지가 표시됩니다.

  ![Project API Key 값이 가려져 있고 Copy 버튼이 빨간색으로 강조된 Confident AI 프로젝트 설정의 General 탭](../../../deepeval/media/platform/settings/project-api-key.svg)

또는 이미 계정이 있다면 Python으로 직접 로그인할 수 있습니다.

```python title="main.py"
deepeval.login("your-confident-api-key")
```

또는 CLI로 로그인할 수도 있습니다.

```bash
deepeval login --confident-api-key "your-confident-api-key"
```

!!! note "로그인 유지"
    `deepeval login`은 기본적으로 키를 dotenv 파일(.env.local)에 영구 저장합니다.
    대상을 바꾸려면 `--save`를 사용하세요. 예를 들면 다음과 같습니다.

    ```bash
    # custom path
    deepeval login --confident-api-key "ck_..." --save dotenv:.env.custom
    ```

    호환성을 위해 키는 `api_key`와 `CONFIDENT_API_KEY`로 저장됩니다.
    비밀 정보는 JSON 키 저장소에 절대 기록되지 않습니다.

!!! tip "로그아웃 / 키 교체"
    deepeval logout을 사용하면 JSON 키 저장소를 지우고 dotenv 파일에서 저장된 키를 제거할 수 있습니다.

    ```bash
    # default removes from .env.local
    deepeval logout

    # or specify a custom target
    deepeval logout --save dotenv:.myconf.env
    ```

준비가 모두 끝났습니다! 이제 DeepEval로 LLM을 로컬에서 평가하고, 앱이 운영에 들어가면 운영 추적을 Confident AI로 보낼 수 있습니다.
