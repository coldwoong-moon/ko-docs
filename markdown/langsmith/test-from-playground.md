<!-- 원문: https://docs.langchain.com/langsmith/test-from-playground | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 플레이그라운드에서 테스트하기

코드를 작성하지 않고 LangSmith Playground에서 데이터셋으로 프롬프트와 모델 설정을 테스트합니다.

[플레이그라운드](prompt-engineering-concepts.md#playground)는 프롬프트와 모델 설정을 반복 개선하고 테스트하는 인터페이스를 제공합니다. 코드를 작성하지 않고 일련의 입력으로 프롬프트나 모델 설정을 테스트해 다양한 맥락이나 시나리오에서 얼마나 좋은 점수를 받는지 확인하세요.

플레이그라운드에서는 다음을 할 수 있습니다.

* 사용할 모델을 변경합니다.
* 사용할 프롬프트 템플릿을 변경합니다.
* 출력 스키마를 변경합니다.
* 사용할 수 있는 도구를 변경합니다.
* 프롬프트 템플릿에 넣어 실행할 입력 변수를 입력합니다.
* 모델에서 프롬프트를 실행하고 출력을 관찰합니다.

데이터셋으로 프롬프트나 모델 설정을 테스트하고 결과에 점수를 매기려면 [플레이그라운드에서 평가를 실행](run-evaluation-from-playground.md)하세요.

!!! info

    플레이그라운드에서 [Engine](https://docs.langchain.com/langsmith/ask-engine#prompt-engineering)에 프롬프트 최적화, 도구 생성, 출력 스키마 작성을 요청할 수 있습니다.

## 함께 보기

* [프롬프트 엔지니어링 개념: 플레이그라운드](prompt-engineering-concepts.md#playground)
* [애플리케이션에서 데이터셋 관리하기: 플레이그라운드에서 추가하기](manage-datasets-in-application.md#from-the-playground)
* [플레이그라운드에서 평가 실행하기: 플레이그라운드에서 실험 만들기](run-evaluation-from-playground.md#create-an-experiment-in-the-playground)
* [Engine으로 프롬프트 작업하기](https://docs.langchain.com/langsmith/ask-engine#work-on-prompts)
* [Studio: 플레이그라운드](observability-studio.md#playground)
