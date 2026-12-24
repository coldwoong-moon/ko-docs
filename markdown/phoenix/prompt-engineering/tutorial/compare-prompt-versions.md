<!-- 원문: https://arize.com/docs/phoenix/prompt-engineering/tutorial/compare-prompt-versions | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프롬프트 버전 비교하기

새 프롬프트 버전 두 개를 만들고, 데이터셋에 각각 실행하고, 정확도를 비교합니다.

이 부분에서는 `support-classifier` 프롬프트의 새 버전 두 개를 만듭니다. 버전 3은 새 지시를 추가합니다. 버전 4는 모델과 매개변수도 변경합니다. 마지막에는 각 변경이 정확도를 얼마나 높이는지 알게 됩니다.

## 새 프롬프트 버전 두 개 만들기

[대규모로 프롬프트 테스트하기](test-prompts-at-scale.md)에서 프롬프트의 정확도는 53%였습니다. 그 분석 결과를 사용해 새 버전을 만듭니다.

### 프롬프트 템플릿 편집하기(버전 3)

프롬프트 템플릿은 LLM으로 보내는 텍스트입니다. [대규모로 프롬프트 테스트하기](test-prompts-at-scale.md)에서 잘못된 분류 중 30개가 `broad_vs_specific` 오류 유형이었습니다. 이 오류를 고치기 위해 작성한 지시는 다음과 같습니다.

```text
When classifying user queries, always prefer the most specific applicable category over a broader one. If a query mentions a clear, concrete action or object (e.g., subscription downgrade, invoice, profile name), classify it under that specific intent rather than a general one (e.g., Billing Inquiry, General Feedback).
```

지시를 프롬프트에 추가하고 새 버전으로 저장합니다.

=== "UI"

    [동영상: 플레이그라운드에서 support-classifier 프롬프트를 열고, 시스템 메시지 끝에 broad_vs_specific 지시를 추가하고, Added broad_vs_specific rule 설명과 함께 버전 3을 저장하는 모습](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/prompt-engineering/tutorial/add-instruction-new-version.mp4)

    *시스템 메시지에 지시를 추가한 다음 설명과 함께 새 버전으로 저장합니다*

=== "Python"

    ```python
    from phoenix.client import Client
    from phoenix.client.types.prompts import PromptVersion

    px_client = Client()

    # 1. New Instruction
    broad_vs_specific_instruction = """When classifying user queries, always prefer the most specific applicable category over a broader one. If a query mentions a clear, concrete action or object (e.g., subscription downgrade, invoice, profile name), classify it under that specific intent rather than a general one (e.g., Billing Inquiry, General Feedback)."""

    # 2. Get existing prompt
    existing = px_client.prompts.get(prompt_identifier="support-classifier")

    # 3. Modify the template
    messages = existing._template["messages"]

    # Add new instruction to system prompt
    messages[0]["content"][0]["text"] += broad_vs_specific_instruction

    # 4. Create new version with modifications
    new_version = PromptVersion(
        messages,
        model_name=existing._model_name,
        model_provider=existing._model_provider,
        template_format=existing._template_format,
        description="Added broad_vs_specific rule"
    )

    # 5. Save as new version
    created = px_client.prompts.create(
        name="support-classifier",  # Same name = new version on existing prompt
        version=new_version,
    )
    ```

### 프롬프트 매개변수 편집하기(버전 4)

Phoenix 프롬프트는 모델과 호출 매개변수도 저장합니다. 프롬프트에 담기는 내용은 [프롬프트 개념](../concepts-prompts/prompts-concepts.md)을 참고하세요.

모델과 매개변수를 다음과 같이 변경해 버전 4를 만듭니다.

| 매개변수 | 현재 | 새 값 | 설명 |
|-----------|---------|-----|-------------|
| **모델** | `gpt-5.1` | `gpt-4.1-mini` | `gpt-5.1`보다 비용이 적습니다. 새 매개변수와 함께 사용하면 비교한 버전 중 정확도가 가장 높습니다. |
| **Temperature** | `1.0` | `0.3` | 출력을 더 일관되게 만듭니다. 분류에 좋습니다. |
| **Top-p** | `1.0` | `0.8` | 모델이 확률이 더 높은 토큰을 선택하게 합니다. 예측이 더 안정적이 됩니다. |

=== "UI"

    [동영상: 플레이그라운드에서 support-classifier 프롬프트를 열고, gpt-4.1-mini를 선택하고, 모델 매개변수에서 temperature를 0.3으로, top P를 0.8로 설정하고, 버전 4를 저장하는 모습](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/prompt-engineering/tutorial/edit-model-parameters.mp4)

    *모델을 선택하고, temperature와 top P를 설정한 다음, 프롬프트를 새 버전으로 저장합니다*

