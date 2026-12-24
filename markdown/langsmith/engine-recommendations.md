<!-- 원문: https://docs.langchain.com/langsmith/engine-recommendations | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith Engine 권장 사항을 검토하고 조치하기

LangSmith Engine의 권장 사항을 검토하고, 제안된 수정으로 풀 리퀘스트를 열고, 트레이스를 데이터셋 예제로 바꿉니다.

!!! note

    이 페이지는 LangSmith 클라우드와 Helm 차트 버전 0.18.0 이상의 셀프 호스팅 LangSmith를 설명합니다. 이전 차트 버전은 권장 사항 세부 정보 패널에서 예전 레이블을 사용합니다. 예를 들어 **Save for later** 대신 **Watch**를 사용합니다.

**Engine** 페이지는 [LangSmith Engine](engine.md)이 [에이전트 환경](agent-environments.md)에 제시하는 권장 사항을 나열하며, 각 권장 사항에는 진단, 이를 뒷받침하는 트레이스, 제안된 수정이 있습니다. 권장 사항은 버그를 고치거나 에이전트를 최적화할 수 있습니다. LangSmith 클라우드에서는 Engine이 권장 사항을 [목표](engine-goals.md)별로 묶습니다. 권장 사항을 차례로 처리해 수정을 출시하고 트레이스를 평가 데이터셋으로 바꾸세요. 에이전트 환경에서 아직 Engine이 실행되고 있지 않다면 [Engine 설정하기](engine-setup.md)를 참고하세요.

