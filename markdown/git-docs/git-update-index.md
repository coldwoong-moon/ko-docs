<!-- 원문: https://git-scm.com/docs/git-update-index | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-update-index(1)

## 이름

git-update-index - 작업 트리의 파일 내용을 인덱스에 등록하기

## 개요

```text
git update-index
             [--add] [--remove | --force-remove] [--replace]
             [--refresh] [-q] [--unmerged] [--ignore-missing]
             [(--cacheinfo <mode>,<object>,<file>)…]
             [--chmod=(+|-)x]
             [--[no-]assume-unchanged]
             [--[no-]skip-worktree]
             [--[no-]ignore-skip-worktree-entries]
             [--[no-]fsmonitor-valid]
             [--ignore-submodules]
             [--[no-]split-index]
             [--[no-|test-|force-]untracked-cache]
             [--[no-]fsmonitor]
             [--really-refresh] [--unresolve] [--again | -g]
             [--info-only] [--index-info]
             [-z] [--stdin] [--index-version <n>]
             [--show-index-version]
             [--verbose]
             [--] [<file>…]
```

## 설명

인덱스를 수정합니다. 언급된 각 파일이 인덱스에 갱신되고, *병합되지 않음* 또는 *갱신 필요* 상태가 해제됩니다.

인덱스에 대한 가장 일반적인 작업 중 일부를 더 사용자 친화적으로 수행하는 방법은 [git-add(1)](git-add.md)도 참고하세요.

*git update-index*가 전달받은 파일을 처리하는 방식은 다음과 같은 다양한 옵션으로 수정할 수 있습니다.

## 옵션

`--add`

:   지정된 파일이 아직 인덱스에 없으면 추가합니다. 기본 동작은 새 파일을 무시하는 것입니다.

`--remove`

:   지정된 파일이 인덱스에 있지만 실제로는 없으면 제거합니다. 기본 동작은 제거된 파일을 무시하는 것입니다.

`--refresh`

:   현재 인덱스를 살펴보고 stat() 정보를 검사하여 병합이나 갱신이 필요한지 확인합니다.

`-q`

:   조용히 동작합니다. --refresh가 인덱스를 갱신해야 한다고 판단하면 기본 동작은 오류로 종료하는 것입니다. 이 옵션은 그래도 *git update-index*가 계속 진행하게 합니다.

`--ignore-submodules`

:   서브모듈을 갱신하려고 시도하지 않습니다. 이 옵션은 --refresh보다 앞에 전달할 때만 존중됩니다.

`--unmerged`

:   --refresh가 인덱스에서 병합되지 않은 변경 사항을 발견하면 기본 동작은 오류로 종료하는 것입니다. 이 옵션은 그래도 *git update-index*가 계속 진행하게 합니다.

`--ignore-missing`

:   --refresh 중에 누락된 파일을 무시합니다.

--cacheinfo &lt;mode&gt;,&lt;object&gt;,&lt;path&gt;
--cacheinfo &lt;mode&gt; &lt;object&gt; &lt;path&gt;

:   지정된 정보를 인덱스에 직접 삽입합니다. 하위 호환성을 위해 이 세 인수를 별도의 세 매개변수로 지정할 수도 있지만, 새 사용자는 단일 매개변수 형식을 사용하는 것이 좋습니다.

`--index-info`

:   표준 입력에서 인덱스 정보를 읽습니다.

`--chmod=(+|-)x`

:   갱신된 파일에 실행 권한을 설정합니다.

`--assume-unchanged`
`--no-assume-unchanged`

