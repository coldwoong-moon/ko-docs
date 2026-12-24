<!-- 원문: https://git-scm.com/docs/git-bisect | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-bisect(1)

## 이름

git-bisect - 이진 탐색을 사용하여 버그를 도입한 커밋 찾기

## 개요

```text
git bisect start [--term-(bad|new)=<term-new> --term-(good|old)=<term-old>]
		 [--no-checkout] [--first-parent] [--reset-when-found[=<where>]] [<bad> [<good>…]] [--] [<pathspec>…]
git bisect (bad|new|<term-new>) [<rev>]
git bisect (good|old|<term-old>) [<rev>…]
git bisect terms [--term-(good|old) | --term-(bad|new)]
git bisect skip [(<rev>|<range>)…]
git bisect next
git bisect reset [<commit>]
git bisect (visualize|view)
git bisect replay <logfile>
git bisect log
git bisect run [--reset-when-found[=<where>]] <cmd> [<arg>…]
git bisect help
```

## 설명

이 명령은 이진 탐색 알고리즘을 사용하여 프로젝트 이력에서 어떤 커밋이 버그를 도입했는지 찾습니다. 먼저 버그가 있다고 알려진 "bad" 커밋과 버그가 도입되기 전이라고 알려진 "good" 커밋을 지정하여 사용합니다. 그러면 `git bisect`는 이 두 끝점 사이에서 커밋 하나를 골라, 선택된 커밋이 "good"인지 "bad"인지 묻습니다. 변경을 도입한 정확한 커밋을 찾을 때까지 계속 범위를 좁혀 나갑니다.

사실 `git bisect`는 프로젝트의 **어떤** 속성이든 그것을 변경한 커밋을 찾는 데 사용할 수 있습니다. 예를 들어 버그를 고친 커밋이나 벤치마크의 성능을 향상시킨 커밋을 찾을 수 있습니다. 이러한 더 일반적인 용도를 지원하기 위해 "good"과 "bad" 대신 "old"와 "new"라는 용어를 사용하거나 직접 용어를 선택할 수 있습니다. 자세한 내용은 아래의 "대체 용어" 절을 참고하세요.

### 기본 bisect 명령: start, bad, good

예를 들어 프로젝트의 `v2.6.13-rc2` 버전에서는 동작한다고 알려진 기능을 망가뜨린 커밋을 찾으려 한다고 가정합시다. 다음과 같이 bisect 세션을 시작합니다.

```text
$ git bisect start
$ git bisect bad                 # Current version is bad
$ git bisect good v2.6.13-rc2    # v2.6.13-rc2 is known to be good
```

bad 커밋과 good 커밋을 각각 하나 이상 지정하면 `git bisect`는 그 이력 범위의 중간에 있는 커밋을 선택하여 체크아웃하고 다음과 비슷한 내용을 출력합니다.

```text
Bisecting: 675 revisions left to test after this (roughly 10 steps)
```

이제 체크아웃된 버전을 컴파일하고 테스트해야 합니다. 그 버전이 올바르게 동작하면 다음을 입력합니다.

```text
$ git bisect good
```

그 버전이 망가져 있으면 다음을 입력합니다.

```text
$ git bisect bad
```

그러면 `git bisect`는 다음과 같이 응답합니다.

```text
Bisecting: 337 revisions left to test after this (roughly 9 steps)
```

이 과정을 계속 반복합니다. 트리를 컴파일하고 테스트한 다음, good인지 bad인지에 따라 `git bisect good` 또는 `git bisect bad`를 실행하여 테스트가 필요한 다음 커밋을 요청합니다.

결국 더 이상 검사할 리비전이 남지 않게 되면 명령은 최초의 bad 커밋에 대한 설명을 출력합니다. 참조 `refs/bisect/bad`는 그 커밋을 가리키는 상태로 남습니다.

### bisect reset

bisect 세션이 끝난 후 이분 탐색 상태를 정리하고 원래의 `HEAD`로 돌아가려면 다음 명령을 실행합니다.

```text
git bisect reset
```

기본적으로 이 명령은 트리를 `git bisect start` 이전에 체크아웃되어 있던 커밋으로 되돌립니다. (새로 `git bisect start`를 실행해도 이전 이분 탐색 상태를 정리하므로 마찬가지로 되돌아갑니다.)

선택적 인수를 사용하면 대신 다른 커밋으로 돌아갈 수 있습니다.

