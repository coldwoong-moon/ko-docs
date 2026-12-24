<!-- 원문: https://git-scm.com/docs/git-mergetool | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-mergetool(1)

## 이름

git-mergetool - 병합 충돌 해결 도구를 실행하여 병합 충돌 해결하기

## 개요

```text
git mergetool [--tool=<tool>] [-y | --[no-]prompt] [<file>…]
```

## 설명

`git mergetool`을 사용하면 여러 병합 유틸리티 중 하나를 실행하여 병합 충돌을 해결할 수 있습니다. 보통 `git merge` 다음에 실행합니다.

&lt;file&gt; 매개변수를 하나 이상 지정하면 각 파일의 차이를 해결하기 위해 병합 도구 프로그램을 실행합니다(충돌이 없는 파일은 건너뜁니다). 디렉터리를 지정하면 해당 경로의 해결되지 않은 모든 파일이 포함됩니다. `<file>` 이름을 지정하지 않으면 `git mergetool`은 병합 충돌이 있는 모든 파일에 대해 병합 도구 프로그램을 실행합니다.

## 옵션

`-t <tool>`
`--tool=<tool>`

:   `<tool>`로 지정한 병합 해결 프로그램을 사용합니다. 유효한 값에는 `emerge`, `gvimdiff`, `kdiff3`, `meld`, `vimdiff`, `tortoisemerge`가 있습니다. 유효한 `<tool>` 설정의 목록을 보려면 `git mergetool --tool-help`를 실행하세요.

    병합 해결 프로그램을 지정하지 않으면 `git mergetool`은 구성 변수 `merge.tool`을 사용합니다. 구성 변수 `merge.tool`이 설정되어 있지 않으면 `git mergetool`이 적절한 기본값을 선택합니다.

    구성 변수 `mergetool.<tool>.path`를 설정하여 도구의 전체 경로를 명시적으로 제공할 수 있습니다. 예를 들어 `mergetool.kdiff3.path`를 설정하여 kdiff3의 절대 경로를 구성할 수 있습니다. 그렇지 않으면 `git mergetool`은 도구를 `$PATH`에서 사용할 수 있다고 가정합니다.

    알려진 병합 도구 프로그램 중 하나를 실행하는 대신, 호출할 명령줄을 구성 변수 `mergetool.<tool>.cmd`에 지정하여 `git mergetool`이 다른 프로그램을 실행하도록 사용자 지정할 수 있습니다.

    이 도구로 `git mergetool`을 호출하면(`-t` 또는 `--tool` 옵션이나 `merge.tool` 구성 변수를 통해) 구성된 명령줄이 호출됩니다. 이때 `BASE`는 병합의 공통 기준이 있는 경우 그 내용이 담긴 임시 파일의 이름으로, `LOCAL`은 현재 브랜치에 있는 파일의 내용이 담긴 임시 파일의 이름으로, `REMOTE`는 병합할 파일의 내용이 담긴 임시 파일의 이름으로, `MERGED`는 병합 도구가 병합 해결 결과를 써야 하는 파일의 이름으로 설정됩니다.

    사용자 지정 병합 도구가 종료 코드로 병합 해결의 성공 여부를 올바르게 나타낸다면 구성 변수 `mergetool.<tool>.trustExitCode`를 `true`로 설정할 수 있습니다. 그렇지 않으면 `git mergetool`은 사용자 지정 도구가 종료된 뒤 해결에 성공했는지 표시하도록 사용자에게 묻습니다.

`--tool-help`

:   `--tool`과 함께 사용할 수 있는 병합 도구의 목록을 출력합니다.

`-y`
`--no-prompt`

:   병합 해결 프로그램을 호출하기 전에 매번 묻지 않습니다. `--tool` 옵션이나 `merge.tool` 구성 변수로 병합 해결 프로그램을 명시적으로 지정한 경우의 기본값입니다.

`--prompt`

:   병합 해결 프로그램을 호출하기 전에 매번 물어 사용자가 해당 경로를 건너뛸 수 있게 합니다.

`-g`
`--gui`

:   `-g` 또는 `--gui` 옵션으로 `git-mergetool`을 호출하면 기본 병합 도구를 `merge.tool` 대신 구성된 `merge.guitool` 변수에서 읽습니다. `merge.guitool`이 설정되어 있지 않으면 `merge.tool`에 구성된 도구를 대신 사용합니다. 구성 변수 `mergetool.guiDefault`를 사용하여 자동으로 선택되게 할 수 있습니다.

`--no-gui`

:   앞서 지정한 `-g` 또는 `--gui` 설정이나 `mergetool.guiDefault` 구성을 재정의하고, 구성된 `merge.tool` 변수에서 기본 병합 도구를 읽습니다.

`-O<orderfile>`