=== "Python"

    ```python
    from phoenix.client import Client
    from phoenix.client.types.prompts import PromptVersion

    px_client = Client()

    # 1. Get existing prompt
    existing = px_client.prompts.get(prompt_identifier="support-classifier")

    new_version = PromptVersion(
        existing._template["messages"],
        model_name="gpt-4.1-mini",
        model_provider=existing._model_provider,
        template_format="MUSTACHE",
        description="using temperature=0.3, top_p=0.8, model_name=gpt-4.1-mini"
    )

    # Set invocation parameters
    new_version._invocation_parameters = {
        "temperature": 0.3,
        "top_p": 0.8,
    }

    updated_params_prompt = px_client.prompts.create(
        name="support-classifier",
        version=new_version,
    )
    ```

## 프롬프트 버전 비교하기

데이터셋에 새 버전마다 실험을 하나씩 실행합니다. 그런 다음 버전의 정확도를 비교합니다.

=== "Python"

    Phoenix UI에서 `support-classifier` 프롬프트를 엽니다. 버전 3과 버전 4의 버전 ID를 복사합니다.

    ```python
    from phoenix.client import Client
    from phoenix.client.experiments import async_run_experiment
    from openai import AsyncOpenAI

    px_client = Client()
    async_openai_client = AsyncOpenAI()

    # Get dataset
    support_query_dataset = px_client.datasets.get_dataset(dataset="support-query-dataset")

    # Version IDs copied from Phoenix UI
    VERSION_3 = "REPLACE WITH VERSION 3 ID"
    VERSION_4 = "REPLACE WITH VERSION 4 ID"

    # Get prompt versions
    prompt_v3 = px_client.prompts.get(prompt_version_id=VERSION_3)
    prompt_v4 = px_client.prompts.get(prompt_version_id=VERSION_4)

    # Define task factory
    def create_task(prompt):
        model = prompt._model_name
        messages = prompt._template["messages"]
        
        async def task(input):
            messages[1]["content"][0]["text"] = input["query"]
            response = await async_openai_client.chat.completions.create(
                model=model,
                messages=messages,
            )
            return response.choices[0].message.content
        return task

    # Run experiment with Version 3
    experiment_v3 = await async_run_experiment(
        dataset=support_query_dataset,
        task=create_task(prompt_v3),
        evaluators=[ground_truth_evaluator, output_evaluator],
        ## evaluator code in Test Prompts at Scale
        experiment_name="support-classifier-v3",
    )

    # Run experiment with Version 4
    experiment_v4 = await async_run_experiment(
        dataset=support_query_dataset,
        task=create_task(prompt_v4),
        evaluators=[ground_truth_evaluator, output_evaluator],
        ## evaluator code in Test Prompts at Scale
        experiment_name="support-classifier-v4",
    )

    # See experiments in Phoenix UI
    ```

지원 쿼리 데이터셋을 열고 **Experiments** 탭을 클릭해 결과를 봅니다.

![실험 세 개가 있는 support-query-dataset의 Experiments 탭. ground_truth_evaluator와 output_evaluator 점수는 기준선이 0.53, support-classifier-v3이 0.61, support-classifier-v4가 0.74이며, 점수 차트가 왼쪽에서 오른쪽으로 올라갑니다](../../../../phoenix/img/images_phoenix-docs-images_prompt-engineering_tutorial_experiments-list-v3-v4-2026-12.webp)

*Experiments 탭은 기준선, 버전 3, 버전 4 실험의 점수를 비교합니다*

새 지시를 사용하면 정확도는 **61%**입니다. 새 지시, 새 매개변수, **gpt-4.1-mini** 모델을 사용하면 정확도는 **74%**입니다.

## 요약

**프롬프트 버전 두 개를 만들고 각각 측정했습니다.**

* **새 지시만:** 정확도가 **53%**에서 **61%**로 높아졌습니다.
* **새 지시, 새 매개변수, 새 모델:** 정확도가 **74%**로 높아졌습니다.

플레이그라운드에서 프롬프트 변형을 나란히 비교하려면 [프롬프트 테스트하기](../how-to-prompts/test-a-prompt.md)를 참고하세요.

## 다음 단계

[프롬프트 자동 최적화하기](optimize-prompts-automatically.md)에서는 Prompt Learning을 사용해 프롬프트를 더 개선합니다. Prompt Learning은 Arize의 자동 프롬프트 최적화 알고리즘입니다.
