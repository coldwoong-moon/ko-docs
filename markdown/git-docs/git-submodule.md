<!-- 원문: https://git-scm.com/docs/git-submodule | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-submodule(1)

## 이름

git-submodule - 서브모듈 초기화, 갱신 또는 검사하기

## 개요

```text
git submodule [--quiet] [--cached]
git submodule [--quiet] add [<options>] [--] <repository> [<path>]
git submodule [--quiet] status [--cached] [--recursive] [--] [<path>…]
git submodule [--quiet] init [--] [<path>…]
git submodule [--quiet] deinit [-f|--force] (--all|[--] <path>...)
git submodule [--quiet] update [<options>] [--] [<path>…]
git submodule [--quiet] set-branch [<options>] [--] <path>
git submodule [--quiet] set-url [--] <path> <newurl>
git submodule [--quiet] summary [<options>] [--] [<path>…]
git submodule [--quiet] foreach [--recursive] <command>
git submodule [--quiet] sync [--recursive] [--] [<path>…]
git submodule [--quiet] absorbgitdirs [--] [<path>…]
```

## 설명

서브모듈을 검사, 갱신, 관리합니다.

서브모듈에 대한 자세한 내용은 [gitsubmodules(7)](gitsubmodules.md)을 참고하세요.

## 명령

인수가 없으면 기존 서브모듈의 상태를 표시합니다. 서브모듈에 대한 작업을 수행하는 여러 하위 명령을 사용할 수 있습니다.

`add [-b <branch>] [-f | --force] [--name <name>] [--reference <repository>] [--ref-storage-format <format>] [--object-storage-format <format>] [--depth <depth>] [--] <repository> [<path>]`

:   현재 프로젝트 옆에 커밋될 변경 집합에, 주어진 저장소를 주어진 경로의 서브모듈로 추가합니다. 현재 프로젝트를 "상위 프로젝트(superproject)"라고 합니다.

    `<repository>`는 새 서브모듈의 `origin` 저장소의 URL입니다. 절대 URL이거나, (.`/` 또는 `../`로 시작하면) 상위 프로젝트의 기본 원격 저장소에 상대적인 위치일 수 있습니다. (상위 프로젝트 `bar.git` 바로 옆에 있는 저장소 `foo.git`을 지정하려면, 상대 URL 규칙을 따를 때 예상할 수 있는 .`/foo.git`이 아니라 `../foo.git`을 사용해야 합니다. Git에서 상대 URL의 해석은 상대 디렉터리의 해석과 동일하기 때문입니다.)

    기본 원격 저장소는 현재 브랜치의 원격 추적 브랜치에 해당하는 원격 저장소입니다. 그러한 원격 추적 브랜치가 없거나 `HEAD`가 분리된 상태이면 `origin`을 기본 원격 저장소로 간주합니다. 상위 프로젝트에 기본 원격 저장소가 구성되어 있지 않으면 상위 프로젝트 자체가 자신의 공식 업스트림이 되며, 대신 현재 작업 디렉터리가 사용됩니다.

    선택적 인수 `<path>`는 클론된 서브모듈이 상위 프로젝트에 위치할 상대 위치입니다. `<path>`를 지정하지 않으면 원본 저장소의 표준 부분이 사용됩니다(`/path/to/repo.git`은 `repo`, `host.xz:foo/.git`은 `foo`). `<path>`가 존재하고 이미 유효한 Git 저장소이면 클론하지 않고 커밋을 위해 스테이징합니다. `--name <name>`으로 논리적 이름을 지정하지 않는 한, `<path>`는 구성 항목에서 서브모듈의 논리적 이름으로도 사용됩니다.

    주어진 URL은 이후 상위 프로젝트를 클론하는 사용자가 사용할 수 있도록 `.gitmodules`에 기록됩니다. URL을 상위 프로젝트 저장소에 상대적으로 지정하면, 상위 프로젝트와 서브모듈 저장소가 같은 상대 위치에 함께 유지되며 상위 프로젝트의 URL만 제공하면 된다고 가정합니다. git-submodule은 `.gitmodules`의 상대 URL을 사용하여 서브모듈의 위치를 올바르게 찾습니다.

    `--ref-storage-format <format>` 또는 사용 중단된 별칭인 `--ref-format <format>`을 지정하면, 새로 클론한 서브모듈의 참조 저장 형식이 그에 따라 설정됩니다.

    `--object-storage-format <format>`을 지정하면, 새로 클론한 서브모듈의 객체 저장 형식이 그에 따라 설정됩니다.