권장 사항을 클릭하면 세부 정보 패널이 열립니다. 맨 위의 진단은 Engine이 발견한 내용과 그 영향을 설명합니다. 헤더에는 변경할 수 있는 심각도와 범주가 표시됩니다. 제목 아래의 도구 모음에는 풀 리퀘스트를 여는 버튼(연결된 저장소가 없으면 **Connect a repository**), **Save for later**, **Close**, 그리고 수정을 코딩 에이전트로 보낼 수도 있는 **Copy as prompt**가 있습니다. 닫힌 권장 사항에서는 **Close** 대신 **Reopen**이 표시됩니다. [Linear가 연결되어 있으면](engine-setup.md#connect-to-linear) 헤더에 **Create in Linear**도 표시됩니다.

Engine은 각 권장 사항에 대한 사용자의 행동에서 학습합니다. **Done**, **Not Important**, **Incorrectly Flagged**로 닫기, 심각도 변경, 풀 리퀘스트 열기, 그리고 함께 제시한 이유가 여기에 해당합니다. 이러한 조치가 Engine의 이후 분석에 미치는 영향은 [Engine이 권장 사항에 대한 조치에서 학습하는 방식](engine.md#how-engine-learns-from-your-actions-on-recommendations)을 참고하세요.

## 근거 검토하기

**Evidence** 섹션에는 진단을 뒷받침하는 트레이스가 각 트레이스의 일부와 함께 들어 있습니다. 이 섹션에서 다음을 할 수 있습니다.

- **트레이스 보기**: **Open trace**를 클릭해 근거 트레이스를 엽니다. Engine이 권장 사항의 원인이 된 하위 실행을 식별한 경우 트레이스가 그 실행에서 열립니다. 트레이스 보기의 카드에는 권장 사항의 제목과 트레이스에 대한 Engine의 메모가 표시됩니다. 카드에서 **Back to issue**를 클릭하면 권장 사항으로 돌아갑니다.
- **오프라인 예제 만들기**: [**Engine proposed N examples**](#add-offline-examples)를 클릭해 프로덕션 트레이스 입력에서 오프라인 평가용 맞춤 정답 [데이터셋 예제](manage-datasets.md)를 생성합니다.
- **모든 근거 보기**: **View all in tracing**을 클릭해 에이전트 환경의 **Tracing** 페이지에서 근거를 봅니다.

자세한 내용은 [트레이스 관리하기](manage-trace.md)를 참고하세요.

트레이스의 피드백이 권장 사항을 드러내거나 확인해 준 경우, 권장 사항은 진단 아래의 **Feedback cited by Engine**에 그 피드백을 나열합니다. 각 항목에는 온라인 평가자가 기록한 것이나 사용자의 싫어요 평가 같은 피드백 키와, 이를 인용하는 근거 트레이스의 수가 표시됩니다. 키를 클릭하면 그 피드백이 있는 가장 최근 트레이스가 열립니다. **Evidence** 섹션에서 피드백을 인용하는 각 트레이스는 **Open trace** 옆에 인용된 피드백 값도 표시합니다. Engine이 피드백을 사용하는 방식은 [Engine이 트레이스를 선택하는 방식](engine.md#how-engine-selects-traces)을 참고하세요.

Engine은 권장 사항을 등록한 뒤에도 계속 추적합니다. 권장 사항의 패턴과 일치하는 새 트레이스는 자동으로 **Evidence**에 추가되므로, 아무것도 다시 실행하지 않아도 그 패턴이 여전히 얼마나 자주 발생하는지 알 수 있습니다.

**Proposed Fix** 섹션은 Engine이 권장하는 변경을 설명합니다. 저장소가 연결되어 있으면 변경이 건드리는 파일과 파일마다 추가되고 제거된 줄도 나열합니다.

## 심각도와 상태 변경하기

권장 사항의 심각도를 바꾸려면 헤더의 심각도를 클릭하고 **High**, **Medium**, **Low** 중에서 선택합니다. 필요하면 Engine에 남길 메모를 추가한 다음 **Update**를 클릭합니다. Engine은 변경과 메모에서 [학습합니다](engine.md#how-engine-learns-from-your-actions-on-recommendations).

닫으면 검토 결과가 기록됩니다. **Close**를 클릭하고 결과를 선택합니다.

- **Done**: 권장 사항이 해결되었습니다. 상태가 **Done**이 됩니다.
- **Not Important**: 발견한 내용은 사실이지만 조치할 가치가 없습니다.
- **Incorrectly Flagged**: 발견한 내용이 사실이 아닙니다.

**Not Important**와 **Incorrectly Flagged**는 상태를 **Dismissed**로 바꿉니다. 권장 사항을 닫은 뒤에는 결과를 설명하는 메모를 추가할 수 있으며, Engine은 이 메모에서 [학습합니다](engine.md#how-engine-learns-from-your-actions-on-recommendations).

닫은 권장 사항은 언제든지 다시 열 수 있습니다. **Reopen**을 클릭하면 진행 중인 수정이 모두 지워집니다. Engine도 이후 트레이스에서 같은 패턴이 반복되는 것을 탐지하면 권장 사항을 자동으로 다시 엽니다.

## 풀 리퀘스트 열기

제안된 코드 변경으로 풀 리퀘스트를 열려면 먼저 [저장소를 연결](engine-repositories.md)한 다음 **Open PR**을 클릭합니다. 수정이 둘 이상의 저장소에 걸쳐 있으면 버튼이 **Open N PRs**로 표시됩니다. GitLab에서는 Engine이 머지 리퀘스트를 열지만 버튼 이름은 PR 그대로입니다. 풀 리퀘스트가 생기면 버튼이 **View PR**로 바뀝니다. **View PR**을 클릭하면 권장 사항의 풀 리퀘스트가 저장소별로 묶여 표시되고, 하나를 클릭하면 GitHub나 GitLab에서 열립니다. 코딩 에이전트처럼 다른 주체가 연 풀 리퀘스트가 먼저 나열되고, Engine이 연 풀 리퀘스트는 **Engine PR** 아래로 이동합니다. Engine이 새 수정을 작성하게 하려면 **Regenerate**를 클릭합니다. Engine은 PR의 상태(열림, 병합됨, 닫힘)를 권장 사항 전체에 반영합니다.

직접 수정 작업을 하려면 **Copy as prompt**를 클릭해 수정 프롬프트를 클립보드에 복사합니다. 프롬프트를 코딩 에이전트에서 바로 열려면 버튼 옆의 화살표를 클릭하고 **Fix in Robin**, **Fix in Claude Code**, **Fix in Claude**, **Fix in Codex**, **Fix in Cursor** 중에서 선택합니다. 그러면 버튼에 **Fix in Claude Code** 같은 마지막 선택이 표시되므로 한 번의 클릭으로 같은 선택을 반복할 수 있습니다. Engine은 어떤 프레임워크나 SDK로 만든 에이전트든 연결된 모든 저장소에 코드 변경을 제안할 수 있습니다.

## Linear 이슈 만들기

Linear 이슈를 만들려면 먼저 [Linear를 연결](engine-setup.md#connect-to-linear)한 다음 권장 사항에서 **Create in Linear**를 클릭합니다. Engine이 이슈를 만드는 동안 **Linear creation pending**이 표시됩니다. 생성이 끝나면 권장 사항과 권장 사항 목록에 연결된 Linear 이슈 식별자가 표시됩니다.

Linear 이슈에는 권장 사항의 제목과 설명, 심각도, 범주, 태그, **View issue in LangSmith** 링크, 근거 트레이스 ID가 포함됩니다. Engine은 Linear 이슈에 대한 링크를 유지합니다. Linear 티켓을 닫으면 Engine이 해당 권장 사항을 닫습니다. Linear 티켓을 취소하면 Engine이 해당 권장 사항을 잘못 표시된 것으로 표시합니다. Engine은 Linear 티켓에 연결된 풀 리퀘스트도 해당 권장 사항에서 추적합니다.

## 오프라인 예제 추가하기

권장 사항의 근거 트레이스를 정답 [데이터셋 예제](manage-datasets.md)로 바꾸면 변경을 출시하기 전에 오프라인에서 수정을 평가할 수 있습니다.

1. **Evidence** 목록 오른쪽 위의 **Engine proposed N examples**를 클릭해 **Add as offline example** 대화 상자를 엽니다. N은 Engine이 그 권장 사항에 제안한 예제의 수입니다. 이 버튼은 Engine이 예제를 제안한 경우에만 나타납니다.
2. 각 트레이스를 검토합니다. 대화 상자에는 입력, 에이전트가 만든 잘못된 출력, 그리고 맞춤 정답 예제로 제안된 예상 출력이 표시됩니다.
3. **Add to Dataset**을 클릭해 바로 추가하거나, **Edit in annotation queue**를 클릭해 먼저 검토합니다.
4. 주석 대기열에서 각 예제에는 실행 입력과 함께 Engine이 제안한 참조 출력이 표시되며, 참조 출력은 트레이스 분석에서 생성된 이름 있는 [어서션](assertions.md)으로 구성됩니다. 각 어서션은 올바른 답변에 포함되어야 하거나 포함되지 않아야 하는 내용을 설명하는 짧은 주장입니다. 필요에 따라 어서션을 편집하고 **+ Add**로 새 어서션을 추가한 다음, **Add to Dataset & Next**를 클릭해 예제를 하나씩 처리합니다.

자세한 내용은 [데이터셋 관리하기](manage-datasets.md), [주석 대기열 사용하기](annotation-queues.md), [어서션 사용하기](assertions.md)를 참고하세요.

## 나중을 위해 권장 사항 저장하기

권장 사항을 나중을 위해 저장하면 해결하거나 잘못 표시된 것으로 표시하지 않고 따로 둡니다. 아직 조치할 준비가 되지 않았지만 패턴이 계속 나타나는지 알고 싶을 때 **Save for later**를 클릭하세요. 버튼이 **Saved**로 바뀝니다. 권장 사항을 다시 열린 상태로 되돌리려면 **Saved**를 클릭합니다.

저장한 권장 사항의 세부 정보 패널에는 **Saved for later** 배너가 표시됩니다. 새 트레이스가 권장 사항에 연결되면 배너에 도착한 개수가 표시되고 목록의 권장 사항 항목에 경고 아이콘이 표시되므로, 조치하거나 계속 저장해 둘 수 있습니다. 저장한 권장 사항을 나열하려면 **Activity**에서 **Saved for later**로 필터링합니다.

저장한 권장 사항에 새 트레이스가 연결될 때 Slack 메시지를 받으려면 배너에서 **Alert Slack on new traces to this issue**를 클릭한 다음 채널을 선택합니다. 연결된 Slack 워크스페이스가 없으면 먼저 Slack을 연결하세요. 채널은 에이전트 환경에 저장된 모든 권장 사항에 적용됩니다. 다른 대상은 [Engine 알림](engine-notifications.md)을 참고하세요.

저장한 권장 사항을 닫거나 잘못 표시된 것으로 표시하면 **Saved for later**에서 제거됩니다.

## Engine에 트레이스 표시하기

표시한 트레이스는 Engine에 직접 검토를 요청한 트레이스입니다. 예를 들어 오류를 일으키거나 낮은 점수를 받지 않았지만 에이전트가 잘못 동작한 트레이스가 해당합니다. 표시가 트레이스 선택에서 하는 역할은 [Engine이 트레이스를 선택하는 방식](engine.md#how-engine-selects-traces)을 참고하세요.

트레이스를 표시하려면 조직에 Engine이 활성화되어 있어야 하고 `feedback:create` 권한이 필요합니다. 워크스페이스 관리자와 워크스페이스 편집자 역할에는 이 권한이 포함됩니다. 자세한 내용은 [피드백 권한](https://docs.langchain.com/langsmith/organization-workspace-operations#feedback)을 참고하세요.

트레이스를 표시하려면 다음을 수행합니다.

1. 트레이스를 열고 **Flag for Engine**을 클릭합니다.
2. (선택 사항) 무엇이 잘못되었는지, 또는 Engine이 무엇을 살펴봐야 하는지 설명하는 메모를 추가합니다.
3. 팝오버에서 **Flag for Engine**을 클릭합니다.

버튼이 **Queued**로 바뀌고 Engine이 트레이스를 권장 사항에 연결할 때까지 그 상태로 유지됩니다. 메모를 업데이트하려면 **Queued**를 클릭하고, 표시를 제거하려면 팝오버에서 **Unflag**를 클릭합니다. Engine이 트레이스를 권장 사항에 연결하면 트레이스 보기에서 버튼이 사라지고 그 권장 사항으로 가는 **View issue** 링크가 표시됩니다. 트레이스가 있는 [에이전트 환경](agent-environments.md)에 아직 Engine이 설정되지 않았다면 팝오버에 **Flag and set up Engine**이 나타납니다. 이를 클릭하면 표시가 저장되고 **Engine** 탭이 열려 [설정을 마칠](engine-setup.md) 수 있습니다.

## 권장 사항 필터링과 정렬

### UI에서

**Engine** 페이지는 왼쪽 패널에 권장 사항을 나열하며, LangSmith 클라우드에서는 목표별로 묶습니다. 각 항목에는 제목, 심각도 표시, **Poor Tool Use**나 **Code Defect** 같은 범주, 그리고 Engine이 패턴을 마지막으로 본 시점이 표시됩니다.

목록 상단에서 다음을 클릭할 수 있습니다.

- **Filter recommendations**: 다음 기준으로 목록을 좁힙니다.

    - **Severity**: **High**, **Medium**, **Low**.
    - **Status**: **Open**, **Done**, **Dismissed**.
    - **Activity**: **Saved for later**, 또는 저장한 권장 사항 중 새 트레이스가 연결된 것을 뜻하는 **New traces**.
    - **Categories**: **Code Defect**처럼 에이전트 환경의 권장 사항에 있는 범주.

- **Sort recommendations**: **Default**, **Severity**, **Last Seen**, **Last Updated**, **Created**, **# of Traces** 기준으로 목록을 정렬합니다.
- **Recommendations**: 패널을 [레드팀 테스트](engine-red-teaming.md) 보고서로 전환합니다.

[Engine을 구성](engine-setup.md#configure-engine)하려면 패널 상단의 **Configure Engine** 아이콘을 클릭합니다.

[Engine에 권장 사항에 대해 질문](https://docs.langchain.com/langsmith/ask-engine#engine)하세요. 예를 들어 어떤 것에 가장 주의를 기울여야 하는지, 새로 열린 것이 몇 개인지 물어볼 수 있습니다.

설정이 끝난 뒤에도 권장 사항이 나타나지 않으면 Engine이 분석한 트레이스에서 반복 패턴을 찾지 못한 것입니다. 트레이스가 더 수집된 뒤 다시 확인해 보세요.

### CLI에서

[LangSmith CLI](cli.md)는 권장 사항을 이슈라고 부릅니다. 에이전트 환경의 권장 사항을 나열하려면 `langsmith project issues list`를 사용합니다. `--status`(`open`, `fixing`, `watching`, `completed`, `ignored`)와 `--priority`(`urgent`, `high`, `medium`, `low`)로 필터링하고, `--limit`와 `--offset`으로 페이지를 넘깁니다.

```bash
# List open, high-priority recommendations for an agent environment
langsmith project issues list --project <environment-tracer-session-name> --status open --priority high
```

## 함께 보기

- [LangSmith Engine](engine.md): Engine이 권장 사항을 찾고 사용자의 조치에서 학습하는 방식.
- [목표 설정하기](engine-goals.md): Engine에 개선할 대상을 알려 주고 지표로 진행 상황을 추적합니다.
- [수정 자동 검증하기](engine-fix-validation.md): Engine의 수정 전후로 권장 사항의 트레이스를 재생해 수정이 효과가 있는지 확인합니다.
- [Engine 알림](engine-notifications.md): Engine이 권장 사항을 제시하면 Slack, Jira, 웹훅으로 알림을 받습니다.
- [데이터셋 관리하기](manage-datasets.md), [주석 대기열 사용하기](annotation-queues.md), [어서션 사용하기](assertions.md): Engine이 생성한 오프라인 예제로 작업합니다.
