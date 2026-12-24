<!-- 원문: https://git-scm.com/docs/git-hook | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-hook(1)

## 이름

git-hook - Git 훅 실행하기

## 개요

```text
git hook run [--allow-unknown-hook-name] [--ignore-missing] [--to-stdin=<path>] [(-j|--jobs) <n>]
        <hook-name> [-- <hook-args>]
git hook list [--allow-unknown-hook-name] [-z] [--show-scope] <hook-name>
```

## 설명

스크립트로 작성된 다른 Git 명령이 사용할 수 있도록 Git 훅([githooks(5)](githooks.md) 참고)을 실행하는 명령 인터페이스입니다.

이 명령은 기본 구성 파일에서 다음과 같은 구성 집합을 구문 분석합니다.

```text
[hook "linter"]
  event = pre-commit
  command = ~/bin/linter --cpp20
```

이 예에서 [`hook` "linter"]는 하나의 스크립트 `~/bin/linter --cpp20`을 나타내며, 이 스크립트는 여러 저장소에서 공유할 수 있고 적절하다면 여러 훅 이벤트에서도 공유할 수 있습니다.

예를 들어 커밋 메시지의 맞춤법 검사기처럼 다른 이벤트에서 실행되는 관련 없는 훅을 추가하려면 다음과 같은 구성을 작성합니다.

```text
[hook "linter"]
  event = pre-commit
  command = ~/bin/linter --cpp20
[hook "spellcheck"]
  event = commit-msg
  command = ~/bin/spellchecker
```

이 구성에서 *git commit*을 실행하면, 먼저 `~/bin/linter --cpp20`이 (`pre-commit` 훅 이벤트 중에) 커밋될 파일을 검사할 기회를 갖고, 그다음 `~/bin/spellchecker`가 (`commit-msg` 훅 이벤트 중에) 커밋 메시지를 검사할 기회를 갖습니다.

명령은 Git이 구성을 구문 분석하는 동안 관련 `hook.<friendly-name>.event` 구성을 만나는 순서대로 실행됩니다([git-config(1)](git-config.md) 참고). 여러 `hook.linter.event` 구성을 추가할 수 있지만 `hook.linter.command` 이벤트는 하나만 유효합니다. Git은 "마지막 것이 우선"하는 방식으로 실행할 명령을 결정합니다.

따라서 커밋할 때뿐만 아니라 푸시할 때도 린터를 실행하려면 다음과 같이 구성합니다.

```text
[hook "linter"]
  event = pre-commit
  event = pre-push
  command = ~/bin/linter --cpp20
```

이 구성에서 Git은 커밋이 생성되기 전(`pre-commit` 중)과 푸시가 수행되기 전(`pre-push` 중)에 모두 `~/bin/linter --cpp20`을 실행합니다.

그리고 "pre-commit" 훅 이벤트 중에만 린터와 비밀 유출 감지기를 함께 실행하려면 대신 다음과 같이 구성합니다.

```text
[hook "linter"]
  event = pre-commit
  command = ~/bin/linter --cpp20
[hook "no-leaks"]
  event = pre-commit
  command = ~/bin/leak-detector
```

이 구성에서 Git은 커밋이 생성되기 전(`pre-commit` 중)에 먼저 `~/bin/linter --cpp20`을 시작하고 두 번째로 `~/bin/leak-detector`를 시작합니다. 커밋을 진행할지 결정할 때 각각의 출력을 평가합니다.

`hook.<friendly-name>.event`에 설정할 수 있는 훅 이벤트의 전체 목록과 해당 이벤트 중에 훅이 호출되는 방식은 [githooks(5)](githooks.md)를 참고하세요.

Git은 인식하지 못하는 이벤트를 지정한 `hook.<friendly-name>.event`를 모두 무시합니다. 이는 Git을 감싸는 도구가 훅 인프라를 사용하여 자체 훅을 실행할 수 있도록 의도된 것입니다. 자세한 안내는 "래퍼"를 참고하세요.

일반적으로 지침에서 `.git/hooks/<hook-event>`에 스크립트를 추가하라고 제안하는 경우, 대신 다음을 실행하여 구성에 지정할 수 있습니다.

