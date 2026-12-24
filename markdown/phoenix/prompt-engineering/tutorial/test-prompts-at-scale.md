<!-- 원문: https://arize.com/docs/phoenix/prompt-engineering/tutorial/test-prompts-at-scale | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 대규모로 프롬프트 테스트하기

레이블이 있는 데이터셋에 프롬프트를 실행하고, 정확도를 측정하고, LLM 평가자를 사용해 가장 빈번한 오류를 찾습니다.

1부에서는 잘못된 분류 하나를 고쳤습니다. 트레이스 하나는 실수 하나를 보여 줍니다. 데이터셋은 많은 실수에 걸친 패턴을 보여 줍니다.

이 부분에서는 지원 쿼리 데이터셋에 `support-classifier` 프롬프트를 실행합니다. 마지막에는 기준선 정확도 점수와 가장 빈번한 오류 유형을 고치는 새 지시를 얻습니다.

다음 작업을 수행합니다.

1. 지원 쿼리 데이터셋을 업로드합니다.
2. 현재 프롬프트로 실험을 실행합니다.
3. 평가자로 각 출력에 점수를 매기고 피드백을 생성합니다.
4. 결과를 분석해 가장 빈번한 오류 유형을 찾습니다.

1. **입력 데이터셋 불러오기**

    지원 쿼리 데이터셋을 업로드합니다. 각 행에는 쿼리와 올바른 클래스가 있습니다.

    === "UI"

        1. [`support_queries.csv`](https://storage.googleapis.com/arize-phoenix-assets/assets/images/support_queries.csv)를 다운로드합니다.
        2. **Datasets & Experiments**로 이동합니다. **New Dataset**을 클릭하고 파일을 업로드합니다.
        3. 데이터셋 이름을 `support-query-dataset`으로 지정합니다.
        4. `query`가 **INPUT**에 있는지 확인합니다. 이것이 입력 열입니다. Phoenix는 이름이 `query`인 열을 자동으로 여기에 넣습니다.
        5. `ground_truth`를 **OUTPUT**으로 끌어다 놓습니다. 이것이 올바른 출력입니다.
        6. **Create Dataset**을 클릭합니다. 새 데이터셋을 엽니다.

            [동영상: Create Dataset 대화 상자에서 support_queries.csv를 업로드하고, 데이터셋 이름을 support-query-dataset으로 지정하고, ground_truth 열을 출력으로 옮기고, 예제 154개가 있는 새 데이터셋을 여는 모습](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/prompt-engineering/tutorial/upload-dataset.mp4)

            *CSV 파일을 업로드하고, query를 입력으로, ground_truth를 출력으로 지정하고, 데이터셋을 만듭니다*

    === "Python"

        ```python
        import pandas as pd
        from phoenix.client import Client

        #load our support query dataset
        support_query_csv_url = "https://storage.googleapis.com/arize-phoenix-assets/assets/images/support_queries.csv"
        support_query_df = pd.read_csv(support_query_csv_url)

        #upload dataset to Phoenix
        px_client = Client()
        support_query_dataset = px_client.datasets.create_dataset(
            dataframe=support_query_df,
            name="support-query-dataset",
            input_keys=["query"],
            output_keys=["ground_truth"],
        )
        ```

2. **현재 프롬프트로 실험 실행하기**

    데이터셋의 모든 예제에 현재 프롬프트를 실행합니다. 그 결과가 기준선 정확도입니다.

    ### 태스크 함수 정의하기

    **태스크** 함수를 정의합니다. 태스크는 데이터셋의 각 입력에 대해 출력을 생성합니다. 여기에서 태스크는 LLM에 지원 쿼리를 분류하도록 요청합니다.

    === "Python"

        ```python
        ## Feel free to use any LLM provider. To run experiments asynchronously, use an async client.
        from openai import AsyncOpenAI
        from phoenix.client import Client

        async_openai_client = AsyncOpenAI()
        px_client = Client()

        prompt = px_client.prompts.get(prompt_identifier="support-classifier")
        model = prompt._model_name
        messages = prompt._template["messages"]

        # let's edit the user prompt to match our dataset input key, "query"
        messages[1]["content"][0]["text"] = "{{query}}"

        async def task(input):
            response = await async_openai_client.chat.completions.create(
                model=model,
                messages=messages,
            )
            return response.choices[0].message.content
        ```

    ### 평가자 정의하기

    **평가자**를 정의합니다. 평가자는 각 출력에 점수를 매기고 출력이 왜 맞거나 틀린지 설명할 수 있습니다.

    평가자 두 개를 사용합니다.

    * **`ground_truth_evaluator`**: 예측한 클래스가 정답과 일치하는지 확인합니다.
    * **`output_evaluator`**: LLM을 사용해 각 분류를 분석합니다. 다음 필드를 반환합니다.

        * **`explanation`**: 분류가 맞거나 틀린 이유.
        * **`confusion_reason`**: 틀린 경우, 모델이 잘못 선택했을 만한 이유.
        * **`error_type`**: 틀린 경우, 발생한 오류의 종류(`broad_vs_specific`, `keyword_bias`, `multi_intent_confusion`, `ambiguous_query`, `off_topic`, `paraphrase_gap`, `other` 중 하나).
        * **`evidence_span`**: 올바른 분류를 뒷받침하는 쿼리의 정확한 구절.
        * **`prompt_fix_suggestion`**: 이 유형의 오류를 막기 위해 분류기 프롬프트에 추가할 지시.

    코드는 `analysis_evaluator_template`을 사용합니다. 노트북의 "Define Evaluators" 섹션에서 전체 템플릿을 복사하세요.

    === "Python"

        ```python
        def normalize(label):
            return label.strip().strip('"').strip("'").lower()

        async def ground_truth_evaluator(expected, output):
            return normalize(expected.get("ground_truth")) == normalize(output)

        from phoenix.evals import create_evaluator
        from phoenix.evals.llm import LLM

        llm = LLM(provider="openai", model="gpt-4.1")

        SCHEMA = {
            "type": "object",
            "properties": {
                "correctness": {"type": "string", "enum": ["correct", "incorrect"]},
                "explanation": {"type": "string"},
                "confusion_reason": {"type": "string"},
                "error_type": {"type": "string"},
                "evidence_span": {"type": "string"},
                "prompt_fix_suggestion": {"type": "string"},
            },
            "required": [
                "correctness",
                "explanation",
                "confusion_reason",
                "error_type",
                "evidence_span",
                "prompt_fix_suggestion",
            ],
            "additionalProperties": False,
        }

        @create_evaluator(name="output_evaluator", source="llm")
        def output_evaluator(query: str, ground_truth: str, output: str):
            template = analysis_evaluator_template

            prompt = (
                template.replace("{query}", query)
                    .replace("{ground_truth}", ground_truth)
                    .replace("{output}", output)
            )
            obj = llm.generate_object(prompt=prompt, schema=SCHEMA)
            correctness = obj["correctness"]
            score = 1.0 if correctness == "correct" else 0.0
            explanation = (
                f'correctness: {correctness}; '
                f'explanation: {obj.get("explanation","")}; '
                f'confusion_reason: {obj.get("confusion_reason","")}; '
                f'error_type: {obj.get("error_type","")}; '
                f'evidence_span: {obj.get("evidence_span","")}; '
                f'prompt_fix_suggestion: {obj.get("prompt_fix_suggestion","")};'
            )
            return {"score": score, "label": correctness, "explanation": explanation}

        ```

    ### 실험 실행하기

    태스크와 두 평가자로 실험을 실행합니다.

    === "Python"

        ```python
        from phoenix.client.experiments import async_run_experiment

        experiment = await async_run_experiment(
            dataset=support_query_dataset,
            task=task,
            evaluators=[ground_truth_evaluator, output_evaluator],
        )
        ```

        출력은 다음과 비슷합니다.

        ```
        running tasks |██████████| 154/154 (100.0%) | ⏳ 00:47<00:00 |  3.21it/s
        ✅ Task runs completed.
        🧠 Evaluation started.
        running experiment evaluations |██████████| 308/308 (100.0%) | ⏳ 03:46<00:00 | 1.36it/s
        Experiment completed: 154 task runs, 2 evaluator runs, 308 evaluations
        ```

3. **실험 결과 분석하기**

    결과에서 가장 빈번한 오류 유형을 찾습니다.

    **Datasets & Experiments**로 이동해 지원 쿼리 데이터셋을 엽니다. 데이터셋에 실험이 표시됩니다.

    `ground_truth_evaluator` 점수는 0.53입니다. 분류의 53%가 정답과 일치한다는 뜻입니다.

    `output_evaluator`는 각 출력에 대해 자연어 피드백도 제공합니다. 이 피드백을 사용해 오류를 찾으세요.

    잘못된 분류만 표시하려면 다음 필터를 사용합니다.

    ```python
    evals["output_evaluator"].score == 0
    ```

    `output_evaluator` 점수 위에 마우스를 올리면 피드백을 볼 수 있습니다. 한 가지 예는 다음과 같습니다.

    ```
    input: "downgraded me mid-billing cycle"
    ground_truth: Subscription Upgrade/Downgrade
    LLM classification: Billing Inquiry

    correctness: incorrect
    explanation: The predicted classification 'Billing Inquiry' is incorrect because the user's query is specifically about a change in subscription status ('downgraded') rather than a general billing question. The correct classification is 'Subscription Upgrade/Downgrade' as it directly addresses changes in subscription level during a billing cycle.
    confusion_reason: The model likely focused on the word 'billing' and interpreted the issue as a general billing question, missing the more specific context of a subscription change. This is a classic case of confusing a broad category (Billing Inquiry) with a more specific one (Subscription Upgrade/Downgrade).
    error_type: broad_vs_specific → The model picked a broader category instead of the more specific correct one.
    evidence_span: downgraded me mid-billing cycle
    prompt_fix_suggestion: Instruct the classifier to prefer more specific classes (like 'Subscription Upgrade/Downgrade') over broader categories (like 'Billing Inquiry') when a query mentions subscription changes.
    ```

    이는 1부에서 고친 것과 같은 넓은 클래스 대 구체적인 클래스 오류입니다. `broad_vs_specific` 오류 유형이 있는 모든 행을 표시하려면 다음 필터를 사용합니다.

    ```python
    'broad_vs_specific' in evals["output_evaluator"].explanation
    ```

    필터는 30개 행을 표시합니다. `broad_vs_specific`이 가장 빈번한 오류 유형입니다.

    `broad_vs_specific` 오류를 고치는 다음 지시를 적어 두세요. 3부에서 프롬프트에 추가합니다.

    ```
    When classifying user queries, always prefer the most specific applicable category over a broader one. If a query mentions a clear, concrete action or object (e.g., subscription downgrade, invoice, profile name), classify it under that specific intent rather than a general one (e.g., Billing Inquiry, General Feedback).
    ```

## 요약

**전체 데이터셋에서 프롬프트를 테스트했습니다.**\
기준선 정확도는 53%입니다. LLM 평가자가 각 실패를 설명했으므로 모든 입력과 출력 쌍을 읽지 않아도 되었습니다. 가장 빈번한 오류 유형을 찾고 이를 고치는 지시를 작성했습니다.

## 다음 단계

[프롬프트 버전 비교하기](compare-prompt-versions.md)에서는 새 지시를 프롬프트에 추가하고 모델 매개변수를 변경합니다. 그런 다음 새 버전으로 실험을 실행하고 기준선과 비교합니다.
