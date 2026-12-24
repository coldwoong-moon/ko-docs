<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-workflow-runs/skip-workflow-runs | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로 실행 건너뛰기

커밋 메시지에 명령을 포함해 `push`와 `pull_request` 이벤트로 트리거되는 워크플로 실행을 건너뛸 수 있습니다.

!!! note "Note"

    [경로 필터링](../../reference/workflows-and-actions/workflow-syntax.md#onpushpull_requestpull_request_targetpathspaths-ignore), [브랜치 필터링](../../reference/workflows-and-actions/workflow-syntax.md#onpull_requestpull_request_targetbranchesbranches-ignore) 또는 커밋 메시지(아래 참고) 때문에 워크플로를 건너뛰면 해당 워크플로와 연결된 검사는 "Pending" 상태로 유지됩니다. 이러한 검사가 성공해야 하는 풀 리퀘스트는 병합이 차단됩니다.

푸시의 커밋 메시지나 풀 리퀘스트의 HEAD 커밋에 다음 문자열 중 하나를 추가하면, 그렇지 않았다면 `on: push`나 `on: pull_request`를 사용해 트리거되었을 워크플로가 트리거되지 않습니다.

- `[skip ci]`
- `[ci skip]`
- `[no ci]`
- `[skip actions]`
- `[actions skip]`

또는 커밋 메시지에 `skip-checks` 트레일러를 추가할 수 있습니다. 트레일러 섹션은 커밋 메시지의 끝에 포함되어야 하며 앞에 빈 줄 두 개가 있어야 합니다. 커밋 메시지에 이미 다른 트레일러가 있으면 `skip-checks`가 마지막이어야 합니다. 다음 중 하나를 사용할 수 있습니다.

- `skip-checks:true`
- `skip-checks: true`

기본적으로 Git은 연속된 줄바꿈을 자동으로 제거합니다. 커밋 메시지를 입력한 그대로 유지하려면 커밋할 때 `--cleanup=verbatim` 옵션을 사용하세요. 자세한 내용은 Git 문서의 [`--cleanup=<mode>`](https://git-scm.com/docs/git-commit#Documentation/git-commit.txt---cleanupltmodegt)를 참고하세요.

특정 검사를 먼저 통과해야 하도록 리포지토리가 구성되어 있으면 풀 리퀘스트를 병합할 수 없습니다. 풀 리퀘스트를 병합할 수 있게 하려면 커밋 메시지에 건너뛰기 지시가 없는 새 커밋을 풀 리퀘스트에 푸시하면 됩니다.

!!! note "Note"

    건너뛰기 지시는 `push`와 `pull_request` 이벤트에만 적용됩니다. 예를 들어 커밋 메시지에 `[skip ci]`를 추가해도 `on: pull_request_target`으로 트리거되는 워크플로의 실행은 중지되지 않습니다.

건너뛰기 지시는 건너뛰기 지시가 포함된 커밋으로 트리거될 워크플로 실행에만 적용됩니다. 워크플로가 실행되지 않도록 비활성화할 수도 있습니다. 자세한 내용은 [워크플로 비활성화 및 활성화하기](disable-and-enable-workflows.md)를 참고하세요.