`status [--cached] [--recursive] [--] [<path>...]`

:   서브모듈의 상태를 표시합니다. 각 서브모듈에 대해 현재 체크아웃된 커밋의 SHA-1을 서브모듈 경로 및 해당 SHA-1에 대한 [git-describe(1)](git-describe.md)의 출력과 함께 출력합니다. 각 SHA-1 앞에는 서브모듈이 초기화되지 않았으면 `-`, 현재 체크아웃된 서브모듈 커밋이 상위 저장소의 인덱스에 있는 SHA-1과 일치하지 않으면 `+`, 서브모듈에 병합 충돌이 있으면 `U`가 붙을 수 있습니다.

    `--cached`를 지정하면 이 명령은 대신 각 서브모듈에 대해 상위 프로젝트에 기록된 SHA-1을 출력합니다.

    `--recursive`를 지정하면 이 명령은 중첩된 서브모듈까지 재귀적으로 들어가 그 상태도 표시합니다.

    인덱스 또는 `HEAD`에 기록된 커밋을 기준으로 현재 초기화된 서브모듈의 변경 사항에만 관심이 있다면, [git-status(1)](git-status.md)와 [git-diff(1)](git-diff.md)도 해당 정보를 제공합니다(서브모듈 작업 트리의 변경 사항도 보고할 수 있습니다).

`init [--] [<path>...]`

:   `.gitmodules`의 같은 설정을 템플릿으로 사용하여 `.git/config`에 `submodule.$name.url`을 설정함으로써, 인덱스에 기록된 서브모듈(다른 곳에서 추가되고 커밋된 것)을 초기화합니다. URL이 상대적이면 기본 원격 저장소를 사용하여 해석합니다. 기본 원격 저장소가 없으면 현재 저장소를 업스트림으로 간주합니다.

    선택적인 `<path>` 인수는 초기화할 서브모듈을 제한합니다. 경로를 지정하지 않고 submodule.active가 구성되어 있으면 활성으로 구성된 서브모듈이 초기화되고, 그렇지 않으면 모든 서브모듈이 초기화됩니다.

    또한 `.gitmodules` 파일에 `submodule.$name.update` 값이 있으면 이를 `.git/config`에 복사합니다. 단, (1) 이 명령은 `.git/config`에 있는 기존 정보를 변경하지 않으며, (2) 사용자 정의 명령으로 설정된 `submodule.$name.update`는 보안상의 이유로 복사되지 **않습니다**.

    그런 다음 로컬 환경에 맞게 `.git/config`에서 서브모듈 클론 URL을 사용자 지정하고 `git submodule update`를 진행할 수 있습니다. 서브모듈 위치를 사용자 지정할 생각이 없다면 명시적인 `init` 단계 없이 `git submodule update --init`만 사용해도 됩니다.

    기본 원격 저장소의 정의는 add 하위 명령을 참고하세요.

`deinit [-f | --force] (--all|[--] <path>...)`

:   주어진 서브모듈의 등록을 해제합니다. 즉, 작업 트리와 함께 .git/config에서 `submodule.$name` 섹션 전체를 제거합니다. 이후 `git submodule update`, `git submodule foreach`, `git submodule sync`를 호출하면 등록 해제된 서브모듈은 다시 초기화될 때까지 건너뜁니다. 따라서 작업 트리에 서브모듈의 로컬 체크아웃을 더 이상 두고 싶지 않다면 이 명령을 사용하세요.

    이 명령을 pathspec 없이 실행하면 실수를 방지하기 위해 모든 것의 초기화를 해제하는 대신 오류로 종료합니다.

    `--force`를 지정하면 서브모듈의 작업 트리에 로컬 수정 사항이 있더라도 제거합니다.

    저장소에서 서브모듈을 정말로 제거하고 이를 커밋하려면 대신 [git-rm(1)](git-rm.md)을 사용하세요. 제거 옵션은 [gitsubmodules(7)](gitsubmodules.md)을 참고하세요.

