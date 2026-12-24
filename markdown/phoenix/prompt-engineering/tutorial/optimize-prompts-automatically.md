<!-- 원문: https://arize.com/docs/phoenix/prompt-engineering/tutorial/optimize-prompts-automatically | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프롬프트 자동 최적화하기

Prompt Learning을 사용해 실험 피드백에서 최적화된 프롬프트 버전을 생성한 다음 정확도를 측정합니다.

3부에서는 오류 유형 하나를 직접 고쳤습니다. 다른 오류 유형 여섯 가지가 남아 있습니다. 하나하나 직접 고치는 것은 느립니다.

이 부분에서는 Prompt Learning SDK를 사용해 실험 결과에서 새 프롬프트 버전을 생성합니다. 마지막에는 `support-classifier` 프롬프트의 버전 5를 얻고 데이터셋에서의 정확도를 알게 됩니다.

## Prompt Learning이란?

Prompt Learning은 평가의 피드백을 사용해 더 나은 프롬프트를 작성합니다. LLM이 원래 프롬프트, 출력, 피드백을 읽습니다. 그런 다음 새 프롬프트를 작성합니다.

[다이어그램: Prompt Learning이 실험 피드백에서 새 프롬프트 버전을 작성하는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/prompt-learning-loop.html?theme=light&layout=wide&v=0ca4da5c89995c3e)

Prompt Learning의 동작 방식은 다음 자료를 참고하세요.