```text
git config set hook.<some-name>.command <path-to-script>
git config set --append hook.<some-name>.event <hook-event>
```

이렇게 하면 여러 저장소에서 스크립트를 공유할 수 있습니다. 즉, `cp ~/my-script.sh ~/project/.git/hooks/pre-commit`은 다음과 같이 됩니다.

```text
git config set hook.my-script.command ~/my-script.sh
git config set --append hook.my-script.event pre-commit
```

## 하위 명령

run

:   `<hook-name>`에 구성된 훅을 구성 구문 분석 중에 발견된 순서대로 실행합니다. hookdir의 기본 `<hook-name>`은 마지막에 실행됩니다. 지원되는 훅 이름은 [githooks(5)](githooks.md)를 참고하세요.

    훅에 대한 위치 인수는 필수인 `--`(또는 `--end-of-options`, [gitcli(7)](gitcli.md) 참고) 뒤에 전달해야 합니다. 훅이 기대할 수 있는 인수(있는 경우)는 [githooks(5)](githooks.md)를 참고하세요.

list [-z] [--show-scope]

:   `<hook-name>` 이벤트에서 실행될 훅의 목록을 출력합니다. 해당 이벤트에 구성된 훅이 없으면 경고를 출력하고 1을 반환합니다. 출력 줄을 줄바꿈 대신 NUL로 종료하려면 `-z`를 사용합니다.

## 옵션

`--allow-unknown-hook-name`

:   기본적으로 `git hook run`과 `git hook list`는 `<hook-name>`이 Git에 알려진 훅 이벤트가 아니면 중단합니다(알려진 훅의 목록은 [githooks(5)](githooks.md) 참고). 이는 `pre-receive`를 의도했는데 `prereceive`로 쓴 것 같은 오타를 잡아내는 데 도움을 주기 위한 것입니다. 알 수 없는 훅 이름을 허용하려면 이 플래그를 전달합니다.

`--to-stdin`

:   "run"용입니다. 훅의 표준 입력으로 스트리밍될 파일을 지정합니다. 훅은 처음부터 EOF까지 전체 파일을 받습니다.

`--ignore-missing`

:   누락된 훅이 있으면 조용히 0을 반환하여 무시합니다. 존재할 수도 있고 존재하지 않을 수도 있는 훅을 확인하지 않고 한 번에 실행하려는 도구에 사용됩니다.

`-z`

:   "list" 출력 줄을 줄바꿈 대신 NUL로 종료합니다.

`--show-scope`

:   "list"용입니다. 구성된 각 훅의 친숙한 이름 앞에 탭으로 구분된 구성 범위(예: `local`, `global`, `system`)를 붙이며, `git config --show-scope`의 출력 방식을 따릅니다. hookdir의 전통적인 훅은 영향을 받지 않습니다.

`-j`
`--jobs`

:   `run`에만 유효합니다.

    동시에 실행할 훅의 수를 지정합니다. 이 플래그를 지정하지 않으면 `hook.jobs` 구성의 값이 사용됩니다. [git-config(1)](git-config.md)을 참고하세요. 둘 다 지정하지 않으면 기본값은 1(직렬 실행)입니다.

    1보다 크면 훅별 `hook.<friendly-name>.parallel` 설정을 재정의하여, 개별적으로 병렬로 표시되지 않았더라도 해당 이벤트의 모든 훅이 동시에 실행될 수 있게 합니다.

    일부 훅은 이 플래그나 `hook.jobs` 구성과 관계없이 항상 순차적으로 실행됩니다. Git이 이 훅들을 안전하게 병렬로 실행할 수 없다는 것을 알고 있기 때문입니다. 해당 훅은 `applypatch-msg`, `pre-commit`, `prepare-commit-msg`, `commit-msg`, `post-commit`, `post-checkout`, `push-to-checkout`입니다.

## 래퍼

`git hook run`은 Git을 감싸는 도구가 Git 훅 인프라를 사용하여 훅을 쉽게 구성하고 실행할 수 있도록 설계되었습니다. 명령줄을 통해 인수와 표준 입력을 제공할 수 있으며, 사용자가 여러 훅을 제공한 경우 병렬 또는 직렬 실행을 지정할 수도 있습니다.

