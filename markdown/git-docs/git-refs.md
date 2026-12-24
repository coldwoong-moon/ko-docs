<!-- 원문: https://git-scm.com/docs/git-refs | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-refs(1)

## 이름

git-refs - 참조에 대한 저수준 접근

## 개요

```text
git refs migrate --ref-storage-format=<format> [--no-reflog] [--dry-run]
git refs verify [--strict] [--verbose]
git refs optimize [--all] [--no-prune] [--auto] [--include <pattern>] [--exclude <pattern>]
git refs list [--count=<count>] [--shell|--perl|--python|--tcl]
		   [(--sort=<key>)…] [--format=<format>]
		   [--include-root-refs] [--points-at=<object>]
		   [--merged[=<object>]] [--no-merged[=<object>]]
		   [--contains[=<object>]] [--no-contains[=<object>]]
		   [(--exclude=<pattern>)…] [--start-after=<marker>]
		   [ --stdin | (<pattern>...)]
git refs exists <ref>
git refs create [--message=<reason>] [--no-deref] [--create-reflog] <ref> <new-value>
git refs delete [--message=<reason>] [--no-deref] <ref> [<old-value>]
git refs update [--message=<reason>] [--no-deref] [--create-reflog] <ref> <new-value> [<old-value>]
git refs rename [--message=<reason>] <old-ref> <new-ref>
```

## 설명

이 명령은 참조에 대한 저수준 접근을 제공합니다.

## 명령

`migrate`

:   참조 저장소를 다른 형식으로 마이그레이션합니다.

    !!! warning "Warning"

        참조 형식 마이그레이션의 현재 형태에는 알려진 제한 사항이 몇 가지 있습니다.

        - 워크트리가 있는 저장소는 마이그레이션할 수 없습니다.
        - 마이그레이션이 진행되는 동안 저장소에 대한 동시 쓰기를 막을 방법이 없습니다. 동시 쓰기는 일관성이 없는 마이그레이션 상태로 이어질 수 있습니다. 사용자는 더 높은 수준에서 쓰기를 막아야 합니다. 저장소가 예약된 유지 관리에 등록되어 있다면, 먼저 [git-maintenance(1)](git-maintenance.md)로 등록을 해제하는 것이 좋습니다.

        이러한 제한은 결국 해제될 수 있습니다.

`verify`

:   참조 데이터베이스의 일관성을 검증합니다.

`list`

:   필터링, 서식 지정, 정렬을 지원하여 저장소의 참조를 나열합니다. 이 하위 명령은 [git-for-each-ref(1)](git-for-each-ref.md)의 별칭이며 동일한 기능을 제공합니다.

`exists`

:   주어진 참조가 존재하는지 확인합니다. 존재하면 종료 코드 0을, 없으면 2를, 참조가 없는 것 이외의 오류로 참조 조회에 실패하면 1을 반환합니다. 이는 참조가 실제 객체로 해석되는지는 검증하지 않습니다.

`optimize`

:   참조를 최적화하여 저장소 성능을 향상시키고 디스크 사용량을 줄입니다. 이 하위 명령은 [git-pack-refs(1)](git-pack-refs.md)의 별칭이며 동일한 기능을 제공합니다.

`create`

:   아직 존재하지 않아야 하는 주어진 참조를, `<new-value>`를 가리키도록 만듭니다.

`delete`

:   주어진 참조를 삭제합니다. 이 하위 명령은 `git update-ref -d`([git-update-ref(1)](git-update-ref.md) 참고)와 같은 역할을 합니다. `<old-value>`를 지정하면 참조가 현재 `<old-value>`를 담고 있는지 확인한 뒤에만 삭제합니다.

`update`

:   주어진 참조가 `<new-value>`를 가리키도록 업데이트합니다. `<old-value>`를 지정하면 참조가 현재 `<old-value>`를 담고 있는지 확인한 뒤에만 업데이트합니다. 특별한 경우로, 모두 0인 `<new-value>`는 브랜치를 삭제하고, 모두 0인 `<old-value>`는 브랜치가 아직 존재하지 않는지 확인합니다.

`rename`

:   참조 `<oldref>`의 이름을 `<newref>`로 바꿉니다. 이전 참조는 존재해야 하고 새 참조는 아직 존재하지 않아야 하며, 둘 다 이름의 형식이 올바라야 합니다([git-check-ref-format(1)](git-check-ref-format.md) 참고).

## 옵션

다음 옵션은 `git refs migrate`에만 적용됩니다.

`--ref-storage-format=<format>`

