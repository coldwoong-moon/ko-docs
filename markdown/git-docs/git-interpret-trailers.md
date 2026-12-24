<!-- 원문: https://git-scm.com/docs/git-interpret-trailers | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-interpret-trailers(1)

## 이름

git-interpret-trailers - 커밋 메시지에 메타데이터를 추가하거나 구문 분석하기

## 개요

```text
git interpret-trailers [--in-place] [--trim-empty]
			[(--trailer (<key>|<key-alias>)[(=|:)<value>])…]
			[--parse] [<file>…]
```

## 설명

커밋 메시지 또는 다른 종류의 텍스트에서, 그 외에는 자유 형식인 부분의 끝에 트레일러 메타데이터를 추가하거나 구문 분석합니다.

가장 단순한 형태의 *트레일러*는 콜론을 구분자로 하는 키-값 쌍입니다. *키*는 ASCII 영숫자 문자와 하이픈(`-`)으로 구성됩니다. *트레일러 블록*은 하나 이상의 트레일러로 구성됩니다. 트레일러 블록 앞에는 빈 줄이 있어야 하며, *빈 줄*은 비어 있는 줄이거나 공백만 있는 줄입니다. 예를 들어 다음 커밋 메시지에서

```text
subject

Lorem ipsum dolor sit amet, consectetur adipiscing elit.

Signed-off-by: Alice <alice@example.com>
Signed-off-by: Bob <bob@example.com>
```

`Signed-off-by`로 시작하는 마지막 두 줄이 트레일러입니다.

이 명령은 `<file>` 인수에서, 또는 `<file>`을 지정하지 않으면 표준 입력에서 커밋 메시지를 읽습니다. `--parse`를 지정하면 출력은 입력에서 구문 분석된 트레일러로 구성되며, 명령줄 옵션이나 구성 변수의 영향을 받지 않습니다.

그렇지 않으면 이 명령은 (새 트레일러를 추가하거나 위치를 바꿀 수 있는) `trailer.<key-alias>` 구성 변수와, 구성 변수를 재정의할 수 있는 모든 명령줄 인수(마찬가지로 새 트레일러를 추가할 수 있는 `--trailer=..`. 등)를 각 입력 파일에 적용합니다. 결과는 표준 출력으로 내보냅니다.

이 명령은 단순한 커밋 메시지보다 더 복잡한 [git-format-patch(1)](git-format-patch.md)의 출력에 대해서도 동작할 수 있습니다. 구체적으로 이러한 출력에는 (위와 같은) 커밋 메시지, `---` 구분선, 패치 부분이 포함됩니다. 이러한 입력의 경우 `--no-divider`를 지정하지 않는 한 구분선과 패치 부분은 이 명령에 의해 수정되지 않고 그대로 출력됩니다.

일부 구성 변수는 `--trailer` 인수가 각 입력에 적용되는 방식과 입력에 있는 기존 트레일러가 변경되는 방식을 제어합니다. 또한 일부 트레일러를 자동으로 추가할 수 있게 해 줍니다.

`--trailer`로 추가하는 새 트레일러를 생각해 봅시다. 기본적으로 새 트레일러는 트레일러 블록의 끝에 나타납니다. 또한 기본적으로 이 새 트레일러는 마지막 트레일러가 이와 다른 경우에만 추가됩니다. 트레일러 블록이 아직 존재하지 않으면 그 트레일러만 있는 트레일러 블록이 생성됩니다. 트레일러 블록 앞에는 빈 줄이 있어야 한다는 점을 떠올려 보면, 이 경우 새 트레일러 블록 앞에 빈 줄이 삽입됩니다.

새 트레일러가 추가되는 방식은 다음과 같습니다. `--trailer`를 사용하여 주어진 `<key>=<value>` 또는 `<key>:<value>` 인수는 기존 트레일러 뒤에 덧붙습니다. `<key>` 부분과 `<value>` 부분은 앞뒤 공백이 제거되도록 다듬어지며, 그렇게 다듬어진 `<key>`와 `<value>`가 다음과 같이 출력에 나타납니다.

```text
key: value
```

이는 다듬어진 `<key>`와 `<value>`가 "`:` "(콜론 하나와 그 뒤의 공백 하나)로 구분된다는 의미입니다.

