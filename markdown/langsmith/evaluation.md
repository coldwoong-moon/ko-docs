<!-- 원문: https://docs.langchain.com/langsmith/evaluation | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith 평가(Evaluation)

데이터셋, 평가자, 프롬프트, Studio로 에이전트 품질을 대규모로 평가하고 테스트합니다.

LangSmith의 테스트 도구는 대화형 환경에서 에이전트 품질을 측정하고, 프롬프트를 반복 개선하고, 실시간으로 디버깅하도록 돕습니다. 테스트의 핵심은 평가입니다. 평가는 데이터셋과 기준에 따라 에이전트의 출력에 점수를 매기므로 버전을 벤치마크하고, 회귀를 잡아내고, 시간에 따른 품질을 추적할 수 있습니다.

실제 트레이스를 데이터셋에 추가하면 한 번 본 실패가 매번 실행하는 테스트가 됩니다.

LangSmith는 언제 어디서 실행되는지에 따라 두 가지 유형의 평가를 지원합니다.

- **오프라인 평가**

    **출시 전에 테스트하기**

    개발 중에 엄선한 데이터셋으로 평가를 실행해 버전을 비교하고, 성능을 벤치마크하고, 회귀를 잡아냅니다.

- **온라인 평가**

    **프로덕션에서 모니터링하기**

    실제 사용자 상호작용을 실시간으로 평가해 문제를 감지하고 실제 트래픽의 품질을 측정합니다.

!!! tip

    [`langchain-agent-experiments`](https://github.com/langchain-ai/langchain-skills/tree/main/skills/langchain-agent-experiments) 스킬은 코딩 에이전트가 데이터셋을 만들고, 평가자를 작성하고, 실험을 실행하도록 돕습니다. 설치하려면 [LangSmith 스킬](skills.md)을 참고하세요.

## 계정 설정하기

1. **계정 만들기**

    [smith.langchain.com](https://smith.langchain.com)에서 가입합니다(신용카드 불필요).
    **Google**, **GitHub** 또는 **이메일**로 로그인할 수 있습니다.

2. **API 키 만들기**

    [Settings 페이지](https://smith.langchain.com/settings) > **API Keys** > **Create API Key**로 이동합니다.
    키를 복사해 안전하게 보관합니다.

계정과 API 키가 준비되면 [첫 평가를 실행하세요](evaluation-quickstart.md).

## 평가 워크플로

=== "Offline evaluation flow"

    1. **데이터셋 만들기**

        직접 선별한 테스트 케이스, 과거의 프로덕션 트레이스 또는 합성 데이터 생성으로 <abbr title="입력과 참조 출력을 가진 개별 테스트 케이스">[예제](evaluation-concepts.md#examples)</abbr>가 담긴 [데이터셋](manage-datasets.md)을 만듭니다.

    2. **평가자 정의하기**

        성능에 점수를 매기는 <abbr title="애플리케이션이 얼마나 잘 동작하는지 점수를 매기는 함수">[평가자](evaluation-concepts.md#evaluators)</abbr>를 만듭니다.

        - [사람](evaluation-concepts.md#human) 검토
        - [코드](evaluation-concepts.md#code) 규칙
        - [LLM-as-judge](llm-as-judge.md)
        - [쌍별](evaluate-pairwise.md) 비교

    3. **실험 실행하기**

        데이터셋으로 애플리케이션을 실행해 <abbr title="특정 애플리케이션 버전을 데이터셋으로 평가한 결과">[실험](evaluation-concepts.md#experiment)</abbr>을 만듭니다. [반복 횟수, 동시성, 캐싱](experiment-configuration.md)을 설정해 실행을 최적화하세요.

    4. **결과 분석하기**

        [벤치마킹](evaluation-types.md#benchmarking), [단위 테스트](evaluation-types.md#unit-tests), [회귀 테스트](evaluation-types.md#regression-tests), [백테스트](evaluation-types.md#backtesting)를 위해 실험을 비교합니다.

=== "Online evaluation flow"

    1. **애플리케이션 배포하기**

        각 상호작용은 참조 출력이 없는 <abbr title="입력, 출력, 중간 단계를 포함한 하나의 실행 트레이스">[실행](evaluation-concepts.md#runs)</abbr>을 만듭니다.

    2. **온라인 평가자 설정하기**

        프로덕션 트레이스에서 자동으로 실행되도록 [평가자](online-evaluations-llm-as-judge.md)를 설정합니다. 안전성 검사, 형식 검증, 품질 휴리스틱, 참조가 필요 없는 LLM-as-judge 등을 사용할 수 있습니다. [필터와 샘플링 비율](online-evaluations-llm-as-judge.md#configure-a-sampling-rate)을 적용해 비용을 조절하세요.

    3. **실시간으로 모니터링하기**

        평가자는 [실행](evaluation-concepts.md#runs)이나 <abbr title="여러 턴의 대화를 이루는 관련 실행의 모음">[스레드](online-evaluations-multi-turn.md)</abbr>에서 자동으로 실행되어 실시간 모니터링, 이상 감지, 알림을 제공합니다.

    4. **피드백 루프 만들기**

        실패한 프로덕션 트레이스를 [데이터셋](manage-datasets.md)에 추가하고, 해당 문제를 겨냥한 평가자를 만들고, 오프라인 실험으로 수정 사항을 검증한 다음 다시 배포합니다.

!!! tip

    오프라인 평가와 온라인 평가의 차이는 [평가 개념](evaluation-concepts.md#quick-reference-offline-vs-online-evaluation) 페이지를 참고하세요.

## 시작하기

- **[평가 빠른 시작](evaluation-quickstart.md)**

    오프라인 평가를 시작합니다.

- **[데이터셋 관리하기](manage-datasets.md)**

    UI나 SDK로 평가용 데이터셋을 만들고 관리합니다.

- **[오프라인 평가 실행하기](evaluate-llm-application.md)**

    포괄적인 테스트를 위한 평가 유형, 기법, 프레임워크를 살펴봅니다.

- **[결과 분석하기](analyze-an-experiment.md)**

    평가 결과를 보고 분석하고, 실험을 비교하고, 데이터를 필터링하고, 결과를 내보냅니다.

- **[온라인 평가 실행하기](online-evaluations-llm-as-judge.md)**

    Observability 탭에서 프로덕션 품질을 실시간으로 모니터링합니다.

- **[튜토리얼 따라 하기](evaluate-chatbot-tutorial.md)**

    간단한 챗봇부터 복잡한 에이전트 평가까지 단계별 튜토리얼을 따라 하며 배웁니다.

- **[Studio](studio.md)**

    에이전트를 개발하고 디버깅하는 대화형 환경을 사용합니다.

!!! note

    LangSmith 인스턴스를 설정하려면 [플랫폼 설정 절](platform-setup.md)에서 클라우드, 하이브리드, 셀프 호스팅 중 하나를 고르세요. 모든 옵션에 관측, 평가, 프롬프트 엔지니어링, 배포가 포함됩니다.
