<!-- 원문: https://docs.langchain.com/langsmith/composite-evaluators-ui | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 복합 평가자 만들기

*복합 평가자*는 여러 평가자 점수를 하나의 [점수](evaluation-concepts.md#evaluator-outputs)로 결합하는 방법입니다. 애플리케이션의 여러 측면을 평가하고 그 결과를 하나로 합치려는 경우에 유용합니다.

이 안내에서는 [LangSmith UI](https://smith.langchain.com)를 사용해 [복합 평가자](evaluation-concepts.md#llm-as-judge)를 정의하는 방법을 보여 줍니다.

!!! note

    SDK를 사용해 프로그램으로 복합 평가자를 만들려면 [복합 평가자 만들기(SDK)](composite-evaluators-sdk.md)를 참고하세요.

## 복합 평가자 만들기

[에이전트 환경](agent-environments.md)([온라인 평가](evaluation-concepts.md#online-evaluations)용)이나 [데이터셋](evaluation-concepts.md#datasets)([오프라인 평가](evaluation-concepts.md#offline-evaluations)용)에 복합 평가자를 만들 수 있습니다. UI의 복합 평가자를 사용하면 설정 가능한 가중치로 여러 평가자 점수의 가중 평균이나 가중 합을 계산할 수 있습니다.

![시스템 입력과 사람 입력에 이어 AI 출력이 있는 ChatOpenAI라는 LLM 호출 트레이스를 보여 주는 LangSmith UI.](../../langsmith/img/create_composite_evaluator-light.png.webp)

### 1. 에이전트 환경 또는 데이터셋으로 이동하기

에이전트 환경이나 데이터셋에서 시작합니다.

- **에이전트 환경**: 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다. 그런 다음 **+ New** > **Add Evaluator** > **Composite score**를 선택합니다.
- **데이터셋**: **Datasets & Experiments**로 이동해 데이터셋을 선택합니다. 그런 다음 **+ Evaluator** > **Composite score**를 선택합니다.

### 2. 복합 평가자 구성하기

1. 평가자의 이름을 지정합니다.
2. 집계 방법으로 **Average** 또는 **Sum**을 선택합니다.

    - **Average**: ∑(weight*score) / ∑(weight).
    - **Sum**: ∑(weight*score).

3. 복합 점수에 포함할 피드백 키를 추가합니다.
4. 피드백 키의 가중치를 추가합니다. 기본적으로 모든 피드백 키의 가중치는 같습니다. 최종 점수에서 특정 피드백 키의 중요도를 높이거나 낮추려면 가중치를 조정하세요.
5. **Create**를 클릭해 평가자를 저장합니다.

!!! tip

    복합 점수의 가중치를 조정해야 하면 평가자를 만든 뒤에도 업데이트할 수 있습니다. 해당 평가자가 구성된 모든 실행에서 결과 점수가 업데이트됩니다.

### 3. 복합 평가자 결과 보기

복합 점수는 단일 평가자의 피드백과 마찬가지로 **피드백**으로 실행에 첨부됩니다. 보는 방법은 평가가 실행된 위치에 따라 다릅니다.

**에이전트 환경에서**:

- 복합 점수가 실행의 피드백으로 표시됩니다.
- 복합 점수가 있거나 복합 점수가 특정 임계값을 충족하는 [실행을 필터링](filter-traces.md)합니다.
- [차트를 만들어](dashboards.md#custom-dashboards) 시간에 따른 복합 점수의 추세를 시각화합니다.

**데이터셋에서**:

- 실험 탭에서 복합 점수를 봅니다. 실행의 평균 복합 점수에 따라 실험을 필터링하고 정렬할 수도 있습니다.
- 실험을 클릭해 각 실행의 복합 점수를 봅니다.

!!! note

    구성 평가자 중 하나라도 실행에 구성되어 있지 않으면 해당 실행의 복합 점수는 계산되지 않습니다.