`update [--init] [--remote] [-N | --no-fetch] [--[no-]recommend-shallow] [-f | --force] [--checkout | --rebase | --merge] [--reference=<repository>] [--ref-storage-format=<format>] [--object-storage-format=<format>] [--depth=<depth>] [--recursive] [--jobs <n>] [--[no-]single-branch] [--filter=<filter-spec>] [--] [<path>...]`

:   누락된 서브모듈을 클론하고, 서브모듈에서 누락된 커밋을 페치하고, 서브모듈의 작업 트리를 갱신하여 등록된 서브모듈을 상위 프로젝트가 기대하는 상태와 일치하도록 갱신합니다. "갱신"은 명령줄 옵션과 `submodule.<name>.update` 구성 변수의 값에 따라 여러 방식으로 수행할 수 있습니다. 명령줄 옵션은 구성 변수보다 우선합니다. 둘 다 지정하지 않으면 `checkout`이 수행됩니다. (참고: 이 시점에서 `.gitmodules` 파일의 내용은 관련이 없습니다. `.gitmodules`가 사용되는 방식은 위의 `git submodule init`을 참고하세요.) 명령줄과 `submodule.<name>.update` 구성 모두에서 지원되는 `update` 절차는 다음과 같습니다.

    `checkout`

    :   상위 프로젝트에 기록된 커밋을 서브모듈에서 분리된 `HEAD`로 체크아웃합니다.

        `--force`를 지정하면, 상위 저장소의 인덱스에 지정된 커밋이 서브모듈에 체크아웃된 커밋과 이미 일치하더라도 서브모듈을 (`git checkout --force`를 사용하여) 체크아웃합니다.

    `rebase`

    :   서브모듈의 현재 브랜치를 상위 프로젝트에 기록된 커밋 위로 리베이스합니다.

    `merge`

    :   상위 프로젝트에 기록된 커밋을 서브모듈의 현재 브랜치에 병합합니다.

    다음 갱신 절차에는 추가적인 제한이 있습니다.

    `!<custom-command>`

    :   커밋 ID를 인수로 하여 임의의 명령을 실행하는 메커니즘입니다. 구체적으로 `submodule.<name>.update` 구성 변수가 !`<custom-command>`로 설정되어 있으면, 해당 서브모듈에 대해 상위 프로젝트에 기록된 커밋의 객체 이름을 `<custom-command>` 문자열에 덧붙여 실행합니다. 이 메커니즘은 `.gitmodules` 파일이나 명령줄에서는 지원되지 않습니다.

    `none`

    :   서브모듈을 갱신하지 않습니다. 이 갱신 절차는 명령줄에서 허용되지 않습니다.

    서브모듈이 아직 초기화되지 않았고 `.gitmodules`에 저장된 설정을 그대로 사용하려는 경우, `--init` 옵션으로 서브모듈을 자동으로 초기화할 수 있습니다.

    `--recursive`를 지정하면 이 명령은 등록된 서브모듈 안으로 재귀적으로 들어가 그 안의 중첩된 서브모듈도 갱신합니다.

    `--ref-storage-format <format>` 또는 사용 중단된 별칭인 `--ref-format <format>`을 지정하면, 새로 클론한 서브모듈의 참조 저장 형식이 그에 따라 설정됩니다.

    `--object-storage-format <format>`을 지정하면, 새로 클론한 서브모듈의 객체 저장 형식이 그에 따라 설정됩니다.

    `--filter <filter-spec>`을 지정하면 주어진 부분 클론 필터가 서브모듈에 적용됩니다. 필터 지정에 대한 자세한 내용은 [git-rev-list(1)](git-rev-list.md)를 참고하세요.

