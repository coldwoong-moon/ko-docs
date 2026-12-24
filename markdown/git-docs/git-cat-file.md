<!-- 원문: https://git-scm.com/docs/git-cat-file | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-cat-file(1)

## 이름

git-cat-file - 저장소 객체의 내용 또는 세부 정보 제공하기

## 개요

```text
git cat-file <type> <object>
git cat-file (-e | -p | -t | -s) <object>
git cat-file (--textconv | --filters)
             [<rev>:<path|tree-ish> | --path=<path|tree-ish> <rev>]
git cat-file (--batch | --batch-check | --batch-command) [--batch-all-objects]
             [--buffer] [--follow-symlinks] [--unordered]
             [--textconv | --filters] [-Z]
```

## 설명

하나 이상의 객체의 내용 또는 크기, 유형, 델타 정보 같은 다른 속성을 출력합니다.

이 명령은 `--batch` 계열의 옵션이 지정되었는지에 따라 두 가지 모드로 동작할 수 있습니다.

비배치 모드에서 이 명령은 명령줄에 이름이 지정된 객체에 대한 정보를 제공합니다.

배치 모드에서는 인수를 표준 입력에서 읽습니다.

## 옵션

`<object>`

:   표시할 객체의 이름입니다. 객체 이름을 표기하는 방법의 더 완전한 목록은 [gitrevisions(7)](gitrevisions.md)의 "리비전 지정하기" 절을 참고하세요.

`-t`

:   내용 대신 `<object>`로 식별되는 객체의 유형을 표시합니다.

`-s`

:   내용 대신 `<object>`로 식별되는 객체의 크기를 표시합니다. `--use-mailmap` 옵션과 함께 사용하면 mailmap 메커니즘으로 식별 정보를 대체한 후의 업데이트된 객체 크기를 표시합니다.

`-e`

:   `<object>`가 존재하고 유효한 객체이면 상태 0으로 종료합니다. `<object>`의 형식이 유효하지 않으면 0이 아닌 상태로 종료하고 표준 오류에 오류를 출력합니다.

`-p`

:   `<object>`의 유형에 따라 그 내용을 보기 좋게 출력합니다.

`<type>`

:   보통 `<object>`의 실제 유형과 일치하지만, 주어진 `<object>`에서 간단히 역참조할 수 있는 유형을 요청하는 것도 허용됩니다. 예를 들어 `<object>`가 트리를 포함하는 커밋 객체일 때 "tree"를 요청하거나, `<object>`가 블롭을 가리키는 태그 객체일 때 "blob"을 요청하는 경우입니다.

`--mailmap`
`--no-mailmap`
`--use-mailmap`
`--no-use-mailmap`

:   mailmap 파일을 사용하여 작성자, 커미터, 태그 작성자의 이름과 이메일 주소를 정식 실제 이름과 이메일 주소로 매핑합니다. [git-shortlog(1)](git-shortlog.md)를 참고하세요.

`--textconv`

:   textconv 필터로 변환된 내용을 표시합니다. 이 경우 `<object>`는 `<tree-ish>:<path>` 형식이거나, 인덱스의 `<path>`에 기록된 내용에 필터를 적용하려면 `:<path>` 형식이어야 합니다.

`--filters`

:   주어진 `<path>`에 대해 현재 작업 트리에 구성된 필터(즉, smudge 필터, 줄 끝 변환 등)로 변환된 내용을 표시합니다. 이 경우 `<object>`는 `<tree-ish>:<path>` 또는 `:<path>` 형식이어야 합니다.

`--filter=<filter-spec>`
`--no-filter`

:   출력되는 객체 목록에서 객체를 생략합니다. 배치 모드 중 하나와 함께만 사용할 수 있습니다. 표준 입력으로 객체를 읽는 배치 모드(`--batch`, `--batch-check`)를 통해 명시적으로 요청했지만 제외된 객체는 "filtered"로 보고됩니다. `--batch-all-objects` 모드에서 제외된 객체는 전혀 출력되지 않습니다. `<filter-spec>`은 다음 중 하나일 수 있습니다.

    *--filter=blob:none* 형식은 모든 블롭을 생략합니다.

    *--filter=blob:limit=&lt;n&gt;[kmg]* 형식은 크기가 최소 n바이트 또는 n 단위인 블롭을 생략합니다. n은 0일 수 있습니다. 접미사 k, m, g를 사용하여 KiB, MiB, GiB 단위를 나타낼 수 있습니다. 예를 들어 *blob:limit=1k*는 *blob:limit=1024*와 같습니다.

    *--filter=object:type=(tag|commit|tree|blob)* 형식은 요청한 유형이 아닌 모든 객체를 생략합니다.

