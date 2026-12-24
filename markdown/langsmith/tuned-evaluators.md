<!-- 원문: https://docs.langchain.com/langsmith/tuned-evaluators | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangChain Tuned Evaluators 설정하기

LangChain이 관리하는 전문 심사자를 사용해 트레이스에 품질 피드백을 첨부합니다.

!!! note

    LangChain Tuned Evaluators는 LangSmith Cloud의 US 리전에서만 사용할 수 있습니다. BYOC나 셀프 호스팅 배포에서는 사용할 수 없습니다.

LangChain Tuned Evaluators는 트레이스에 피드백을 첨부합니다. 각 평가자는 특정 평가 작업을 위해 학습된 전문 심사자를 사용합니다. LangChain이 프롬프트와 심사 모델을 작성하고, 테스트하고, 버전을 관리하고, 유지하므로, 피드백을 사용해 에이전트의 문제를 찾고 고치는 데 집중할 수 있습니다.

Perceived Error (Tuned)는 에이전트가 실수했거나, 요청을 오해했거나, 상호작용을 잘못된 방향으로 이끌었다는 증거가 있는 대화를 탐지합니다. 사용자가 오류를 인지한 것으로 보이면 `true`를, 그렇지 않으면 `false`를 반환합니다. 증거에는 사용자의 정정, 반복된 요청, 거부된 동작, 모순된 응답, 인정된 실수, 지속적인 오해, 해결되지 않은 결과가 포함될 수 있습니다.

Perceived Error 피드백은 다음과 같은 용도로 사용합니다.

- 시스템 오류나 명시적인 사용자 평가가 없었던 실패를 찾습니다.
- 조사가 필요한 대화를 필터링하고 원래 상호작용과 함께 평가자의 설명을 검토합니다.
- 표시된 스레드를 비교해 반복되는 실패 모드를 파악합니다.
- 유용한 스레드를 평가 데이터셋에 추가하거나 모호한 사례를 사람의 검토로 보냅니다.
- 추적된 실패에서 가져온 예제로 에이전트 변경 사항을 테스트합니다.

## LangChain Tuned Evaluators의 동작 방식 이해하기

1. **평가자 추가하기**

    호환되는 에이전트 환경에 LangChain Tuned Evaluator를 추가합니다.

2. **대상 스레드 식별하기**

    LangSmith가 평가자의 요구 사항, 필터, 샘플링 설정을 충족하는 스레드를 식별합니다.

3. **스레드 평가하기**

    LangChain이 관리하는 전문 심사자가 대상 스레드를 평가합니다.

4. **피드백 첨부하기**

    LangSmith가 결과와 그 설명을 스레드에 피드백으로 첨부합니다.

## 시작하기 전에

Perceived Error (Tuned)를 추가하기 전에 다음을 확인하세요.