`set-branch (-b|--branch) <branch> [--] <path>`
`set-branch (-d|--default) [--] <path>`

:   서브모듈의 기본 원격 추적 브랜치를 설정합니다. `--branch` 옵션으로 원격 브랜치를 지정할 수 있습니다. `--default` 옵션은 `submodule.<name>.branch` 구성 키를 제거하여, 추적 브랜치가 기본값인 원격 `HEAD`가 되게 합니다.

`set-url [--] <path> <newurl>`

:   지정된 서브모듈의 URL을 `<newurl>`로 설정합니다. 그런 다음 서브모듈의 새로운 원격 URL 구성을 자동으로 동기화합니다.

`summary [--cached | --files] [(-n|--summary-limit) <n>] [commit] [--] [<path>...]`

:   주어진 커밋(기본값은 `HEAD`)과 작업 트리/인덱스 사이의 커밋 요약을 표시합니다. 해당 서브모듈에 대해, 주어진 상위 프로젝트 커밋과 인덱스 또는 작업 트리(`--cached`로 전환) 사이에 있는 서브모듈의 일련의 커밋을 표시합니다. `--files` 옵션을 지정하면 상위 프로젝트의 인덱스와 서브모듈의 작업 트리 사이에 있는 서브모듈의 일련의 커밋을 표시합니다(이 옵션을 사용하면 `--cached` 옵션을 사용하거나 명시적인 커밋을 제공할 수 없습니다).

    [git-diff(1)](git-diff.md)에 `--submodule=log` 옵션을 사용해도 해당 정보를 얻을 수 있습니다.

`foreach [--recursive] <command>`

:   체크아웃된 각 서브모듈에서 임의의 셸 `<command>`를 실행합니다. 이 명령은 변수 `$name`, `$sm_path`, `$displaypath`, `$sha1`, `$toplevel`에 접근할 수 있습니다.

    `$name`

    :   `.gitmodules`에 있는 해당 서브모듈 섹션의 이름

    `$sm_path`

    :   직접 상위 프로젝트에 기록된 서브모듈의 경로

    `$displaypath`

    :   현재 작업 디렉터리에서 서브모듈 루트 디렉터리까지의 상대 경로

    `$sha1`

    :   직접 상위 프로젝트에 기록된 커밋

    `$toplevel`

    :   직접 상위 프로젝트의 최상위 디렉터리에 대한 절대 경로

    Windows에서 `$PATH`와의 충돌을 피하기 위해 `$path` 변수는 이제 `$sm_path` 변수의 사용 중단된 동의어입니다. 상위 프로젝트에 정의되었지만 체크아웃되지 않은 서브모듈은 이 명령에서 무시됩니다. `--quiet`를 지정하지 않으면 foreach는 명령을 실행하기 전에 각 서브모듈의 이름을 출력합니다. `--recursive`를 지정하면 서브모듈을 재귀적으로 순회합니다(즉, 주어진 셸 명령을 중첩된 서브모듈에서도 실행합니다). 어떤 서브모듈에서든 명령이 0이 아닌 값을 반환하면 처리가 종료됩니다. 명령 끝에 ||`:`를 추가하여 이 동작을 재정의할 수 있습니다.

    예를 들어 아래 명령은 각 서브모듈의 경로와 현재 체크아웃된 커밋을 표시합니다.

    ```text
    git submodule foreach 'echo $sm_path `git rev-parse HEAD`'
    ```

`sync [--recursive] [--] [<path>...]`

:   서브모듈의 원격 URL 구성 설정을 `.gitmodules`에 지정된 값으로 동기화합니다. `.git/config`에 이미 URL 항목이 있는 서브모듈(초기화되었거나 새로 추가된 경우)에만 영향을 줍니다. 업스트림에서 서브모듈 URL이 변경되어 로컬 저장소를 그에 맞게 갱신해야 할 때 유용합니다.

    `git submodule sync`는 모든 서브모듈을 동기화하고, `git submodule sync -- A`는 서브모듈 `A`만 동기화합니다.

    `--recursive`를 지정하면 이 명령은 등록된 서브모듈 안으로 재귀적으로 들어가 그 안의 중첩된 서브모듈도 동기화합니다.