:   참조 저장소를 마이그레이션할 대상 참조 저장 형식입니다. 다음 중 하나일 수 있습니다.

    `files`

    :   packed-refs가 있는 느슨한 파일을 위한 형식입니다. 기본값입니다.

    `reftable`

    :   reftable 형식입니다.

`--ref-format=<format>`

:   `--ref-storage-format=<format>`의 사용 중단된 별칭입니다.

`--dry-run`

:   마이그레이션을 수행하지만 저장소는 수정하지 않습니다. 마이그레이션된 참조는 별도로 살펴볼 수 있는 별도의 디렉터리에 기록됩니다. 디렉터리 이름은 표준 출력으로 보고됩니다. 이를 사용하여 실제 마이그레이션을 수행하기 전에 마이그레이션이 예상대로 동작하는지 다시 확인할 수 있습니다.

`--reflog`
`--no-reflog`

:   reflog 데이터를 새 백엔드로 마이그레이션할지 버릴지 선택합니다. 기본값은 마이그레이션하는 "--reflog"입니다.

다음 옵션은 `git refs verify`에만 적용됩니다.

`--strict`

:   더 엄격한 오류 검사를 활성화합니다. 이렇게 하면 경고가 오류로 보고됩니다. [git-fsck(1)](git-fsck.md)를 참고하세요.

`--verbose`

:   참조 데이터베이스의 일관성을 검증할 때 자세한 내용을 출력합니다.

다음 옵션은 *git refs list*에만 적용됩니다.

`<pattern>...`

:   하나 이상의 `<pattern>` 매개변수가 주어지면 적어도 하나의 패턴과 일치하는 참조만 표시합니다. 일치는 `fnmatch`(3)를 사용하거나 문자 그대로 이루어지며, 후자의 경우 완전히 일치하거나 처음부터 슬래시까지 일치해야 합니다.

`--stdin`

:   패턴 목록을 인수 목록 대신 표준 입력에서 읽습니다.

`--count=<count>`

:   `<count>`개의 참조를 표시한 후 멈춥니다.

`--sort=<key>`

:   필드 이름 `<key>`를 기준으로 정렬합니다. 값의 내림차순으로 정렬하려면 앞에 `-`를 붙입니다. 지정하지 않으면 `refname`이 사용됩니다. `--sort=<key>` 옵션은 여러 번 사용할 수 있으며, 이 경우 마지막 키가 기본 키가 됩니다.

`--format[=<format>]`

:   표시되는 참조와 그것이 가리키는 객체에서 `%`(`fieldname`)을 보간하는 문자열입니다. 또한 문자열 리터럴 `%%`는 `%`로 렌더링되고, `xx`가 16진수 숫자인 `%xx`는 16진수 코드가 `xx`인 문자로 렌더링됩니다. 예를 들어 `%00`은 `\0`(*NUL*)으로, `%09`는 `\t`(*TAB*)로, `%0a`는 `\n`(*LF*)으로 보간됩니다.

지정하지 않으면 `<format>`의 기본값은 `%`(`objectname`) `SPC %`(`objecttype`) `TAB %`(`refname`)입니다.

`--color[=<when>]`

:   `--format` 옵션에 지정된 색상을 따릅니다. `<when>` 필드는 `always`, `never`, `auto` 중 하나여야 합니다(`<when>`이 없으면 `always`가 주어진 것처럼 동작합니다).

`--shell`
`--perl`
`--python`
`--tcl`

:   주어지면 `%`(`fieldname`) 자리 표시자를 대체하는 문자열이 지정한 호스트 언어에 적합한 문자열 리터럴로 따옴표 처리됩니다. 이는 직접 "eval"할 수 있는 작은 스크립트를 생성하기 위한 것입니다.

`--points-at=<object>`

:   주어진 객체를 가리키는 참조만 나열합니다.

`--merged[=<object>]`

:   브랜치 끝이 지정한 커밋(지정하지 않으면 `HEAD`)에서 도달 가능한 참조만 나열합니다.

`--no-merged[=<object>]`

:   브랜치 끝이 `<object>`(지정하지 않으면 `HEAD`)에서 도달 가능하지 않은 참조만 나열합니다.

`--contains[=<object>]`

:   `<object>`(지정하지 않으면 `HEAD`)를 포함하는 참조만 나열합니다.

`--no-contains[=<object>]`

:   `<object>`(지정하지 않으면 `HEAD`)를 포함하지 않는 참조만 나열합니다.

`--ignore-case`

:   참조의 정렬과 필터링에서 대소문자를 구분하지 않습니다.

`--omit-empty`

:   형식이 빈 문자열로 확장되는 경우, 형식이 적용된 참조 뒤에 줄바꿈을 출력하지 않습니다.