- [조직 관리자](rbac.md#organization-admin)가 조직에 LangChain Tuned Evaluators를 활성화해야 합니다.
- 소스는 [스레드](threads.md)를 사용하는 에이전트 환경이어야 합니다. Perceived Error (Tuned) 평가자는 개별 실행에서 실행할 수 없습니다.
- 스레드 트레이스에 지원되는 [메시지 리스트](online-evaluations-multi-turn.md#prerequisites)가 있어야 합니다. 비어 있지 않은 사용자 메시지가 하나 이상 있고 그 뒤에 비어 있지 않은 어시스턴트 메시지가 와야 합니다.
- 평가자가 실행되려면 각 스레드에 트레이스가 두 개 이상 있어야 합니다.

## LangChain Tuned Evaluators 활성화하기

LangChain Tuned Evaluators를 활성화하면 조직의 모든 워크스페이스에서 사용할 수 있으며, 워크스페이스 관리자와 워크스페이스 편집자가 에이전트 환경에 연결할 수 있습니다. 평가 데이터는 LangChain이 관리하는 API 키를 사용해 처리됩니다.

조직 관리자로서 LangChain Tuned Evaluators를 활성화하려면 다음과 같이 합니다.

1. [LangSmith UI](https://smith.langchain.com)에서 **Settings**를 엽니다.
1. **Tuned evaluators**를 선택합니다.
1. **Enable LangChain Tuned evaluators**를 켜고 약관에 동의합니다.

조직 관리자는 평가자 갤러리에서 처음 평가자를 저장할 때 약관에 동의하고 LangChain Tuned Evaluators를 활성화할 수도 있습니다.

## 에이전트 환경에 LangChain Tuned Evaluator 추가하기

에이전트 환경에 Perceived Error (Tuned)를 추가하려면 다음과 같이 합니다.

1. **Tracing** 페이지에서 에이전트 환경의 **Online Evaluators** 탭을 엽니다.
1. **+ Evaluator**를 선택합니다.
1. **LangChain Tuned** 아래에서 **Perceived Error (Tuned)**를 선택합니다.
1. (선택 사항) 필터와 샘플링 비율을 설정합니다. 패널에 검색 표시줄이 표시되면 첫 번째 행은 **Thread** 범위로 고정되고 제거할 수 없는 `turn_count:>=2`로 시작합니다. 그 행에 조건을 추가하거나, 검색 표시줄 오른쪽의 **Add filter scope** 아이콘을 클릭해 **Root run** 또는 **Any run** 범위의 행을 추가할 수 있습니다. 구문은 [트레이스 필터링하기](filter-traces.md)를 참고하세요.
1. **Create**를 클릭합니다.

평가자를 만들기 전에 LangSmith는 에이전트 환경의 최근 스레드에 완전한 사용자-어시스턴트 교환이 있는 지원되는 메시지 리스트가 있는지 확인합니다.

환경에 스레드가 없거나 최근 스레드 중 호환되는 메시지 구조를 가진 것이 없으면 LangSmith가 생성을 차단합니다.

## LangChain Tuned Evaluators 비활성화하기

조직에서 LangChain Tuned Evaluators를 비활성화하려면 다음과 같이 합니다.

1. **Settings**를 열고 **Tuned evaluators**를 선택합니다.
1. **Enable LangChain Tuned evaluators**를 끕니다.

기능을 비활성화하면 연결된 LangChain Tuned Evaluators가 일시 정지됩니다. LangSmith는 그 설정을 보존하며, 조직 관리자가 기능을 다시 활성화하면 재개됩니다.

## 사용 요금 검토하기

제공 여부와 가격은 LangChain Tuned Evaluator마다 다릅니다. LangSmith는 피드백을 첨부한 평가 실행에만 LSU를 부과합니다. 피드백을 첨부하지 않은 건너뛰거나 실패한 평가 시도에는 요금이 부과되지 않습니다.

다른 온라인 평가자와 마찬가지로 LangChain Tuned Evaluators는 평가된 트레이스를 확장 보존으로 업그레이드합니다. 이 때문에 트레이스 저장 요금이 늘어날 수 있습니다. [조직 또는 워크스페이스 보존 제한](https://docs.langchain.com/langsmith/data-purging-compliance#disable-extended-trace-retention)은 평가를 중지하지 않고 새 업그레이드를 차단합니다. 현재 요금은 [LangSmith 가격](https://docs.langchain.com/langsmith/pricing-plans)을 참고하세요. 보존 업그레이드와 트레이스 요금에 대한 자세한 내용은 [데이터 보존 자동 업그레이드](usage-and-billing.md#data-retention-auto-upgrades)를 참고하세요.

## LangChain Tuned Evaluators 문제 해결하기

### 에이전트 환경에 스레드가 없음

에이전트 환경에 스레드를 추가한 다음 평가자를 다시 저장해 보세요. 스레드에는 지원되는 메시지 리스트와 하나 이상의 완전한 사용자-어시스턴트 교환이 있어야 합니다.

### 스레드에 유효한 메시지 리스트가 없음

환경의 가장 최근 스레드의 입력과 출력을 확인하세요. 최상위 `messages` 필드에 [지원되는 형식](online-evaluations-multi-turn.md#prerequisites)의 메시지 리스트가 있어야 하고, 사용자 메시지가 하나 이상 있고 그 뒤에 어시스턴트 메시지가 와야 합니다.

### 평가자가 피드백을 생성하지 않음

다음 조건을 확인하세요.

- 조직에서 LangChain Tuned Evaluators가 여전히 활성화되어 있습니다.
- 스레드에 트레이스가 두 개 이상 있습니다.
- 에이전트 환경의 [스레드 유휴 시간](online-evaluations-multi-turn.md#check-the-idle-time)이 지났습니다.
- 스레드가 평가자의 필터 및 샘플링 설정과 일치합니다.
- 스레드에 지원되는 메시지 형식의 완전한 사용자-어시스턴트 교환이 있습니다.

평가자 활동을 살펴보려면 **Tracing** 페이지에서 에이전트 환경의 **Online Evaluators** 탭을 열고 평가자의 행에서 **Logs**를 클릭하세요.

### 기능을 활성화해도 바로 적용되지 않음

조직 설정이 전파되는 데 몇 초가 걸릴 수 있습니다. LangSmith가 관리형 평가자 설정이 아직 적용되는 중이라고 알리면 몇 초 기다린 뒤 다시 시도하세요.

## 함께 보기

- [평가자 관리하기](evaluators.md)
- [멀티턴 온라인 평가자 설정하기](online-evaluations-multi-turn.md)
- [스레드로 추적하기](threads.md)