`absorbgitdirs`

:   서브모듈의 git 디렉터리가 서브모듈 내부에 있으면, 서브모듈의 git 디렉터리를 상위 프로젝트의 `$GIT_DIR/modules` 경로로 옮긴 다음, `core.worktree`를 설정하고 상위 프로젝트의 git 디렉터리에 포함된 git 디렉터리를 가리키는 `.git` 파일을 추가하여 git 디렉터리와 작업 디렉터리를 연결합니다.

    독립적으로 클론된 후 나중에 서브모듈로 추가된 저장소나 오래된 설정에서는, 서브모듈의 git 디렉터리가 상위 프로젝트의 git 디렉터리에 포함되지 않고 서브모듈 내부에 있습니다.

    이 명령은 기본적으로 재귀적입니다.

## 옵션

`-q`
`--quiet`

:   오류 메시지만 출력합니다.

`--progress`

:   `-q`를 지정하지 않는 한, 표준 오류 스트림이 터미널에 연결되어 있으면 기본적으로 진행 상태가 표준 오류 스트림에 보고됩니다. 이 플래그는 표준 오류 스트림이 터미널로 향하지 않더라도 진행 상태를 강제로 표시합니다. `add`와 `update` 명령에만 유효합니다.

`--all`

:   작업 트리의 모든 서브모듈 등록을 해제합니다. 이 옵션은 `deinit` 명령에만 유효합니다.

`-b<branch>`
`--branch=<branch>`

:   서브모듈로 추가할 저장소의 브랜치입니다. 브랜치 이름은 `update --remote`에서 사용하도록 `.gitmodules`에 `submodule.<name>.branch`로 기록됩니다. 특수 값 .은 서브모듈의 브랜치 이름이 현재 저장소의 현재 브랜치와 같은 이름이어야 함을 나타내는 데 사용됩니다. 이 옵션을 지정하지 않으면 기본값은 원격 `HEAD`입니다.

`-f`
`--force`

:   보통이라면 실패할 경우에도 명령을 강제로 진행합니다. 이 옵션은 `add`, `deinit`, `update` 명령에만 유효합니다.

    `add`

    :   보통이라면 무시되는 서브모듈 경로를 추가할 수 있게 합니다. 이 옵션은 서브모듈의 이름이 이미 사용 중이 아닌지 확인하는 검사를 우회하는 데도 사용됩니다. 기본적으로 `git submodule add`는 제안된 이름(경로에서 파생됨)이 저장소의 다른 서브모듈에 이미 등록되어 있으면 실패합니다. `--force`를 사용하면 충돌하는 이름에 숫자를 덧붙여 고유한 이름을 자동으로 생성하여 명령을 진행할 수 있습니다(예: *child*라는 서브모듈이 존재하면 *child1*을 시도하는 식).

    `deinit`

    :   서브모듈 작업 트리에 로컬 변경 사항이 있더라도 제거합니다.

    `update`

    :   (checkout 절차에서만 유효) 다른 커밋으로 전환할 때 서브모듈의 로컬 변경 사항을 버립니다. 또한 상위 저장소의 인덱스에 나열된 커밋이 서브모듈에 체크아웃된 커밋과 일치하더라도 항상 서브모듈에서 체크아웃 작업을 실행합니다.

`--cached`

:   `HEAD` 대신 인덱스를 사용하여 커밋을 결정합니다. 이 옵션은 `status`와 `summary` 명령에만 유효합니다.

`--files`

:   `summary` 명령이 인덱스의 커밋을 서브모듈 `HEAD`의 커밋과 비교하게 합니다.

`-n<n>`
`--summary-limit=<n>`

:   `summary`의 크기(표시되는 커밋의 총수)를 `<n>`으로 제한합니다. 0을 지정하면 요약이 비활성화되고, 음수는 무제한(기본값)을 의미합니다. 이 제한은 수정된 서브모듈에만 적용됩니다. 추가/삭제/유형 변경된 서브모듈의 크기는 항상 1로 제한됩니다.

