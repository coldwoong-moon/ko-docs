<!-- 원문: https://deepeval.com/integrations/models/vllm | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# vLLM

`vLLM`은 OpenAI 호환 API를 지원하는 고성능 LLM 추론 엔진입니다. `deepeval`은 실행 중인 `vLLM` 서버에 연결해 로컬 평가를 실행할 수 있습니다.

### 명령줄

1. `vLLM` 서버를 시작하고 OpenAI 호환 API를 노출하는지 확인합니다. 로컬 vLLM 서버의 일반적인 기본 URL은 `http://localhost:8000/v1/`입니다.
2. 그런 다음 다음 명령을 실행해 `deepeval`을 구성합니다.

```bash
deepeval set-local-model \
    --model=<model_name> \
    --base-url="http://localhost:8000/v1/"
```

!!! tip "Tip"
    인증이 강제되지 않는다면 API 키를 묻는 프롬프트에 아무 값이나 입력해도 됩니다.

!!! tip "설정 영구 저장"
    선택적 `--save` 플래그로 CLI 설정을 영구 저장할 수 있습니다.
    [플래그와 구성 -> CLI 설정 영구 저장](../../docs/evaluation-flags-and-configs.md#persisting-cli-settings-with---save)을 참고하세요.

### 코드에서

또는 코드에서 `LocalModel`을 직접 정의할 수 있습니다.

<!-- -->

=== "Python"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics import AnswerRelevancyMetric
        from deepeval.models import LocalModel

        model = LocalModel(
            model="<model_name>",
            base_url="http://localhost:8000/v1/",
            api_key="vllm",  # any placeholder works if your server has no auth
            temperature=0
        )

        answer_relevancy = AnswerRelevancyMetric(model=model)
        ```

        `LocalModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **6개**입니다.

        - [선택 사항] `model`: 사용할 로컬 모델을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `LOCAL_MODEL_NAME`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `api_key`: 로컬 서버의 API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `LOCAL_MODEL_API_KEY`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다. 인증이 없는 로컬 서버는 아무 자리표시자 문자열이나 받습니다.
        - [선택 사항] `base_url`: 로컬 서버의 기본 URL을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `LOCAL_MODEL_BASE_URL`입니다.
        - [선택 사항] `temperature`: 모델 온도를 지정하는 부동소수점 수입니다. 전달하지 않으면 기본값은 `TEMPERATURE`이며, 설정되어 있지 않으면 `0.0`으로 되돌아갑니다.
        - [선택 사항] `format`: 구조화된 출력 응답 형식을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `LOCAL_MODEL_FORMAT`이며, 설정되어 있지 않으면 `"json"`으로 되돌아갑니다.
        - [선택 사항] `generation_kwargs`: 로컬 서버의 `chat.completions.create(...)` 호출에 전달하는 추가 생성 매개변수의 딕셔너리입니다.

        !!! tip "Tip"
            모델에 사용하려는 모든 `**kwargs`는 `LocalModel(...)`에 직접 전달할 수 있으며, 내부의 OpenAI 클라이언트 생성자에 전달됩니다.

    === "ENV"

        `deepeval`에서 로컬 모델을 직접 사용하려면 `env`에 `USE_LOCAL_MODEL=1`을 설정하고 지표를 초기화할 때 원하는 모델의 이름을 전달하기만 하면 됩니다.

        ```python
        from deepeval.metrics import AnswerRelevancyMetric

        answer_relevancy = AnswerRelevancyMetric(
            model="<model_name>",
        )
        ```

        위에 표시된 대로 로컬 모델을 사용하려면 `LOCAL_MODEL_BASE_URL`과 `LOCAL_MODEL_API_KEY` 같은 다른 필요한 변수도 설정해야 합니다.

    <!-- -->

=== "TypeScript"

    <!-- -->

    === "TypeScript"

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { LocalModel } from "deepeval/models";

        const model = new LocalModel({
          model: "<model_name>",
          baseURL: "http://localhost:8000/v1/",
          apiKey: "vllm", // any placeholder works if your server has no auth
          temperature: 0,
        });

        const answerRelevancy = new AnswerRelevancyMetric({ model });
        ```

        `LocalModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **7개**입니다.

        - [선택 사항] `model`: 사용할 로컬 모델을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `LOCAL_MODEL_NAME`이며, 설정되어 있지 않으면 오류를 발생시킵니다.
        - [선택 사항] `apiKey`: 로컬 서버의 API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `LOCAL_MODEL_API_KEY`이며, 설정되어 있지 않으면 자리표시자 문자열로 되돌아가므로 인증이 없는 로컬 서버가 별도 설정 없이 작동합니다.
        - [선택 사항] `baseURL`: 로컬 서버의 기본 URL을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `LOCAL_MODEL_BASE_URL`이며, 설정되어 있지 않으면 오류를 발생시킵니다.
        - [선택 사항] `temperature`: 모델 온도를 지정하는 숫자입니다. 기본값은 `0`입니다. 요청에서 완전히 생략하려면 `null`을 전달하세요. 이 매개변수를 거부하는 추론 모델에 필요합니다.
        - [선택 사항] `defaultHeaders`: 모든 요청과 함께 보내는 추가 HTTP 헤더의 객체입니다.
        - [선택 사항] `costPerInputToken`: 제공된 모델의 입력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.
        - [선택 사항] `costPerOutputToken`: 제공된 모델의 출력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.

        그 밖에 전달하는 모든 키는 로컬 서버의 `chat.completions.create(...)` 호출에 그대로 전달되므로, `deepeval`이 이름을 지정하지 않은 생성 매개변수는 나머지와 나란히 넣으면 됩니다.

        ```typescript
        const model = new LocalModel({
          model: "<model_name>",
          baseURL: "http://localhost:8000/v1/",
          top_p: 0.9,
          max_tokens: 512,
        });
        ```

    === "ENV"

        `deepeval`은 임포트할 때 `.env.local`, `.env` 순서로 자동 로드하므로 로컬 서버의 세부 정보를 코드 밖에 완전히 둘 수 있습니다.

        ```bash
        # .env.local
        LOCAL_MODEL_NAME=<model_name>
        LOCAL_MODEL_BASE_URL=http://localhost:8000/v1/
        LOCAL_MODEL_API_KEY=vllm
        ```

        그런 다음 인수 없이 모델을 만들어 아무 지표에나 전달하세요.

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { LocalModel } from "deepeval/models";

        const answerRelevancy = new AnswerRelevancyMetric({
          model: new LocalModel(),
        });
        ```

    <!-- -->

### OpenAI로 되돌리기

로컬 모델을 비활성화하고 OpenAI로 돌아가려면 다음을 실행하세요.

```bash
deepeval unset-local-model
```

!!! info "Info"
    고급 설정이나 배포 옵션(예: 멀티 GPU, HuggingFace 모델)은 [vLLM 문서](https://vllm.ai/)를 참고하세요.