:   이 플래그를 지정하면 경로에 대해 기록된 객체 이름은 갱신되지 않습니다. 대신 이 옵션은 경로의 "변경되지 않음으로 가정(assume unchanged)" 비트를 설정/해제합니다. "변경되지 않음으로 가정" 비트가 켜져 있으면 사용자는 파일을 변경하지 않겠다고 약속하는 것이며, Git은 작업 트리 파일이 인덱스에 기록된 것과 일치한다고 가정할 수 있습니다. 작업 트리 파일을 변경하려면 비트를 해제하여 Git에 알려야 합니다. 이는 lstat(2) 시스템 호출이 매우 느린 파일 시스템(예: cifs)에서 큰 프로젝트로 작업할 때 도움이 되기도 합니다.

    Git이 인덱스에서 이 파일을 수정해야 하는 경우(예: 커밋을 병합할 때) Git은 (정상적으로 처리하며) 실패합니다. 따라서 추적되지 않는 것으로 가정한 파일이 업스트림에서 변경되면 상황을 수동으로 처리해야 합니다.

`--really-refresh`

:   `--refresh`와 비슷하지만, "변경되지 않음으로 가정" 설정과 관계없이 stat 정보를 무조건 검사합니다.

`--skip-worktree`
`--no-skip-worktree`

:   이러한 플래그 중 하나를 지정하면 경로에 대해 기록된 객체 이름은 갱신되지 않습니다. 대신 이 옵션들은 경로의 "skip-worktree" 비트를 설정하고 해제합니다. 자세한 내용은 아래의 "Skip-worktree 비트" 절을 참고하세요.

`--ignore-skip-worktree-entries`
`--no-ignore-skip-worktree-entries`

:   `--remove` 옵션을 지정했더라도 skip-worktree("인덱스 전용"이라고도 함) 항목을 제거하지 않습니다.

`--fsmonitor-valid`
`--no-fsmonitor-valid`

:   이러한 플래그 중 하나를 지정하면 경로에 대해 기록된 객체 이름은 갱신되지 않습니다. 대신 이 옵션들은 경로의 "fsmonitor valid" 비트를 설정하고 해제합니다. 자세한 내용은 아래의 "파일 시스템 모니터" 절을 참고하세요.

`-g`
`--again`

:   인덱스 항목이 `HEAD` 커밋의 항목과 다른 경로에 대해 *git update-index* 자체를 실행합니다.

`--unresolve`

:   병합 중에 파일의 *병합되지 않음* 또는 *갱신 필요* 상태가 실수로 해제된 경우 이를 복원합니다.

`--info-only`

:   이 플래그 뒤에 오는 모든 &lt;file&gt; 인수에 대해 객체 데이터베이스에 객체를 생성하지 않고, 객체 ID만 인덱스에 삽입합니다.

`--force-remove`

:   작업 디렉터리에 해당 파일이 아직 있더라도 인덱스에서 파일을 제거합니다. (--remove를 함의합니다.)

`--replace`

:   기본적으로 파일 `path`가 인덱스에 존재하면 *git update-index*는 `path/file`을 추가하려는 시도를 거부합니다. 마찬가지로 파일 `path/file`이 존재하면 파일 `path`를 추가할 수 없습니다. --replace 플래그를 사용하면 추가하려는 항목과 충돌하는 기존 항목이 경고 메시지와 함께 자동으로 제거됩니다.

`--stdin`

:   명령줄에서 경로 목록을 받는 대신 표준 입력에서 경로 목록을 읽습니다. 경로는 기본적으로 LF로 구분됩니다(즉, 한 줄에 경로 하나).

`--verbose`

:   인덱스에 추가되거나 인덱스에서 제거되는 항목을 보고합니다.

--index-version &lt;n&gt;

:   결과 인덱스를 지정된 디스크상의 형식 버전으로 기록합니다. 지원되는 버전은 2, 3, 4입니다. 현재 기본 버전은 `git add -N`과 같은 추가 기능의 사용 여부에 따라 2 또는 3입니다. `--verbose`를 함께 사용하면 이 명령 전후에 인덱스 파일이 사용하는 버전도 보고합니다.

    버전 4는 간단한 경로 이름 압축을 수행하여 큰 저장소에서 인덱스 크기를 30%~50% 줄이며, 그 결과 로드 시간이 빨라집니다. Git은 2012년 10월에 릴리스된 버전 1.8.0부터 이를 지원하며, libgit2에는 2016년에, JGit에는 2020년에 지원이 추가되었습니다. 이 매뉴얼 페이지의 이전 버전에서는 이를 "비교적 새로운" 것이라고 했지만, 요즘은 성숙한 기술로 간주해야 합니다.