기존 트레일러는 트레일러 블록을 찾아 입력에서 추출합니다. 트레일러 블록은 (i) 모두 트레일러이거나, (ii) Git이 생성했거나 사용자가 구성한 트레일러를 하나 이상 포함하고 25% 이상이 트레일러로 구성된 하나 이상의 줄 그룹입니다. 트레일러 블록은 정의상 커밋 메시지의 끝에 있습니다. 메시지는 다시 (i) 입력의 끝에 있거나, (ii) `---`(뒤에 공백이나 줄의 끝이 옴)로 시작하는 줄 앞의 공백이 아닌 마지막 줄들입니다.

편의를 위해 `<key-alias>`를 구성하여 명령줄에서 `--trailer`를 더 짧게 입력할 수 있습니다. 이는 `trailer.<key-alias>.key` 구성 변수를 사용하여 구성할 수 있습니다. `<key-alias>`는 전체 `<key>` 문자열의 접두사여야 하지만 대소문자는 구분하지 않습니다. 예를 들어 다음과 같은 내용이

```text
trailer.sign.key "Signed-off-by: "
```

구성에 있으면 명령줄에 `--trailer=`"Signed-off-by: `foo`" 대신 `--trailer=`"sign: `foo`"만 지정하면 됩니다.

트레일러를 읽을 때 `<key>` 앞이나 안에는 공백이 있을 수 없지만, `<key>`와 구분자 사이에는 일반 공백 문자와 탭 문자가 개수에 관계없이 허용됩니다. `<value>` 앞, 안, 뒤에는 공백이 있을 수 있습니다. `<value>`는 RFC 822의 "폴딩(folding)"처럼 이어지는 각 줄이 하나 이상의 공백으로 시작하는 여러 줄로 나뉠 수 있습니다. 예는 다음과 같습니다.

```text
key: This is a very long value, with spaces and
  newlines in it.
```

## 기타 규칙

앞 절에서 다룬 것은 일반적인 사용에 관련된 규칙입니다. 다음 사항은 완전성을 위해 포함한 것입니다.

- 이 명령은 주석 줄을 무시합니다([git-config(1)](git-config.md)의 `core.commentString` 참고). 이는 `prepare-commit-msg` 훅 및 `commit-msg` 훅과 함께 사용하기 위한 것입니다.
- `:`을 구분자로 가지고, 값 부분 앞에 공백이 없으며, `//`로 시작하는 트레일러 후보 줄은 트레일러로 인식되지 않습니다. 이는 URL을 실수로 트레일러로 해석하는 것을 피하기 위해서입니다(예: `https://`로 시작하는 줄).

## 옵션

`--in-place`
`--no-in-place`

:   파일을 제자리에서 편집합니다. 기본값은 `--no-in-place`입니다.

`--trim-empty`
`--no-trim-empty`

:   트레일러의 `<value>` 부분에 공백만 있으면 트레일러 전체가 출력에서 제거됩니다. 이는 새 트레일러뿐만 아니라 기존 트레일러에도 적용됩니다.

    기본값은 `--no-trim-empty`입니다.

`--trailer=<key>[(=|:)<value>]`
`--no-trailer`

:   입력에 트레일러로 적용해야 하는 (`<key>`, `<value>`) 쌍을 지정합니다. 이 명령의 설명을 참고하세요. 여러 번 지정할 수 있습니다.

    목록을 재설정하려면 `--no-trailer`를 사용합니다.

`--where=<placement>`
`--no-where`

:   모든 새 트레일러가 추가될 위치를 지정합니다. `--where`로 제공한 설정은 `trailer.where` 및 해당하는 모든 `trailer.<key-alias>.where` 구성 변수를 재정의하며, 다음 `--where` 또는 `--no-where`가 나올 때까지 모든 `--trailer` 옵션에 적용됩니다. 가능한 배치는 `after`, `before`, `end`, `start`입니다.

    이전에 사용한 `--where`의 효과를 지워 관련 구성 변수가 더 이상 재정의되지 않게 하려면 `--no-where`를 사용합니다.

`--if-exists=<action>`
`--no-if-exists`

:   입력에 같은 `<key>`를 가진 트레일러가 이미 하나 이상 있을 때 수행할 동작을 지정합니다. `--if-exists`로 제공한 설정은 `trailer.ifExists` 및 해당하는 모든 `trailer.<key-alias>.ifExists` 구성 변수를 재정의하며, 다음 `--if-exists` 또는 `--no-if-exists`가 나올 때까지 모든 `--trailer` 옵션에 적용됩니다. 가능한 동작은 `addIfDifferent`, `addIfDifferentNeighbor`, `add`, `replace`, `doNothing`입니다.

    이전에 사용한 `--if-exists`의 효과를 지워 관련 구성 변수가 더 이상 재정의되지 않게 하려면 `--no-if-exists`를 사용합니다.

