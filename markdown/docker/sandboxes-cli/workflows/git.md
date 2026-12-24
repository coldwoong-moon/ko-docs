<!-- 원문: https://docs.docker.com/sandboxes-cli/workflows/git/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 샌드박스에서 Git 사용하기

이 작업 공간 모드는 로컬 샌드박스에 적용됩니다. 클라우드 샌드박스에서는 [파일을 전송하거나 원격 저장소를 클론](../cloud/usage.md#transfer-files)하세요. 환경 간에 샌드박스 파일 시스템을 복사하려면 [샌드박스 이동하기](../cloud/move.md)를 참고하세요. 호스트 마운트와 클론 모드 볼륨은 해당 스냅샷에 포함되지 않습니다.

에이전트의 변경 사항을 검토하고 실행하려는 방식에 따라 체크아웃을 둘 위치를 선택합니다.

- [직접 모드](#direct-mode)로 호스트 체크아웃을 공유하면 편집 내용이 생기는 즉시 로컬 편집기에서 볼 수 있습니다. [호스트 워크트리](#host-worktree)를 사용하면 편집 내용을 호스트에서 계속 보면서 작업마다 고유한 브랜치와 디렉터리를 둘 수 있습니다.
- [클론 모드](#clone-mode)를 사용하면 로컬 저장소를 기반으로 하는 별도의 체크아웃을 에이전트에 제공합니다. 커밋된 작업을 가져오려면 페치하거나 푸시합니다.
- [마운트 없는 샌드박스](#mountless-sandbox)를 사용하면 호스트 작업 공간을 연결하지 않고 샌드박스 안에 저장소를 클론합니다. 결과를 공유하려면 브랜치를 Git 원격 저장소로 푸시합니다.

| 체크아웃 | 호스트 체크아웃에 변경 사항이 보이는 시점 | 에이전트의 Git 사용 가능 여부 |
| --- | --- | --- |
| 직접 마운트 | 즉시 | 예 |
| 마운트된 호스트 워크트리 | 즉시(워크트리에서) | 아니요 |
| 클론 모드(`--clone`) | 페치한 브랜치를 체크아웃하거나 병합한 후 | 예 |
| 마운트 없는 샌드박스 | 커밋된 작업을 Git 원격 저장소에서 풀한 후 | 예 |

에이전트에 작업 관리 책임을 더 많이 맡길수록 마운트 없는 샌드박스를 고려해 보세요. 에이전트는 호스트 체크아웃의 변경 사항을 조율하지 않고도 브랜치를 관리하고, 워크트리를 만들고, 검토할 결과를 푸시할 수 있습니다. 커밋된 작업은 Git을 통해 검토하고 가져오며, 미리보기는 게시된 샌드박스 포트를 통해 실행합니다.

여러 작업을 동시에 진행하려면 에이전트가 샌드박스 안에서 작업마다 별도의 워크트리나 클론을 만들게 하세요. 이 방식은 마운트 없는 샌드박스와 클론 모드 모두에서 작동하며, 에이전트가 계속 Git을 사용할 수 있습니다. 브랜치만으로는 공유 작업 디렉터리의 편집 내용이 격리되지 않습니다. 한 샌드박스 안의 워크트리들은 그 샌드박스의 도구와 서비스를 공유합니다. 작업마다 독립된 환경도 필요하면 별도의 샌드박스를 사용하세요.

## 직접 모드

샌드박스가 호스트 작업 트리를 직접 마운트합니다. 에이전트는 파일을 그 자리에서 편집하며 변경 사항은 즉시 나타납니다. 사용자와 에이전트 모두 Git을 사용할 수 있으므로 누가 브랜치와 커밋을 관리할지 정해 두세요. 어느 쪽에서든 브랜치를 전환하면 양쪽에서 보는 파일이 바뀝니다.

호스트에서 Git 작업을 관리하려면 다음과 같이 합니다.

1. 작업할 브랜치를 체크아웃합니다.

    ```console
    $ git checkout -b feat/my-feature
    ```

2. 샌드박스를 시작합니다. 특별한 플래그는 필요하지 않습니다.

    ```console
    $ sbx run claude
    ```

3. 에이전트가 작업 트리의 파일을 편집합니다. 평소처럼 diff를 검토하고 스테이징한 뒤 커밋합니다.

    ```console
    $ git diff
    $ git add -p
    $ git commit
    $ git push -u origin feat/my-feature
    ```

직접 모드는 에이전트와 한 턴씩 협업하며 단일 브랜치에 집중하는 작업에 적합합니다.

## 클론 모드

클론 모드에서는 `sbx`가 샌드박스 안에 별도의 Git 클론을 만듭니다. 에이전트는 호스트 작업 트리 대신 이 클론을 편집합니다. 변경 사항은 사용자가 브랜치를 페치하거나 에이전트가 원격 저장소로 푸시할 때까지 샌드박스 안에 머무릅니다. 호스트 저장소도 `/run/sandbox/source`에서 사용할 수 있지만 읽기만 가능합니다. 샌드박스 클론은 호스트 체크아웃에 연결된 Git 워크트리가 아닙니다.

클론 모드 샌드박스 하나에 병렬 작업을 위한 여러 브랜치와 워크트리를 둘 수 있습니다. `--clone` 플래그는 클론을 만들지만 작업들을 서로 분리하지는 않습니다. 병렬 작업을 격리하려면 작업마다 별도의 워크트리나 클론을 만들도록 에이전트 도구에 지시하세요.

!!! note "Note"

    `--clone`은 생성 시점 플래그이며 기존 샌드박스에서는 변경할 수 없습니다. 샌드박스를 클론 모드에서 직접 모드로 바꾸려면 제거하고 다시 만드세요. 같은 저장소에 두 모드를 모두 실행하려면 서로 다른 이름으로 별도의 샌드박스를 만드세요.

### 샌드박스 원격 저장소 동작

기본적으로 샌드박스 안의 클론은 `origin`, `upstream` 같은 Git 원격 저장소를 호스트 저장소에서 물려받습니다. `file://` URL이나 파일 시스템 경로 같은 로컬 경로 원격 저장소는 샌드박스 안에서 접근할 수 없으므로 복사되지 않습니다.

대신 `origin`을 통해 커밋된 호스트 변경 사항을 페치하려면 [`clone.originFromSource`](../configuration/settings.md#cloneoriginfromsource)를 활성화합니다. 그러면 `origin`이 `/run/sandbox/source`에 있는 읽기 전용 호스트 저장소를 가리킵니다. 전달된 다른 원격 저장소는 바뀌지 않습니다.

호스트 저장소에는 샌드박스에서 커밋을 페치하기 위한 `sandbox-<name>` 원격 저장소가 추가됩니다. 기본적으로 이 원격 저장소에서 페치하면 데몬 소켓을 통해 커밋이 전송되며, 이 소켓에는 호스트 사용자만 접근할 수 있습니다.

- `sbx stop`을 실행하면 원격 저장소를 사용할 수 없게 됩니다. 샌드박스를 다시 시작할 때까지 페치가 실패하며, 페치한다고 샌드박스가 자동으로 시작되지는 않습니다.
- 샌드박스를 시작하면 호스트 저장소의 원격 저장소 구성이 새로 고쳐지므로 같은 페치 명령을 계속 사용할 수 있습니다.
- `sbx rm`은 샌드박스를 제거하고 호스트 저장소에서 해당 `sandbox-<name>` 원격 저장소 항목을 제거합니다.

원격 저장소의 `uploadpack` 설정을 무시하는 Git 클라이언트에서는 `sbx settings set clone.legacyTcpRemote true`로 TCP 전송을 사용하세요. 이 설정은 다음에 샌드박스를 시작할 때 적용됩니다. 이 호환 모드는 인증 없는 localhost Git 포트를 통해 저장소와 그 기록을 노출하며, 호스트의 다른 로컬 계정도 이 포트에 접근할 수 있습니다.

기본 전송을 사용하는 클론 모드 샌드박스는 `sbx port publish SANDBOX 9418/tcp` 또는 `sbx create -p`로 샌드박스 TCP 포트 9418을 게시하는 것을 거부합니다. 이 포트는 호환 모드의 Git 데몬용으로 예약되어 있습니다.

### 단일 작업

1. 클론 모드 샌드박스를 시작합니다.

    ```console
    $ sbx run --clone claude .
    ```

2. 편집을 시작하기 전에 브랜치를 만들도록 에이전트에 요청합니다.

    > 브랜치 `feat/my-feature`를 만들고 변경 작업을 해 줘.

3. 작업이 끝나면 에이전트의 브랜치를 페치합니다.

    ```console
    $ git fetch sandbox-<name>
    $ git log sandbox-<name>/feat/my-feature
    $ git diff main..sandbox-<name>/feat/my-feature
    ```

4. 브랜치를 호스트로 풀한 뒤 푸시하거나, 에이전트에 직접 푸시하도록 요청합니다.

    ```console
    # Pull to host, then push
    $ git checkout -b feat/my-feature sandbox-<name>/feat/my-feature
    $ git push -u origin feat/my-feature
    $ gh pr create

    # Or ask the agent
    # "Push feat/my-feature to origin and open a PR."
    ```

### 병렬 작업

1. 클론 모드 샌드박스를 시작하고 [에이전트 보기](../agents/claude-code.md#agents-view)를 엽니다.

    ```console
    $ sbx run --clone claude .
    ```

2. 독립적인 작업을 각각 별도의 백그라운드 세션으로 보냅니다. 작업 디렉터리를 분리하는 방식은 에이전트 도구가 결정합니다. 작업마다 별도의 워크트리를 쓰도록 하려면 다음과 같은 프로젝트 지침을 추가합니다.

    ```markdown
    For each simultaneous task, create a separate Git worktree with its own branch
    and make all changes for that task in that worktree.
    ```

3. 에이전트의 작업이 끝나면 모든 브랜치를 페치합니다.

    ```console
    $ git fetch sandbox-<name>
    $ git log sandbox-<name>/feat/task-a
    $ git log sandbox-<name>/feat/task-b
    ```

4. 유지할 브랜치를 체크아웃하고 평소처럼 PR을 엽니다.

## 호스트 워크트리

호스트에서 Git 워크트리를 만들고 샌드박스가 이를 가리키게 할 수 있습니다. 에이전트는 워크트리의 파일을 직접 편집합니다. 하지만 샌드박스는 상위 저장소가 아니라 워크트리 디렉터리만 마운트하므로 `.git` 포인터 파일을 해석할 수 없고 Git에 접근할 수 없습니다. 에이전트는 파일을 읽고 쓸 수 있지만 커밋하거나, 브랜치를 만들거나, 상태를 확인할 수는 없습니다.

편집 내용을 별도의 호스트 디렉터리에서 보고 싶고 Git 작업은 직접 처리하고 싶을 때 이 방식을 사용하세요. 각 작업 디렉터리에서 에이전트가 Git에 접근하게 하려면 마운트 없는 샌드박스나 클론 모드 샌드박스 안에서 워크트리를 사용하세요.

1. 호스트에서 워크트리를 만듭니다.

    ```console
    $ git worktree add -b feat/my-feature ../my-feature-work
    ```

2. 워크트리를 작업 공간으로 지정해 샌드박스를 시작합니다.

    ```console
    $ sbx run claude ../my-feature-work
    ```

3. 에이전트가 파일을 편집합니다. 작업이 끝나면 호스트에서 커밋하고 푸시합니다.

    ```console
    $ cd ../my-feature-work
    $ git diff
    $ git add -p && git commit
    $ git push -u origin feat/my-feature
    $ gh pr create
    ```

## 마운트 없는 샌드박스

마운트 없는 샌드박스에는 호스트 작업 공간이 연결되지 않습니다. 샌드박스 안에 저장소를 클론하여 체크아웃, 의존성, 개발 도구를 샌드박스에 보관합니다. 파일은 중지하고 다시 시작해도 유지되지만 샌드박스를 제거하면 삭제됩니다.

프로젝트마다 샌드박스를 하나씩 두고 여러 작업에 재사용할 수 있습니다. 에이전트가 필요에 따라 도구를 준비하고 워크트리를 만들 수 있으므로, 다른 작업을 시작할 때 호스트 체크아웃이나 샌드박스를 추가로 마련할 필요가 없습니다.

1. 작업 공간 경로 없이 이름을 지정한 샌드박스를 만든 다음 연결합니다.

    ```console
    $ sbx create --name my-project claude
    $ sbx run --name my-project
    ```

    `sbx create`에서 경로를 생략하면 마운트 없는 샌드박스가 만들어집니다. 반면 `sbx run claude`에서 경로를 생략하면 현재 호스트 디렉터리가 마운트됩니다. [작업 공간 선택하기](../usage.md#choose-a-workspace)를 참고하세요.

2. 샌드박스 안에 저장소를 클론하고 편집하기 전에 브랜치를 만들도록 에이전트에 요청합니다. 여러 작업을 동시에 진행하려면 작업마다 별도의 워크트리를 만들도록 요청합니다.

3. 샌드박스 안에서 변경 사항을 검토하고 커밋한 다음 브랜치를 Git 원격 저장소로 푸시합니다. 이 브랜치를 호스트 체크아웃에서 페치하거나 풀 리퀘스트에서 검토할 수 있습니다. 샌드박스를 제거하기 전에 보관할 작업을 푸시하세요.

`sbxenv.yaml` 환경 파일로도 마운트 없는 샌드박스를 만들 수 있습니다. `workspace`와 모든 `additionalWorkspaces` 마운트를 생략한 다음 `sbx env run`을 실행합니다. 구성 옵션은 [샌드박스 환경 파일](../configuration/environment-files.md#workspace)을 참고하세요.

애플리케이션을 실행하고 호스트 브라우저에서 미리보기를 여는 방법은 [로컬에서 개발하고 테스트하기](development.md#accessing-services-in-the-sandbox)를 참고하세요. 대신 한 샌드박스에서 여러 호스트 저장소로 작업하려면 [여러 작업 공간](../usage.md#multiple-workspaces)을 참고하세요.

## Git 무시 규칙

로컬 샌드박스 안의 Git은 샌드박스를 만들 때 존재하는 경로에 대해 호스트별 무시 결정을 유지합니다. 이는 기본 작업 공간이 Git 저장소 루트에 있을 때 적용됩니다.

샌드박스는 호스트별 패턴이 아니라 무시된 경로의 스냅샷을 받습니다. 이러한 패턴은 나중에 만든 파일에는 적용되지 않지만, 무시된 디렉터리는 그 안에 추가된 파일에도 계속 적용됩니다. 추가 저장소와 저장소 루트보다 아래에 있는 기본 작업 공간은 이 스냅샷을 받지 않습니다. 저장소의 `.gitignore` 파일은 평소처럼 작동합니다.

Git 무시 규칙은 작업 공간의 파일에 대한 에이전트의 접근을 제한하지 않습니다.

## 커밋 서명

SSH 에이전트 전달은 기본적으로 활성화되어 있습니다. `SSH_AUTH_SOCK`이 설정되어 있으면 샌드박스는 호스트 SSH 에이전트를 샌드박스 안으로 전달하므로, 개인 키가 호스트를 벗어나지 않으면서 에이전트가 SSH 키로 커밋에 서명할 수 있습니다. 전달을 껐거나 고정된 SSH 에이전트 소켓을 사용한다면 [SSH 에이전트 구성](#configure-ssh-agent-forwarding)을 참고하세요.

1. 서명 키가 호스트 SSH 에이전트에 로드되어 있는지 확인합니다.

    ```console
    $ ssh-add ~/.ssh/id_ed25519
    $ ssh-add -L  # confirm the key appears
    ```

2. 샌드박스 안에서 SSH로 서명하도록 Git을 구성합니다. 호스트 경로는 샌드박스 안에 존재하지 않으므로 파일 경로 대신 전달된 키를 직접 사용합니다.

    ```console
    $ git config --global gpg.format ssh
    $ git config --global user.signingkey "key::$(ssh-add -L | head -n 1)"
    ```

3. 평소처럼 커밋에 서명합니다.

    ```console
    $ git commit -S -m "feat: my change"
    ```

이 구성을 기본 제공 에이전트에 자동으로 적용하려면 믹스인으로 패키징하세요. [도구 믹스인 빌드하기](../../sandboxes/kits/author/tool-mixins.md)와 [믹스인 추가하기](../use-kits.md#add-mixins)를 참고하세요.

문제 해결은 [샌드박스 커밋이 서명되지 않음](../troubleshooting.md#sandbox-commits-arent-signed)을 참고하세요.

## SSH 에이전트 전달 구성하기

SSH 에이전트 전달은 기본적으로 활성화되어 있습니다. v3 키트는 전달이 필요한 단계에 대해 [`ssh-agent@1`](https://docs.docker.com/sandboxes/kits/author/capabilities/#support-by-capability)도 요청해야 합니다. 이 요청이 없으면 v3 샌드박스에 에이전트 소켓이 전달되지 않습니다.

`SSH_AUTH_SOCK`이 설정되어 있으면 Docker Sandboxes는 각 샌드박스를 만들거나 시작하거나 참여하는 클라이언트의 값을 사용합니다. 해당 에이전트를 샌드박스 안으로 전달하고 그 안에 `SSH_AUTH_SOCK`을 설정합니다.

1Password SSH 에이전트처럼 에이전트가 고정된 소켓 경로를 노출한다면 모든 샌드박스에 그 경로를 구성합니다.

```console
$ sbx settings set ssh.agentSocketPath "$SSH_AUTH_SOCK"
```

기본값인 빈 [`ssh.agentSocketPath`](../configuration/settings.md#sshagentsocketpath)는 대신 각 클라이언트가 제공하는 에이전트를 사용합니다. 전달을 켜거나 끄려면 [`ssh.agentForwardingEnabled`](../configuration/settings.md#sshagentforwardingenabled)를 사용합니다.

전달이나 소켓 선택을 변경한 후에는 기존 샌드박스가 새 구성을 사용하도록 데몬을 다시 시작합니다.

```console
$ sbx daemon restart
```

개인 키는 호스트에 남아 있습니다. 샌드박스 안의 프로세스는 전달된 에이전트에 서명을 요청할 수 있지만 개인 키를 읽거나 복사할 수는 없습니다.

SSH를 통한 Git 작업과 SSH 기반 커밋 서명에 SSH 에이전트 전달을 사용하세요. 샌드박스에서 커밋 서명이 작동하려면 서명 키가 호스트 SSH 에이전트에 로드되어 있어야 합니다. 나가는 SSH 연결에는 여전히 샌드박스 네트워크 정책이 적용됩니다. 자세한 내용은 [커밋 서명](#commit-signing)을 참고하세요.