`--remote`

:   상위 프로젝트에 기록된 SHA-1을 사용하여 서브모듈을 갱신하는 대신, 서브모듈의 원격 추적 브랜치 상태를 사용합니다. 이 옵션은 `update` 명령에만 유효합니다. 사용되는 원격 저장소는 브랜치의 원격 저장소(`branch.<name>.remote`)이며 기본값은 `origin`입니다. 사용되는 원격 브랜치의 기본값은 원격 `HEAD`이지만, `.gitmodules` 또는 `.git/config`에서 `submodule.<name>.branch` 옵션을 설정하여 브랜치 이름을 재정의할 수 있습니다(`.git/config`가 우선함).

    이 옵션은 지원되는 모든 갱신 절차(`--checkout`, `--rebase` 등)에서 동작합니다. 유일한 차이점은 대상 SHA-1의 출처입니다. 예를 들어 `submodule update --remote --merge`는 업스트림 서브모듈의 변경 사항을 서브모듈에 병합하고, `submodule update --merge`는 상위 프로젝트의 gitlink 변경 사항을 서브모듈에 병합합니다.

    최신 추적 브랜치 상태를 보장하기 위해 `update --remote`는 SHA-1을 계산하기 전에 서브모듈의 원격 저장소를 페치합니다. 페치하지 않으려면 `submodule update --remote --no-fetch`를 사용해야 합니다.

    이 옵션을 사용하여 업스트림 하위 프로젝트의 변경 사항을 서브모듈의 현재 `HEAD`와 통합합니다. 또는 서브모듈에서 `git pull`을 실행할 수도 있는데, 이는 원격 브랜치 이름을 제외하면 동등합니다. `update --remote`는 기본 업스트림 저장소와 `submodule.<name>.branch`를 사용하고, `git pull`은 서브모듈의 `branch.<name>.merge`를 사용합니다. 기본 업스트림 브랜치를 상위 프로젝트와 함께 배포하려면 `submodule.<name>.branch`를, 서브모듈 자체에서 작업할 때 더 자연스러운 느낌을 원한다면 `branch.<name>.merge`를 사용하는 것이 좋습니다.

`-N`
`--no-fetch`

:   원격 사이트에서 새 객체를 페치하지 않습니다. 이 옵션은 `update` 명령에만 유효합니다.

`--checkout`

:   상위 프로젝트에 기록된 커밋을 서브모듈에서 분리된 `HEAD`로 체크아웃합니다. 이 옵션은 `update` 명령에만 유효합니다. 이는 기본 동작이며, 이 옵션의 주된 용도는 `submodule.<name>.update`가 `checkout` 이외의 값으로 설정된 경우 이를 재정의하는 것입니다. `submodule.<name>.update` 키가 명시적으로 설정되지 않았거나 `checkout`으로 설정되어 있으면 이 옵션은 암시적으로 적용됩니다.

`--merge`

:   상위 프로젝트에 기록된 커밋을 서브모듈의 현재 브랜치에 병합합니다. 이 옵션은 `update` 명령에만 유효합니다. 이 옵션을 지정하면 서브모듈의 `HEAD`가 분리되지 않습니다. 병합 실패로 이 과정이 진행되지 못하면, 일반적인 충돌 해결 도구를 사용하여 서브모듈 내에서 발생한 충돌을 해결해야 합니다. `submodule.<name>.update` 키가 `merge`로 설정되어 있으면 이 옵션은 암시적으로 적용됩니다.

`--rebase`

:   현재 브랜치를 상위 프로젝트에 기록된 커밋 위로 리베이스합니다. 이 옵션은 `update` 명령에만 유효합니다. 서브모듈의 `HEAD`는 분리되지 않습니다. 병합 실패로 이 과정이 진행되지 못하면 [git-rebase(1)](git-rebase.md)로 이러한 실패를 해결해야 합니다. `submodule.<name>.update` 키가 `rebase`로 설정되어 있으면 이 옵션은 암시적으로 적용됩니다.

