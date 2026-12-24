<!-- 원문: https://docs.langchain.com/langsmith/bind-evaluator-to-dataset | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 실험에서 평가자 자동 실행하기

LangSmith는 SDK로 만든 실험을 채점하는 두 가지 방법을 지원합니다.

* **프로그램으로**: 코드에서 평가자를 지정합니다(자세한 내용은 [LLM 애플리케이션을 평가하는 방법](evaluate-llm-application.md) 참고)
* **평가자를 데이터셋에 바인딩**: UI에서 설정합니다. SDK로 설정한 평가자에 더해, 새로 만들어지는 모든 실험에서 평가자가 자동으로 실행됩니다. 애플리케이션(대상 함수)을 반복 개선하면서 모든 실험에 실행할 표준 평가자 모음이 있을 때 유용합니다.

## 데이터셋에 평가자 설정하기

1. [LangSmith UI](https://smith.langchain.com)에서 데이터셋을 선택합니다.
1. **Evaluators** 탭을 클릭합니다.
1. **+ Evaluator**를 클릭해 **Configure Evaluator** 패널을 엽니다.
1. 다음 중 하나를 선택합니다.

    - **Create from scratch**: 새 [LLM-as-a-Judge](llm-as-judge.md), [결정 모델](decision-model-evaluator.md), [코드](online-evaluations-code.md), [복합](composite-evaluators-ui.md) 평가자를 만들거나, **From labeled data**를 선택해 [사람 피드백에 맞춰 조정된](improve-judge-evaluator-feedback.md) LLM-as-a-judge 평가자를 만듭니다.
    - **Attach an existing evaluator**: 워크스페이스에 이미 있는 평가자를 선택해 재사용합니다.
    - **Create from a template**: 바로 쓸 수 있는 평가자에서 시작합니다.

!!! note

    데이터셋에 평가자를 설정하면 평가자를 설정한 뒤에 만들어진 실험 실행에만 영향을 줍니다. 평가자를 설정하기 전에 만들어진 실험 실행의 평가에는 영향을 주지 않습니다.

## LLM-as-a-judge 평가자

데이터셋에 평가자를 바인딩하는 과정은 플레이그라운드에서 LLM-as-a-judge 평가자를 설정하는 과정과 매우 비슷합니다. [플레이그라운드에서 LLM-as-a-judge 평가자를 설정하는 방법](https://docs.langchain.com/langsmith/llm-as-judge?mode=ui)을 참고하세요.

## 결정 모델 평가자

결정 모델 평가자는 Jev 같은 결정 모델을 심사자로 사용합니다. 데이터셋에서는 참조 출력을 평가자의 상태에 매핑하고, 이를 실행의 출력과 비교하는 질문을 할 수 있습니다. 방법은 [결정 모델 평가자를 정의하는 방법](decision-model-evaluator.md)을 참고하세요.

## 사용자 지정 코드 평가자

데이터셋에 코드 평가자를 바인딩하는 과정은 온라인 평가에서 코드 평가자를 설정하는 과정과 매우 비슷합니다. [코드 평가자를 설정하는 방법](online-evaluations-code.md)을 참고하세요.

온라인 평가에서 코드 평가자를 설정하는 것과 데이터셋에 코드 평가자를 바인딩하는 것의 유일한 차이는, 사용자 지정 코드 평가자가 데이터셋 `Example`의 일부인 출력을 참조할 수 있다는 점입니다.

데이터셋에 바인딩된 사용자 지정 코드 평가자의 경우 평가자 함수는 두 개의 인수를 받습니다.

* `Run`([레퍼런스](run-data-format.md)). 실험의 새 실행을 나타냅니다. 예를 들어 SDK로 실험을 실행했다면 테스트 중인 체인이나 모델의 입력/출력이 들어 있습니다.
* `Example`([레퍼런스](example-data-format.md)). 테스트 중인 체인이나 모델이 사용하는 데이터셋의 참조 예제를 나타냅니다. Run과 Example의 `inputs`는 같아야 합니다. Example에 참조 `outputs`가 있다면 채점을 위해 실행의 출력과 비교하는 데 사용할 수 있습니다.

아래 코드는 출력이 참조 출력과 정확히 같은지 확인하는 간단한 평가자 함수의 예제입니다.

=== "Python"

    ```python
    import numpy as np

    def perform_eval(run, example):
        # run is a Run object
        # example is an Example object
        output = run['outputs']['output']
        ref_output = example['outputs']['outputs']
        output_match = np.array_equal(output, ref_output)

        return { "exact_match": output_match }
    ```

## 다음 단계

* [Experiments 탭](analyze-an-experiment.md)에서 실험 결과 분석하기
* [비교 보기](compare-experiment-results.md)에서 실험 결과 비교하기