래퍼가 "mywrapper-start-tests"라는 이름의 훅을 지원하려 한다고 가정하면, 사용자가 다음과 같이 훅을 지정하게 할 수 있습니다.

```text
[hook "setup-test-dashboard"]
  event = mywrapper-start-tests
  command = ~/mywrapper/setup-dashboard.py --tap
```

그런 다음 *mywrapper* 도구에서 다음을 실행하여 사용자가 구성한 훅을 호출할 수 있습니다.

```text
git hook run --allow-unknown-hook-name mywrapper-start-tests \
  # providing something to stdin
  --stdin some-tempfile-123 \
  # execute multiple hooks in parallel
  --jobs 3 \
  # plus some arguments of your own...
  -- \
  --testname bar \
  baz
```

래퍼의 훅 이벤트 이름은 Git의 네이티브 훅([githooks(5)](githooks.md) 참고)과 겹칠 가능성이 낮은 방식으로 지정하도록 주의하세요. `mywrappertool-validate-commit`이라는 훅 이벤트는 `validate-commit`이라는 훅 이벤트보다 네이티브 Git에 추가될 가능성이 훨씬 낮습니다. Git이 래퍼 훅과 같은 이름의 훅 이벤트를 사용하기 시작하면, 의도하지 않았고 지원되지 않는 방식으로 사용자의 훅을 호출할 수 있습니다.

## 구성

hook.&lt;friendly-name&gt;.command

:   `hook.<friendly-name>`에 대해 실행할 명령입니다. `<friendly-name>`은 이 훅을 식별하는 고유한 이름입니다. 명령을 트리거하는 훅 이벤트는 `hook.<friendly-name>.event`로 구성합니다. 값은 실행 파일 경로이거나 셸 한 줄 명령일 수 있습니다. 같은 `<friendly-name>`에 둘 이상의 값을 지정하면 마지막으로 구문 분석된 값만 사용됩니다.

hook.&lt;friendly-name&gt;.event

:   `hook.<friendly-name>`을 트리거하는 훅 이벤트입니다. 값은 "pre-commit"이나 "update" 같은 훅 이벤트의 이름입니다. (훅 이벤트의 전체 목록은 [githooks(5)](githooks.md)를 참고하세요.) 지정한 이벤트에서 연결된 `hook.<friendly-name>.command`가 실행됩니다. 이는 다중 값 키입니다. 여러 이벤트에서 `hook.<friendly-name>`을 실행하려면 키를 두 번 이상 지정합니다. 빈 값은 이벤트 목록을 재설정하여 `hook.<friendly-name>`에 대해 이전에 정의된 모든 이벤트를 지웁니다.

    `<friendly-name>`은 알려진 훅 이벤트 이름과 같아서는 안 됩니다(예: `hook.pre-commit.event`를 사용하지 마세요). 알려진 이벤트 이름을 friendly-name으로 사용하면 `hook.<event>.enabled`, `hook.<event>.jobs`와 모호해지므로 치명적 오류가 됩니다. 알 수 없는 이벤트 이름의 경우 `<friendly-name>`이 이벤트 값과 일치하면 경고를 표시합니다.

hook.&lt;friendly-name&gt;.enabled

:   `hook.<friendly-name>` 훅의 활성화 여부입니다. 기본값은 `true`입니다. 구성을 제거하지 않고 훅을 비활성화하려면 `false`로 설정합니다. 이는 훅이 시스템 또는 전역 구성 파일에 정의되어 있는데 특정 저장소에서 비활성화해야 할 때 특히 유용합니다.

hook.&lt;friendly-name&gt;.parallel

:   `hook.<friendly-name>` 훅을 같은 이벤트의 다른 훅과 병렬로 실행할 수 있는지 여부입니다. 기본값은 `false`입니다. 훅 스크립트를 같은 이벤트의 다른 훅과 동시에 실행해도 안전한 경우에만 `true`로 설정하세요. 이벤트의 훅 중 하나라도 이것이 `true`로 설정되지 않으면, 그 이벤트의 모든 훅은 `hook.jobs`와 관계없이 순차적으로 실행됩니다. 구성된(이름 있는) 훅만 이를 선언해야 합니다. 훅 디렉터리에서 발견된 전통적인 훅은 선언할 필요가 없으며, 유효 작업 수가 1보다 크면 병렬로 실행됩니다.

