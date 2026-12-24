<!-- 원문: https://docs.langchain.com/langsmith/online-evaluations-composite | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 복합 온라인 평가자 설정하기

[온라인 평가](evaluation-concepts.md#online-evaluations)는 프로덕션 [트레이스](observability-concepts.md#traces)에 대한 실시간 피드백을 제공합니다. 이를 통해 애플리케이션의 성능을 지속적으로 모니터링해 문제를 찾고, 개선을 측정하고, 시간이 지나도 일관된 품질을 보장할 수 있습니다.

[**복합 평가자**](composite-evaluators-ui.md)는 여러 평가자 점수를 하나의 [점수](evaluation-concepts.md#evaluator-outputs)로 결합하는 방법입니다. 애플리케이션의 여러 측면을 평가하고 그 결과를 하나로 합치려는 경우에 유용합니다.

!!! note

    온라인 평가자는 기본적으로 트레이스 보존을 연장합니다. 에이전트 환경이 기본 보존을 사용한다면 [개별 평가자에 대해 제외](evaluators.md#manage-evaluator-trace-retention)할 수 있습니다. 다른 작업이 여전히 해당 트레이스를 연장할 수 있습니다. [조직이나 워크스페이스에 대해 확장 보존이 비활성화](https://docs.langchain.com/langsmith/data-purging-compliance#disable-extended-trace-retention)되어 있으면, 저장된 환경 기본값과 관계없이 새로운 보존 업그레이드 없이 평가가 계속됩니다.

## 온라인 평가자 보기

에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다. 그 환경의 기존 온라인 평가자를 보려면 **Online Evaluators** 탭을 클릭합니다.

## 복합 온라인 평가자 구성하기

[온라인 평가](evaluation-concepts.md#online-evaluations)를 위해 [에이전트 환경](agent-environments.md)에 복합 평가자를 만들 수 있습니다. UI의 복합 평가자를 사용하면 설정 가능한 가중치로 여러 평가자 점수의 가중 평균이나 가중 합을 계산할 수 있습니다.

### 1. 에이전트 환경으로 이동하기

복합 평가자를 구성하려면 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다.

에이전트 환경 보기에서 **Online Evaluators** 탭으로 이동합니다. **+ Evaluator**를 클릭해 **Add Evaluator** 패널을 열고, **Create from scratch** 아래의 **Composite Score**를 클릭합니다.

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

복합 점수는 단일 평가자의 피드백과 마찬가지로 **피드백**으로 실행에 첨부됩니다.

**에이전트 환경에서**:

- 복합 점수가 실행의 피드백으로 표시됩니다.
- 복합 점수가 있거나 복합 점수가 특정 임계값을 충족하는 [실행을 필터링](filter-traces.md)합니다.
- [차트를 만들어](dashboards.md#custom-dashboards) 시간에 따른 복합 점수의 추세를 시각화합니다.

!!! note

    구성 평가자 중 하나라도 실행에 구성되어 있지 않으면 해당 실행의 복합 점수는 계산되지 않습니다.