`--show-index-version`

:   디스크상의 인덱스 파일이 사용하는 인덱스 형식 버전을 보고합니다. 위의 `--index-version`을 참고하세요.

`-z`

:   `--stdin` 또는 `--index-info`와 함께 사용할 때만 의미가 있습니다. 경로가 LF 대신 NUL 문자로 구분됩니다.

`--split-index`
`--no-split-index`

:   분할 인덱스 모드를 활성화하거나 비활성화합니다. 분할 인덱스 모드가 이미 활성화된 상태에서 `--split-index`를 다시 지정하면 $GIT_DIR/index의 모든 변경 사항이 공유 인덱스 파일로 다시 푸시됩니다.

    이 옵션들은 `core.splitIndex` 구성 변수의 값과 관계없이 적용됩니다([git-config(1)](git-config.md) 참고). 그러나 변경이 구성된 값에 어긋나면 경고가 표시됩니다. 다음에 인덱스를 읽을 때 구성된 값이 적용되어 이 옵션의 의도한 효과가 사라지기 때문입니다.

`--untracked-cache`
`--no-untracked-cache`

:   추적되지 않는 파일 캐시 기능을 활성화하거나 비활성화합니다. 활성화하기 전에 `--test-untracked-cache`를 사용하세요.

    이 옵션들은 `core.untrackedCache` 구성 변수의 값과 관계없이 적용됩니다([git-config(1)](git-config.md) 참고). 그러나 변경이 구성된 값에 어긋나면 경고가 표시됩니다. 다음에 인덱스를 읽을 때 구성된 값이 적용되어 이 옵션의 의도한 효과가 사라지기 때문입니다.

`--test-untracked-cache`

:   추적되지 않는 파일 캐시를 사용할 수 있는지 확인하기 위해 작업 디렉터리에서 테스트만 수행합니다. 실제로 사용하려면 이후에 `--untracked-cache`나 `--force-untracked-cache` 또는 `core.untrackedCache` 구성 변수를 사용하여 추적되지 않는 파일 캐시를 수동으로 활성화해야 합니다. 테스트가 실패하면 종료 코드는 1이고 무엇이 필요한 대로 동작하지 않는지 메시지로 설명합니다. 그렇지 않으면 종료 코드는 0이고 OK가 출력됩니다.

`--force-untracked-cache`

:   `--untracked-cache`와 같습니다. `--untracked-cache`가 `--test-untracked-cache`를 함의했지만 이 옵션은 확장을 무조건 활성화했던 이전 버전의 Git과의 하위 호환성을 위해 제공됩니다.

`--fsmonitor`
`--no-fsmonitor`

:   파일 시스템 모니터 기능을 활성화하거나 비활성화합니다. 이 옵션들은 `core.fsmonitor` 구성 변수의 값과 관계없이 적용됩니다([git-config(1)](git-config.md) 참고). 그러나 변경이 구성된 값에 어긋나면 경고가 표시됩니다. 다음에 인덱스를 읽을 때 구성된 값이 적용되어 이 옵션의 의도한 효과가 사라지기 때문입니다.

`--`

:   이후의 인수를 옵션으로 해석하지 않습니다.

`<file>`

