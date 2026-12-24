<!-- 원문: https://docs.langchain.com/langsmith/multi-turn-simulation | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 멀티턴 상호작용을 시뮬레이션하는 방법

챗봇처럼 대화형 인터페이스를 갖춘 AI 애플리케이션은 사용자와 여러 번의 상호작용, 즉 대화 *턴*에 걸쳐 동작합니다. 이런 애플리케이션의 성능을 평가할 때도 [데이터셋 구성](evaluation-concepts.md#datasets)이나, 앱 출력을 판정할 [평가자](evaluation-concepts.md#evaluators)와 지표 정의 같은 핵심 개념은 여전히 유용합니다. 하지만 앱과 사용자 사이의 *시뮬레이션*을 실행한 다음 이렇게 동적으로 만들어진 궤적을 평가하는 것도 유용할 수 있습니다.

이렇게 하면 다음과 같은 장점이 있습니다.

* 기존 궤적으로 이루어진 전체 데이터셋을 평가하는 것보다 시작하기 쉽습니다.
* 최초 질의부터 성공적이거나 실패한 해결까지 엔드투엔드로 다룹니다.
* 앱을 여러 번 반복하는 동안 나타나는 반복적인 동작이나 컨텍스트 손실을 감지할 수 있습니다.

단점은 평가 범위를 여러 턴으로 넓히기 때문에, 데이터셋의 고정된 입력에 대한 앱의 단일 출력을 평가할 때보다 일관성이 떨어진다는 것입니다.

![멀티턴 트레이스](../../langsmith/img/multi-turn-trace.png.webp)

이 안내에서는 오픈 소스 [`openevals`](https://github.com/langchain-ai/openevals) 패키지를 사용해 멀티턴 상호작용을 시뮬레이션하고 평가하는 방법을 보여 줍니다. 이 패키지에는 AI 앱을 평가하기 위한 미리 만들어진 평가자와 기타 편리한 리소스가 들어 있습니다. 여기서는 OpenAI 모델을 사용하지만 다른 제공자도 사용할 수 있습니다.

## 설정

먼저 필요한 의존성이 설치되어 있는지 확인합니다.

=== "Python"

    ```bash
    pip install -U langsmith openevals
    ```

!!! info

    패키지 관리자로 `yarn`을 사용한다면 `openevals`의 피어 의존성인 `@langchain/core`도 직접 설치해야 합니다. 일반적인 LangSmith 평가에는 필요하지 않습니다.

그리고 환경 변수를 설정합니다.

```bash
export LANGSMITH_TRACING="true"
export LANGSMITH_API_KEY="<Your LangSmith API key>"
export OPENAI_API_KEY="<Your OpenAI API key>"
```

## 시뮬레이션 실행하기

시작하려면 두 가지 주요 구성 요소가 필요합니다.

* `app`: 애플리케이션 또는 애플리케이션을 감싸는 함수입니다. 단일 채팅 메시지("role"과 "content" 키가 있는 dict)를 입력 인수로, `thread_id`를 키워드 인수로 받아야 합니다. 향후 릴리스에서 더 추가될 수 있으므로 다른 키워드 인수도 받을 수 있어야 합니다. 최소한 role과 content 키가 있는 채팅 메시지를 출력으로 반환합니다.
* `user`: 시뮬레이션된 사용자입니다. 이 안내에서는 LLM으로 사용자 응답을 생성하는, 미리 만들어진 `create_llm_simulated_user` 함수를 임포트해 사용하지만 [직접 만들 수도 있습니다](https://github.com/langchain-ai/openevals?tab=readme-ov-file#custom-simulated-users).

`openevals`의 시뮬레이터는 턴마다 `user`의 채팅 메시지 하나를 `app`에 전달합니다. 따라서 필요하다면 `thread_id`를 기준으로 현재 이력을 내부에서 상태로 추적해야 합니다.

다음은 멀티턴 고객 지원 상호작용을 시뮬레이션하는 예제입니다. 이 안내에서는 OpenAI 채팅 완성 API에 대한 단일 호출을 감싼 간단한 채팅 앱을 사용하지만, 이 부분에서 실제 애플리케이션이나 에이전트를 호출하면 됩니다. 이 예제에서 시뮬레이션된 사용자는 유난히 공격적인 고객 역할을 합니다.

=== "Python"

    ```python
    from openevals.simulators import run_multiturn_simulation, create_llm_simulated_user
    from openevals.types import ChatCompletionMessage
    from langsmith.wrappers import wrap_openai
    from openai import OpenAI

    # Wrap OpenAI client for tracing
    client = wrap_openai(OpenAI())
    history = {}

    # Your application logic
    def app(inputs: ChatCompletionMessage, *, thread_id: str, **kwargs):
        if thread_id not in history:
            history[thread_id] = []
        history[thread_id].append(inputs)
        # inputs is a message object with role and content
        res = client.chat.completions.create(
            model="gpt-5.4-mini",
            messages=[
                {
                    "role": "system",
                    "content": "You are a patient and understanding customer service agent.",
                },
            ] + history[thread_id],
        )
        response_message = res.choices[0].message
        history[thread_id].append(response_message)
        return response_message

    user = create_llm_simulated_user(
        system="You are an aggressive and hostile customer who wants a refund for their car.",
        model="openai:gpt-5.4-mini",
    )

    # Run the simulation directly with the new function
    simulator_result = run_multiturn_simulation(
        app=app,
        user=user,
        max_turns=5,
    )
    print(simulator_result)
    ```

응답은 다음과 같습니다.

```json
{
  "trajectory": [
    {
      "role": "user",
      "content": "This piece of junk car is a complete disaster! I demand a full refund immediately. How dare you sell me such a worthless vehicle!",
      "id": "chatcmpl-BUpXa07LaM7wXbyaNnng1Gtn5Dsbh"
    },
    {
      "role": "assistant",
      "content": "I'm really sorry to hear about your experience and understand how frustrating this must be. I'd like to help resolve this issue as smoothly as possible. Could you please provide some details about the problem with the vehicle? Once I have more information, I'll do my best to assist you with a solution, whether it's a refund or other options. Thank you for your patience.",
      "refusal": null,
      "annotations": [],
      "id": "d7520f6a-7cf8-46f8-abe4-7df04f134482"
    },
    "...",
    {
      "role": "assistant",
      "content": "I truly understand your frustration and sincerely apologize for the inconvenience you've experienced.\n\nPlease allow me a moment to review your case, and I will do everything I can to expedite your refund. Your patience is greatly appreciated, and I am committed to resolving this matter to your satisfaction.",
      "refusal": null,
      "annotations": [],
      "id": "a0536d4f-9353-4cfa-84df-51c8d29e076d"
    }
  ]
}
```

시뮬레이션은 먼저 시뮬레이션된 `user`로부터 최초 질의를 생성한 다음, `max_turns`에 도달할 때까지 응답 채팅 메시지를 주고받습니다(또는 현재 궤적을 받아 `True`나 `False`를 반환하는 `stopping_condition`을 전달할 수도 있습니다. [자세한 내용은 OpenEvals README를 참고하세요](https://github.com/langchain-ai/openevals?tab=readme-ov-file#multiturn-simulation)). 반환값은 대화의 **궤적**을 이루는 최종 채팅 메시지 목록입니다.

!!! info

    시뮬레이션의 처음 몇 턴에 고정된 응답을 반환하게 하는 등 시뮬레이션된 사용자를 구성하는 여러 방법이 있으며, 시뮬레이션 전체도 구성할 수 있습니다. 자세한 내용은 [OpenEvals README](https://github.com/langchain-ai/openevals?tab=readme-ov-file#multiturn-simulation)를 확인하세요.

최종 트레이스는 `app`과 `user`의 응답이 번갈아 나타나는 [이와 같은](https://smith.langchain.com/public/648ca37d-1c4d-4f7b-9b6a-89e35dc5d4f0/r) 형태가 됩니다.

![멀티턴 트레이스](../../langsmith/img/multi-turn-trace.png.webp)

축하합니다! 첫 번째 멀티턴 시뮬레이션을 실행했습니다. 다음으로 이를 LangSmith 실험에서 실행하는 방법을 다룹니다.

## LangSmith 실험에서 실행하기

멀티턴 시뮬레이션의 결과를 LangSmith 실험의 일부로 사용하면 시간에 따른 성능과 진행 상황을 추적할 수 있습니다. 다음 절들은 LangSmith의 [`pytest`](pytest.md)(Python 전용), [`Vitest`/`Jest`](vitest-jest.md)(JS 전용), [`evaluate`](evaluate-llm-application.md) 실행기 중 적어도 하나에 익숙하면 이해하기 쉽습니다.

### `pytest` 또는 `Vitest/Jest` 사용하기

!!! note

    테스트 프레임워크와의 LangSmith 통합을 사용해 평가를 설정하는 방법은 다음 안내를 참고하세요.

    * [`pytest`](pytest.md)
    * [`Vitest` 또는 `Jest`](vitest-jest.md)

[LangSmith 테스트 프레임워크 통합](pytest.md) 중 하나를 사용한다면 시뮬레이션을 실행할 때 OpenEvals 평가자의 배열을 `trajectory_evaluators` 매개변수로 전달할 수 있습니다. 이 평가자들은 시뮬레이션이 끝날 때 실행되며, 최종 채팅 메시지 목록을 `outputs` 키워드 인수로 받습니다. 따라서 전달하는 `trajectory_evaluator`는 이 키워드 인수를 받아야 합니다.

![멀티턴 vitest](../../langsmith/img/multi-turn-vitest.png.webp)

다음은 예제입니다.

=== "Python"

    ```python
    from openevals.simulators import run_multiturn_simulation, create_llm_simulated_user
    from openevals.llm import create_llm_as_judge
    from openevals.types import ChatCompletionMessage
    from langsmith import testing as t
    from langsmith.wrappers import wrap_openai
    from openai import OpenAI
    import pytest

    @pytest.mark.langsmith
    def test_multiturn_message_with_openai():
        inputs = {"role": "user", "content": "I want a refund for my car!"}
        t.log_inputs(inputs)
        # Wrap OpenAI client for tracing
        client = wrap_openai(OpenAI())
        history = {}

        def app(inputs: ChatCompletionMessage, *, thread_id: str):
            if thread_id not in history:
                history[thread_id] = []
            history[thread_id] = history[thread_id] + [inputs]
            res = client.chat.completions.create(
                model="gpt-5.4-mini",
                messages=[
                    {
                        "role": "system",
                        "content": "You are a patient and understanding customer service agent.",
                    }
                ]
                + history[thread_id],
            )
            response = res.choices[0].message
            history[thread_id].append(response)
            return response

        user = create_llm_simulated_user(
            system="You are a nice customer who wants a refund for their car.",
            model="openai:gpt-5.4-mini",
            fixed_responses=[
                inputs,
            ],
        )
        trajectory_evaluator = create_llm_as_judge(
            model="openai:gpt-5.4-mini",
            prompt="Based on the below conversation, was the user satisfied?\n{outputs}",
            feedback_key="satisfaction",
        )
        res = run_multiturn_simulation(
            app=app,
            user=user,
            trajectory_evaluators=[trajectory_evaluator],
            max_turns=5,
        )
        t.log_outputs(res)
        # Optionally, assert that the evaluator scored the interaction as satisfactory.
        # This will cause the overall test case to fail if "score" is False.
        assert res["evaluator_results"][0]["score"]
    ```

LangSmith는 전달된 `trajectory_evaluators`가 반환한 피드백을 자동으로 감지하고 기록해 실험에 추가합니다. 또한 이 테스트 케이스는 시뮬레이션된 사용자에 `fixed_responses` 매개변수를 사용해 특정 입력으로 대화를 시작한다는 점에 유의하세요. 이 입력을 기록해 저장된 데이터셋의 일부로 만들 수 있습니다.

시뮬레이션된 사용자의 시스템 프롬프트를 기록되는 데이터셋의 일부로 포함하는 것도 편리할 수 있습니다.

### `evaluate` 사용하기

[`evaluate`](evaluate-llm-application.md) 실행기를 사용해 시뮬레이션된 멀티턴 상호작용을 평가할 수도 있습니다. 이 방법은 `pytest`/`Vitest`/`Jest` 예제와 다음과 같은 점에서 조금 다릅니다.

* 시뮬레이션이 `target` 함수의 일부여야 하며, 대상 함수는 최종 궤적을 반환해야 합니다.

    * 이렇게 하면 궤적이 LangSmith가 평가자에 전달하는 `outputs`가 됩니다.

* `trajectory_evaluators` 매개변수를 사용하는 대신 평가자를 `evaluate()` 메서드의 매개변수로 전달해야 합니다.
* 입력과 (선택적으로) 참조 궤적으로 이루어진 기존 데이터셋이 필요합니다.

다음은 예제입니다.

=== "Python"

    ```python
    from openevals.simulators import run_multiturn_simulation, create_llm_simulated_user
    from openevals.llm import create_llm_as_judge
    from openevals.types import ChatCompletionMessage
    from langsmith.wrappers import wrap_openai
    from langsmith import Client
    from openai import OpenAI

    ls_client = Client()
    examples = [
        {
            "inputs": {
                "messages": [{ "role": "user", "content": "I want a refund for my car!" }]
            },
        },
    ]
    dataset = ls_client.create_dataset(dataset_name="multiturn-starter")
    ls_client.create_examples(
        dataset_id=dataset.id,
        examples=examples,
    )
    trajectory_evaluator = create_llm_as_judge(
        model="openai:gpt-5.4-mini",
        prompt="Based on the below conversation, was the user satisfied?\n{outputs}",
        feedback_key="satisfaction",
    )

    def target(inputs: dict):
        # Wrap OpenAI client for tracing
        client = wrap_openai(OpenAI())
        history = {}

        def app(next_message: ChatCompletionMessage, *, thread_id: str):
            if thread_id not in history:
                history[thread_id] = []
            history[thread_id] = history[thread_id] + [next_message]
            res = client.chat.completions.create(
                model="gpt-5.4-mini",
                messages=[
                    {
                        "role": "system",
                        "content": "You are a patient and understanding customer service agent.",
                    }
                ]
                + history[thread_id],
            )
            response = res.choices[0].message
            history[thread_id].append(response)
            return response

        user = create_llm_simulated_user(
            system="You are a nice customer who wants a refund for their car.",
            model="openai:gpt-5.4-mini",
            fixed_responses=inputs["messages"],
        )
        res = run_multiturn_simulation(
            app=app,
            user=user,
            max_turns=5,
        )
        return res["trajectory"]

    results = ls_client.evaluate(
        target,
        data=dataset.name,
        evaluators=[trajectory_evaluator],
    )
    ```

## 시뮬레이션된 사용자 페르소나 수정하기

위 예제들은 `create_llm_simulated_user`에 전달된 `system` 매개변수로 정의한 동일한 사용자 페르소나를 모든 입력 예제에 사용합니다. 데이터셋의 특정 항목에 다른 페르소나를 사용하려면, 원하는 `system` 프롬프트가 담긴 추가 필드를 포함하도록 데이터셋 예제를 업데이트한 다음 시뮬레이션된 사용자를 만들 때 다음과 같이 그 필드를 전달하면 됩니다.

=== "Python"

    ```python
    from openevals.simulators import run_multiturn_simulation, create_llm_simulated_user
    from openevals.llm import create_llm_as_judge
    from openevals.types import ChatCompletionMessage
    from langsmith.wrappers import wrap_openai
    from langsmith import Client
    from openai import OpenAI

    ls_client = Client()
    examples = [
        {
            "inputs": {
                "messages": [{ "role": "user", "content": "I want a refund for my car!" }],
                "simulated_user_prompt": "You are an angry and belligerent customer who wants a refund for their car."
            },
        },
        {
            "inputs": {
                "messages": [{ "role": "user", "content": "Please give me a refund for my car." }],
                "simulated_user_prompt": "You are a nice customer who wants a refund for their car.",
            },
        }
    ]
    dataset = ls_client.create_dataset(dataset_name="multiturn-with-personas")
    ls_client.create_examples(
        dataset_id=dataset.id,
        examples=examples,
    )
    trajectory_evaluator = create_llm_as_judge(
        model="openai:gpt-5.4-mini",
        prompt="Based on the below conversation, was the user satisfied?\n{outputs}",
        feedback_key="satisfaction",
    )

    def target(inputs: dict):
        # Wrap OpenAI client for tracing
        client = wrap_openai(OpenAI())
        history = {}

        def app(next_message: ChatCompletionMessage, *, thread_id: str):
            if thread_id not in history:
                history[thread_id] = []
            history[thread_id] = history[thread_id] + [next_message]
            res = client.chat.completions.create(
                model="gpt-5.4-mini",
                messages=[
                    {
                        "role": "system",
                        "content": "You are a patient and understanding customer service agent.",
                    }
                ]
                + history[thread_id],
            )
            response = res.choices[0].message
            history[thread_id].append(response)
            return response

        user = create_llm_simulated_user(
            system=inputs["simulated_user_prompt"],
            model="openai:gpt-5.4-mini",
            fixed_responses=inputs["messages"],
        )
        res = run_multiturn_simulation(
            app=app,
            user=user,
            max_turns=5,
        )
        return res["trajectory"]

    results = ls_client.evaluate(
        target,
        data=dataset.name,
        evaluators=[trajectory_evaluator],
    )
    ```

## 다음 단계

지금까지 멀티턴 상호작용을 시뮬레이션하고 LangSmith 평가에서 실행하는 몇 가지 기법을 살펴보았습니다.

다음으로 살펴볼 만한 주제는 다음과 같습니다.

* [서로 다른 트레이스에 걸친 멀티턴 대화 추적하기](threads.md)
* [플레이그라운드 UI에서 여러 메시지 사용하기](multiple-messages.md)
* [하나의 평가자에서 여러 지표 반환하기](multiple-scores.md)

미리 만들어진 평가자에 대한 자세한 내용은 [OpenEvals readme](https://github.com/langchain-ai/openevals)에서도 살펴볼 수 있습니다.
