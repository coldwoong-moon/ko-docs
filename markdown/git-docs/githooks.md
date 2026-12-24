<!-- 원문: https://git-scm.com/docs/githooks | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# githooks(5)

## 이름

githooks - Git에서 사용하는 훅

## 개요

$GIT_DIR/hooks/\* (또는 \`git config core.hooksPath\`/\*)

## 설명

훅은 훅 디렉터리에 두어 Git 실행의 특정 시점에 동작을 일으킬 수 있는 프로그램입니다. 실행 비트가 설정되지 않은 훅은 무시됩니다.

기본적으로 훅 디렉터리는 `$GIT_DIR/hooks`이지만 `core.hooksPath` 구성 변수로 변경할 수 있습니다([git-config(1)](git-config.md) 참고).

Git은 훅을 호출하기 전에 작업 디렉터리를 베어 저장소에서는 $GIT_DIR로, 베어가 아닌 저장소에서는 작업 트리의 루트로 변경합니다. 푸시 중에 트리거되는 훅(*pre-receive*, *update*, *post-receive*, *post-update*, *push-to-checkout*)은 예외로, 항상 $GIT_DIR에서 실행됩니다.

훅이 실행하는 Git 명령이 저장소를 올바르게 찾을 수 있도록 `GIT_DIR`, `GIT_WORK_TREE` 등의 환경 변수를 내보냅니다. 훅이 외부 저장소나 같은 저장소의 다른 작업 트리에서 Git 명령을 호출해야 한다면, 이 환경 변수들이 외부 위치에서의 Git 작업을 방해하지 않도록 지워야 합니다. 예를 들면 다음과 같습니다.

```text
local_desc=$(git describe)
foreign_desc=$(unset $(git rev-parse --local-env-vars); git -C ../foreign-repo describe)
```

훅은 환경, 명령줄 인수, 표준 입력을 통해 인수를 받을 수 있습니다. 자세한 내용은 아래의 각 훅에 대한 문서를 참고하세요.

`git init`은 구성에 따라 새 저장소에 훅을 복사할 수 있습니다. 자세한 내용은 [git-init(1)](git-init.md)의 "TEMPLATE DIRECTORY" 절을 참고하세요. 이 문서의 나머지 부분에서 "기본 훅"이라고 하면 Git과 함께 제공되는 기본 템플릿을 가리킵니다.

현재 지원되는 훅은 아래에서 설명합니다.

## 훅

### applypatch-msg

이 훅은 [git-am(1)](git-am.md)이 호출합니다. 매개변수 하나, 즉 제안된 커밋 로그 메시지를 담은 파일의 이름을 받습니다. 0이 아닌 상태로 종료하면 `git am`은 패치를 적용하기 전에 중단됩니다.

이 훅은 메시지 파일을 직접 편집할 수 있으며, 메시지를 프로젝트의 표준 형식으로 정규화하는 데 사용할 수 있습니다. 메시지 파일을 검사한 뒤 커밋을 거부하는 데 사용할 수도 있습니다.

기본 *applypatch-msg* 훅은 활성화된 경우 *commit-msg* 훅을 실행합니다(후자가 활성화되어 있을 때).

### pre-applypatch

이 훅은 [git-am(1)](git-am.md)이 호출합니다. 매개변수를 받지 않으며, 패치가 적용된 후 커밋이 만들어지기 전에 호출됩니다.

0이 아닌 상태로 종료하면 패치를 적용한 뒤 작업 트리가 커밋되지 않습니다.

현재 작업 트리를 검사하여 특정 테스트를 통과하지 못하면 커밋을 거부하는 데 사용할 수 있습니다.

기본 *pre-applypatch* 훅은 활성화된 경우 *pre-commit* 훅을 실행합니다(후자가 활성화되어 있을 때).

### post-applypatch

이 훅은 [git-am(1)](git-am.md)이 호출합니다. 매개변수를 받지 않으며, 패치가 적용되고 커밋이 만들어진 후에 호출됩니다.

이 훅은 주로 알림을 위한 것이며 `git am`의 결과에 영향을 줄 수 없습니다.

### pre-commit

이 훅은 [git-commit(1)](git-commit.md)이 호출하며, `--no-verify` 옵션으로 건너뛸 수 있습니다. 매개변수를 받지 않으며, 제안된 커밋 로그 메시지를 얻고 커밋을 만들기 전에 호출됩니다. 이 스크립트가 0이 아닌 상태로 종료하면 `git commit` 명령은 커밋을 만들기 전에 중단됩니다.

명령이 커밋 메시지를 수정하기 위한 편집기를 띄우지 않는 경우, 모든 `git commit` 훅은 환경 변수 `GIT_EDITOR=:`가 설정된 상태로 호출됩니다.

기본 *pre-commit* 훅은 활성화된 경우 ASCII가 아닌 파일 이름과 줄 끝 공백이 있는 줄이 도입되는 것을 막습니다. `hooks.allownonascii` 구성 옵션을 `true`로 설정하면 비ASCII 검사를 끌 수 있습니다.

### pre-merge-commit

이 훅은 [git-merge(1)](git-merge.md)가 호출하며, `--no-verify` 옵션으로 건너뛸 수 있습니다. 매개변수를 받지 않으며, 병합이 성공적으로 수행된 후 커밋을 만들기 위해 제안된 커밋 로그 메시지를 얻기 전에 호출됩니다. 이 스크립트가 0이 아닌 상태로 종료하면 `git merge` 명령은 커밋을 만들기 전에 중단됩니다.

기본 *pre-merge-commit* 훅은 활성화된 경우 *pre-commit* 훅을 실행합니다(후자가 활성화되어 있을 때).

명령이 커밋 메시지를 수정하기 위한 편집기를 띄우지 않는 경우, 이 훅은 환경 변수 `GIT_EDITOR=:`가 설정된 상태로 호출됩니다.

병합을 자동으로 수행할 수 없으면 충돌을 해결하고 그 결과를 따로 커밋해야 합니다([git-merge(1)](git-merge.md) 참고). 그 시점에는 이 훅이 실행되지 않지만, *pre-commit* 훅은 활성화되어 있으면 실행됩니다.

### prepare-commit-msg

이 훅은 [git-commit(1)](git-commit.md)이 기본 로그 메시지를 준비한 직후, 편집기가 시작되기 전에 호출합니다.

매개변수를 1개에서 3개까지 받습니다. 첫 번째는 커밋 로그 메시지를 담은 파일의 이름입니다. 두 번째는 커밋 메시지의 출처이며 다음 중 하나일 수 있습니다. `message`(`-m` 또는 `-F` 옵션이 지정된 경우), `template`(`-t` 옵션이 지정되었거나 구성 옵션 `commit.template`이 설정된 경우), `merge`(커밋이 병합이거나 `.git/MERGE_MSG` 파일이 있는 경우), `squash`(`.git/SQUASH_MSG` 파일이 있는 경우), 또는 커밋 객체 이름이 뒤따르는 `commit`(`-c`, `-C` 또는 `--amend` 옵션이 지정된 경우).

종료 상태가 0이 아니면 `git commit`은 중단됩니다.

이 훅의 목적은 메시지 파일을 직접 편집하는 것이며, `--no-verify` 옵션으로 억제되지 않습니다. 0이 아닌 종료는 훅의 실패를 뜻하며 커밋을 중단합니다. pre-commit 훅의 대체물로 사용하면 안 됩니다.

Git과 함께 제공되는 예제 `prepare-commit-msg` 훅은 커밋 템플릿의 주석 부분에 있는 도움말 메시지를 제거합니다.

### commit-msg

이 훅은 [git-commit(1)](git-commit.md)과 [git-merge(1)](git-merge.md)가 호출하며, `--no-verify` 옵션으로 건너뛸 수 있습니다. 매개변수 하나, 즉 제안된 커밋 로그 메시지를 담은 파일의 이름을 받습니다. 0이 아닌 상태로 종료하면 명령이 중단됩니다.

이 훅은 메시지 파일을 직접 편집할 수 있으며, 메시지를 프로젝트의 표준 형식으로 정규화하는 데 사용할 수 있습니다. 메시지 파일을 검사한 뒤 커밋을 거부하는 데 사용할 수도 있습니다.

기본 *commit-msg* 훅은 활성화된 경우 중복된 `Signed-off-by` 트레일러를 감지하고, 발견되면 커밋을 중단합니다.

### post-commit

이 훅은 [git-commit(1)](git-commit.md)이 호출합니다. 매개변수를 받지 않으며, 커밋이 만들어진 후에 호출됩니다.

이 훅은 주로 알림을 위한 것이며 `git commit`의 결과에 영향을 줄 수 없습니다.

### pre-rebase

이 훅은 [git-rebase(1)](git-rebase.md)가 호출하며, 브랜치가 리베이스되는 것을 막는 데 사용할 수 있습니다. 이 훅은 매개변수 1개 또는 2개와 함께 호출될 수 있습니다. 첫 번째 매개변수는 커밋 시리즈가 갈라져 나온 업스트림입니다. 두 번째 매개변수는 리베이스되는 브랜치이며, 현재 브랜치를 리베이스할 때는 설정되지 않습니다.

### post-checkout

이 훅은 [git-checkout(1)](git-checkout.md)이나 [git-switch(1)](git-switch.md)를 실행하여 워크트리를 업데이트한 후에 호출됩니다. 훅에는 세 개의 매개변수가 전달됩니다. 이전 HEAD의 참조, 새 HEAD의 참조(변경되었을 수도 있고 아닐 수도 있음), 그리고 체크아웃이 브랜치 체크아웃(브랜치 변경, flag=1)이었는지 파일 체크아웃(인덱스에서 파일을 가져옴, flag=0)이었는지를 나타내는 플래그입니다. 훅의 종료 상태가 이 두 명령의 종료 상태가 된다는 점을 제외하면, 이 훅은 `git switch`나 `git checkout`의 결과에 영향을 줄 수 없습니다.

`--no-checkout`(`-n`) 옵션을 사용하지 않는 한 [git-clone(1)](git-clone.md) 후에도 실행됩니다. 훅에 전달되는 첫 번째 매개변수는 null-ref이고, 두 번째는 새 HEAD의 참조이며, 플래그는 항상 1입니다. `--no-checkout`을 사용하지 않는 한 `git worktree add`도 마찬가지입니다.

이 훅은 저장소 유효성 검사를 수행하거나, 이전 HEAD와 다를 경우 차이를 자동으로 표시하거나, 작업 디렉터리 메타데이터 속성을 설정하는 데 사용할 수 있습니다.

### post-merge

이 훅은 [git-merge(1)](git-merge.md)가 호출하며, 로컬 저장소에서 `git pull`을 수행할 때 이런 일이 일어납니다. 이 훅은 매개변수 하나, 즉 수행 중인 병합이 스쿼시 병합이었는지 나타내는 상태 플래그를 받습니다. 이 훅은 `git merge`의 결과에 영향을 줄 수 없으며, 충돌로 병합이 실패한 경우에는 실행되지 않습니다.

이 훅은 대응하는 pre-commit 훅과 함께 사용하여 작업 트리에 연관된 모든 형태의 메타데이터(예: 권한/소유권, ACLS 등)를 저장하고 복원하는 데 사용할 수 있습니다. 방법의 예는 contrib/hooks/setgitperms.perl을 참고하세요.

### pre-push

이 훅은 [git-push(1)](git-push.md)가 호출하며, 푸시가 일어나는 것을 막는 데 사용할 수 있습니다. 이 훅은 대상 원격 저장소의 이름과 위치를 제공하는 두 개의 매개변수와 함께 호출됩니다. 이름 있는 원격 저장소를 사용하지 않는 경우에는 두 값이 같습니다.

푸시할 내용에 관한 정보는 훅의 표준 입력으로 다음 형식의 줄로 제공됩니다.

```text
<local-ref> SP <local-object-name> SP <remote-ref> SP <remote-object-name> LF
```

예를 들어 `git push origin master:foreign` 명령을 실행하면 훅은 다음과 같은 줄을 받습니다.

```text
refs/heads/master 67890 refs/heads/foreign 12345
```

다만 실제로는 전체 객체 이름이 제공됩니다. 외부 참조가 아직 존재하지 않으면 `<remote-object-name>`은 모두 0인 객체 이름이 됩니다. 참조를 삭제하는 경우 `<local-ref>`는 (`delete`)로 제공되고 `<local-object-name>`은 모두 0인 객체 이름이 됩니다. 로컬 커밋을 확장될 수 있는 이름이 아닌 것(예: `HEAD~`나 객체 이름)으로 지정한 경우에는 원래 주어진 그대로 제공됩니다.

이 훅이 0이 아닌 상태로 종료하면 `git push`는 아무것도 푸시하지 않고 중단됩니다. 푸시가 거부된 이유에 관한 정보는 표준 오류에 써서 사용자에게 보낼 수 있습니다.

### pre-receive

이 훅은 [git-receive-pack(1)](git-receive-pack.md)이 `git push`에 반응하여 저장소의 참조를 업데이트할 때 호출합니다. 원격 저장소에서 참조 업데이트를 시작하기 직전에 pre-receive 훅이 호출됩니다. 훅의 종료 상태가 업데이트의 성공 또는 실패를 결정합니다.

이 훅은 수신 작업마다 한 번 실행됩니다. 인수를 받지 않지만, 업데이트할 각 참조에 대해 표준 입력으로 다음 형식의 줄을 받습니다.

```text
<old-oid> SP <new-oid> SP <ref-name> LF
```

여기서 `<old-oid>`는 참조에 저장된 이전 객체 이름, `<new-oid>`는 참조에 저장할 새 객체 이름, `<ref-name>`은 참조의 전체 이름입니다. 새 참조를 만드는 경우 `<old-oid>`는 모두 0인 객체 이름입니다.

훅이 0이 아닌 상태로 종료하면 어떤 참조도 업데이트되지 않습니다. 훅이 0으로 종료하더라도 개별 참조의 업데이트는 여전히 [*update*](#update) 훅이 막을 수 있습니다.

표준 출력과 표준 오류 출력은 모두 상대편의 `git send-pack`으로 전달되므로, 사용자에게 보낼 메시지를 그냥 `echo`하면 됩니다.

`git push --push-option=..`. 명령줄에 지정된 푸시 옵션의 개수는 환경 변수 `GIT_PUSH_OPTION_COUNT`에서 읽을 수 있고, 옵션 자체는 `GIT_PUSH_OPTION_0`, `GIT_PUSH_OPTION_1`,… 에 있습니다. 푸시 옵션 단계를 사용하지 않기로 협상된 경우 이 환경 변수들은 설정되지 않습니다. 클라이언트가 푸시 옵션을 사용하기로 선택했지만 아무것도 전송하지 않으면 개수 변수는 0으로 설정됩니다(`GIT_PUSH_OPTION_COUNT=0`).

몇 가지 주의 사항은 [git-receive-pack(1)](git-receive-pack.md)의 "Quarantine Environment" 절을 참고하세요.

### update

이 훅은 [git-receive-pack(1)](git-receive-pack.md)이 `git push`에 반응하여 저장소의 참조를 업데이트할 때 호출합니다. 원격 저장소에서 참조를 업데이트하기 직전에 update 훅이 호출됩니다. 훅의 종료 상태가 참조 업데이트의 성공 또는 실패를 결정합니다.

이 훅은 업데이트할 참조마다 한 번 실행되며, 다음 세 개의 매개변수를 받습니다.

- 업데이트되는 참조의 이름
- 참조에 저장된 이전 객체 이름
- 참조에 저장할 새 객체 이름

update 훅이 0으로 종료하면 참조 업데이트가 허용됩니다. 0이 아닌 상태로 종료하면 `git receive-pack`이 그 참조를 업데이트하지 못합니다.

이 훅은 객체 이름이 이전 객체 이름이 가리키는 커밋 객체의 자손인 커밋 객체인지 확인하여 특정 참조의 *강제* 업데이트를 막는 데 사용할 수 있습니다. 즉, "fast-forward만 허용" 정책을 강제할 수 있습니다.

old..new 상태를 기록하는 데 사용할 수도 있습니다. 그러나 이 훅은 브랜치 전체 집합을 알지 못하므로, 단순하게 사용하면 참조마다 이메일을 하나씩 보내게 됩니다. 그런 용도에는 [*post-receive*](#post-receive) 훅이 더 적합합니다.

사용자의 접근을 네트워크를 통한 git 명령으로만 제한하는 환경에서는, 이 훅을 사용하여 파일 시스템 소유권과 그룹 구성원 자격에 의존하지 않고 접근 제어를 구현할 수 있습니다. 로그인 셸을 사용하여 사용자의 접근을 git 명령으로만 제한하는 방법은 [git-shell(1)](git-shell.md)을 참고하세요.

표준 출력과 표준 오류 출력은 모두 상대편의 `git send-pack`으로 전달되므로, 사용자에게 보낼 메시지를 그냥 `echo`하면 됩니다.

기본 *update* 훅은 활성화되어 있고 `hooks.allowunannotated` 구성 옵션이 설정되지 않았거나 false로 설정된 경우, 주석이 없는 태그가 푸시되는 것을 막습니다.

### proc-receive

이 훅은 [git-receive-pack(1)](git-receive-pack.md)이 호출합니다. 서버가 다중 값 구성 변수 `receive.procReceiveRefs`를 설정했고, *receive-pack*으로 보낸 명령에 일치하는 참조 이름이 있으면, 그 명령들은 내부 `execute_commands`() 함수 대신 이 훅이 실행합니다. 이 훅은 관련 참조를 업데이트하고 그 결과를 *receive-pack*에 보고할 책임이 있습니다.

이 훅은 수신 작업마다 한 번 실행됩니다. 인수를 받지 않지만, pkt-line 형식 프로토콜을 사용하여 *receive-pack*과 통신하면서 명령과 푸시 옵션을 읽고 결과를 보냅니다. 다음 프로토콜 예에서 문자 *S*는 *receive-pack*을, 문자 *H*는 이 훅을 나타냅니다.

```text
# Version and features negotiation.
S: PKT-LINE(version=1\0push-options atomic...)
S: flush-pkt
H: PKT-LINE(version=1\0push-options...)
H: flush-pkt
```

```text
# Send commands from server to the hook.
S: PKT-LINE(<old-oid> <new-oid> <ref>)
S: ... ...
S: flush-pkt
# Send push-options only if the 'push-options' feature is enabled.
S: PKT-LINE(push-option)
S: ... ...
S: flush-pkt
```

```text
# Receive results from the hook.
# OK, run this command successfully.
H: PKT-LINE(ok <ref>)
# NO, I reject it.
H: PKT-LINE(ng <ref> <reason>)
# Fall through, let 'receive-pack' execute it.
H: PKT-LINE(ok <ref>)
H: PKT-LINE(option fall-through)
# OK, but has an alternate reference.  The alternate reference name
# and other status can be given in option directives.
H: PKT-LINE(ok <ref>)
H: PKT-LINE(option refname <refname>)
H: PKT-LINE(option old-oid <old-oid>)
H: PKT-LINE(option new-oid <new-oid>)
H: PKT-LINE(option forced-update)
H: ... ...
H: flush-pkt
```

*proc-receive* 훅에 대한 각 명령은 의사 참조를 가리킬 수 있으며 old-oid는 항상 zero-old입니다. 반면 *proc-receive* 훅은 대체 참조를 업데이트할 수 있고, 그 대체 참조는 0이 아닌 old-oid로 이미 존재할 수 있습니다. 이런 경우 이 훅은 "option" 지시자를 사용하여, 앞에 나온 "ok" 지시자가 지정한 참조의 확장 어트리뷰트를 보고합니다.

이 훅의 명령 보고는 입력과 순서가 같아야 합니다. *proc-receive* 훅의 종료 상태는 원자적 푸시를 사용하지 않는 한 훅에 전송된 명령 그룹의 성공 또는 실패만 결정합니다.

### post-receive

이 훅은 [git-receive-pack(1)](git-receive-pack.md)이 `git push`에 반응하여 저장소의 참조를 업데이트할 때 호출합니다. 이 훅은 제안된 모든 참조 업데이트가 처리되고 그 결과로 참조가 하나 이상 업데이트된 경우 원격 저장소에서 한 번 실행됩니다.

이 훅은 인수를 받지 않습니다. 성공적으로 업데이트된 각 참조에 대해 [*pre-receive*](#pre-receive) 훅과 같은 형식의 줄을 표준 입력으로 하나씩 받습니다.

이 훅은 실제 작업이 끝난 후에 호출되므로 `git receive-pack`의 결과에 영향을 주지 않습니다.

이 훅은 모든 참조의 이름뿐 아니라 이전 값과 새 값도 받는다는 점에서 [*post-update*](#post-update) 훅을 대체합니다.

표준 출력과 표준 오류 출력은 모두 상대편의 `git send-pack`으로 전달되므로, 사용자에게 보낼 메시지를 그냥 `echo`하면 됩니다.

기본 *post-receive* 훅은 비어 있지만, Git 배포판의 `contrib/hooks` 디렉터리에 커밋 이메일 전송을 구현한 예제 스크립트 `post-receive-email`이 제공됩니다.

`git push --push-option=..`. 명령줄에 지정된 푸시 옵션의 개수는 환경 변수 `GIT_PUSH_OPTION_COUNT`에서 읽을 수 있고, 옵션 자체는 `GIT_PUSH_OPTION_0`, `GIT_PUSH_OPTION_1`,… 에 있습니다. 푸시 옵션 단계를 사용하지 않기로 협상된 경우 이 환경 변수들은 설정되지 않습니다. 클라이언트가 푸시 옵션을 사용하기로 선택했지만 아무것도 전송하지 않으면 개수 변수는 0으로 설정됩니다(`GIT_PUSH_OPTION_COUNT=0`).

자세한 내용은 [git-receive-pack(1)](git-receive-pack.md)의 "post-receive" 절을 참고하세요.

### post-update

이 훅은 [git-receive-pack(1)](git-receive-pack.md)이 `git push`에 반응하여 저장소의 참조를 업데이트할 때 호출합니다. 모든 참조가 업데이트된 후 원격 저장소에서 한 번 실행됩니다.

가변 개수의 매개변수를 받으며, 각각은 실제로 업데이트된 참조의 이름입니다.

이 훅은 주로 알림을 위한 것이며 `git receive-pack`의 결과에 영향을 줄 수 없습니다.

*post-update* 훅은 푸시된 헤드가 무엇인지 알 수 있지만 원래 값과 업데이트된 값이 무엇인지는 알지 못하므로, old..new를 기록하기에는 적합하지 않습니다. [*post-receive*](#post-receive) 훅은 참조의 원래 값과 업데이트된 값을 모두 받습니다. 이 값들이 필요하다면 대신 그 훅을 고려해 보세요.

활성화된 경우 기본 *post-update* 훅은 `git update-server-info`를 실행하여 덤(dumb) 전송(예: HTTP)이 사용하는 정보를 최신 상태로 유지합니다. HTTP를 통해 접근할 수 있는 Git 저장소를 게시하는 경우에는 이 훅을 활성화하는 것이 좋습니다.

표준 출력과 표준 오류 출력은 모두 상대편의 `git send-pack`으로 전달되므로, 사용자에게 보낼 메시지를 그냥 `echo`하면 됩니다.

### reference-transaction

이 훅은 참조 업데이트를 수행하는 모든 Git 명령이 호출합니다. 참조 트랜잭션이 준비 중(preparing), 준비됨(prepared), 커밋됨(committed), 중단됨(aborted) 상태가 될 때마다 실행되므로 여러 번 호출될 수 있습니다. 이 훅은 심볼릭 참조 업데이트도 지원합니다.

이 훅은 정확히 하나의 인수를 받으며, 이는 해당 참조 트랜잭션의 현재 상태입니다.

- "preparing": 모든 참조 업데이트가 트랜잭션의 대기열에 들어갔지만 참조가 아직 디스크에서 잠기지 않았습니다.
- "prepared": 모든 참조 업데이트가 트랜잭션의 대기열에 들어갔고 참조가 디스크에서 잠겼습니다.
- "committed": 참조 트랜잭션이 커밋되었고 이제 모든 참조가 각각의 새 값을 갖습니다.
- "aborted": 참조 트랜잭션이 중단되었고, 변경은 수행되지 않았으며, 잠금이 해제되었습니다.

트랜잭션에 추가된 각 참조 업데이트에 대해 훅은 표준 입력으로 다음 형식의 줄을 받습니다.

```text
<old-value> SP <new-value> SP <ref-name> LF
```

여기서 `<old-value>`는 참조 트랜잭션에 전달된 이전 객체 이름, `<new-value>`는 참조에 저장할 새 객체 이름, `<ref-name>`은 참조의 전체 이름입니다. 현재 값과 관계없이 참조를 강제로 업데이트하거나 참조를 새로 만드는 경우 `<old-value>`는 모두 0인 객체 이름입니다. 이 두 경우를 구분하려면 `git rev-parse`로 `<ref-name>`의 현재 값을 확인하면 됩니다. "preparing" 상태에서는 심볼릭 참조가 해석되지 않습니다. 즉, `<ref-name>`은 심볼릭 참조가 가리키는 객체가 아니라 심볼릭 참조 자체를 나타냅니다.

심볼릭 참조 업데이트의 경우 &lt;old_value&gt;와 `<new-value>` 필드는 객체 대신 참조를 나타낼 수 있습니다. 참조는 `ref:<ref-target>`처럼 *ref:* 접두사로 표시됩니다.

훅의 종료 상태는 "preparing"과 "prepared" 상태를 제외한 모든 상태에서 무시됩니다. 이 두 상태에서 종료 상태가 0이 아니면 트랜잭션이 중단됩니다. 그 경우 "aborted" 상태로는 훅이 호출되지 않습니다.

### receive-report

이 훅은 [git-receive-pack(1)](git-receive-pack.md)이 `git push`에 반응하여 저장소의 참조를 업데이트할 때 호출합니다. 모든 참조가 업데이트되고 수락된 모든 참조 변경이 저장소에 적용된 후, pkt-line으로 인코딩된 상태 보고를 클라이언트에 돌려보내기 전에 저장소에서 한 번 실행됩니다.

이 훅은 pkt-line으로 인코딩된 전체 상태 보고를 표준 입력으로 받습니다. 구조에 대한 자세한 내용은 [gitprotocol-pack(5)](gitprotocol-pack.md)을 참고하세요. 훅의 표준 출력은 클라이언트에 전송되는 보고를 완전히 대체합니다. 훅은 받은 것과 같은 형식의 유효한 pkt-line 인코딩 보고를 써야 합니다. 클라이언트에 데이터를 보내기 전에 `receive-pack`이 훅의 표준 출력을 모두 버퍼링하므로, 클라이언트가 무언가를 받기 전에 훅의 종료 상태를 알 수 있습니다.

이 훅이 푸시 결과에 영향을 줄 수 있는 방법은 세 가지입니다.

- 푸시를 거부하려면 unpack 상태를 `ok`에서 필요한 오류 메시지로 수정합니다. `git-push`는 실패하지만, 수정하지 않는 한 개별 참조에는 여전히 성공 메시지가 표시될 수 있습니다.
- `receive-pack`을 유지하면서 개별 참조 업데이트를 거부하려면, 출력에서 해당하는 `ok <refname>` 줄을 `ng <refname>[ <reason>]` 줄로 다시 쓰고 상태 0으로 종료합니다. 그러면 클라이언트는 그 특정 참조를 거부된 것으로 표시하고 `ok`인 참조는 성공한 것으로 취급합니다. 참조가 하나라도 `ng`이면 푸시 전체가 실패한 것으로 간주되며, `git push`는 클라이언트 쪽에서 0이 아닌 상태로 종료합니다.
- 푸시 전체를 무조건 중단하려면 0이 아닌 상태로 종료합니다. 이 경우 훅의 표준 출력은 버려지고, `receive-pack`은 모든 참조를 *receive-report hook failed* 오류로 거부되도록 수정합니다.

표준 오류에 쓴 모든 출력은 훅의 종료 상태와 관계없이 사이드밴드 채널을 통해 클라이언트로 전달되며, *git-push(1)*를 사용하는 클라이언트에서 `remote:` 줄로 나타납니다. 표준 오류에 쓰는 것만으로는 푸시 결과에 영향을 주지 않습니다.

이 훅이 실행될 때는 모든 참조 업데이트가 이미 저장소에 적용된 상태라는 점에 유의하세요. 0이 아닌 종료도, 참조를 `ng`로 다시 쓰는 것도 서버 쪽에서 이미 커밋된 참조 변경을 롤백하지 않습니다. 이 훅은 클라이언트가 푸시를 실패한 것으로 인식하게 할 수는 있지만 서버 쪽 업데이트를 되돌릴 수는 없습니다.

이는 참조를 `ng`로 보고하면 서버가 실제로 업데이트를 적용했는데도 클라이언트는 업데이트가 일어나지 않았다고 믿게 된다는 뜻입니다. 클라이언트는 원격 추적 참조를 이전 값으로 그대로 두며, 나중에 `git fetch`를 실행하면 푸시가 거부되었다고 보고한 바로 그 업데이트가 드러날 수 있습니다. Git도 서버도 이를 조정할 수 없으며, 사용자가 다시 페치해야만 알 수 있습니다.

따라서 이 훅은 거부된 업데이트를 어떤 읽는 쪽에서도 관찰할 수 없음을 보장할 수 있는 서버에만 적합합니다. 예를 들어 커밋된 트랜잭션이 게시되지 않고 버려지는 후보 상태를 만드는 경우입니다. 커밋된 참조 업데이트가 즉시 보이는 저장소에서 이 훅으로 푸시를 거부하면, 푸시한 사람은 서버와 일치하지 않는 상태를 보게 됩니다.

### push-to-checkout

이 훅은 [git-receive-pack(1)](git-receive-pack.md)이 `git push`에 반응하여 저장소의 참조를 업데이트할 때, 푸시가 현재 체크아웃된 브랜치를 업데이트하려고 하고 `receive.denyCurrentBranch` 구성 변수가 `updateInstead`로 설정된 경우 호출합니다. 원격 저장소의 작업 트리와 인덱스가 현재 체크아웃된 커밋과 조금이라도 다르면 이런 푸시는 기본적으로 거부됩니다. 작업 트리와 인덱스가 모두 현재 커밋과 일치하면 새로 푸시된 브랜치 끝과 일치하도록 업데이트됩니다. 이 훅은 이 기본 동작을 재정의하는 데 사용합니다.

이 훅은 현재 브랜치의 끝이 업데이트될 커밋을 받습니다. 푸시를 거부하려면 0이 아닌 상태로 종료할 수 있습니다(이 경우 인덱스나 작업 트리를 수정하면 안 됨). 또는 현재 브랜치의 끝이 새 커밋으로 업데이트될 때 작업 트리와 인덱스가 원하는 상태가 되도록 필요한 변경을 수행하고 상태 0으로 종료할 수 있습니다.

예를 들어 훅은 `git push`로 역방향 실행되는 `git fetch`를 흉내 내기 위해 단순히 `git read-tree -u -m HEAD` "$1"을 실행할 수 있습니다. 두 트리 형식의 `git read-tree -u -m`은, 브랜치 간 차이와 간섭하지 않는 작업 트리의 로컬 변경 사항을 유지하면서 브랜치를 전환하는 `git switch`나 `git checkout`과 본질적으로 같기 때문입니다.

### pre-auto-gc

이 훅은 `git gc --auto`가 호출합니다([git-gc(1)](git-gc.md) 참고). 매개변수를 받지 않으며, 이 스크립트가 0이 아닌 상태로 종료하면 `git gc --auto`가 중단됩니다.

### post-rewrite

이 훅은 커밋을 다시 쓰는 명령이 호출합니다(`--amend`와 함께 호출된 [git-commit(1)](git-commit.md)과 [git-rebase(1)](git-rebase.md). 그러나 [git-fast-import(1)](git-fast-import.md)나 [git-filter-repo](https://github.com/newren/git-filter-repo) 같은 전체 기록 (다시) 쓰기 도구는 보통 이 훅을 호출하지 않습니다!). 첫 번째 인수는 이 훅을 호출한 명령을 나타내며, 현재는 `amend`나 `rebase` 중 하나입니다. 앞으로 명령에 따라 달라지는 인수가 추가로 전달될 수 있습니다.

이 훅은 다시 쓴 커밋의 목록을 표준 입력으로 다음 형식으로 받습니다.

```text
<old-object-name> SP <new-object-name> [ SP <extra-info> ] LF
```

*extra-info* 역시 명령에 따라 달라집니다. 비어 있으면 앞의 SP도 생략됩니다. 현재 *extra-info*를 전달하는 명령은 없습니다.

이 훅은 항상 자동 노트 복사([git-config(1)](git-config.md)의 "notes.rewrite.&lt;command&gt;" 참고)가 일어난 후에 실행되므로 이 노트에 접근할 수 있습니다.

명령별로 다음 설명이 적용됩니다.

rebase

:   *squash*와 *fixup* 작업의 경우, 스쿼시된 모든 커밋이 스쿼시 결과 커밋으로 다시 쓰인 것으로 나열됩니다. 즉, 같은 *new-object-name*을 공유하는 줄이 여러 개 있게 됩니다.

    커밋은 rebase가 처리한 순서대로 나열되는 것이 보장됩니다.

### sendemail-validate

이 훅은 [git-send-email(1)](git-send-email.md)이 호출합니다.

다음 명령줄 인수를 받습니다. 1. 보낼 이메일의 내용을 담은 파일의 이름. 2. 이메일의 SMTP 헤더를 담은 파일의 이름.

SMTP 헤더는 사용자의 메일 전송 에이전트(MTA)에 전달되는 것과 정확히 같은 방식으로 전달됩니다. 사실상 사용자의 MTA에 전달되는 이메일은 $2의 내용 뒤에 $1의 내용이 이어진 것입니다.

자주 쓰이는 몇 가지 헤더의 예는 아래와 같습니다. 대소문자와 여러 줄 탭 구조에 주목하세요.

```text
From: Example <from@example.com>
To: to@example.com
Cc: cc@example.com,
 A <author@example.com>,
 One <one@example.com>,
 two@example.com
Subject: PATCH-STRING
```

0이 아닌 상태로 종료하면 `git send-email`은 이메일을 보내기 전에 중단됩니다.

훅을 실행할 때 다음 환경 변수가 설정됩니다.

`GIT_SENDEMAIL_FILE_COUNTER`

:   보낼 이메일을 담은 파일마다(FIFO 제외) 1씩 증가하는, 1부터 시작하는 카운터입니다. 이 카운터는 패치 시리즈 카운터 방식을 따르지 않습니다. 항상 1에서 시작하여 GIT_SENDEMAIL_FILE_TOTAL에서 끝납니다.

`GIT_SENDEMAIL_FILE_TOTAL`

:   보낼 파일의 총 개수입니다(FIFO 제외). 이 카운터는 패치 시리즈 카운터 방식을 따르지 않습니다. 커버 레터가 있든 없든 항상 보내는 파일의 수와 같습니다.

이 변수들은 예를 들어 패치 시리즈를 검증하는 데 사용할 수 있습니다.

Git과 함께 제공되는 예제 `sendemail-validate` 훅은 보내는 모든 패치(커버 레터 제외)를 업스트림 저장소의 기본 브랜치 위에 충돌 없이 적용할 수 있는지 검사합니다. 주어진 시리즈의 모든 패치가 적용된 후 수행할 추가 검증 단계를 위한 자리 표시자도 몇 개 남겨 두었습니다.

### fsmonitor-watchman

이 훅은 사용할 훅의 버전에 따라 구성 옵션 `core.fsmonitor`가 `.git/hooks/fsmonitor-watchman` 또는 `.git/hooks/fsmonitor-watchmanv2`로 설정되어 있을 때 호출됩니다.

버전 1은 두 개의 인수, 즉 버전(1)과 1970년 1월 1일 자정부터 경과한 나노초 단위 시간을 받습니다.

버전 2는 두 개의 인수, 즉 버전(2)과 그 토큰 이후의 변경 사항을 식별하는 데 사용하는 토큰을 받습니다. watchman의 경우 이는 clock id입니다. 이 버전은 파일 목록에 앞서 새 토큰과 그 뒤의 NUL을 표준 출력에 출력해야 합니다.

이 훅은 요청된 시각 이후 변경되었을 수 있는 작업 디렉터리의 모든 파일 목록을 표준 출력에 출력해야 합니다. 잠재적인 변경을 놓치지 않도록 로직은 포괄적이어야 합니다. 경로는 작업 디렉터리의 루트를 기준으로 한 상대 경로여야 하며 하나의 NUL로 구분해야 합니다.

실제로 변경되지 않은 파일이 포함되어도 괜찮습니다. 새로 만들어지거나 삭제된 파일을 포함하여 모든 변경 사항을 포함해야 합니다. 파일 이름이 변경된 경우 이전 이름과 새 이름을 모두 포함해야 합니다.

Git은 주어진 경로 이름을 바탕으로 변경 여부를 검사할 파일과 추적되지 않는 파일을 검사할 디렉터리를 제한합니다.

"모든 파일이 변경되었다"고 git에 알리는 최적화된 방법은 파일 이름 `/`를 반환하는 것입니다.

종료 상태는 git이 훅의 데이터를 사용하여 검색을 제한할지 결정합니다. 오류가 발생하면 모든 파일과 폴더를 확인하는 방식으로 돌아갑니다.

### p4-changelist

이 훅은 `git-p4 submit`이 호출합니다.

`p4-changelist` 훅은 사용자가 변경 목록 메시지를 편집한 뒤 실행됩니다. `--no-verify` 옵션으로 건너뛸 수 있습니다. 제안된 변경 목록 텍스트가 담긴 파일의 이름을 매개변수로 하나 받습니다. 0이 아닌 상태로 종료하면 명령이 중단됩니다.

이 훅은 변경 목록 파일을 편집할 수 있으며, 텍스트를 프로젝트의 표준 형식으로 정규화하는 데 사용할 수 있습니다. 메시지 파일을 검사한 뒤 제출을 거부하는 데에도 사용할 수 있습니다.

자세한 내용은 `git-p4 submit --help`를 실행하세요.

### p4-prepare-changelist

이 훅은 `git-p4 submit`이 호출합니다.

`p4-prepare-changelist` 훅은 기본 변경 목록 메시지를 준비한 직후, 편집기를 시작하기 전에 실행됩니다. 변경 목록 텍스트가 담긴 파일의 이름을 매개변수로 하나 받습니다. 스크립트가 0이 아닌 상태로 종료하면 과정이 중단됩니다.

이 훅의 목적은 메시지 파일을 제자리에서 편집하는 것이며, `--no-verify` 옵션으로 억제되지 않습니다. 이 훅은 `--prepare-p4-only`가 설정된 경우에도 호출됩니다.

자세한 내용은 `git-p4 submit --help`를 실행하세요.

### p4-post-changelist

이 훅은 `git-p4 submit`이 호출합니다.

`p4-post-changelist` 훅은 P4에서 제출이 성공적으로 이루어진 뒤 호출됩니다. 매개변수를 받지 않으며, 주로 알림을 위한 것으로 git p4 submit 동작의 결과에 영향을 줄 수 없습니다.

자세한 내용은 `git-p4 submit --help`를 실행하세요.

### p4-pre-submit

이 훅은 `git-p4 submit`이 호출합니다. 매개변수를 받지 않으며 표준 입력으로도 아무것도 받지 않습니다. 이 스크립트가 0이 아닌 상태로 종료하면 `git-p4 submit`이 시작되지 않습니다. `--no-verify` 명령줄 옵션으로 건너뛸 수 있습니다. 자세한 내용은 `git-p4 submit --help`를 실행하세요.

### post-index-change

이 훅은 read-cache.c의 do_write_locked_index에서 인덱스가 기록될 때 호출됩니다.

훅에 전달되는 첫 번째 매개변수는 작업 디렉터리가 업데이트되었는지를 나타냅니다. "1"은 작업 디렉터리가 업데이트되었음을, "0"은 업데이트되지 않았음을 뜻합니다.

훅에 전달되는 두 번째 매개변수는 인덱스가 업데이트되어 skip-worktree 비트가 변경되었을 수 있는지를 나타냅니다. "1"은 skip-worktree 비트가 업데이트되었을 수 있음을, "0"은 그렇지 않음을 뜻합니다.

훅이 실행될 때 "1"로 설정되는 매개변수는 하나뿐이어야 합니다. 훅이 "1", "1"을 전달받아 실행되는 일은 없어야 합니다.

## 함께 보기

[git-hook(1)](git-hook.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