`--if-missing=<action>`
`--no-if-missing`

:   입력에 같은 `<key>`를 가진 다른 트레일러가 없을 때 수행할 동작을 지정합니다. `--if-missing`으로 제공한 설정은 `trailer.ifMissing` 및 해당하는 모든 `trailer.<key-alias>.ifMissing` 구성 변수를 재정의하며, 다음 `--if-missing` 또는 `--no-if-missing`이 나올 때까지 모든 `--trailer` 옵션에 적용됩니다. 가능한 동작은 `doNothing` 또는 `add`입니다.

    이전에 사용한 `--if-missing`의 효과를 지워 관련 구성 변수가 더 이상 재정의되지 않게 하려면 `--no-if-missing`을 사용합니다.

`--only-trailers`
`--no-only-trailers`

:   입력의 다른 부분은 출력하지 않고 트레일러만 출력합니다. 기본값은 `--no-only-trailers`입니다.

`--only-input`
`--no-only-input`

:   입력에 존재하는 트레일러만 출력합니다. 명령줄에서 또는 `trailer.<key-alias>` 구성 변수를 적용하여 트레일러를 추가하지 않습니다. 기본값은 `--no-only-input`입니다.

`--unfold`
`--no-unfold`

:   트레일러의 값이 여러 줄에 걸쳐 있으면(즉 "폴딩"되어 있으면) 값을 한 줄로 다시 형식화합니다. 기본값은 `--no-unfold`입니다.

`--parse`

:   `--only-trailers --only-input --unfold`의 편의 별칭입니다. 이 별칭을 사용하면 명령줄 옵션이나 구성 변수의 영향을 받지 않고 입력에서 온 트레일러만 더 쉽게 볼 수 있으며, `--unfold`로 출력을 기계가 처리하기 쉽게 만듭니다.

    이 별칭을 부정하는 편의 별칭은 없습니다.

`--divider`
`--no-divider`

:   `---`를 커밋 메시지의 끝으로 취급합니다. 이것이 기본값입니다. 입력에 (이메일이나 [git-format-patch(1)](git-format-patch.md)의 출력이 아니라) 커밋 메시지 자체만 있다는 것을 알 때 `--no-divider`를 사용합니다.

## 구성 변수

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

`trailer.separators`

:   이 옵션은 어떤 문자를 트레일러 구분자로 인식할지 알려 줍니다. 기본적으로 `:`만 트레일러 구분자로 인식되지만, 다른 git 명령과의 호환성을 위해 명령줄에서는 `=`가 항상 허용됩니다.

    이 옵션으로 주어진 첫 번째 문자는 해당 트레일러의 구성에 다른 구분자가 지정되지 않았을 때 사용되는 기본 문자가 됩니다.

    예를 들어 이 옵션의 값이 `%=$`이면, `<sep>`가 `%`, `=` 또는 `$`를 포함하고 그 뒤에 공백이 오는 *&lt;key&gt;&lt;sep&gt;&lt;value&gt;* 형식의 줄만 트레일러로 간주됩니다. 그리고 `%`가 기본 구분자로 사용되므로, 기본적으로 트레일러는 `<key>% <value>`처럼 나타납니다(키와 값 사이에 퍼센트 기호 하나와 공백 하나가 나타남).

`trailer.where`

:   이 옵션은 새 트레일러를 어디에 추가할지 알려 줍니다.

    `end`(기본값), `start`, `after`, `before`일 수 있습니다.

    `end`이면 각 새 트레일러는 기존 트레일러의 끝에 나타납니다.

    `start`이면 각 새 트레일러는 기존 트레일러의 끝이 아니라 시작 부분에 나타납니다.

    `after`이면 각 새 트레일러는 같은 `<key>`를 가진 마지막 트레일러 바로 뒤에 나타납니다.

    `before`이면 각 새 트레일러는 같은 `<key>`를 가진 첫 번째 트레일러 바로 앞에 나타납니다.

`trailer.ifexists`

