<!-- 원문: https://docs.langchain.com/langsmith/code-evaluator-ui | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 코드 평가자를 정의하는 방법

[LangSmith UI](https://smith.langchain.com)의 코드 평가자를 사용하면 인터페이스에서 직접 Python 또는 TypeScript 코드로 사용자 지정 평가 로직을 작성할 수 있습니다. 모델을 사용해 출력을 평가하는 [LLM-as-a-judge](llm-as-judge.md) 평가자와 달리 코드 평가자는 직접 정의한 결정적 로직을 사용합니다.

!!! note

    LangSmith UI에 표시되는 코드 평가자를 프로그램으로 만들려면 [SDK로 평가자 관리하기](manage-evaluators-sdk.md)를 참고하세요. `evaluate()`에 전달할 코드 평가자 함수를 정의하려면 [코드 평가자 정의하기(SDK)](code-evaluator-sdk.md)를 참고하세요. 데이터셋 예제에 저장된 어서션으로 출력을 채점하려면 [어서션 사용하기](assertions.md)를 참고하세요.

## 1단계. 평가자 만들기

1. [LangSmith UI](https://smith.langchain.com)의 다음 페이지 중 하나에서 평가자를 만듭니다.

    - 플레이그라운드 또는 데이터셋에서: **+ Evaluator** 버튼을 선택합니다.
    - **Add rules**를 선택하고 규칙을 구성한 다음 **Apply evaluator**를 선택합니다.

1. **Create from scratch** 아래에서 **Code Evaluator**를 선택합니다. 플레이그라운드에서는 대신 **Code evaluator** 아래의 **Custom code**를 선택합니다. **Configure Evaluator** 창이 열립니다.
1. 평가자가 무엇을 측정하는지 설명하는 명확한 이름을 지정합니다(예: "Exact Match").

## 2단계. 평가자 코드 작성하기

!!! note

    Sandboxes를 사용할 수 있는 경우 LangSmith UI에서 만드는 새 Python 및 JavaScript 코드 평가자는 [고급 코드 평가자](advanced-code-evaluators.md)입니다. 공개 패키지를 설치하고, 네트워크 요청을 보내고, 워크스페이스 비밀로 인증할 수 있습니다.

    고급 기능이 없는 코드 평가자에는 다음과 같은 제한이 있습니다. 고급 기능이 기본값이 되기 전에 만들어진 평가자와 Sandboxes가 없는 배포의 평가자가 여기에 포함됩니다.

    **허용되는 라이브러리**: 모든 표준 라이브러리 함수와 다음 공개 패키지를 임포트할 수 있습니다(버전은 번들된 Pyodide 릴리스가 제공합니다).

    ```
    numpy
    pandas
    jsonschema
    scipy
    scikit-learn
    pyyaml (import as yaml)
    ```

    **네트워크 접근**: 고급 기능이 없는 코드 평가자에서는 인터넷에 접근할 수 없습니다.

**Configure Evaluator** 창에서 Python 또는 TypeScript로 평가 로직을 정의합니다.

평가자 함수의 이름은 `perform_eval`이어야 하며 다음을 따라야 합니다.

1. `run`과 `example` 매개변수를 받습니다.
1. `run['inputs']`, `run['outputs']`, `example['outputs']`로 데이터에 접근합니다.
1. 각 키가 지표 이름이고 각 값이 해당 지표의 점수인 딕셔너리를 반환합니다. 각 키는 반환하려는 피드백 하나를 나타냅니다. 예를 들어 `{"correctness": 1, "silliness": 0}`은 실행에 피드백 두 개를 만듭니다.

!!! note

    LangSmith는 데이터셋 샘플로 평가자를 테스트할 때와 평가자가 실험 실행을 채점할 때 데이터셋 예제를 두 번째 인수로 전달합니다. 그 밖의 경우에는 실행만 전달합니다. Python에서 두 경우를 모두 처리하려면 함수를 `perform_eval(run, example=None)`으로 정의하세요. 고급 기능이 없는 코드 평가자에서 `run`만 받는 함수는 `TypeError: perform_eval() takes 1 positional argument but 2 were given`으로 실패합니다.

### 함수 시그니처

```python
def perform_eval(run, example):
    # Access the data
    inputs = run['inputs']
    outputs = run['outputs']
    reference_outputs = example['outputs']  # Optional: reference/expected outputs

    # Your evaluation logic here
    score = ...

    # Return a dict with your metric name
    return {"metric_name": score}
```

### 예제: 정확한 일치 평가자

```python
def perform_eval(run, example):
    """Check if the answer exactly matches the expected answer."""
    actual = run['outputs']['answer']
    expected = example['outputs']['answer']

    is_correct = actual == expected
    return {"exact_match": is_correct}
```

### 예제: 입력 기반 평가자

```python
def perform_eval(run, example):
    """Check if the input text contains toxic language."""
    text = run['inputs'].get('text', '').lower()
    toxic_words = ["idiot", "stupid", "hate", "awful"]

    is_toxic = any(word in text for word in toxic_words)
    return {"is_toxic": is_toxic}
```

## 3단계. 저장하고 테스트하기

1. 평가자를 저장합니다. 고급 코드 평가자의 경우 저장하면 [빌드](advanced-code-evaluators.md#build-and-test-the-evaluator)가 시작됩니다.
2. **Test**를 클릭해 샘플 데이터에서 평가자를 시험해 봅니다. 고급 코드 평가자의 경우 먼저 빌드가 끝날 때까지 기다리세요.

## 코드 평가자 사용하기

코드 평가자를 만든 뒤에는 다음과 같이 사용할 수 있습니다.

- [플레이그라운드](prompt-engineering-concepts.md#playground)에서 평가를 실행할 때
- 데이터셋의 일부로 [실험에서 평가를 자동으로 실행](bind-evaluator-to-dataset.md)할 때

## 관련 문서

- [LLM-as-a-judge 평가자(UI)](llm-as-judge.md): LLM을 사용해 출력을 평가합니다.
- [복합 평가자](composite-evaluators-ui.md): 여러 평가자 점수를 결합합니다.