```text
git bisect reset <commit>
```

예를 들어 `git bisect reset bisect/bad`는 최초의 bad 리비전을 체크아웃하고, `git bisect reset HEAD`는 현재 이분 탐색 커밋에 그대로 머물며 커밋 전환을 전혀 하지 않습니다.

### 대체 용어

때로는 무언가를 망가뜨린 커밋이 아니라, 어떤 다른 "old" 상태와 "new" 상태 사이의 변화를 일으킨 커밋을 찾는 경우가 있습니다. 예를 들어 특정 수정 사항을 도입한 커밋을 찾고 있을 수 있습니다. 또는 소스 코드 파일 이름이 마침내 모두 회사의 명명 표준으로 변환된 첫 번째 커밋을 찾고 있을 수도 있습니다. 그 밖에 무엇이든 가능합니다.

그런 경우 "변경 전 상태"와 "변경 후 상태"를 가리키는 데 "good"과 "bad"라는 용어를 사용하면 매우 혼란스러울 수 있습니다. 그래서 대신 "good"과 "bad" 자리에 각각 "old"와 "new"라는 용어를 사용할 수 있습니다. (다만 한 세션에서 "good", "bad"를 "old", "new"와 섞어 사용할 수는 없다는 점에 유의하세요.)

이 더 일반적인 용도에서는 `git bisect`에 어떤 속성을 가진 "new" 커밋과 그 속성이 없는 "old" 커밋을 제공합니다. `git bisect`가 커밋을 체크아웃할 때마다 그 커밋에 해당 속성이 있는지 테스트합니다. 속성이 있으면 커밋을 "new"로 표시하고, 없으면 "old"로 표시합니다. 이분 탐색이 끝나면 `git bisect`는 어떤 커밋이 그 속성을 도입했는지 보고합니다.

"good"과 bad 대신 "old"와 "new"를 사용하려면 커밋을 인수로 주지 않고 `git bisect start`를 실행한 다음, 아래 명령을 실행하여 커밋을 추가해야 합니다.

```text
git bisect old [<rev>]
```

이 명령은 커밋이 찾고 있는 변경 이전의 것임을 나타냅니다. 또는 다음을 사용합니다.

```text
git bisect new [<rev>…]
```

이 명령은 커밋이 변경 이후의 것임을 나타냅니다.

현재 사용 중인 용어를 다시 확인하려면 다음을 사용합니다.

```text
git bisect terms
```

`git bisect terms --term-old` 또는 `git bisect terms --term-good`으로 old 용어만 얻을 수 있습니다. `git bisect terms --term-new`와 `git bisect terms --term-bad`를 사용하면 찾고 있는 변경보다 더 최근의 커밋을 무엇이라고 부르는지 알 수 있습니다.

"bad"/"good"이나 "new"/"old" 대신 자신만의 용어를 사용하고 싶다면, 다음과 같이 이분 탐색을 시작하여 원하는 이름을 무엇이든 선택할 수 있습니다(`reset`, `start` 등 기존 bisect 하위 명령은 제외).

```text
git bisect start --term-old <term-old> --term-new <term-new>
```

예를 들어 성능 회귀를 도입한 커밋을 찾고 있다면 다음과 같이 사용할 수 있습니다.

```text
$ git bisect start --term-old fast --term-new slow
```

또는 버그를 고친 커밋을 찾고 있다면 다음과 같이 사용할 수 있습니다.

```text
$ git bisect start --term-new fixed --term-old broken
```

그런 다음 `git bisect good`과 `git bisect bad` 대신 `git bisect <term-old>`와 `git bisect <term-new>`를 사용하여 커밋을 표시합니다.

### bisect visualize/view

현재 남아 있는 의심 커밋을 `gitk`에서 보려면 이분 탐색 과정 중에 다음 명령을 실행합니다(`visualize` 대신 하위 명령 `view`를 사용할 수도 있습니다).

```text
$ git bisect visualize
```

Git은 다음과 같은 여러 환경 변수를 통해 그래픽 환경을 감지합니다.

`DISPLAY`

:   Unix 시스템의 X Window System 환경에서 설정됩니다.

`SESSIONNAME`

:   Cygwin의 대화형 데스크톱 세션에서 설정됩니다.

`MSYSTEM`

:   Msys2와 Git for Windows에서 설정됩니다.

`SECURITYSESSIONID`

:   macOS의 대화형 데스크톱 세션에서 설정될 수 있습니다.