- [Prompt Learning 블로그 글](https://arize.com/blog/prompt-learning-using-english-feedback-to-optimize-llm-systems/)
- [Prompt Learning 동영상 개요](https://www.youtube.com/watch?v=Fu9sxS2s-sQ&t=2s)
- [Prompt Learning으로 Claude Code 최적화하기](https://arize.com/blog/claude-md-best-practices-learned-from-optimizing-claude-code-with-prompt-learning/)

## Prompt Learning SDK 설치하기

**Prompt Learning SDK**를 설치합니다.

```bash
git clone https://github.com/Arize-ai/prompt-learning.git
cd prompt-learning
pip install .
```

## 훈련용 실험 불러오기

버전 4 실험이 훈련 데이터입니다. Prompt Learning은 그 출력과 평가를 사용해 새 프롬프트를 작성합니다.

버전 4 실험을 열고 실험 ID를 복사합니다.

![support-classifier-v4 행의 작업 메뉴가 열려 있고 Copy experiment ID가 강조 표시된 support-query-dataset의 Experiments 탭](../../../../phoenix/img/hoenix-docs-images_prompt-engineering_tutorial_experiments-copy-experiment-id-2026-12.webp)

*실험 행의 작업 메뉴에서 실험 ID를 복사합니다*

=== "Python"

    ```python
    # Process experiment V4 data
    # Use the experiment ID from your Version 4 experiment
    EXPERIMENT_V4_ID = "REPLACE WITH VERSION 4 EXPERIMENT ID"

    # Feedback columns from output_evaluator
    feedback_columns = [
        "correctness",
        "explanation", 
        "confusion_reason",
        "error_type",
        "evidence_span",
        "prompt_fix_suggestion"
    ]

    processed_experiment_data = process_experiment( ## FUNCTION CODE IN NOTEBOOK
        experiment_id=EXPERIMENT_V4_ID,
        feedback_columns=feedback_columns
    )
    ```

`process_experiment` 함수는 노트북에 있습니다. 거기에서 복사하세요.

## 최적화되지 않은 프롬프트 불러오기

Phoenix에서 현재 프롬프트를 불러옵니다. `PROMPT_VERSION_ID`를 버전 4의 ID로 설정합니다.

=== "Python"

    ```python
    from phoenix.client import Client
    from prompt_learning import PromptLearningOptimizer
    import os

    px_client = Client()

    # Get prompt from Phoenix (use the version you want to optimize)
    PROMPT_VERSION_ID = "REPLACE WITH PROMPT VERSION ID"
    unoptimized_prompt = px_client.prompts.get(prompt_version_id=PROMPT_VERSION_ID)

    # Extract system prompt from messages[0]
    system_prompt = unoptimized_prompt._template["messages"][0]["content"][0]["text"]
    ```

## 프롬프트 최적화하기(버전 5)

옵티마이저를 실행합니다. 그런 다음 최적화된 프롬프트를 새 버전으로 Phoenix에 저장합니다.

=== "Python"

    ```python
    from prompt_learning import PromptLearningOptimizer
    from phoenix.client.types.prompts import PromptVersion

    # Initialize optimizer with your existing system prompt
    optimizer = PromptLearningOptimizer(
        prompt=system_prompt,
        model_choice="gpt-5",
        openai_api_key=os.getenv("OPENAI_API_KEY")
    )

    # Run optimization
    optimized_system_prompt = optimizer.optimize(
        dataset=processed_experiment_data,
        output_column="output",
        feedback_columns=feedback_columns,
        context_size_k=90000,
    )

    optimized_messages = [
        {
            "role": "system",
            "content": [{"type": "text", "text": optimized_system_prompt}]
        },
        {
            "role": "user", 
            "content": [{"type": "text", "text": "{{query}}"}]
        }
    ]

    # Create new version with optimized prompt
    new_version = PromptVersion(
        optimized_messages,
        model_name=unoptimized_prompt._model_name,
        model_provider=unoptimized_prompt._model_provider,
        template_format="MUSTACHE",
        description="Optimized with Prompt Learning from V4 experiment"
    )

    # Preserve invocation parameters if any
    if unoptimized_prompt._invocation_parameters:
        new_version._invocation_parameters = unoptimized_prompt._invocation_parameters

    # Push to Phoenix
    optimized_prompt = px_client.prompts.create(
        name="support-classifier",  # Same name = new version
        version=new_version,
    )
    ```

## 새 프롬프트 버전의 성능 측정하기

최적화된 프롬프트로 지원 쿼리 데이터셋에 실험을 실행합니다.

이 코드는 [대규모로 프롬프트 테스트하기](test-prompts-at-scale.md)의 `support_query_dataset`과 평가자를 사용합니다. 또한 [프롬프트 버전 비교하기](compare-prompt-versions.md)의 `create_task`를 사용합니다.

=== "Python"

    ```python
    from phoenix.client.experiments import async_run_experiment

    experiment_optimized = await async_run_experiment(
        dataset=support_query_dataset,
        ## code for dataset in Test Prompts at Scale
        task=create_task(optimized_prompt),
        ## code for create_task in Compare Prompt Versions
        evaluators=[ground_truth_evaluator, analysis_evaluator],
        ## code for evaluators in Test Prompts at Scale 
        experiment_name="support-classifier-optimized",
    )
    ```

![실험 네 개가 있는 support-query-dataset의 Experiments 탭. 평가자 점수는 support-classifier-optimized가 0.82, support-classifier-v4가 0.74, support-classifier-v3이 0.61, 기준선이 0.53입니다](../../../../phoenix/img/es_phoenix-docs-images_prompt-engineering_tutorial_experiments-list-optimized-2026-12.webp)

*최적화된 프롬프트 실험의 점수가 네 실험 중 가장 높습니다*

**최적화된 프롬프트의 정확도는 82%입니다.**

## 요약

**Phoenix 프롬프트 튜토리얼을 완료했습니다.**\
잘못된 분류 하나에서 시작했습니다. 이제 정확도가 53%에서 82%로 높아진 최적화된 프롬프트가 있습니다.

다음 작업을 수행했습니다.

- 트레이스에서 **프롬프트를 찾고 편집해** 잘못된 분류를 고쳤습니다.
- **데이터셋에서 프롬프트를 테스트해** 정확도를 측정하고 가장 빈번한 오류를 찾았습니다.
- **프롬프트 버전을 비교해** 새 지시, 새 매개변수, 새 모델의 효과를 측정했습니다.
- 평가 피드백을 바탕으로 **Prompt Learning**을 사용해 **프롬프트를 자동으로 최적화했습니다**.
- Phoenix에서 프롬프트의 **각 버전과** 각 실험을 **추적했습니다**.

## 다음 단계

프롬프트에 대한 자세한 내용은 다음을 참고하세요.

- [프롬프트 개요](../overview-prompts.md)
- [프롬프트 개념](../concepts-prompts/prompts-concepts.md)