:   한 줄에 셸 글롭 패턴이 하나씩 있는 `<orderfile>`에 지정된 순서로 파일을 처리합니다. `diff.orderFile` 구성 변수([git-config(1)](git-config.md) 참고)를 재정의합니다. `diff.orderFile`을 취소하려면 `-O/dev/null`을 사용합니다.

## 구성

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

`mergetool.<tool>.path`

:   주어진 도구의 경로를 재정의합니다. 도구가 `$PATH`에 없을 때 유용합니다.

`mergetool.<tool>.cmd`

:   지정한 병합 도구를 호출할 명령을 지정합니다. 지정한 명령은 다음 변수를 사용할 수 있는 상태로 셸에서 평가됩니다. `BASE`는 병합할 파일들의 공통 기준(base)이 들어 있는 임시 파일의 이름입니다(있는 경우). `LOCAL`은 현재 브랜치에 있는 파일의 내용이 들어 있는 임시 파일의 이름입니다. `REMOTE`는 병합되는 브랜치에 있는 파일의 내용이 들어 있는 임시 파일의 이름입니다. `MERGED`에는 병합 도구가 성공적인 병합의 결과를 써야 하는 파일의 이름이 들어 있습니다.

`mergetool.<tool>.hideResolved`

:   사용자가 특정 도구에 대해 전역 `mergetool.hideResolved` 값을 재정의할 수 있게 합니다. 전체 설명은 `mergetool.hideResolved`를 참고하세요.

`mergetool.<tool>.trustExitCode`

:   사용자 지정 병합 명령의 경우, 병합 명령의 종료 코드로 병합의 성공 여부를 판단할 수 있는지 지정합니다. true로 설정되어 있지 않으면 병합 대상 파일의 타임스탬프를 확인하여, 파일이 업데이트되었으면 병합이 성공한 것으로 가정합니다. 그렇지 않으면 사용자에게 병합의 성공 여부를 알려 달라고 요청합니다.

`mergetool.meld.hasOutput`

:   이전 버전의 `meld`는 `--output` 옵션을 지원하지 않습니다. Git은 `meld --help`의 출력을 검사하여 `meld`가 `--output`을 지원하는지 감지하려고 시도합니다. `mergetool.meld.hasOutput`을 구성하면 Git은 이 검사를 건너뛰고 구성된 값을 대신 사용합니다. `mergetool.meld.hasOutput`을 `true`로 설정하면 Git이 무조건 `--output` 옵션을 사용하고, `false`는 `--output`을 사용하지 않습니다.

`mergetool.meld.useAutoMerge`

:   `--auto-merge`가 주어지면 meld는 충돌하지 않는 모든 부분을 자동으로 병합하고, 충돌하는 부분을 강조 표시한 뒤 사용자의 결정을 기다립니다. `mergetool.meld.useAutoMerge`를 `true`로 설정하면 Git이 `meld`에 무조건 `--auto-merge` 옵션을 사용합니다. 이 값을 `auto`로 설정하면 git이 `--auto-merge`가 지원되는지 감지하여 사용 가능할 때만 `--auto-merge`를 사용합니다. `false` 값은 `--auto-merge`를 전혀 사용하지 않으며, 이것이 기본값입니다.

`mergetool.<variant>.layout`

:   vimdiff의 `<variant>`(`vimdiff`, `nvimdiff`, `gvimdiff` 중 하나)에 대한 분할 창 레이아웃을 구성합니다. `--tool=<variant>`를 지정하여(또는 `merge.tool`이 `<variant>`로 구성된 경우 `--tool` 없이) `git mergetool`을 실행하면 Git은 `mergetool.<variant>.layout`을 참조하여 도구의 레이아웃을 결정합니다. 해당 변형의 구성이 없으면 `vimdiff`의 구성을 대신 사용합니다. 그것도 없으면 창이 4개인 기본 레이아웃을 사용합니다. 레이아웃을 구성하려면 *백엔드별 힌트* 절을 참고하세요.

`mergetool.hideResolved`

:   병합 중에 Git은 가능한 한 많은 충돌을 자동으로 해결하고, 해결할 수 없는 충돌 주위에 충돌 마커를 넣은 `$MERGED` 파일을 씁니다. `$LOCAL`과 `$REMOTE`는 보통 Git의 충돌 해결 이전 파일 버전입니다. 이 플래그를 사용하면 해결되지 않은 충돌만 병합 도구에 제시되도록 `$LOCAL`과 `$REMOTE`를 덮어씁니다. `mergetool.<tool>.hideResolved` 구성 변수를 통해 도구별로 구성할 수 있습니다. 기본값은 `false`입니다.

`mergetool.keepBackup`