hook.&lt;event&gt;.enabled

:   구성된 훅과 훅 디렉터리의 전통적인 훅을 모두 포함하여 `<event>` 훅 이벤트의 모든 훅을 활성화하거나 비활성화하는 스위치입니다. `false`로 설정하면 훅별 `hook.<friendly-name>.enabled` 설정과 관계없이 해당 이벤트에서 어떤 훅도 실행되지 않습니다. 기본값은 `true`입니다.

    이름에 관한 참고: `<event>`는 훅의 친숙한 이름이 아니라 이벤트 이름(예: `pre-commit`)이어야 합니다. 알려진 이벤트 이름을 친숙한 이름으로 사용하는 것은 허용되지 않으므로(위의 `hook.<friendly-name>.event` 참고) 알려진 이벤트에서는 이벤트 수준의 `.enabled` 설정과 훅별 설정 사이에 모호함이 없습니다. 알 수 없는 이벤트의 경우, 경고에도 불구하고 친숙한 이름이 이벤트 이름과 일치하면 `.enabled`는 훅별 설정으로만 취급됩니다.

hook.&lt;event&gt;.jobs

:   `<event>` 훅 이벤트에 대해 동시에 실행할 수 있는 훅의 수를 지정합니다(예: `hook.post-receive.jobs = 4`). 이 특정 이벤트에 대해 `hook.jobs`를 재정의합니다. 동일한 병렬 처리 제한이 적용됩니다. 즉, 이벤트에 구성된 모든 훅의 `hook.<friendly-name>.parallel`이 `true`로 설정되어 있지 않으면 이 설정은 아무 효과가 없습니다. 사용 가능한 CPU 코어 수를 사용하려면 `-1`로 설정합니다. 양의 정수이거나 `-1`이어야 하며, 0은 경고와 함께 거부됩니다.

    이름에 관한 참고: 이 키는 `hook.<friendly-name>.*`(훅별 설정)과 비슷해 보이지만, `<event>`는 훅의 친숙한 이름이 아니라 이벤트 이름이어야 합니다. 키 구성 요소는 문자 그대로 저장되고 런타임에 이벤트 이름으로 조회되며, 두 네임스페이스 사이의 변환은 없습니다. `hook.my-hook.jobs` 같은 키는 "my-hook" 아래에 저장되지만 런타임 조회에는 이벤트 이름(예: "post-receive")이 사용되므로, `my-hook`이 해당 이벤트에 등록되어 있더라도 `hook.my-hook.jobs`는 조용히 무시됩니다. `hook.<event>.jobs`를 설정할 때는 `hook.post-receive.jobs`나 다른 유효한 이벤트 이름을 사용하세요.

hook.jobs

:   훅을 병렬로 실행하는 동안 동시에 실행할 수 있는 훅의 수를 지정합니다. 지정하지 않으면 기본값은 1(직렬 실행)입니다. 사용 가능한 CPU 코어 수를 사용하려면 `-1`로 설정합니다. `hook.<event>.jobs`로 이벤트별로 재정의할 수 있습니다. 일부 훅은 공유 데이터를 다루어 안전하게 병렬화할 수 없으므로 이 설정과 관계없이 항상 순차적으로 실행됩니다.

    `applypatch-msg`
    `prepare-commit-msg`
    `commit-msg`

    :   커밋 메시지 파일을 받으며 그 파일을 제자리에서 다시 쓸 수 있습니다.

    `pre-commit`
    `post-checkout`
    `push-to-checkout`
    `post-commit`

    :   작업 트리, 인덱스 또는 저장소 상태에 접근합니다.

    이 설정은 해당 이벤트에 구성된 모든 훅의 `hook.<friendly-name>.parallel`이 `true`로 설정되어 있지 않으면 효과가 없습니다.

    보통 stdout과 stderr를 분리해 두는 `pre-push` 훅의 경우, 이 값을 1보다 크게 설정하거나 `-j`를 전달하면 병렬 출력의 뒤섞임을 올바르게 풀 수 있도록 stdout이 stderr로 합쳐집니다.

## 함께 보기

[githooks(5)](githooks.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