이 환경 변수 중 어느 것도 설정되어 있지 않으면 대신 `git log`가 사용됩니다. `-p`와 `--stat` 같은 명령줄 옵션을 지정할 수도 있습니다.

```text
$ git bisect visualize --stat
```

### bisect log와 bisect replay

리비전을 good 또는 bad로 표시한 후, 지금까지 수행한 내용을 보려면 다음 명령을 실행합니다.

```text
$ git bisect log
```

리비전의 상태를 잘못 지정한 것을 발견했다면, 이 명령의 출력을 파일에 저장하고 잘못된 항목을 제거하도록 편집한 다음, 아래 명령을 실행하여 올바른 상태로 돌아갈 수 있습니다.

```text
$ git bisect reset
$ git bisect replay that-file
```

### 커밋 테스트 피하기

bisect 세션 도중에 제안된 리비전이 테스트하기에 좋지 않다는 것을 알게 되면(예: 빌드에 실패하는데 그 실패가 추적 중인 버그와 아무 관련이 없다는 것을 아는 경우), 근처의 커밋을 수동으로 선택하여 대신 테스트할 수 있습니다.

예를 들면 다음과 같습니다.

```text
$ git bisect good/bad                   # previous round was good or bad.
Bisecting: 337 revisions left to test after this (roughly 9 steps)
$ git bisect visualize                  # oops, that is uninteresting.
$ git reset --hard HEAD~3               # try 3 revisions before what
                                        # was suggested
```

그런 다음 선택한 리비전을 컴파일하고 테스트한 뒤, 평소와 같은 방법으로 그 리비전을 good 또는 bad로 표시합니다.

### bisect skip

근처의 커밋을 직접 선택하는 대신 다음 명령을 실행하여 Git에 맡길 수 있습니다.

```text
$ git bisect skip                 # Current version cannot be tested
```

그러나 찾고 있는 커밋과 인접한 커밋을 건너뛰면 Git은 그 커밋들 중 어느 것이 최초의 bad 커밋인지 정확히 알 수 없습니다.

범위 표기법을 사용하여 커밋 하나가 아니라 커밋 범위를 건너뛸 수도 있습니다. 예를 들면 다음과 같습니다.

```text
$ git bisect skip v2.5..v2.6
```

이는 `v2.5` 이후부터 `v2.6`까지(끝 포함)의 커밋을 테스트하지 않도록 bisect 과정에 알립니다.

범위의 첫 번째 커밋도 건너뛰려면 다음 명령을 실행해야 한다는 점에 유의하세요.

```text
$ git bisect skip v2.5 v2.5..v2.6
```

이는 `v2.5`와 `v2.6` 사이의 커밋(양 끝 포함)을 건너뛰도록 bisect 과정에 알립니다.

### bisect next

일반적으로 리비전을 good 또는 bad로 표시하면 Git은 테스트할 다음 리비전을 자동으로 계산하여 체크아웃합니다. 하지만 다음 이분 탐색 단계를 명시적으로 요청해야 하는 경우 다음을 사용할 수 있습니다.

```text
$ git bisect next
```

다른 리비전을 체크아웃하여 이분 탐색 과정을 중단한 후 다시 이어 갈 때 이 명령을 사용할 수 있습니다.

### bisect start에 더 많은 매개변수를 지정하여 이분 탐색 줄이기

추적 중인 문제가 트리의 어느 부분과 관련되어 있는지 안다면, `bisect start` 명령을 실행할 때 pathspec 매개변수를 지정하여 시도 횟수를 더 줄일 수 있습니다.

```text
$ git bisect start -- arch/i386 include/asm-i386
```

둘 이상의 good 커밋을 미리 알고 있다면, `bisect start` 명령을 실행할 때 bad 커밋 바로 뒤에 모든 good 커밋을 지정하여 이분 탐색 공간을 좁힐 수 있습니다.

```text
$ git bisect start v2.6.20-rc6 v2.6.20-rc4 v2.6.20-rc1 --
                   # v2.6.20-rc6 is bad
                   # v2.6.20-rc4 and v2.6.20-rc1 are good
```

### bisect run

현재 소스 코드가 good인지 bad인지 알려 줄 수 있는 스크립트가 있다면 다음 명령을 실행하여 이분 탐색할 수 있습니다.

```text
git bisect run <cmd> [<arg>…]
```