`--init`

:   갱신하기 전에, 지금까지 `git submodule init`이 호출되지 않은 모든 서브모듈을 초기화합니다. 이 옵션은 `update` 명령에만 유효합니다.

`--name=<name>`

:   서브모듈의 이름을 기본값인 경로 대신 주어진 문자열로 설정합니다. `<name>`은 디렉터리 이름으로 유효해야 하며 `/`로 끝날 수 없습니다.

`--reference=<repository>`

:   서브모듈을 클론할 때 로컬 `<repository>`를 참조로 전달합니다. 이 옵션은 `add`와 `update` 명령에만 유효합니다. 이러한 명령은 때때로 원격 저장소를 클론해야 합니다. 이 경우 이 옵션은 [git-clone(1)](git-clone.md) 명령에 전달됩니다.

    !!! note "Note"

        [git-clone(1)](git-clone.md)의 `--reference`, `--shared`, `--dissociate` 옵션에 대한 참고 사항을 주의 깊게 읽지 않았다면 이 옵션을 사용하지 **마세요**.

`--dissociate`

:   참조 저장소를 사용하여 클론한 후에는 더 이상 그 저장소에 의존하지 않습니다. 이 옵션은 `add`와 `update` 명령에만 유효합니다. 이러한 명령은 때때로 원격 저장소를 클론해야 합니다. 이 경우 이 옵션은 [git-clone(1)](git-clone.md) 명령에 전달됩니다.

    !!! note "Note"

        위의 `--reference` 옵션에 대한 참고(NOTE)를 확인하세요.

`--recursive`

:   서브모듈을 재귀적으로 순회합니다. 이 옵션은 `foreach`, `update`, `status`, `sync` 명령에만 유효합니다. 작업은 현재 저장소의 서브모듈뿐 아니라 그 서브모듈 안에 중첩된 서브모듈에서도 수행됩니다(계속해서 그 안쪽도 마찬가지).

`--depth=<depth>`

:   이력이 `<depth>`개의 리비전으로 잘린 *얕은* 클론을 만듭니다. 이 옵션은 `add`와 `update` 명령에 유효합니다. [git-clone(1)](git-clone.md)을 참고하세요.

`--recommend-shallow`
`--no-recommend-shallow`

:   서브모듈의 얕은 클론을 권장하거나 권장하지 않습니다. 이 옵션은 `update` 명령에만 유효합니다. 서브모듈을 처음 클론할 때는 기본적으로 `.gitmodules` 파일이 제공하는 권장 값 `submodule.<name>.shallow`를 사용합니다. 이 권장을 무시하려면 `--no-recommend-shallow`를 사용합니다.

`-j<n>`
`--jobs=<n>`

:   `<n>`개의 작업으로 새 서브모듈을 병렬로 클론합니다. 이 옵션은 `update` 명령에만 유효합니다. 기본값은 `submodule.fetchJobs` 옵션의 값입니다. 0을 지정하면 적절한 기본값이 사용됩니다.

`--single-branch`
`--no-single-branch`

:   갱신할 때 `HEAD` 또는 `--branch`로 지정한 브랜치 하나만 클론합니다. 이 옵션은 `update` 명령에만 유효합니다.

`<path>...`

:   서브모듈의 경로입니다. 지정하면 명령은 지정된 경로에 있는 서브모듈에 대해서만 동작합니다. (이 인수는 `add`에서 필수입니다.)

## 파일

서브모듈을 초기화할 때, 상위 저장소의 최상위 디렉터리에 있는 `.gitmodules` 파일을 사용하여 각 서브모듈의 URL을 찾습니다. 이 파일은 `$GIT_DIR/config`와 같은 형식이어야 합니다. 각 서브모듈 URL의 키는 `submodule.<name>.url`입니다. 자세한 내용은 [gitmodules(5)](gitmodules.md)를 참고하세요.

## 함께 보기

[gitsubmodules(7)](gitsubmodules.md), [gitmodules(5)](gitmodules.md).

## GIT

[git(1)](git.md) 모음의 일부입니다.
