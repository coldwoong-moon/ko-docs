<!-- 원문: https://deepeval.com/integrations/frameworks/openai | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OpenAI

`Native` `CicdEvals` `Traceability`

[OpenAI](https://platform.openai.com/docs/)는 LLM 애플리케이션을 만들기 위한 채팅 완성 API와 응답 API를 제공합니다.

`deepeval` 통합은 OpenAI의 클라이언트를 제자리에서 계측합니다. API 호출 방식을 다시 작성하지 않아도 모든 `client.chat.completions.create(...)`와 `client.responses.create(...)` 호출이 평가할 수 있는 LLM 스팬이 됩니다.

<!-- -->

=== "Python"

    ```text
    openai_app · deepeval

    $ deepeval test run test_openai_app.py

    ● test_openai_app

    └─ gpt-4o · respond  Answer Relevancy  0.93  260ms
        Faithfulness  0.41

    Trace score  0.67   ·   1/2 metrics passed
    ```

=== "TypeScript"

    ```text
    openai_app · deepeval

    $ npx deepeval test run openai-app.test.ts

    ● openai_app

    └─ gpt-4o · respond  Answer Relevancy  0.93  260ms
        Faithfulness  0.41

    Trace score  0.67   ·   1/2 metrics passed
    ```

<!-- -->

`deepeval`의 OpenAI 통합을 사용하면 다음을 할 수 있습니다.

- **`deepeval.openai.OpenAI`로 교체** - 모든 채팅 완성이나 응답이 입력, 출력, `tools_called`가 자동으로 캡처된 LLM 스팬을 만듭니다. (TypeScript: **`instrumentOpenAI(client)`로 클라이언트 패치** - 모든 채팅 완성이나 응답이 입력, 출력, `toolsCalled`가 자동으로 캡처된 LLM 스팬을 만듭니다.)
- `LlmSpanContext`로 어떤 `deepeval` 지표든 사용해 **LLM 호출 평가**.
- **스크립트나 CI/CD에서 평가 실행** - 같은 클라이언트, 다른 실행 위치.
- `@observe` 및 `with trace(...)`와 **조합**하여 하나 이상의 OpenAI 호출을 감싸는 더 큰 흐름 평가.

<!-- -->

=== "TypeScript"

    ## 버전 호환성

    !!! warning "호환성 근거"
        과거 버전 대응 관계는 제공되지 않습니다. 아래 조합은 CI에서 테스트한 정확한 버전입니다.

    | OpenAI 버전 | 호환되는 `deepeval` 버전 |
    | --- | --- |
    | `6.22.0` | `0.9.11` |

<!-- -->

## 시작하기

### 설치

<!-- -->

=== "Python"

    ```bash
    pip install -U deepeval openai
    ```

    `deepeval.openai.OpenAI`와 `deepeval.openai.AsyncOpenAI`는 OpenAI의 클래스를 임포트해 제자리에서 패치합니다. 기존 kwargs, 비동기 경로, 스트리밍, 도구 호출 동작은 모두 바뀌지 않고 그대로 작동합니다.

=== "TypeScript"

    ```bash
    npm install -D deepeval openai
    ```

    `instrumentOpenAI(client)`는 전달한 클라이언트를 제자리에서 패치합니다. 기존 옵션, 스트리밍, 도구 호출 동작은 모두 바뀌지 않고 그대로 작동합니다.

<!-- -->

### 계측하고 평가하기

<!-- -->

=== "Python"

    `from openai import OpenAI`를 `from deepeval.openai import OpenAI`로 바꾸세요. 평가하려는 각 호출을 `with trace(llm_span_context=LlmSpanContext(metrics=[...]))`로 감싸세요.

    ```python title="openai_app.py"
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.tracing import trace, LlmSpanContext
    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval.openai import OpenAI

    client = OpenAI()

    # Goldens are the inputs you want to evaluate.
    dataset = EvaluationDataset(goldens=[Golden(input="What's the capital of France?")])

    for golden in dataset.evals_iterator():
        with trace(llm_span_context=LlmSpanContext(metrics=[AnswerRelevancyMetric()])):
            client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": "Be concise."},
                    {"role": "user", "content": golden.input},
                ],
            )
    ```

=== "TypeScript"

    이미 만드는 클라이언트에 `instrumentOpenAI(client)`를 한 번 호출하세요. 평가하려는 각 호출을 `setTracingContext({ llmSpanContext: { metrics: [...] } }, ...)`로 감싸세요.

    ```typescript title="openai-app.ts"
    import { OpenAI } from "openai";

    import { EvaluationDataset, Golden } from "deepeval/dataset";
    import { AnswerRelevancyMetric } from "deepeval/metrics";
    import { setTracingContext } from "deepeval/tracing";
    import { instrumentOpenAI } from "deepeval/openai";

    const client = new OpenAI();
    instrumentOpenAI(client);

    export const respond = (prompt: string) =>
      setTracingContext(
        { llmSpanContext: { metrics: [new AnswerRelevancyMetric()] } },
        () =>
          client.chat.completions.create({
            model: "gpt-4o",
            messages: [
              { role: "system", content: "Be concise." },
              { role: "user", content: prompt },
            ],
          }),
      );

    // Goldens are the inputs you want to evaluate.
    const dataset = new EvaluationDataset({
      goldens: [new Golden({ input: "What's the capital of France?" })],
    });

    for await (const golden of dataset.evalsIterator()) {
      await respond((golden as Golden).input);
    }
    ```

<!-- -->

완료되었습니다 ✅. `deepeval`로 완전한 추적 가능성을 갖춘 OpenAI 호출의 첫 번째 평가를 실행했습니다.

<!-- -->

=== "TypeScript"

    !!! caution "프로세스당 클라이언트 하나"
        `instrumentOpenAI`는 **처음** 전달받은 클라이언트를 패치하고 이후의 모든 호출에서는 바로 반환하므로, 앱의 다른 곳에서 만든 두 번째 클라이언트는 추적되지 않습니다. 코드 전반에서 공유하는 클라이언트 하나를 계측하세요.

<!-- -->

## 무엇이 추적되나요

패치된 OpenAI 호출 하나는 활성 추적 아래에 **LLM 스팬** 하나를 만듭니다. 호출이 도구 호출을 사용하면 스팬의 `tools_called` 필드가 모델이 반환한 모든 도구 호출을 캡처하며, 추가로 연결할 것은 없습니다.

- **LLM 스팬** - `chat.completions.create(...)`, `chat.completions.parse(...)`, `responses.create(...)` 호출마다 하나. 입력 메시지, 출력 텍스트, 토큰 수, `tools_called`를 캡처합니다.
- **추적** - 호출에 부모가 없으면 자동으로 만들어집니다. 호출이 `with trace(...)`나 `@observe` 안에서 실행되면 LLM 스팬은 대신 그 추적 아래에 중첩됩니다.

```text
Trace                          ← auto-created or user-owned
└── LLM: gpt-4o                ← one client.chat.completions.create(...) call
```

추적과 그 LLM 스팬은 독립적으로 평가할 수 있습니다.

## 평가 실행하기

OpenAI 호출에 대한 평가를 실행할 수 있는 곳은 두 가지입니다. 결과를 어디에서 보고 싶은지에 따라 선택하세요. 개발 중에는 터미널, 통과/실패 게이트로는 CI 파이프라인입니다.

### CI/CD에서

<!-- -->

=== "Python"

    `deepeval` pytest 통합을 사용하세요. 매개변수화된 테스트 호출 하나가 OpenAI 호출 하나가 되며, 지표가 실패하면 테스트가 실패하고 빌드도 실패합니다.

    ```python title="test_openai_app.py"
    import pytest
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.tracing import trace, LlmSpanContext
    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval.openai import OpenAI
    from deepeval import assert_test

    client = OpenAI()
    dataset = EvaluationDataset(goldens=[
        Golden(input="What's the capital of France?"),
        Golden(input="Who wrote Hamlet?"),
    ])

    @pytest.mark.parametrize("golden", dataset.goldens)
    def test_openai_app(golden: Golden):
        with trace(llm_span_context=LlmSpanContext(metrics=[AnswerRelevancyMetric()])):
            client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": "Be concise."},
                    {"role": "user", "content": golden.input},
                ],
            )
        assert_test(golden=golden)
    ```

    다음과 같이 실행하세요.

    ```bash
    deepeval test run test_openai_app.py
    ```

=== "TypeScript"

    `toPass()` 매처를 사용하세요. 골든이 대상이고, `task`는 골든에 대해 판단할 추적을 만들어 냅니다. 지표가 실패하면 테스트가 실패하고 빌드도 실패합니다.

    ```typescript title="openai-app.test.ts"
    import { it, expect } from "vitest";
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    import { respond } from "./openai-app";
    import "deepeval/vitest";

    const dataset = new EvaluationDataset({
      goldens: [
        new Golden({ input: "What's the capital of France?" }),
        new Golden({ input: "Who wrote Hamlet?" }),
      ],
    });

    it.each(dataset.goldens as Golden[])("answers the question", async (golden) => {
      await expect(golden).toPass([], { task: (g) => respond(g.input) });
    });
    ```

    `AnswerRelevancyMetric`이 `respond` 안의 LLM 스팬에 이미 준비되어 있으므로 매처는 빈 지표 배열을 받습니다.

    다음과 같이 실행하세요.

    ```bash
    npx deepeval test run openai-app.test.ts
    ```

<!-- -->

### 스크립트에서

`EvaluationDataset` + `evals_iterator`를 사용하세요. 각 `Golden`은 OpenAI 호출 하나가 되며, 지표는 그 결과로 나온 LLM 스팬에 점수를 매깁니다.

<!-- -->

=== "Python"

    ```python title="openai_app.py"
    import asyncio

    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.tracing import trace, LlmSpanContext
    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval.evaluate.configs import AsyncConfig
    from deepeval.openai import AsyncOpenAI

    client = AsyncOpenAI()
    dataset = EvaluationDataset(goldens=[
        Golden(input="What's the capital of France?"),
        Golden(input="Who wrote Hamlet?"),
    ])

    async def call_openai(prompt: str):
        with trace(llm_span_context=LlmSpanContext(metrics=[AnswerRelevancyMetric()])):
            return await client.chat.completions.create(
                model="gpt-4o",
                messages=[{"role": "user", "content": prompt}],
            )

    for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=True)):
        task = asyncio.create_task(call_openai(golden.input))
        dataset.evaluate(task)
    ```

    동기(`OpenAI`) 및 비동기(`AsyncOpenAI`) 클라이언트가 모두 작동합니다. 코드에 맞는 것을 선택하세요.

=== "TypeScript"

    ```typescript title="openai-app.ts"
    const dataset = new EvaluationDataset({
      goldens: [
        new Golden({ input: "What's the capital of France?" }),
        new Golden({ input: "Who wrote Hamlet?" }),
      ],
    });

    for await (const golden of dataset.evalsIterator()) {
      await respond((golden as Golden).input);
    }
    ```

    OpenAI 클라이언트는 프로미스 기반이므로, 동기와 비동기 클라이언트가 따로 있지 않고 코드 경로가 하나입니다.

<!-- -->

## LLM 스팬에 지표 적용하기

`LlmSpanContext`에 `metrics`를 전달하면 OpenAI 호출의 LLM 스팬을 특정해 평가합니다. 같은 컨텍스트로 일부 지표에 필요한 추가 평가 매개변수도 붙일 수 있습니다.

<!-- -->

=== "Python"

    ```python title="openai_app.py"
    from deepeval.metrics import AnswerRelevancyMetric, FaithfulnessMetric
    from deepeval.tracing import trace, LlmSpanContext
    from deepeval.openai import OpenAI

    client = OpenAI()

    with trace(
        llm_span_context=LlmSpanContext(
            metrics=[AnswerRelevancyMetric(), FaithfulnessMetric()],
            retrieval_context=["Paris is the capital of France."],
        ),
    ):
        client.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": "What's the capital of France?"}],
        )
    ```

=== "TypeScript"

    ```typescript title="openai-app.ts"
    import { AnswerRelevancyMetric, FaithfulnessMetric } from "deepeval/metrics";
    import { setTracingContext } from "deepeval/tracing";
    ...

    await setTracingContext(
      {
        llmSpanContext: {
          metrics: [new AnswerRelevancyMetric(), new FaithfulnessMetric()],
          retrievalContext: ["Paris is the capital of France."],
        },
      },
      () =>
        client.chat.completions.create({
          model: "gpt-4o",
          messages: [{ role: "user", content: "What's the capital of France?" }],
        }),
    );
    ```

<!-- -->

`LlmSpanContext`는 `metrics`, `expected_output`, `expected_tools`, `context`, `retrieval_context`를 받습니다. 다음 LLM 스팬이 만들어질 때 OpenAI 패치가 각각을 읽습니다.

<!-- -->

=== "TypeScript"

    `LlmSpanContext`는 해당 범위의 **모든** LLM 스팬에 적용됩니다. 정확히 한 호출만 구성하려면 대신 `nextLlmSpan(...)`을 사용하세요. 같은 필드를 블록 안에서 처음 열리는 LLM 스팬에만 준비하고 그 이후에는 적용하지 않습니다.

    ```typescript title="openai-app.ts"
    import { AnswerRelevancyMetric } from "deepeval/metrics";
    import { nextLlmSpan } from "deepeval/tracing";
    ...

    await nextLlmSpan({ metrics: [new AnswerRelevancyMetric()] }, () =>
      client.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: "What's the capital of France?" }],
      }),
    );
    ```

<!-- -->

## 추적 및 스팬 데이터 사용자 지정하기

패치는 입력 메시지, 출력 텍스트, `tools_called`를 자동으로 캡처합니다. 그 밖의 것에 알맞은 API는 코드가 실행되는 위치에 따라 다릅니다.

- 추적 수준 필드(`name`, `tags`, `metadata`, `thread_id`)에는 `with trace(...)`를 사용하세요.
- 지표에 필요한 LLM 스팬 수준 필드(`expected_output`, `retrieval_context` 등)에는 `LlmSpanContext`를 사용하세요.
- 검색, 후처리, 그 밖에 추적에서 별도의 스팬으로 보고 싶은 단계를 감싸려면 `@observe`를 사용하세요.

<!-- -->

=== "Python"

    ```python title="openai_app.py"
    from deepeval.tracing import trace, LlmSpanContext, observe
    from deepeval.openai import OpenAI

    client = OpenAI()

    @observe(type="retriever")
    def retrieve_docs(query: str) -> list[str]:
        return ["Paris is the capital of France."]

    @observe()
    def respond_to_user(prompt: str) -> str:
        docs = retrieve_docs(prompt)
        with trace(
            llm_span_context=LlmSpanContext(retrieval_context=docs),
            tags=["openai", "rag"],
        ):
            response = client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": "\n".join(docs)},
                    {"role": "user", "content": prompt},
                ],
            )
        return response.choices[0].message.content
    ```

=== "TypeScript"

    ```typescript title="openai-app.ts"
    import { observe, setTracingContext } from "deepeval/tracing";
    ...

    const retrieveDocs = observe({
      type: "retriever",
      name: "retrieveDocs",
      fn: async (_query: string) => ["Paris is the capital of France."],
    });

    const respondToUser = observe({
      name: "respondToUser",
      fn: async (prompt: string) => {
        const docs = await retrieveDocs(prompt);
        const response = await setTracingContext(
          {
            llmSpanContext: { retrievalContext: docs },
            tags: ["openai", "rag"],
          },
          () =>
            client.chat.completions.create({
              model: "gpt-4o",
              messages: [
                { role: "system", content: docs.join("\n") },
                { role: "user", content: prompt },
              ],
            }),
        );
        return response.choices[0].message.content;
      },
    });
    ```

<!-- -->

## 고급 패턴

위의 기본 요소는 하나의 경계를 중심으로 조합됩니다. 패치는 각 LLM 호출의 스팬을 담당하고, 여러분의 코드는 그것을 어떤 추적 안에 넣을지 선택합니다.

### 관찰되는 함수로 OpenAI 호출 감싸기

OpenAI 호출이 더 큰 작업의 일부라면 바깥쪽 함수를 관찰하세요. LLM 스팬이 관찰되는 스팬 아래에 자동으로 중첩됩니다.

<!-- -->

=== "Python"

    ```python title="openai_app.py"
    from deepeval.tracing import observe, trace, LlmSpanContext
    from deepeval.metrics import AnswerRelevancyMetric
    ...

    @observe(name="respond_to_user")
    def respond_to_user(prompt: str) -> str:
        with trace(llm_span_context=LlmSpanContext(metrics=[AnswerRelevancyMetric()])):
            response = client.chat.completions.create(
                model="gpt-4o",
                messages=[{"role": "user", "content": prompt}],
            )
        return response.choices[0].message.content
    ```

=== "TypeScript"

    ```typescript title="openai-app.ts"
    import { AnswerRelevancyMetric } from "deepeval/metrics";
    import { observe, nextLlmSpan } from "deepeval/tracing";
    ...

    const respondToUser = observe({
      name: "respondToUser",
      fn: async (prompt: string) => {
        const response = await nextLlmSpan(
          { metrics: [new AnswerRelevancyMetric()] },
          () =>
            client.chat.completions.create({
              model: "gpt-4o",
              messages: [{ role: "user", content: prompt }],
            }),
        );
        return response.choices[0].message.content;
      },
    });
    ```

<!-- -->

#### 추적 수준 지표는 필요 없음

추적 수준 지표는 종단 간 지표이며 추적 전체에 점수를 매깁니다. 여기에서는 `AnswerRelevancyMetric`이 LLM 스팬에 붙어 있으므로 반드시 필요하지는 않으며, CI/CD와 스크립트는 함수를 호출하기만 하면 됩니다.

실행 방법은 다음과 같습니다.

<!-- -->

=== "Python"

    <!-- -->

    === "CI/CD"

        ```python title="test_openai_app.py"
        import pytest
        from deepeval import assert_test
        ...

        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_respond_to_user(golden: Golden):
            respond_to_user(golden.input)
            assert_test(golden=golden)
        ```

        ```bash
        deepeval test run test_openai_app.py
        ```

    === "Scripts"

        ```python title="openai_app.py"
        ...

        for golden in dataset.evals_iterator():
            respond_to_user(golden.input)
        ```

    <!-- -->

=== "TypeScript"

    <!-- -->

    === "CI/CD"

        ```typescript title="openai-app.test.ts"
        import { it, expect } from "vitest";
        import { Golden } from "deepeval/dataset";
        import "deepeval/vitest";
        ...

        it.each(dataset.goldens as Golden[])(
          "scores the model call",
          async (golden) => {
            await expect(golden).toPass([], { task: (g) => respondToUser(g.input) });
          },
        );
        ```

        ```bash
        npx deepeval test run openai-app.test.ts
        ```

    === "Scripts"

        ```typescript title="openai-app.ts"
        ...

        for await (const golden of dataset.evalsIterator()) {
          await respondToUser((golden as Golden).input);
        }
        ```

    <!-- -->

### 한 추적 아래의 여러 OpenAI 호출

하나의 논리적 작업 단위가 여러 OpenAI 호출을 수행한다면(예: 계획 호출 다음에 응답 호출), 이를 묶어 LLM 스팬들이 추적을 공유하고 하나의 루트 아래에 형제로 표시되게 하세요.

<!-- -->

=== "Python"

    ```python title="openai_app.py"
    from deepeval.tracing import trace
    ...

    def plan_then_respond(prompt: str):
        with trace(name="plan_then_respond"):
            plan = client.chat.completions.create(
                model="gpt-4o",
                messages=[{"role": "user", "content": f"Plan: {prompt}"}],
            )
            return client.chat.completions.create(
                model="gpt-4o",
                messages=[{"role": "user", "content": plan.choices[0].message.content}],
            )
    ```

=== "TypeScript"

    ```typescript title="openai-app.ts"
    import { setTracingContext } from "deepeval/tracing";
    ...

    const planThenRespond = (prompt: string) =>
      setTracingContext({ name: "planThenRespond" }, async () => {
        const plan = await client.chat.completions.create({
          model: "gpt-4o",
          messages: [{ role: "user", content: `Plan: ${prompt}` }],
        });
        return client.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "user", content: plan.choices[0].message.content ?? "" },
          ],
        });
      });
    ```

<!-- -->

### 도구 호출 모델

모델이 도구 호출을 반환하면 LLM 스팬의 `tools_called` 필드가 자동으로 캡처합니다. 도구를 고려하는 지표로 도구 선택을 평가하려면 `LlmSpanContext`에 `expected_tools`를 사용하세요.

<!-- -->

=== "Python"

    ```python title="openai_app.py"
    from deepeval.tracing import trace, LlmSpanContext
    from deepeval.test_case import ToolCall
    ...

    with trace(
        llm_span_context=LlmSpanContext(
            expected_tools=[ToolCall(name="get_weather", input_parameters={"city": "Paris"})],
        ),
    ):
        client.chat.completions.create(model="gpt-4o", messages=[...], tools=[...])
    ```

=== "TypeScript"

    ```typescript title="openai-app.ts"
    import { setTracingContext } from "deepeval/tracing";
    import { ToolCall } from "deepeval/test-case";
    ...

    await setTracingContext(
      {
        llmSpanContext: {
          expectedTools: [
            new ToolCall({
              name: "get_weather",
              inputParameters: { city: "Paris" },
            }),
          ],
        },
      },
      () => client.chat.completions.create({ model: "gpt-4o", messages, tools }),
    );
    ```

<!-- -->

## API 참고 문서

`LlmSpanContext`는 다음 필드를 받습니다. OpenAI 호출의 LLM 스팬이 만들어질 때 각각을 읽습니다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `metrics` | `list` | LLM 스팬에 적용하는 지표. |
| `expected_output` | `str` | 정답 기준과 비교하는 지표를 위한 참조 출력. |
| `expected_tools` | `list` | 도구를 고려하는 지표를 위한 참조 도구 호출. |
| `context` | `list[str]` | 모델이 답할 때 사용해야 하는 이상적인 컨텍스트. |
| `retrieval_context` | `list[str]` | 모델이 실제로 사용한 검색된 컨텍스트(충실성, 컨텍스트 관련성 등). |

`with trace(...)`는 추적 수준 필드(`name`, `tags`, `metadata`, `thread_id`, `metrics`, `input`, `output`)를 받습니다. [추적 참고 문서](../../docs/evaluation-llm-tracing.md)를 참고하세요.

## 자주 묻는 질문

??? question "이 OpenAI 평가로 CI/CD 파이프라인을 게이트할 수 있나요?"
    네. 같은 계측된 클라이언트를 유지한 채 매개변수화된 각 `pytest` 케이스를 `assert_test(golden=golden)`로 감싸고 `deepeval test run`을 실행하세요. (TypeScript: `expect(golden).toPass([], { task: (g) => respond(g.input) })`로 단언하고 `npx deepeval test run`을 실행하세요.) 지표가 실패하면 테스트가 실패하고 빌드도 실패합니다.

??? question "요청 하나가 여러 OpenAI 호출을 수행합니다. 각 호출을 따로 평가할 수 있나요?"
    네. 호출들을 하나의 `with trace(...)`로 묶어 LLM 스팬들이 루트 하나를 공유하게 하고, 특정 호출을 자체 `LlmSpanContext(metrics=[...])`(TypeScript: 범위 전체가 아니라 일회성인 `nextLlmSpan({ metrics: [...] }, ...)`) 안에서 열어 지표를 붙이세요. 각 `chat.completions.create(...)`는 독립적으로 점수를 매길 수 있는 자체 LLM 스팬입니다.

??? question "운영에 들어간 뒤에도 OpenAI 앱을 계속 평가할 수 있나요?"
    네. 계측된 클라이언트는 테스트에서와 같은 방식으로 운영 호출을 추적합니다. [Confident AI](https://www.confident-ai.com/products/llm-observability)는 그곳에서 실패한 추적을 잡아내고, 실패 모드로 묶고, 다음 오프라인 평가를 실행할 데이터셋으로 바꿔 줍니다.
