<!-- 원문: https://docs.langchain.com/langsmith/run-evaluation-from-playground | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 플레이그라운드에서 평가 실행하기

LangSmith에서는 UI에서 직접 평가를 실행할 수 있습니다. [**플레이그라운드**](prompt-engineering-concepts.md#playground)를 사용하면 코드를 작성하지 않고도 일련의 입력에 대해 프롬프트나 모델 설정을 테스트하고, 다양한 맥락이나 시나리오에서 점수가 얼마나 좋은지 확인할 수 있습니다.

평가를 실행하기 전에 [기존 데이터셋](evaluation-concepts.md#datasets)이 있어야 합니다. [UI에서 데이터셋을 만드는](manage-datasets-in-application.md#create-a-dataset-and-add-examples) 방법을 알아보세요.

대신 Studio에서 평가를 실행하려면 [Studio에서 데이터셋에 대해 실험 실행하기](observability-studio.md#run-experiments-over-a-dataset)를 참고하세요. 코드로 실험을 실행하는 것을 선호한다면 [SDK로 평가 실행하기](evaluate-llm-application.md)를 참고하세요.

![플레이그라운드 실험](../../langsmith/img/playground-experiment.gif.webp)

!!! info

    평가를 실행하기 전에 플레이그라운드에서 [Engine](https://docs.langchain.com/langsmith/ask-engine#prompt-engineering)에 프롬프트 최적화를 요청하세요.

## 플레이그라운드에서 실험 만들기

1. 사이드바에서 **Playground를 클릭**합니다.
2. 저장된 기존 프롬프트를 선택하거나 새로 만들어 **프롬프트를 추가**합니다.
3. **Test over dataset** 드롭다운에서 **데이터셋을 선택**합니다

    * 데이터셋 입력의 키는 프롬프트의 입력 변수와 일치해야 합니다. 예를 들어 위 동영상에서 선택한 데이터셋에는 "blog" 키가 있는 입력이 있으며, 이는 프롬프트의 입력 변수와 올바르게 일치합니다.
    * 플레이그라운드에서는 입력 변수를 최대 15개까지 사용할 수 있습니다.

4. **Start**를 클릭하거나 CMD+Enter를 눌러 **실험을 시작**합니다. 그러면 데이터셋의 모든 예제에 대해 프롬프트가 실행되고 데이터셋 세부 정보 페이지에 실험 항목이 만들어집니다. 나중에 실험을 검토할 때 쉽게 참조할 수 있도록 실험을 시작하기 전에 프롬프트를 프롬프트 허브에 커밋하는 것이 좋습니다.
5. **View full experiment**를 클릭해 **전체 결과를 봅니다**. 실험 결과를 볼 수 있는 실험 세부 정보 페이지로 이동합니다.

실험이 실행되는 동안 실험 테이블의 **Progress** 열과 실험 보기의 진행률 표시줄이 완료되고 평가된 실행 수를 포함해 진행 상황을 실시간으로 추적합니다. 자세한 내용은 [실험 진행 상황 추적하기](analyze-an-experiment.md#track-experiment-progress)를 참고하세요.

## 실험에 평가 점수 추가하기

평가자를 추가해 특정 기준으로 실험을 평가하세요. 플레이그라운드에서 **+Evaluator** 버튼을 사용해 LLM-as-a-judge 평가자나 사용자 지정 코드 평가자를 추가합니다.

UI로 평가자를 추가하는 방법을 자세히 알아보려면 [LLM-as-a-judge 평가자를 정의하는 방법](llm-as-judge.md)을 참고하세요.