:   이 옵션은 입력에 같은 `<key>`를 가진 트레일러가 이미 하나 이상 있을 때 어떤 동작을 수행할지 선택할 수 있게 합니다.

    이 옵션의 유효한 값은 `addIfDifferentNeighbor`(기본값), `addIfDifferent`, `add`, `replace`, `doNothing`입니다.

    `addIfDifferentNeighbor`를 사용하면, 새 트레일러가 추가될 줄의 위나 아래에 같은 (`<key>`, `<value>`) 쌍을 가진 트레일러가 없을 때만 새 트레일러가 추가됩니다.

    `addIfDifferent`를 사용하면, 입력에 같은 (`<key>`, `<value>`) 쌍을 가진 트레일러가 없을 때만 새 트레일러가 추가됩니다.

    `add`를 사용하면, 입력에 같은 (`<key>`, `<value>`) 쌍을 가진 트레일러가 이미 있더라도 새 트레일러가 추가됩니다.

    `replace`를 사용하면, 같은 `<key>`를 가진 기존 트레일러가 삭제되고 새 트레일러가 추가됩니다. 삭제되는 트레일러는 새 트레일러가 추가될 위치에서 가장 가까운 (같은 `<key>`를 가진) 트레일러입니다.

    `doNothing`을 사용하면 아무 작업도 하지 않습니다. 즉, 입력에 같은 `<key>`를 가진 트레일러가 이미 있으면 새 트레일러가 추가되지 않습니다.

`trailer.ifmissing`

:   이 옵션은 입력에 같은 `<key>`를 가진 트레일러가 아직 없을 때 어떤 동작을 수행할지 선택할 수 있게 합니다.

    이 옵션의 유효한 값은 `add`(기본값)와 `doNothing`입니다.

    `add`를 사용하면 새 트레일러가 추가됩니다.

    `doNothing`을 사용하면 아무 작업도 하지 않습니다.

`trailer.<key-alias>.key`

:   `<key>`에 대한 `<key-alias>`를 정의합니다. `<key-alias>`는 `<key>`의 접두사(대소문자 무관)여야 합니다. 예를 들어 `git config trailer.ack.key` "Acked-by"에서 `Acked-by`는 `<key>`이고 `ack`는 `<key-alias>`입니다. 이 구성을 사용하면 명령줄에서 더 긴 `--trailer` "Acked-by:`...`" 대신 "ack" `<key-alias>`를 사용한 더 짧은 `--trailer` "ack:`...`" 호출이 가능합니다.

    `<key>`의 끝에는 구분자와 그 뒤의 공백 문자가 올 수 있습니다. 기본적으로 유효한 구분자는 `:`뿐이지만, `trailer.separators` 구성 변수를 사용하여 변경할 수 있습니다.

    키에 구분자가 있으면 트레일러를 추가할 때 기본 구분자를 재정의합니다.

`trailer.<key-alias>.where`

:   이 옵션은 `trailer.where` 구성 변수와 같은 값을 받으며, 지정한 `<key-alias>`를 가진 트레일러에 대해 해당 옵션이 지정한 내용을 재정의합니다.

`trailer.<key-alias>.ifexists`

:   이 옵션은 `trailer.ifexists` 구성 변수와 같은 값을 받으며, 지정한 `<key-alias>`를 가진 트레일러에 대해 해당 옵션이 지정한 내용을 재정의합니다.

`trailer.<key-alias>.ifmissing`

:   이 옵션은 `trailer.ifmissing` 구성 변수와 같은 값을 받으며, 지정한 `<key-alias>`를 가진 트레일러에 대해 해당 옵션이 지정한 내용을 재정의합니다.

`trailer.<key-alias>.command`

:   `trailer.<key-alias>.cmd`로 대체되어 사용 중단되었습니다. 이 옵션은 지정한 명령에 아무것도 인수로 전달하지 않는다는 점을 제외하면 `trailer.<key-alias>.cmd`와 같은 방식으로 동작합니다. 대신 부분 문자열 `$ARG`의 첫 번째 출현이 인수로 전달되었을 `<value>`로 치환됩니다.

    사용자 명령의 `$ARG`는 한 번만 치환되며, `$ARG`를 치환하는 원래 방식은 안전하지 않습니다.

    같은 `<key-alias>`에 대해 `trailer.<key-alias>.cmd`와 `trailer.<key-alias>.command`가 모두 주어지면 `trailer.<key-alias>.cmd`가 사용되고 `trailer.<key-alias>.command`는 무시됩니다.

`trailer.<key-alias>.cmd`