`--path=<path>`

:   `--textconv` 또는 `--filters`와 함께 사용하여, 예를 들어 블롭이 어느 리비전에서 왔는지 알아내기 어려울 때 객체 이름과 경로를 따로 지정할 수 있게 합니다.

`--batch`
`--batch=<format>`

:   표준 입력으로 제공된 각 객체에 대해 객체 정보와 내용을 출력합니다. `--textconv`, `--filters`, `--use-mailmap`을 제외한 다른 옵션이나 인수와 함께 사용할 수 없습니다.

    - `--textconv` 또는 `--filters`와 함께 사용하는 경우 입력 줄에 공백으로 구분하여 경로를 지정해야 합니다. 자세한 내용은 아래의 [`BATCH OUTPUT`](#BATCH_OUTPUT) 절을 참고하세요.
    - `--use-mailmap`과 함께 사용하는 경우, 커밋 및 태그 객체에 대해 출력의 내용 부분은 mailmap 메커니즘으로 대체된 신원을 표시하고, 출력의 정보 부분은 객체가 실제로 대체된 신원을 기록한 것처럼 객체의 크기를 표시합니다.

`--batch-check`
`--batch-check=<format>`

:   표준 입력으로 제공된 각 객체에 대해 객체 정보를 출력합니다. `--textconv`, `--filters`, `--use-mailmap`을 제외한 다른 옵션이나 인수와 함께 사용할 수 없습니다.

    - `--textconv` 또는 `--filters`와 함께 사용하는 경우 입력 줄에 공백으로 구분하여 경로를 지정해야 합니다. 자세한 내용은 아래의 [`BATCH OUTPUT`](#BATCH_OUTPUT) 절을 참고하세요.
    - `--use-mailmap`과 함께 사용하는 경우, 커밋 및 태그 객체에 대해 출력되는 객체 정보는 객체에 기록된 신원이 mailmap 메커니즘으로 대체된 것처럼 객체의 크기를 표시합니다.

`--batch-command`
`--batch-command=<format>`

:   표준 입력에서 명령과 인수를 읽는 명령 모드로 들어갑니다. `--buffer`, `--textconv`, `--use-mailmap`, `--filters`와만 함께 사용할 수 있습니다.

    - `--textconv` 또는 `--filters`와 함께 사용하는 경우 입력 줄에 공백으로 구분하여 경로를 지정해야 합니다. 자세한 내용은 아래의 [`BATCH OUTPUT`](#BATCH_OUTPUT) 절을 참고하세요.
    - `--use-mailmap`과 함께 사용하는 경우, 커밋 및 태그 객체에 대해 `contents` 명령은 mailmap 메커니즘으로 대체된 신원을 표시하고, `info` 명령은 객체가 실제로 대체된 신원을 기록한 것처럼 객체의 크기를 표시합니다.

    `--batch-command`는 다음 명령을 인식합니다.

    contents &lt;object&gt;

    :   객체 참조 `<object>`의 객체 내용을 출력합니다. `--batch`의 출력에 해당합니다.

    info &lt;object&gt;

    :   객체 참조 `<object>`의 객체 정보를 출력합니다. `--batch-check`의 출력에 해당합니다.

    remote-object-info &lt;remote&gt; &lt;object&gt;…

    :   원격 저장소에서 객체를 다운로드하지 않고 지정된 `<remote>`에 있는 객체 참조 `<object>`의 객체 정보를 출력합니다. 원격 저장소가 `object-info` 기능을 지원하지 않으면 오류가 발생합니다. 객체 참조를 제공하지 않으면 오류가 발생합니다. 이 명령은 `--buffer`와 함께 사용할 수 있습니다.

    flush

    :   `--buffer`와 함께 사용하여 시작 이후 또는 마지막 flush 이후 실행이 요청된 이전 명령을 모두 실행합니다. `--buffer`를 사용하면 `flush`를 실행할 때까지 아무 출력도 나오지 않습니다. `--buffer`를 사용하지 않으면 `flush`를 실행하지 않아도 매번 명령이 플러시됩니다.

    `mailmap (<bool>)`

    :   이후 명령에 대해 mailmap을 활성화하거나 비활성화합니다. `<bool>` 인수는 [git-config(1)](git-config.md)과 같은 불리언 값을 받습니다. mailmap 데이터는 처음 사용할 때 한 번만 읽습니다.

`--batch-all-objects`

:   표준 입력에서 객체 목록을 읽는 대신, 저장소와 모든 대체 객체 저장소의 모든 객체(도달 가능한 객체만이 아님)에 대해 요청된 배치 작업을 수행합니다. `--batch` 또는 `--batch-check`를 지정해야 합니다. 기본적으로 객체는 해시로 정렬된 순서로 방문합니다. 아래의 `--unordered`도 참고하세요. 객체는 [git-replace(1)](git-replace.md)의 "replace" 메커니즘을 따르지 않고 있는 그대로 표시됩니다.

`--buffer`

:   일반적으로 배치 출력은 각 객체를 출력한 후 플러시되므로 프로세스가 `cat-file`과 대화형으로 읽고 쓸 수 있습니다. 이 옵션을 사용하면 출력이 일반적인 stdio 버퍼링을 사용합니다. 많은 수의 객체에 대해 `--batch-check` 또는 `--batch-command`를 호출할 때 훨씬 더 효율적입니다.

`--unordered`

:   `--batch-all-objects`를 사용 중일 때, 해시 순서보다 객체 내용에 접근하는 데 더 효율적일 수 있는 순서로 객체를 방문합니다. 순서의 정확한 세부 사항은 지정되어 있지 않지만, 특정 순서가 필요하지 않다면 일반적으로 특히 `--batch`에서 더 빠르게 출력됩니다. 객체가 저장소에 여러 번 저장되어 있더라도 `cat-file`은 여전히 각 객체를 한 번만 표시한다는 점에 유의하세요.

`--follow-symlinks`

:   `--batch` 또는 `--batch-check`와 함께 사용하면, tree-ish:path-in-tree 형식의 확장 SHA-1 표현식으로 객체를 요청할 때 저장소 안의 심볼릭 링크를 따라갑니다. 링크 자체에 대한 출력을 제공하는 대신 링크된 객체에 대한 출력을 제공합니다. 심볼릭 링크가 tree-ish 바깥을 가리키면(예: `/foo`에 대한 링크 또는 루트 수준에 있는 `../foo`에 대한 링크) 링크에서 트리 바깥에 있는 부분이 출력됩니다.

    이 옵션은 (현재) 트리의 객체가 아니라 인덱스의 객체를 지정한 경우(예: `HEAD:link` 대신 `:link`) 올바르게 동작하지 않습니다.

    이 옵션은 (현재) `--batch` 또는 `--batch-check`를 사용하지 않으면 사용할 수 없습니다.

    예를 들어 다음을 포함하는 git 저장소를 생각해 봅시다.

    ```text
    f: a file containing "hello\n"
    link: a symlink to f
    dir/link: a symlink to ../f
    plink: a symlink to ../f
    alink: a symlink to /etc/passwd
    ```

    일반 파일 `f`에 대해 `echo HEAD:f | git cat-file --batch`는 다음을 출력합니다.

    ```text
    ce013625030ba8dba906f756967f9e9ca394464a blob 6
    ```

    그리고 `echo HEAD:link | git cat-file --batch --follow-symlinks`도 같은 내용을 출력하며, `HEAD:dir/link`도 마찬가지입니다. 둘 다 `HEAD:f`를 가리키기 때문입니다.

    `--follow-symlinks`가 없으면 심볼릭 링크 자체에 대한 데이터를 출력합니다. `HEAD:link`의 경우 다음이 표시됩니다.

    ```text
    4d1ae35ba2c8ec712fa2a379db44ad639ca277bd blob 1
    ```

    `plink`와 `alink`는 둘 다 트리 바깥을 가리키므로 각각 다음을 출력합니다.

    ```text
    symlink 4
    ../f
    ```

    ```text
    symlink 11
    /etc/passwd
    ```

`-Z`

:   `--batch`, `--batch-check` 또는 `--batch-command`와 함께 사용할 때만 의미가 있습니다. 입력과 출력이 줄바꿈 대신 NUL로 구분됩니다.

`-z`

:   `--batch`, `--batch-check` 또는 `--batch-command`와 함께 사용할 때만 의미가 있습니다. 입력이 줄바꿈 대신 NUL로 구분됩니다. 출력이 모호해질 수 있으므로 이 옵션은 사용 중단되었으며 `-Z`를 권장합니다.

## 출력

`-t`를 지정하면 `<type>` 중 하나를 출력합니다.

`-s`를 지정하면 `<object>`의 크기를 바이트 단위로 출력합니다.

`-e`를 지정하면 `<object>`의 형식이 잘못되지 않은 한 아무것도 출력하지 않습니다.

`-p`를 지정하면 `<object>`의 내용을 보기 좋게 출력합니다.

`<type>`을 지정하면 `<object>`의 원시(단, 압축이 풀린) 내용을 반환합니다.

## 배치 출력 {#BATCH_OUTPUT}

`--batch` 또는 `--batch-check`를 지정하면 `cat-file`은 표준 입력에서 한 줄에 하나씩 객체를 읽고, 읽은 순서대로 그 객체에 대한 정보를 출력합니다. 기본적으로 줄 전체를 [git-rev-parse(1)](git-rev-parse.md)에 전달된 것처럼 하나의 객체로 간주합니다.

`--batch-command`를 지정하면 `cat-file`은 표준 입력에서 한 줄에 하나씩 명령을 읽고, 주어진 명령에 따라 정보를 출력합니다. `--batch-command`에서 `info` 명령 뒤에 객체가 오면 `--batch-check`와 같은 방식으로 객체에 대한 정보를 출력하고, `contents` 명령 뒤에 객체가 오면 `--batch`와 같은 방식으로 내용을 출력합니다. `remote-object-info` 명령 뒤에 원격 저장소와 객체 ID가 오면 객체를 다운로드하지 않고 원격 저장소에서 객체 정보를 출력합니다.

사용자 정의 `<format>`을 사용하여 각 객체에 대해 표시할 정보를 지정할 수 있습니다. `<format>`은 각 객체마다 `%`(`atom`) 형식의 자리 표시자가 확장된 채 표준 출력에 그대로 복사되고 그 뒤에 줄바꿈이 붙습니다. 사용할 수 있는 원자(atom)는 다음과 같습니다.

`objectname`

:   객체 이름의 전체 16진수 표현입니다.

`objecttype`

:   객체의 유형입니다(`cat-file -t`가 보고하는 것과 같습니다).

`objectmode`

:   지정된 객체에 모드 정보가 있으면(예: 트리 또는 인덱스 항목) 8진수 정수로 표현된 모드입니다. 그렇지 않으면 빈 문자열입니다.

`objectsize`

:   객체의 크기(바이트 단위)입니다(`cat-file -s`가 보고하는 것과 같습니다).

`objectsize:disk`

:   객체가 디스크에서 차지하는 크기(바이트 단위)입니다. 아래 [`CAVEATS`](#CAVEATS) 절에 있는 디스크상 크기에 관한 참고 사항을 보세요.

`deltabase`

:   객체가 디스크에 델타로 저장되어 있으면 델타 기준 객체 이름의 전체 16진수 표현으로 확장됩니다. 그렇지 않으면 null OID(모두 0)로 확장됩니다. 아래의 [`CAVEATS`](#CAVEATS)를 참고하세요.

`rest`

:   이 원자를 출력 문자열에 사용하면 입력 줄이 첫 번째 공백 경계에서 나뉩니다. 그 공백 앞의 모든 문자는 객체 이름으로 간주되고, 처음 연속된 공백 뒤의 문자(즉, 줄의 "나머지")는 `%`(`rest`) 원자 자리에 출력됩니다.

`remote-object-info` 명령은 `%`(`objectname`), `%`(`objectsize`), `%`(`objecttype`) 자리 표시자만 지원합니다. 자세한 내용은 아래의 `CAVEATS`를 참고하세요.

형식을 지정하지 않으면 기본 형식은 `%`(`objectname`) `%`(`objecttype`) `%`(`objectsize`)입니다.

`--batch`를 지정하거나 `--batch-command`를 `contents` 명령과 함께 사용하면, 객체 정보 뒤에 객체 내용(`%`(`objectsize`)바이트로 구성됨)이 오고 그 뒤에 줄바꿈이 옵니다.

예를 들어 사용자 정의 형식 없는 `--batch`는 다음을 출력합니다.

```text
<oid> SP <type> SP <size> LF
<contents> LF
```

반면 `--batch-check=`'%(`objectname`) `%`(`objecttype`)'은 다음을 출력합니다.

```text
<oid> SP <type> LF
```

표준 입력에 지정된 이름을 저장소의 객체로 해석할 수 없으면 `cat-file`은 사용자 정의 형식을 무시하고 다음을 출력합니다.

```text
<object> SP missing LF
```

표준 입력에 지정된 이름이 `--filter=`를 통해 걸러지면 `cat-file`은 사용자 정의 형식을 무시하고 다음을 출력합니다.

```text
<object> SP excluded LF
```

지정된 이름이 둘 이상의 객체를 가리킬 수 있으면(모호한 짧은 sha) `cat-file`은 사용자 정의 형식을 무시하고 다음을 출력합니다.

```text
<object> SP ambiguous LF
```

지정된 이름이 트리의 서브모듈 항목을 가리키고 대상 객체가 저장소에 없으면 `cat-file`은 사용자 정의 형식을 무시하고 (서브모듈의 객체 ID와 함께) 다음을 출력합니다.

```text
<oid> SP submodule LF
```

`--follow-symlinks`를 사용하고 저장소의 심볼릭 링크가 저장소 바깥을 가리키면 `cat-file`은 사용자 정의 형식을 무시하고 다음을 출력합니다.

```text
symlink SP <size> LF
<symlink> LF
```

심볼릭 링크는 절대 경로(`/`로 시작)이거나 트리 루트에 대한 상대 경로입니다. 예를 들어 dir/link가 `../../foo`를 가리키면 `<symlink>`는 `../foo`가 됩니다. `<size>`는 심볼릭 링크의 크기(바이트 단위)입니다.

`--follow-symlinks`를 사용하면 다음 오류 메시지가 표시될 수 있습니다.

```text
<object> SP missing LF
```

요청한 최초의 심볼릭 링크가 존재하지 않을 때 출력됩니다.

```text
dangling SP <size> LF
<object> LF
```

최초의 심볼릭 링크는 존재하지만 그것이 (전이적으로) 가리키는 무언가가 존재하지 않을 때 출력됩니다.

```text
loop SP <size> LF
<object> LF
```

심볼릭 링크 순환(또는 해석하는 데 40번을 넘는 링크 해석이 필요한 심볼릭 링크)에 대해 출력됩니다.

```text
notdir SP <size> LF
<object> LF
```

심볼릭 링크를 해석하는 동안 파일이 디렉터리 이름으로 사용될 때 출력됩니다.

또는 `-Z`를 전달하면 위 예제들의 줄바꿈이 NUL 종결자로 대체됩니다. 이렇게 하면 출력 자체에 줄바꿈이 포함되어 있더라도 출력을 파싱할 수 있으므로 스크립트에서 사용할 때 권장합니다.

## 주의 사항 {#CAVEATS}

현재 `remote-object-info` 명령은 `%`(`objectname`), `%`(`objectsize`), `%`(`objecttype`)만 지원한다는 점에 유의하세요. 형식 문자열에 다른 자리 표시자를 사용하면 그 위치에 빈 문자열이 반환됩니다.

디스크에 있는 객체의 크기는 정확하게 보고되지만, 어떤 참조나 객체가 디스크 사용량의 원인인지 결론을 내릴 때는 주의해야 합니다. 팩에 저장된 비델타 객체의 크기는 그 객체를 기준으로 델타를 만든 객체의 크기보다 훨씬 클 수 있지만, 어떤 객체가 기준이 되고 어떤 객체가 델타가 되는지는 임의로 선택되며 리팩 중에 바뀔 수 있습니다.

또한 객체 데이터베이스에 한 객체의 사본이 여러 개 있을 수 있다는 점에 유의하세요. 이 경우 어느 사본의 크기나 델타 기준이 보고될지는 정의되어 있지 않습니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
