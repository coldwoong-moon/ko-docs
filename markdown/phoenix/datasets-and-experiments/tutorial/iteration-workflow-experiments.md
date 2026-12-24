<!-- 원문: https://arize.com/docs/phoenix/datasets-and-experiments/tutorial/iteration-workflow-experiments | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 워크플로에서 실험으로 반복 개선하기

실험을 사용해 AI 애플리케이션의 변경을 체계적으로 검증하고 시간에 따라 여러 버전을 비교하는 방법을 배웁니다.

- **[전체 TypeScript 튜토리얼을 보며 따라 하기](https://github.com/Arize-ai/phoenix/tree/main/js/examples/apps/experiments-quickstart)**

    처음부터 끝까지 다루는 TypeScript 튜토리얼

실험을 정의한 뒤에는 애플리케이션의 변경을 검증하는 체계적인 방법으로 개발 워크플로에 통합할 수 있습니다. 실제로는 프롬프트 변경, 모델 교체, 검색 로직, 시스템 구성 등 실험 태스크가 호출하는 기반 코드를 업데이트한 다음, 실험을 다시 실행해 그 변경이 평가 메트릭에 어떤 영향을 주는지 관찰하는 것을 의미합니다.

Phoenix의 실험은 고정된 데이터셋과 평가 구성에 묶여 있으므로 시스템이 바뀔 때 메트릭이 어떻게 달라지는지 명확하게 볼 수 있습니다. 이를 통해 실행 간 결과를 비교하고, 변경이 개선, 회귀, 또는 여러 품질 측면 간의 절충으로 이어졌는지 알아낼 수 있습니다.

시간이 지나면 애플리케이션이 어떻게 발전했는지에 대한 측정 가능한 이력이 만들어지고, 팀이 직관이 아니라 데이터를 바탕으로 결정을 내리는 데 도움이 됩니다.

# 에이전트 반복 개선하기

실행 가능성을 높이도록 지시를 강화한 개선된 버전의 지원 에이전트를 만든 다음, 실험을 실행해 처음 실험과 비교하면서 이 워크플로를 살펴봅시다.

# 개선된 에이전트 만들기

구체적이고 실행 가능한 응답을 강조하는 강화된 지시로 새 버전의 에이전트를 만듭니다. 핵심 변경은 에이전트 프롬프트의 `instructions` 매개변수에 있습니다.

# 다른 실험 실행하기

성능을 비교하기 위해 같은 데이터셋과 평가자를 사용해 개선된 에이전트로 실험을 실행합니다.

=== "Python"

    ```python
    # Run experiment with improved agent to compare actionability scores
    from phoenix.client.experiments import run_experiment

    # Get the dataset
    improved_experiment = run_experiment(
        dataset=dataset,
        task=improved_support_agent_task,
        evaluators=[call_actionability_judge],
        experiment_name="improved support agent",
        experiment_description="Agent with enhanced instructions to improve actionability - emphasizes specific, concrete responses with clear next steps"
    )
    ```

개선된 프롬프트를 사용하면 평가자 점수가 처음 실험보다 높아야 하며, 이는 실행 가능성과 유용성이 더 좋아졌음을 나타냅니다.

![support-ticket-queries의 Experiments 탭. 개선된 지원 에이전트 실험의 call_actionability_judge 점수는 1.00이고 지원 에이전트 실험은 0.66이며, 주석 점수 차트가 #2에서 #3으로 올라갑니다](../../../../phoenix/img/s-images_datasets-and-experiments_tutorial_improved-support-agent-experiments-2026-12.webp)

# 실험 비교하기

두 실험을 모두 실행한 뒤 Phoenix UI에서 결과를 비교할 수 있습니다. 실험을 비교하는 방법은 다음과 같습니다.

1. Phoenix에서 **Experiments** 페이지로 이동합니다
2. 이름 옆의 확인란을 선택해 비교할 실험을 선택합니다
3. 도구 모음에서 **Compare** 버튼을 클릭합니다
4. 비교 뷰가 열리고 각 실험의 출력과 메트릭이 나란히 표시됩니다

실험 비교 뷰에서는 다음을 할 수 있습니다.

- 각 실험의 메트릭, 출력, 평가 점수를 나란히 보기
- 어떤 예제가 개선되거나 회귀했는지 찾기
- 여러 품질 측면 간의 절충을 이해하기

[동영상](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/datasets-and-experiments/tutorial/compare-experiments.mp4)

*실험 비교하기*

# 다음 단계

이제 Phoenix로 실험을 실행하는 기본 사항을 배웠습니다. 고급 실험 기능을 살펴보며 평가 워크플로를 강화하세요.

- **[실험에서 반복 사용하기](../how-to-experiments/repetitions.md)**

    안정성을 위해 실행 반복하기

- **[사용자 지정 평가자](../how-to-experiments/using-evaluators.md)**

    사용자 지정 평가자 안내

- **[데이터셋 분할](../how-to-experiments/splits.md)**

    훈련/검증/테스트 분할