:   작업할 파일입니다. *.*으로 시작하는 파일은 버려집니다. 여기에는 .`/file`과 `dir/./file`이 포함됩니다. 이를 원하지 않으면 더 깔끔한 이름을 사용하세요. */*로 끝나는 디렉터리와 *//*가 있는 경로에도 동일하게 적용됩니다.

## --REFRESH 사용하기

`--refresh`는 새 sha1 파일을 계산하거나 모드/내용 변경에 대해 인덱스를 최신 상태로 만들지 않습니다. 그러나 파일의 stat 정보를 인덱스와 "다시 일치시키는" 일은 **수행하므로**, 변경되지는 않았지만 stat 항목이 오래된 파일에 대해 인덱스를 새로 고칠 수 있습니다.

예를 들어 *git read-tree*를 수행한 후 stat 인덱스 세부 정보를 올바른 파일과 연결하기 위해 이 작업을 하고 싶을 것입니다.

## --CACHEINFO 또는 --INFO-ONLY 사용하기

`--cacheinfo`는 현재 작업 디렉터리에 없는 파일을 등록하는 데 사용됩니다. 이는 최소 체크아웃 병합에 유용합니다.

주어진 모드와 sha1의 파일이 path에 있는 것처럼 하려면 다음과 같이 합니다.

```text
$ git update-index --add --cacheinfo <mode>,<sha1>,<path>
```

`--info-only`는 파일을 객체 데이터베이스에 넣지 않고 등록하는 데 사용됩니다. 이는 상태 확인 전용 저장소에 유용합니다.

`--cacheinfo`와 `--info-only`는 모두 비슷하게 동작합니다. 인덱스는 갱신되지만 객체 데이터베이스는 갱신되지 않습니다. `--cacheinfo`는 객체가 데이터베이스에 있지만 파일을 로컬에서 사용할 수 없을 때 유용합니다. `--info-only`는 파일을 사용할 수 있지만 객체 데이터베이스를 갱신하고 싶지 않을 때 유용합니다.

## --INDEX-INFO 사용하기

`--index-info`는 표준 입력에서 여러 항목 정의를 제공할 수 있게 하는 더 강력한 메커니즘이며, 특별히 스크립트용으로 설계되었습니다. 다음 세 가지 형식의 입력을 받을 수 있습니다.

1. mode SP type SP sha1 TAB path

    이 형식은 `git ls-tree` 출력을 인덱스에 넣기 위한 것입니다.

2. mode SP sha1 SP stage TAB path

    이 형식은 더 높은 차수의 스테이지를 인덱스 파일에 넣기 위한 것이며 *git ls-files --stage* 출력과 일치합니다.

3. mode SP sha1 TAB path

    이 형식은 더 이상 어떤 Git 명령도 생성하지 않지만, `update-index --index-info`에서 지원되고 있으며 앞으로도 계속 지원됩니다.

더 높은 스테이지의 항목을 인덱스에 넣으려면, 먼저 해당 경로에 대해 mode=0 항목을 제공하여 경로를 제거한 다음, 필요한 입력 줄을 세 번째 형식으로 제공해야 합니다.

예를 들어 다음 인덱스에서 시작하여

```text
$ git ls-files -s
100644 8a1218a1024a212bb3db30becd860315f9f3ac52 0       frotz
```

`--index-info`에 다음 입력을 제공할 수 있습니다.

```text
$ git update-index --index-info
0 0000000000000000000000000000000000000000      frotz
100644 8a1218a1024a212bb3db30becd860315f9f3ac52 1       frotz
100755 8a1218a1024a212bb3db30becd860315f9f3ac52 2       frotz
```

입력의 첫 번째 줄은 경로를 제거하기 위해 모드로 0을 제공합니다. SHA-1은 형식이 올바르기만 하면 무엇이든 상관없습니다. 그런 다음 두 번째와 세 번째 줄은 해당 경로에 대한 스테이지 1과 스테이지 2 항목을 제공합니다. 위의 작업 후에는 다음과 같은 결과가 됩니다.

```text
$ git ls-files -s
100644 8a1218a1024a212bb3db30becd860315f9f3ac52 1       frotz
100755 8a1218a1024a212bb3db30becd860315f9f3ac52 2       frotz
```

## “변경되지 않음으로 가정” 비트 사용하기

Git의 많은 작업은 파일 시스템에 효율적인 `lstat`(`2`) 구현이 있어, 작업 트리 파일의 `st_mtime` 정보를 적은 비용으로 검사하여 파일 내용이 인덱스 파일에 기록된 버전에서 변경되었는지 확인할 수 있다는 것에 의존합니다. 안타깝게도 일부 파일 시스템은 `lstat`(`2`)가 비효율적입니다. 사용 중인 파일 시스템이 그중 하나라면, 변경하지 않은 경로에 "변경되지 않음으로 가정" 비트를 설정하여 Git이 이 검사를 하지 않게 할 수 있습니다. 경로에 이 비트를 설정한다고 해서 Git이 파일 내용을 검사하여 변경되었는지 확인하는 것은 아닙니다. Git은 모든 검사를 생략하고 변경되지 **않았다고** 가정합니다. 작업 트리 파일을 변경할 때는, 수정하기 전이나 후에 "변경되지 않음으로 가정" 비트를 해제하여 Git에 명시적으로 알려야 합니다.

"변경되지 않음으로 가정" 비트를 설정하려면 `--assume-unchanged` 옵션을 사용합니다. 해제하려면 `--no-assume-unchanged`를 사용합니다. 어떤 파일에 "변경되지 않음으로 가정" 비트가 설정되어 있는지 확인하려면 `git ls-files -v`를 사용합니다([git-ls-files(1)](git-ls-files.md) 참고).

이 명령은 `core.ignorestat` 구성 변수를 확인합니다. 이 값이 true이면 `git update-index paths..`.로 갱신된 경로와, 인덱스와 작업 트리를 모두 갱신하는 다른 Git 명령(예: *git apply --index*, *git checkout-index -u*, *git read-tree -u*)으로 갱신된 경로가 자동으로 "변경되지 않음으로 가정"으로 표시됩니다. `git update-index --refresh`가 작업 트리 파일이 인덱스와 일치한다고 판단하더라도 "변경되지 않음으로 가정" 비트는 설정되지 **않습니다**(이를 "변경되지 않음으로 가정"으로 표시하려면 `git update-index --really-refresh`를 사용하세요).

사용자가 때때로 assume-unchanged 비트와 skip-worktree 비트를 혼동합니다. 차이점에 대한 설명은 아래 "Skip-worktree 비트" 절의 마지막 문단을 참고하세요.

## 예제

이미 체크아웃된 파일만 갱신하고 새로 고치려면 다음과 같이 합니다.

```text
$ git checkout-index -n -f -a && git update-index --ignore-missing --refresh
```

`core.ignorestat`가 설정된 비효율적인 파일 시스템에서

:   <span></span>

    ```text
    $ git update-index --really-refresh              (1)
    $ git update-index --no-assume-unchanged foo.c   (2)
    $ git diff --name-only                           (3)
    $ edit foo.c
    $ git diff --name-only                           (4)
    M foo.c
    $ git update-index foo.c                         (5)
    $ git diff --name-only                           (6)
    $ edit foo.c
    $ git diff --name-only                           (7)
    $ git update-index --no-assume-unchanged foo.c   (8)
    $ git diff --name-only                           (9)
    M foo.c
    ```

    1. 인덱스와 일치하는 경로에 "변경되지 않은 것으로 가정(assume unchanged)" 비트를 설정하도록 lstat(2)를 강제로 실행합니다.
    2. 편집할 경로로 표시합니다.
    3. lstat(2)를 실행하고 인덱스가 경로와 일치함을 확인합니다.
    4. lstat(2)를 실행하고 인덱스가 경로와 일치하지 **않음**을 확인합니다.
    5. 새 버전을 인덱스에 등록하면 "변경되지 않은 것으로 가정" 비트가 설정됩니다.
    6. 그리고 변경되지 않은 것으로 가정합니다.
    7. 편집한 후에도 마찬가지입니다.
    8. 나중에 변경 사실을 알려 줄 수 있습니다.
    9. 이제 lstat(2)로 확인해 변경되었음을 알아냅니다.

## Skip-worktree 비트

Skip-worktree 비트는 (긴) 한 문장으로 정의할 수 있습니다. 합리적으로 가능한 경우 파일을 작업 디렉터리에 쓰지 말고, 파일이 작업 디렉터리에 없으면 변경되지 않은 것으로 취급하도록 git에 지시하는 비트입니다.

모든 git 명령이 이 비트를 고려하는 것은 아니며, 일부 명령은 부분적으로만 지원합니다.

skip-worktree 비트와 관련된 update-index 플래그와 read-tree 기능은 skip-worktree 비트를 훨씬 쉽게 구성하고 다룰 수 있는 [git-sparse-checkout(1)](git-sparse-checkout.md) 명령이 도입되기 전에 만들어졌습니다. 작업 트리를 줄여 저장소에 있는 파일의 일부만 다루려는 경우, 저수준의 update-index와 read-tree 기본 명령보다 [git-sparse-checkout(1)](git-sparse-checkout.md)을 사용할 것을 강력히 권장합니다.

skip-worktree 비트의 주된 목적은 희소 체크아웃, 즉 경로의 일부만 있는 작업 디렉터리를 사용할 수 있게 하는 것입니다. skip-worktree 비트가 설정되어 있으면 Git 명령(`switch`, `pull`, `merge` 등)은 해당 파일을 쓰지 않으려고 합니다. 하지만 병합이나 리베이스 중의 충돌과 같은 중요한 경우에는 이 명령들이 그러한 파일을 쓰기도 합니다. 또한 Git 명령은 그러한 파일이 없는 것을 의도적인 삭제로 취급하지 않습니다. 예를 들어 `git add -u`는 이러한 파일의 삭제를 스테이징하지 않으며, `git commit -a`도 이 파일들을 삭제하는 커밋을 만들지 않습니다.

이 비트는 assume-unchanged 비트와 비슷해 보이지만 목표가 다릅니다. assume-unchanged 비트는 파일을 작업 트리에 그대로 두되, Git이 변경 여부를 확인하지 않고 파일이 바뀌지 않았다고 추정하게 하기 위한 것입니다(다만 파일을 stat하지 않고도 바뀌었음을 알아낼 수 있으면 변경 사항을 자유롭게 기록할 수 있습니다). skip-worktree는 파일이 없는 것을 무시하고, 보통 작업 디렉터리의 많은 부분을 업데이트하는 명령(`checkout`, `switch`, `pull` 등)에서 가능하면 그 파일을 업데이트하지 않으며, 파일이 없다는 사실을 커밋에 기록하지 않도록 Git에 지시합니다. 희소 체크아웃(`git sparse-checkout`으로 설정하거나 core.sparseCheckout을 true로 구성한 경우)에서 파일이 인덱스에는 skip-worktree로 표시되어 있지만 작업 트리에 있으면, Git은 그 파일의 skip-worktree 비트를 지웁니다.

## 분할 인덱스

이 모드는 인덱스가 매우 큰 저장소를 위해 설계되었으며, 그러한 인덱스를 반복해서 쓰는 데 걸리는 시간을 줄이는 것을 목표로 합니다.

이 모드에서는 인덱스가 $GIT_DIR/index와 $GIT_DIR/sharedindex.&lt;SHA-1&gt; 두 파일로 분할됩니다. 변경 사항은 분할 인덱스인 $GIT_DIR/index에 쌓이고, 공유 인덱스 파일은 모든 인덱스 항목을 담은 채 바뀌지 않습니다.

분할 인덱스의 항목 수가 splitIndex.maxPercentChange 구성 변수로 지정한 수준에 이르면 분할 인덱스의 모든 변경 사항이 공유 인덱스 파일로 다시 반영됩니다([git-config(1)](git-config.md) 참고).

새 공유 인덱스 파일이 만들어질 때마다, 수정 시간이 splitIndex.sharedIndexExpire 구성 변수로 지정한 것보다 오래된 공유 인덱스 파일은 삭제됩니다([git-config(1)](git-config.md) 참고).

아직 사용 중인 공유 인덱스 파일이 삭제되지 않도록, 공유 인덱스 파일을 기반으로 하는 새 분할 인덱스가 만들어지거나 읽힐 때마다 공유 인덱스 파일의 수정 시간이 현재 시간으로 업데이트됩니다.

## 추적하지 않는 파일 캐시

이 캐시는 `git status`처럼 추적하지 않는 파일을 파악해야 하는 명령의 속도를 높이기 위한 것입니다.

이 기능은 작업 트리 디렉터리의 mtime을 기록해 두고, mtime이 바뀌지 않은 디렉터리는 읽지 않으며 그 안의 파일에 대한 stat 호출도 생략하는 방식으로 동작합니다. 이 기능이 동작하려면 디렉터리 안의 파일이 추가, 수정, 삭제될 때 기반 운영 체제와 파일 시스템이 디렉터리의 `st_mtime` 필드를 바꾸어야 합니다.

파일 시스템이 이를 지원하는지는 `--test-untracked-cache` 옵션으로 테스트할 수 있습니다. 이전 버전의 Git에서는 `--untracked-cache` 옵션이 이 테스트를 암묵적으로 수행했지만, 이제는 그렇지 않습니다.

이 기능을 활성화(또는 비활성화)하려면 각 저장소에서 `git update-index`에 `--untracked-cache` 옵션을 사용하는 것보다 `core.untrackedCache` 구성 변수([git-config(1)](git-config.md) 참고)를 사용하는 편이 더 쉽습니다. 특히 사용하는 모든 저장소에 적용하려는 경우에 그렇습니다. `$HOME/.gitconfig`에서 구성 변수를 한 번만 `true`(또는 `false`)로 설정하면 다루는 모든 저장소에 적용되기 때문입니다.

`core.untrackedCache` 구성 변수를 바꾸면 다음에 명령이 인덱스를 읽을 때 추적하지 않는 파일 캐시가 인덱스에 추가되거나 제거됩니다. 반면 `--[no-|force-]untracked-cache`를 사용하면 추적하지 않는 파일 캐시가 즉시 인덱스에 추가되거나 제거됩니다.

2.17 이전의 추적하지 않는 파일 캐시에는, 디렉터리를 다른 디렉터리에 대한 심볼릭 링크로 바꾸면 git이 추적하는 파일을 추적하지 않는 파일로 잘못 표시할 수 있는 버그가 있었습니다. git.git의 "status: add a failing test showing a core.untrackedCache bug" 커밋을 참고하세요. 이를 해결하는 방법은 다음과 같습니다(앞으로 발견될 다른 버그에도 통할 수 있습니다).

```text
$ git -c core.untrackedCache=false status
```

이 버그는 추적되지 않는 파일 캐시의 내부 구조와 관련하여, 심볼릭 링크가 아니라 디렉터리를 파일로 대체하는 경우에도 영향을 주는 것으로 나타났지만, 이로 인해 "git status" 출력이 잘못된 사례는 보고되지 않았습니다.

또한 2.17 이전의 git 버전이 기록한 기존 인덱스가 더 이상 존재하지 않는 디렉터리를 참조하여, "git status"에서 "could not open directory" 경고가 많이 출력될 수 있는 경우도 있습니다. 이는 이전에는 조용히 버려지던 기존 문제에 대한 새로운 경고입니다.

위에서 설명한 버그와 마찬가지로, 해결 방법은 `core.untrackedCache=false`로 "git status"를 한 번 실행하여 남아 있는 잘못된 데이터를 비우는 것입니다.

## 파일 시스템 모니터

이 기능은 작업 디렉터리가 큰 저장소에서 git 작업의 속도를 높이기 위한 것입니다.

이 기능을 사용하면 어떤 파일이 수정되었는지 알려줄 수 있는 파일 시스템 모니터([git-fsmonitor--daemon(1)](git-fsmonitor--daemon.md)과 [githooks(5)](githooks.md)의 "fsmonitor-watchman" 절 참고)와 git이 함께 동작할 수 있습니다. 이를 통해 git은 수정된 파일을 찾기 위해 모든 파일에 lstat()을 호출하지 않아도 됩니다.

추적되지 않는 파일 캐시와 함께 사용하면, 새 파일을 찾기 위해 작업 디렉터리 전체를 검색하는 비용을 피하여 성능을 더욱 향상시킬 수 있습니다.

이 기능을 활성화(또는 비활성화)하려면, 각 저장소에서 `git update-index`에 `--fsmonitor` 옵션을 사용하는 것보다 `core.fsmonitor` 구성 변수([git-config(1)](git-config.md) 참고)를 사용하는 것이 더 쉽습니다. 특히 사용하는 모든 저장소에 적용하려는 경우 그렇습니다. `$HOME/.gitconfig`에 구성 변수를 한 번만 설정하면 다루는 모든 저장소에 영향을 주기 때문입니다.

`core.fsmonitor` 구성 변수를 변경하면, 다음에 명령이 인덱스를 읽을 때 파일 시스템 모니터가 인덱스에 추가되거나 인덱스에서 제거됩니다. `--[no-]fsmonitor`를 사용하면 파일 시스템 모니터가 즉시 인덱스에 추가되거나 인덱스에서 제거됩니다.

## 구성

이 명령은 `core.filemode` 구성 변수를 따릅니다. 저장소가 실행 비트를 신뢰할 수 없는 파일 시스템에 있으면 이 값을 *false*로 설정해야 합니다([git-config(1)](git-config.md) 참고). 그러면 인덱스에 기록된 파일 모드와 파일 시스템의 파일 모드가 실행 비트에서만 다른 경우, 이 명령은 그 차이를 무시합니다. 이런 불운한 파일 시스템에서는 *git update-index --chmod=*을 사용해야 할 수도 있습니다.

이와 매우 비슷하게, `core.symlinks` 구성 변수를 *false*로 설정하면([git-config(1)](git-config.md) 참고) 심볼릭 링크가 일반 파일로 체크아웃되며, 이 명령은 기록된 파일 모드를 심볼릭 링크에서 일반 파일로 수정하지 않습니다.

이 명령은 `core.ignorestat` 구성 변수를 확인합니다. 위의 *“변경되지 않음으로 가정” 비트 사용하기* 절을 참고하세요.

이 명령은 `core.trustctime` 구성 변수도 확인합니다. 아이노드 변경 시각이 Git 외부의 무언가에 의해 정기적으로 수정되는 경우에 유용할 수 있습니다(파일 시스템 크롤러와 백업 시스템은 처리한 파일을 표시하는 데 ctime을 사용함)([git-config(1)](git-config.md) 참고).

추적되지 않는 파일 캐시 확장은 `core.untrackedCache` 구성 변수로 활성화할 수 있습니다([git-config(1)](git-config.md) 참고).

## 참고

사용자는 추적 중인 파일의 변경 사항을 무시하도록 Git에 지시하기 위해 assume-unchanged 비트와 skip-worktree 비트를 사용하려고 하는 경우가 많습니다. Git은 특정 작업을 수행할 때 여전히 작업 트리 파일을 인덱스와 비교하여 검사할 수 있으므로, 이는 예상대로 동작하지 않습니다. 일반적으로 Git은 추적 중인 파일의 변경 사항을 무시하는 방법을 제공하지 않으므로 다른 해결책을 권장합니다.

예를 들어 변경하려는 파일이 일종의 구성 파일이라면, 저장소에 샘플 구성 파일을 포함하고 이를 무시되는 이름으로 복사하여 수정할 수 있습니다. 샘플 파일을 템플릿으로 취급하여 자동으로 수정하고 복사하는 스크립트를 저장소에 포함할 수도 있습니다.

## 함께 보기

[git-config(1)](git-config.md), [git-add(1)](git-add.md), [git-ls-files(1)](git-ls-files.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