:   병합을 수행한 후 충돌 마커가 있는 원본 파일을 `.orig` 확장자의 파일로 저장할 수 있습니다. 이 변수를 `false`로 설정하면 이 파일이 보존되지 않습니다. 기본값은 `true`입니다(즉, 백업 파일을 유지합니다).

`mergetool.keepTemporaries`

:   사용자 지정 병합 도구를 호출할 때 Git은 도구에 전달할 임시 파일들을 사용합니다. 도구가 오류를 반환하고 이 변수가 `true`로 설정되어 있으면 이 임시 파일들이 보존됩니다. 그렇지 않으면 도구가 종료된 후 제거됩니다. 기본값은 `false`입니다.

`mergetool.writeToTemp`

:   기본적으로 Git은 충돌하는 파일의 임시 `BASE`, `LOCAL`, `REMOTE` 버전을 워크트리에 씁니다. `true`로 설정하면 Git은 이 파일들에 임시 디렉터리를 사용하려고 시도합니다. 기본값은 `false`입니다.

`mergetool.prompt`

:   병합 해결 프로그램을 호출할 때마다 먼저 확인을 요청합니다.

`mergetool.guiDefault`

:   `true`로 설정하면 기본적으로 `merge.guitool`을 사용하고(`--gui` 인수를 지정하는 것과 동등), `auto`로 설정하면 `DISPLAY` 환경 변수 값의 존재 여부에 따라 `merge.guitool` 또는 `merge.tool`을 선택합니다. 기본값은 `false`이며, 이 경우 `merge.guitool`을 사용하려면 `--gui` 인수를 명시적으로 제공해야 합니다.

## 임시 파일

`git mergetool`은 병합을 해결하는 동안 `*.orig` 백업 파일을 만듭니다. 파일이 병합되고 `git mergetool` 세션이 완료되면 이 파일들을 안전하게 제거할 수 있습니다.

`mergetool.keepBackup` 구성 변수를 `false`로 설정하면 `git mergetool`은 파일이 성공적으로 병합될 때 백업 파일을 자동으로 제거합니다.

## 백엔드별 힌트

### vimdiff

#### 설명

`git mergetool`에 `--tool=vimdiff`를 지정하면 Git은 다음과 같이 배치된 4개 창 레이아웃으로 Vim을 엽니다.

```text
------------------------------------------
|             |           |              |
|   LOCAL     |   BASE    |   REMOTE     |
|             |           |              |
------------------------------------------
|                                        |
|                MERGED                  |
|                                        |
------------------------------------------
```

`LOCAL`, `BASE`, `REMOTE`는 충돌하는 파일의 특정 커밋에서의 내용을 보여 주는 읽기 전용 버퍼입니다(각각 "병합해 들어가는 대상 커밋", "공통 조상 커밋", "병합해 가져오는 커밋").

`MERGED`는 (다른 읽기 전용 버퍼를 참고하여) 충돌을 해결해야 하는 쓰기 가능한 버퍼입니다. 작업을 마치면 평소처럼 저장하고 Vim을 종료하거나(`:wq`), 중단하려면 `:cq`로 종료합니다.

#### 레이아웃 구성

구성 변수 `mergetool.vimdiff.layout`을 설정하여 Vim이 사용하는 창 레이아웃을 변경할 수 있습니다. 이 변수는 문자열을 받으며, 다음 구분자는 특별한 의미를 갖습니다.

- `+`는 "새 탭 열기"에 사용합니다.
- `,`는 "새 세로 분할 열기"에 사용합니다.
- `/`는 "새 가로 분할 열기"에 사용합니다.
- `@`는 충돌을 해결한 뒤의 최종 버전이 담긴 파일을 나타내는 데 사용합니다. 없으면 기본적으로 `MERGED`를 사용합니다.

연산자의 우선순위는 다음과 같습니다(괄호를 사용하여 바꿀 수 있습니다).

```text
`@` > `+` > `/` > `,`
```

동작 방식을 이해하기 위해 몇 가지 예시를 살펴보겠습니다.

- `layout =` "(`LOCAL,BASE,REMOTE`)`/MERGED`"

    이는 앞에서 이미 살펴본 기본 레이아웃과 정확히 같습니다.

    `/`는 `,`보다 우선순위가 높으므로 이 경우 괄호가 필요하지 않습니다. 다음 레이아웃 정의는 이와 동등합니다.

    ```text
    layout = "LOCAL,BASE,REMOTE / MERGED"
    ```

- `layout =` "LOCAL,MERGED,REMOTE"

    어떤 이유로 `BASE` 버퍼에 관심이 없는 경우입니다.

    ```text
    ------------------------------------------
    |             |           |              |
    |             |           |              |
    |   LOCAL     |   MERGED  |   REMOTE     |
    |             |           |              |
    |             |           |              |
    ------------------------------------------
    ```