`<arg>`와 함께 실행되는 `<cmd>`는 현재 소스 코드가 good/old이면 코드 0으로 종료해야 하고, 현재 소스 코드가 bad/new이면 125를 제외한 1에서 127 사이(양 끝 포함)의 코드로 종료해야 한다는 점에 유의하세요.

그 밖의 종료 코드는 bisect 과정을 중단시킵니다. `exit`(`-1`)로 종료하는 프로그램은 값이 &amp; `0377`로 잘리므로 `$`? = 255를 남긴다는 점에 유의해야 합니다(`exit`(3) 매뉴얼 페이지 참고).

특수 종료 코드 125는 현재 소스 코드를 테스트할 수 없을 때 사용해야 합니다. 스크립트가 이 코드로 종료되면 현재 리비전을 건너뜁니다(위의 `git bisect skip` 참고). 이 목적으로 사용할 수 있는 합리적인 값 중 가장 큰 값으로 125를 선택했습니다. 126과 127은 POSIX 셸이 특정 오류 상태를 알리는 데 사용하기 때문입니다(127은 명령을 찾을 수 없음, 126은 명령을 찾았지만 실행할 수 없음을 나타냅니다. `bisect run`의 입장에서는 스크립트의 일반적인 오류이므로 이러한 세부 사항은 중요하지 않습니다).