`--exclude=<excluded-pattern>`

:   하나 이상의 `--exclude` 옵션이 주어지면 어떤 `<excluded-pattern>` 매개변수와도 일치하지 않는 참조만 표시합니다. 일치 여부는 위의 `<pattern>`과 같은 규칙으로 판단합니다.

`--include-root-refs`

:   `HEAD`나 `ORIG_HEAD` 같은 루트 참조도 나열합니다.

`--start-after=<marker>`

:   지정한 마커까지(마커 포함)의 참조를 건너뛰어 출력을 페이지로 나눌 수 있게 합니다. 페이지를 나눌 때는 호출 사이에 참조가 삭제, 수정 또는 추가될 수 있다는 점에 유의해야 합니다. 출력에는 사전순으로 마커 뒤에 오는 참조만 나타납니다. 출력은 알파벳순으로 마커 뒤에 올 첫 번째 참조부터 시작됩니다. `--sort=<key>` 또는 `--stdin` 옵션이나 참조를 제한하는 `<pattern>` 인수와 함께 사용할 수 없습니다.

다음 옵션은 *git refs optimize*에만 적용됩니다.

`--all`

:   이 명령은 기본적으로 모든 태그와 이미 팩된 참조를 팩하고 다른 참조는 그대로 둡니다. 브랜치는 활발하게 개발될 것으로 예상되므로 그 끝을 팩해도 성능에 도움이 되지 않기 때문입니다. 이 옵션을 사용하면 숨겨진 참조, 손상된 참조, 심볼릭 참조를 제외한 모든 참조도 팩합니다. 역사적인 의미만 있는 브랜치가 많은 저장소에 유용합니다.

`--no-prune`

:   이 명령은 보통 `$GIT_DIR/refs` 계층 아래의 느슨한 참조를 팩한 뒤 제거합니다. 이 옵션은 제거하지 않도록 지시합니다.

`--auto`

:   참조 데이터베이스의 현재 상태에 따라 필요한 만큼 참조를 팩합니다. 동작은 저장소가 사용하는 참조 형식에 따라 달라지며 향후 변경될 수 있습니다.

    - "files": `packed-refs` 파일 크기에 대한 느슨한 참조의 비율에 따라 느슨한 참조를 `packed-refs` 파일로 팩합니다. `packed-refs` 파일이 클수록 다시 팩하기 전에 더 많은 느슨한 참조가 있어야 합니다.
    - "reftable": 테이블이 등비수열을 이루도록 압축합니다. 두 테이블 N과 N+1이 있고 N+1이 더 최신일 때, N이 N+1보다 적어도 두 배 크다는 성질을 유지합니다. 이 성질을 위반하는 테이블만 압축합니다.

`--include <pattern>`

:   `glob`(`7`) 패턴을 기준으로 참조를 팩합니다. 이 옵션을 반복하면 포함 패턴이 누적됩니다. 참조가 `--include`와 `--exclude` 모두에 해당하면 `--exclude`가 우선합니다. `--include`를 사용하면 모든 태그가 기본으로 포함되지 않습니다. 심볼릭 참조와 손상된 참조는 절대 팩하지 않습니다. `--all`과 함께 사용하면 아무 효과가 없습니다. 패턴 목록을 지우고 초기화하려면 `--no-include`를 사용합니다.

`--exclude <pattern>`

:   지정한 `glob`(`7`) 패턴과 일치하는 참조를 팩하지 않습니다. 이 옵션을 반복하면 제외 패턴이 누적됩니다. 패턴 목록을 지우고 초기화하려면 `--no-exclude`를 사용합니다. 참조가 이미 팩되어 있으면 `--exclude`에 포함해도 팩에서 풀리지 않습니다.

    `--all`과 함께 사용하면 제공된 어떤 `--exclude` 패턴과도 일치하지 않는 느슨한 참조만 팩합니다.

    `--include`와 함께 사용하면 `--include`에 제공된 참조에서 `--exclude`에 제공된 참조를 뺀 나머지를 팩합니다.

다음 옵션은 참조를 쓰는 명령에만 적용됩니다.

`--create-reflog`

:   보통은 reflog가 만들어지지 않는 경우에도 참조의 reflog를 만듭니다.

`--message=<reason>`

:   업데이트와 연결된 reflog 항목에 주어진 &lt;reason&gt; 문자열을 사용합니다. 빈 메시지는 거부됩니다.

`--no-deref`

:   심볼릭 참조를 통해 가리키는 참조가 아니라 &lt;ref&gt; 자체에 작업합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