- `layout =` "MERGED"

    `MERGED` 버퍼만 표시됩니다. 그러나 다른 버퍼도 모두 vim에 로드되어 있으며 "buffers" 명령으로 접근할 수 있습니다.

    ```text
    ------------------------------------------
    |                                        |
    |                                        |
    |                 MERGED                 |
    |                                        |
    |                                        |
    ------------------------------------------
    ```

- `layout =` "@LOCAL,REMOTE"

    레이아웃에 `MERGED`가 없으면 버퍼 중 하나를 골뱅이(`@`)로 "표시"해야 합니다. 그 버퍼가 충돌을 해결한 뒤 편집하고 저장해야 하는 버퍼가 됩니다.

    ```text
    ------------------------------------------
    |                   |                    |
    |                   |                    |
    |                   |                    |
    |     LOCAL         |    REMOTE          |
    |                   |                    |
    |                   |                    |
    |                   |                    |
    ------------------------------------------
    ```

- `layout =` "LOCAL,BASE,REMOTE `/ MERGED + BASE,LOCAL + BASE,REMOTE`"

    탭 세 개가 열립니다. 첫 번째 탭은 기본 레이아웃의 복사본이고, 나머지 두 탭은 각각 (`BASE`와 `LOCAL`)의 차이와 (`BASE`와 `REMOTE`)의 차이만 보여 줍니다.

    ```text
    ------------------------------------------
    | <TAB #1> |  TAB #2  |  TAB #3  |       |
    ------------------------------------------
    |             |           |              |
    |   LOCAL     |   BASE    |   REMOTE     |
    |             |           |              |
    ------------------------------------------
    |                                        |
    |                MERGED                  |
    |                                        |
    ------------------------------------------
    ```

    ```text
    ------------------------------------------
    |  TAB #1  | <TAB #2> |  TAB #3  |       |
    ------------------------------------------
    |                   |                    |
    |                   |                    |
    |                   |                    |
    |     BASE          |    LOCAL           |
    |                   |                    |
    |                   |                    |
    |                   |                    |
    ------------------------------------------
    ```

    ```text
    ------------------------------------------
    |  TAB #1  |  TAB #2  | <TAB #3> |       |
    ------------------------------------------
    |                   |                    |
    |                   |                    |
    |                   |                    |
    |     BASE          |    REMOTE          |
    |                   |                    |
    |                   |                    |
    |                   |                    |
    ------------------------------------------
    ```

- `layout =` "LOCAL,BASE,REMOTE `/ MERGED + BASE,LOCAL + BASE,REMOTE +` (`LOCAL/BASE/REMOTE`)`,MERGED`"

    앞의 예시와 같지만, 첫 번째 탭과 같은 정보를 다른 레이아웃으로 보여 주는 네 번째 탭을 추가합니다.

    ```text
    ---------------------------------------------
    |  TAB #1  |  TAB #2  |  TAB #3  | <TAB #4> |
    ---------------------------------------------
    |       LOCAL         |                     |
    |---------------------|                     |
    |       BASE          |        MERGED       |
    |---------------------|                     |
    |       REMOTE        |                     |
    ---------------------------------------------
    ```

    세 번째 탭 정의에서 `,`가 `/`보다 우선하게 하려면 괄호를 사용해야 한다는 점에 주목하세요.

#### 변형

`--tool=vimdiff` 대신 다음 변형 중 하나를 사용할 수도 있습니다.

- `--tool=gvimdiff`: Vim 대신 gVim을 엽니다.
- `--tool=nvimdiff`: Vim 대신 Neovim을 엽니다.

이러한 변형을 사용할 때 사용자 지정 레이아웃을 지정하려면 `mergetool.vimdiff.layout` 대신 구성 변수 `mergetool.gvimdiff.layout`과 `mergetool.nvimdiff.layout`을 설정해야 합니다(단, 해당 변형의 변수가 설정되어 있지 않으면 전자를 대신 사용합니다).

또한 이전 Git 버전과의 하위 호환성을 위해 `vimdiff`나 변형의 끝에 `1`, `2`, `3`을 붙여(예: `vimdiff3`, `nvimdiff1` 등) 미리 정의된 레이아웃을 사용할 수도 있습니다. 다시 말해 `--tool=[g|n]vimdiff<x>`를 사용하는 것은 `--tool=[g|n]vimdiff`를 사용하면서 구성 변수 `mergetool.[g|n]vimdiff.layout`을 다음과 같이 설정하는 것과 같습니다.

- `<x>=1`: "@LOCAL, `REMOTE`"
- `<x>=2`: "LOCAL, `MERGED, REMOTE`"
- `<x>=3`: "MERGED"

예: `--tool=gvimdiff2`를 사용하면 세 개의 열(`LOCAL`, `MERGED`, `REMOTE`)이 있는 `gvim`이 열립니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