bisect 세션 중에는 테스트 중인 리비전에 임시 수정(예: 헤더 파일에서 `s/`#define `DEBUG 0/`#define `DEBUG 1/`, 또는 "이 커밋이 없는 리비전은 이 이분 탐색이 관심을 두지 않는 다른 문제를 우회하기 위해 이 패치를 적용해야 함")을 적용하고 싶은 경우가 자주 있을 수 있습니다.

이런 상황에 대처하기 위해, 내부의 `git bisect`가 테스트할 다음 리비전을 찾은 후 스크립트는 컴파일하기 전에 패치를 적용하고, 실제 테스트를 실행한 다음, 리비전(필요한 패치가 적용되었을 수 있음)이 테스트를 통과했는지 판단하고 나서 트리를 원래 상태로 되돌릴 수 있습니다. 마지막으로 스크립트는 `git bisect run` 명령 루프가 bisect 세션의 최종 결과를 결정할 수 있도록 실제 테스트의 상태로 종료해야 합니다.

## 옵션

`--no-checkout`

:   이분 탐색 과정의 각 반복에서 새 작업 트리를 체크아웃하지 않습니다. 대신 `BISECT_HEAD`라는 참조만 업데이트하여 테스트해야 할 커밋을 가리키게 합니다.

    이 옵션은 각 단계에서 수행할 테스트에 체크아웃된 트리가 필요하지 않을 때 유용할 수 있습니다.

    저장소가 베어 저장소이면 `--no-checkout`이 지정된 것으로 간주합니다.

`--first-parent`

:   병합 커밋을 만나면 첫 번째 부모 커밋만 따라갑니다.

    브랜치 병합을 통해 도입된 회귀를 감지할 때, 병합 커밋이 버그가 도입된 지점으로 식별되고 그 조상은 무시됩니다.

    이 옵션은 병합된 브랜치에 깨졌거나 빌드할 수 없는 커밋이 있었지만 병합 자체는 괜찮았던 경우 거짓 양성을 피하는 데 특히 유용합니다.

`--reset-when-found[=<where>]`

:   최초의 bad 커밋을 찾으면 이를 보고하고 이분 탐색 상태를 정리합니다. `<where>`는 `git bisect start` 이전에 체크아웃되어 있던 커밋으로 돌아가는 `original` 또는 최초의 bad 커밋을 체크아웃된 상태로 두는 `found`일 수 있습니다. `<where>`를 생략하면 기본값은 `original`입니다.

    이 옵션은 `git bisect start` 또는 `git bisect run`에 지정할 수 있습니다. `--no-checkout`으로 시작한 이분 탐색에는 사용할 수 없습니다.

## 예제

- v1.2와 `HEAD` 사이에서 깨진 빌드를 자동으로 이분 탐색:

    ```text
    $ git bisect start HEAD v1.2 --      # HEAD is bad, v1.2 is good
    $ git bisect run make                # "make" builds the app
    $ git bisect reset                   # quit the bisect session
    ```

- origin과 `HEAD` 사이에서 테스트 실패를 자동으로 이분 탐색:

    ```text
    $ git bisect start HEAD origin --    # HEAD is bad, origin is good
    $ git bisect run make test           # "make test" builds and tests
    $ git bisect reset                   # quit the bisect session
    ```

- 깨진 테스트 케이스를 자동으로 이분 탐색:

    ```text
    $ cat ~/test.sh
    #!/bin/sh
    make || exit 125                     # this skips broken builds
    ~/check_test_case.sh                 # does the test case pass?
    $ git bisect start HEAD HEAD~10 --   # culprit is among the last 10
    $ git bisect run ~/test.sh
    $ git bisect reset                   # quit the bisect session
    ```

    여기서는 `test.sh` 사용자 정의 스크립트를 사용합니다. 이 스크립트에서 `make`가 실패하면 현재 커밋을 건너뜁니다. `check_test_case.sh`는 테스트 케이스가 통과하면 `exit 0`을, 그렇지 않으면 `exit 1`을 실행해야 합니다.

    bisect, `make`, 테스트 프로세스와 스크립트 사이의 상호 작용을 방지하려면 `test.sh`와 `check_test_case.sh`를 모두 저장소 밖에 두는 것이 더 안전합니다.

- 임시 수정(핫픽스)을 적용하여 자동으로 이분 탐색:

    ```text
    $ cat ~/test.sh
    #!/bin/sh

    # tweak the working tree by merging the hot-fix branch
    # and then attempt a build
    if      git merge --no-commit --no-ff hot-fix &&
            make
    then
            # run project specific test and report its status
            ~/check_test_case.sh
            status=$?
    else
            # tell the caller this is untestable
            status=125
    fi

    # undo the tweak to allow clean flipping to the next commit
    git reset --hard

    # return control
    exit $status
    ```

    이 예제는 각 테스트 실행 전에 핫픽스 브랜치의 수정 사항을 적용합니다. 예를 들어 빌드 또는 테스트 환경이 바뀌어, 더 새로운 리비전에는 이미 있는 수정이 오래된 리비전에는 필요할 수 있는 경우입니다. (병합이 너무 많은 내용을 끌어오지 않도록 핫픽스 브랜치가 이분 탐색 중인 모든 리비전에 포함된 커밋을 기반으로 하는지 확인하거나, `git merge` 대신 `git cherry-pick`을 사용하세요.)

- 깨진 테스트 케이스를 자동으로 이분 탐색:

    ```text
    $ git bisect start HEAD HEAD~10 --   # culprit is among the last 10
    $ git bisect run sh -c "make || exit 125; ~/check_test_case.sh"
    $ git bisect reset                   # quit the bisect session
    ```

    이는 테스트를 한 줄로 작성하면 run 스크립트 없이도 할 수 있음을 보여 줍니다.

- 손상된 저장소에서 객체 그래프의 정상적인 영역 찾기

    ```text
    $ git bisect start HEAD <known-good-commit> [ <boundary-commit> ... ] --no-checkout
    $ git bisect run sh -c '
            GOOD=$(git for-each-ref "--format=%(objectname)" refs/bisect/good-*) &&
            git rev-list --objects BISECT_HEAD --not $GOOD >tmp.$$ &&
            git pack-objects --stdout >/dev/null <tmp.$$
            rc=$?
            rm -f tmp.$$
            test $rc = 0'

    $ git bisect reset                   # quit the bisect session
    ```

    이 경우 `git bisect run`이 끝나면 `bisect/bad`는, 도달 가능한 그래프를 `git pack-objects`가 요구하는 의미에서 완전히 순회할 수 있는 부모가 하나 이상 있는 커밋을 가리킵니다.

- 코드에서 회귀 대신 수정 사항 찾기

    ```text
    $ git bisect start
    $ git bisect new HEAD    # current commit is marked as new
    $ git bisect old HEAD~10 # the tenth commit from now is marked as old
    ```

    또는:

    ```text
    $ git bisect start --term-old broken --term-new fixed
    $ git bisect fixed
    $ git bisect broken HEAD~10
    ```

### 도움말 보기

짧은 사용법 설명을 보려면 `git bisect`를, 긴 사용법 설명을 보려면 `git bisect help` 또는 `git bisect -h`를 사용합니다.

## 함께 보기

[git bisect로 회귀와 싸우기](git-bisect-lk2009.md), [git-blame(1)](git-blame.md).

## GIT

[git(1)](git.md) 모음의 일부입니다.