:   이 옵션을 사용하여 셸 명령을 지정할 수 있습니다. 이 명령은 지정한 `<key-alias>`를 가진 트레일러를 자동으로 추가하기 위해 한 번 호출되고, 이후 `--trailer <key-alias>=<value>` 인수가 지정될 때마다 이 옵션이 만들어 낼 트레일러의 `<value>`를 수정하기 위해 호출됩니다.

    지정한 `<key-alias>`를 가진 트레일러를 추가하기 위해 지정한 명령이 처음 호출될 때의 동작은 [git-interpret-trailers(1)](#)의 시작 부분에 특수한 `--trailer <key-alias>=<value>` 인수가 추가된 것과 같습니다. 여기서 `<value>`는 명령의 표준 출력에서 앞뒤 공백을 제거한 것입니다.

    명령줄에 `--trailer <key-alias>=<value>` 인수도 전달되면, 같은 `<key-alias>`를 가진 이 인수 각각에 대해 명령이 한 번씩 다시 호출됩니다. 그리고 이 인수들의 `<value>` 부분이 있으면 명령의 첫 번째 인수로 전달됩니다. 이렇게 하면 명령은 `--trailer <key-alias>=<value>` 인수로 전달된 `<value>`에서 계산한 `<value>`를 만들어 낼 수 있습니다.

## 예제

- `Signed-off-by` 키로 `sign` 트레일러를 구성한 다음, 커밋 메시지 파일에 이 트레일러 두 개를 추가합니다.

    ```text
    $ git config trailer.sign.key "Signed-off-by"
    $ cat msg.txt
    subject

    body text
    $ git interpret-trailers --trailer 'sign: Alice <alice@example.com>' --trailer 'sign: Bob <bob@example.com>' <msg.txt
    subject

    body text

    Signed-off-by: Alice <alice@example.com>
    Signed-off-by: Bob <bob@example.com>
    ```

- `--in-place` 옵션을 사용하여 커밋 메시지 파일을 제자리에서 편집합니다.

    ```text
    $ cat msg.txt
    subject

    body text

    Signed-off-by: Bob <bob@example.com>
    $ git interpret-trailers --trailer 'Acked-by: Alice <alice@example.com>' --in-place msg.txt
    $ cat msg.txt
    subject

    body text

    Signed-off-by: Bob <bob@example.com>
    Acked-by: Alice <alice@example.com>
    ```

- 마지막 커밋을 패치로 추출하고 `Cc` 트레일러와 `Reviewed-by` 트레일러를 추가합니다.

    ```text
    $ git format-patch -1
    0001-foo.patch
    $ git interpret-trailers --trailer 'Cc: Alice <alice@example.com>' --trailer 'Reviewed-by: Bob <bob@example.com>' 0001-foo.patch >0001-bar.patch
    ```

- "`Signed-off-by:` "가 아직 없는 경우에만 작성자 정보로 "`Signed-off-by:` "를 자동으로 추가하는 명령으로 `sign` 트레일러를 구성하고, 동작 방식을 보여 줍니다.

    ```text
    $ cat msg1.txt
    subject

    body text
    $ git config trailer.sign.key "Signed-off-by: "
    $ git config trailer.sign.ifmissing add
    $ git config trailer.sign.ifexists doNothing
    $ git config trailer.sign.cmd 'echo "$(git config user.name) <$(git config user.email)>"'
    $ git interpret-trailers --trailer sign <msg1.txt
    subject

    body text

    Signed-off-by: Bob <bob@example.com>
    $ cat msg2.txt
    subject

    body text

    Signed-off-by: Alice <alice@example.com>
    $ git interpret-trailers --trailer sign <msg2.txt
    subject

    body text

    Signed-off-by: Alice <alice@example.com>
    ```

- \#을 포함하고 이 문자 뒤에 공백이 없는 키로 `fix` 트레일러를 구성하고, 동작 방식을 보여 줍니다.

    ```text
    $ git config trailer.separators ":#"
    $ git config trailer.fix.key "Fix #"
    $ echo "subject" | git interpret-trailers --trailer fix=42
    subject

    Fix #42
    ```

- 작성자 신원을 검색하는 명령으로 `help` 트레일러를 구성하고, 동작 방식을 보여 줍니다.

    ```text
    $ cat ~/bin/glog-find-author
    #!/bin/sh
    test -n "$1" && git log --author="$1" --pretty="%an <%ae>" -1 || true
    $ cat msg.txt
    subject

    body text
    $ git config trailer.help.key "Helped-by: "
    $ git config trailer.help.ifExists "addIfDifferentNeighbor"
    $ git config trailer.help.cmd "~/bin/glog-find-author"
    $ git interpret-trailers --trailer="help:Junio" --trailer="help:Couder" <msg.txt
    subject

    body text

    Helped-by: Junio C Hamano <gitster@pobox.com>
    Helped-by: Christian Couder <christian.couder@gmail.com>
    ```

- 마지막 관련 커밋을 검색하는 명령으로 `ref` 트레일러를 구성하고, 동작 방식을 보여 줍니다.

    ```text
    $ cat ~/bin/glog-grep
    #!/bin/sh
    test -n "$1" && git log --grep "$1" --pretty=reference -1 || true
    $ cat msg.txt
    subject

    body text
    $ git config trailer.ref.key "Reference-to: "
    $ git config trailer.ref.ifExists "replace"
    $ git config trailer.ref.cmd "~/bin/glog-grep"
    $ git interpret-trailers --trailer="ref:Add copyright notices." <msg.txt
    subject

    body text

    Reference-to: 8bc9a0c769 (Add copyright notices., 2005-04-07)
    ```

- 관련된 커밋의 제목을 표시하는 명령으로 `see` 트레일러를 구성하고, 동작 방식을 보여 줍니다.

    ```text
    $ cat msg.txt
    subject

    body text

    see: HEAD~2
    $ cat ~/bin/glog-ref
    #!/bin/sh
    git log -1 --oneline --format="%h (%s)" --abbrev-commit --abbrev=14
    $ git config trailer.see.key "See-also: "
    $ git config trailer.see.ifExists "replace"
    $ git config trailer.see.ifMissing "doNothing"
    $ git config trailer.see.cmd "glog-ref"
    $ git interpret-trailers --trailer=see <msg.txt
    subject

    body text

    See-also: fe3187489d69c4 (subject of related commit)
    ```

- (sed를 사용하여 트레일러 끝의 후행 공백을 표시하고 유지하면서) 빈 값을 가진 몇 가지 트레일러로 커밋 템플릿을 구성한 다음, git-interpret-trailers(1)를 사용하여 빈 값을 가진 트레일러를 제거하고 `git-version` 트레일러를 추가하는 commit-msg 훅을 구성합니다.

    ```text
    $ cat temp.txt
    ***subject***

    ***message***

    Fixes: Z
    Cc: Z
    Reviewed-by: Z
    Signed-off-by: Z
    $ sed -e 's/ Z$/ /' temp.txt > commit_template.txt
    $ git config commit.template commit_template.txt
    $ cat .git/hooks/commit-msg
    #!/bin/sh
    git interpret-trailers --trim-empty --trailer "git-version: \$(git describe)" "\$1" > "\$1.new"
    mv "\$1.new" "\$1"
    $ chmod +x .git/hooks/commit-msg
    ```

- 여기에서는 서로 다른 세 가지 트레일러 키를 사용하려고 합니다. 그러나 그중 두 개가 트레일러 키로 인식되지 않으므로 실패합니다.

    ```text
    $ cat msg.txt
    subject

    Skapad-på: some-branch
    Hash-in-v6.11: 45c12d3269fe48f22834320c782ffe86c3560f2c
    Reviewed-by: Alice <alice@example.com>
    $ git interpret-trailers --only-trailers <msg.txt
    $
    ```

    트레일러 키는 ASCII 영숫자 문자와 하이픈으로만 구성되어야 한다는 점을 떠올려 보세요. 처음 두 개의 트레일러 키라고 생각한 것은 이를 만족하지 않습니다. 그리고 `Reviewed-by`는 유효한 트레일러 키이지만, 트레일러 블록 후보에 트레일러가 아닌 줄이 하나 이상 있으므로 이제 아무것도 트레일러로 인식되지 않습니다. 트레일러 블록은 (i) 모두 트레일러이거나, (ii) Git이 생성했거나 사용자가 구성한 트레일러 하나 이상(및 몇 가지 다른 조건)으로 구성되어야 한다는 점을 떠올려 보세요. 어떤 트레일러 키도 구성하지 않았으므로 (ii)는 충족되지 않습니다.

## 함께 보기

[git-commit(1)](git-commit.md), [git-format-patch(1)](git-format-patch.md), [git-config(1)](git-config.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
