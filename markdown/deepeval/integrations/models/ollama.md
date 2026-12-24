<!-- 원문: https://deepeval.com/integrations/models/ollama | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Ollama

DeepEval에서는 CLI나 Python에서 직접 Ollama가 제공하는 모든 모델로 평가를 실행할 수 있습니다. 멀티모달 지원 같은 일부 기능은 알려진 모델 목록에서 감지합니다.

!!! note "Note"
    시작하기 전에 Ollama 모델이 설치되어 실행 중인지 확인하세요. 사용할 수 있는 모델의 전체 목록은 [여기](https://ollama.com/search)를 참고하세요.

    ```bash
    ollama run deepseek-r1:1.5b
    ```

### 환경 설정
DeepEval은 로컬 Ollama 서버를 사용할 수 있습니다(기본값: `http://localhost:11434`).
선택적으로 사용자 지정 호스트를 설정하세요.

```bash
# .env.local
LOCAL_MODEL_BASE_URL=http://localhost:11434
```

### 명령줄

CLI로 Ollama 모델을 구성하려면 다음 명령을 실행하세요. `deepseek-r1:1.5b`를 Ollama가 지원하는 원하는 모델로 바꾸세요.

```bash
deepeval set-ollama --model=deepseek-r1:1.5b
```

사용자 지정 포트를 정의했다면 로컬 Ollama 모델 인스턴스의 **기본 URL**을 지정할 수도 있습니다. 기본적으로 기본 URL은 `http://localhost:11434`로 설정됩니다.

```bash
deepeval set-ollama --model=deepseek-r1:1.5b \
    --base-url="http://localhost:11434"
```

!!! info "Info"
    위의 CLI 명령은 코드에서 재정의하지 않는 한 Ollama를 모든 지표의 기본 제공자로 설정합니다. 다른 기본 모델 제공자를 사용하려면 먼저 Ollama를 해제해야 합니다.

    ```bash
    deepeval unset-ollama
    ```

!!! tip "설정 영구 저장"
    선택적 `--save` 플래그로 CLI 설정을 영구 저장할 수 있습니다.
    [플래그와 구성 -> CLI 설정 영구 저장](../../docs/evaluation-flags-and-configs.md#persisting-cli-settings-with---save)을 참고하세요.

### 코드에서

또는 DeepEval의 모델 모음에 있는 `OllamaModel`을 사용해 코드에서 모델을 직접 지정할 수 있습니다.

<!-- -->

=== "Python"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics import AnswerRelevancyMetric
        from deepeval.models import OllamaModel

        model = OllamaModel(
            model="deepseek-r1:1.5b",
            base_url="http://localhost:11434",
            temperature=0
        )

        answer_relevancy = AnswerRelevancyMetric(model=model)
        ```

    === "ENV"

        먼저 `deepeval`이 Ollama를 가리키게 하세요. `LOCAL_MODEL_API_KEY`는 리터럴 문자열 `ollama`여야 합니다. 바로 이 값이 모델 이름만 쓴 경우를 호스팅 제공자 대신 Ollama 서버로 보내기 때문입니다.

        ```bash
        # .env.local
        LOCAL_MODEL_API_KEY=ollama
        LOCAL_MODEL_BASE_URL=http://localhost:11434
        ```

        그런 다음 지표를 초기화할 때 원하는 모델의 이름을 문자열로 전달하세요.

        ```python
        from deepeval.metrics import AnswerRelevancyMetric

        answer_relevancy = AnswerRelevancyMetric(
            model="deepseek-r1:1.5b",
        )
        ```

        `deepeval set-ollama --model=deepseek-r1:1.5b --save`를 실행하면 이 변수들을 대신 기록합니다.

    <!-- -->

    `OllamaModel`을 만들 때 필수 매개변수는 **1개**, 선택적 매개변수는 **3개**입니다.

    - [선택 사항] `model`: 사용할 Ollama 모델의 이름을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `OLLAMA_MODEL_NAME`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
    - [선택 사항] `base_url`: Ollama 서버의 기본 URL을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `LOCAL_MODEL_BASE_URL`이며, 설정되어 있지 않으면 `http://localhost:11434`로 되돌아갑니다.
    - [선택 사항] `temperature`: 모델 온도를 지정하는 부동소수점 수입니다. 전달하지 않으면 기본값은 `TEMPERATURE`이며, 설정되어 있지 않으면 `0.0`으로 되돌아갑니다.
    - [선택 사항] `generation_kwargs`: Ollama의 `chat(..., options={...})` 호출에 전달하는 추가 생성 매개변수의 딕셔너리입니다.

=== "TypeScript"

    <!-- -->

    === "TypeScript"

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { OllamaModel } from "deepeval/models";

        const model = new OllamaModel({
          model: "deepseek-r1:1.5b",
          baseURL: "http://localhost:11434",
          temperature: 0,
        });

        const answerRelevancy = new AnswerRelevancyMetric({ model });
        ```

        `OllamaModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **5개**입니다.

        - [선택 사항] `model`: 사용할 Ollama 모델의 이름을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `OLLAMA_MODEL_NAME`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `baseURL`: Ollama 서버의 기본 URL을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `LOCAL_MODEL_BASE_URL`이며, 설정되어 있지 않으면 `http://localhost:11434`로 되돌아갑니다.
        - [선택 사항] `temperature`: 모델 온도를 지정하는 숫자입니다. 기본값은 `0`입니다. 요청에서 완전히 생략하려면 `null`을 전달하세요. 이 매개변수를 거부하는 추론 모델에 필요합니다.
        - [선택 사항] `costPerInputToken`: 제공된 모델의 입력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.
        - [선택 사항] `costPerOutputToken`: 제공된 모델의 출력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.

        그 밖에 전달하는 모든 키는 Ollama의 `chat(..., options: {...})` 호출에 병합되므로, `deepeval`이 이름을 지정하지 않은 생성 매개변수는 나머지와 나란히 넣으면 됩니다.

        ```typescript
        const model = new OllamaModel({
          model: "deepseek-r1:1.5b",
          top_p: 0.9,
          num_predict: 512,
        });
        ```

    === "ENV"

        먼저 `deepeval`이 Ollama를 가리키게 하세요. `LOCAL_MODEL_API_KEY`는 리터럴 문자열 `ollama`여야 합니다. 바로 이 값이 모델 이름만 쓴 경우를 호스팅 제공자 대신 Ollama 서버로 보내기 때문입니다.

        ```bash
        # .env.local
        LOCAL_MODEL_API_KEY=ollama
        LOCAL_MODEL_BASE_URL=http://localhost:11434
        ```

        그런 다음 지표를 초기화할 때 원하는 모델의 이름을 문자열로 전달하세요.

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";

        const answerRelevancy = new AnswerRelevancyMetric({
          model: "deepseek-r1:1.5b",
        });
        ```

        `deepeval set-ollama --model=deepseek-r1:1.5b --save`를 실행하면 이 변수들을 대신 기록합니다.

    <!-- -->

!!! tip "Tip"
    추가 생성 매개변수를 전달하기 전에, 모델과 모델 제공자가 지원하는 매개변수를 [공식 문서](https://ollama.readthedocs.io/en/api/#parameters)에서 다시 확인하시기 바랍니다.

### 사용할 수 있는 Ollama 모델

!!! note "Note"
    이 목록은 사용할 수 있는 모델 중 일부만 표시합니다. 전체 목록은 Ollama의 공식 문서를 참고하세요.

아래는 자주 사용하는 Ollama 모델의 목록입니다.

- `deepseek-r1`
- `llama3.1`
- `gemma`
- `qwen`
- `mistral`
- `codellama`
- `phi3`
- `tinyllama`
- `starcoder2`
