<!-- 원문: https://git-scm.com/docs/git-fast-export | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-fast-export(1)

## 이름

git-fast-export - Git 데이터 내보내기 도구

## 개요

```text
git fast-export [<options>] [<revision-range>] [[--] <path>…]
```

## 설명

이 프로그램은 주어진 리비전을 *git fast-import*에 파이프로 전달하기에 적합한 형태로 덤프합니다.

사람이 읽을 수 있는 번들 대체물([git-bundle(1)](git-bundle.md) 참고)로 사용하거나, 이력을 다시 쓰기 위해 *git fast-import*에 전달하기 전에 편집할 수 있는 형식(*git filter-repo* 같은 도구가 의존하는 기능)으로 사용할 수 있습니다.

## 옵션

`--progress=<n>`

:   객체 &lt;n&gt;개마다 *progress* 문을 삽입하여 가져오는 동안 *git fast-import*가 표시하게 합니다.

`--signed-tags=(verbatim|warn-verbatim|warn-strip|strip|abort)`

:   서명된 태그를 처리하는 방법을 지정합니다. 내보낸 후의(또는 리비전 제외처럼 내보내는 동안의) 모든 변환은 서명 대상 해시를 바꿀 수 있으므로 서명이 유효하지 않게 될 수 있습니다.

    *abort*(기본값)를 요청하면 이 프로그램은 서명된 태그를 만났을 때 중단됩니다. *strip*을 사용하면 태그의 서명을 조용히 없애고, *warn-strip*을 사용하면 서명을 없애되 경고를 표시하며, *verbatim*을 사용하면 조용히 내보내고, *warn-verbatim*(또는 사용 중단된 동의어인 *warn*)을 사용하면 내보내되 경고를 표시합니다. *verbatim*과 *warn-verbatim*은 직접 또는 fast-export나 fast-import가 태그나 그 이력에 있는 커밋에 영향을 주는 변환을 수행하지 않는다는 것을 알고 있거나, 결과 태그의 서명이 유효하지 않아도 상관없는 경우에만 사용해야 합니다.

`--signed-commits=(verbatim|warn-verbatim|warn-strip|strip|abort)`

:   서명된 커밋을 처리하는 방법을 지정합니다. 커밋을 대상으로 한다는 점을 제외하면 *--signed-tags*와 똑같이 동작합니다. 기본값은 *strip*이며, 이는 이 옵션이 없던 이전 버전의 이 명령이 동작하던 방식과 같습니다.

    내보낼 때 서명은 다음으로 시작합니다.

    gpgsig &lt;git-hash-algo&gt; &lt;signature-format&gt;

    여기서 &lt;git-hash-algo&gt;는 Git 객체 해시이므로 "sha1" 또는 "sha256"이고, &lt;signature-format&gt;은 서명 유형이므로 "openpgp", "x509", "ssh" 또는 "unknown"입니다.

    예를 들어 SHA-1 커밋의 OpenPGP 서명은 `gpgsig sha1 openpgp`로 시작하고, SHA-256 커밋의 SSH 서명은 `gpgsig sha256 ssh`로 시작합니다.

    커밋의 모든 서명을 내보내지만, 가져오는 쪽은 그중 일부만 받아들일 수도 있습니다. 예를 들어 [git-fast-import(1)](git-fast-import.md)는 현재 각 커밋에 Git 해시 알고리즘마다 최대 하나의 서명만 저장합니다.

    !!! note "Note"

        이 기능은 매우 실험적이며, 데이터 스트림의 형식은 앞으로 호환성 보장 없이 바뀔 수 있습니다.

`--tag-of-filtered-object=(abort|drop|rewrite)`

:   태그가 가리키는 객체가 필터링되어 제외된 태그를 처리하는 방법을 지정합니다. 내보낼 리비전과 파일은 경로로 제한할 수 있으므로, 태그된 객체가 완전히 필터링되어 제외될 수 있습니다.

    *abort*(기본값)를 요청하면 이 프로그램은 그런 태그를 만났을 때 중단됩니다. *drop*을 사용하면 그런 태그를 출력에서 생략합니다. *rewrite*를 사용하면 태그된 객체가 커밋인 경우 (부모 다시 쓰기를 통해) 조상 커밋을 가리키도록 태그를 다시 씁니다. [git-rev-list(1)](git-rev-list.md)를 참고하세요.

`-M`
`-C`

:   [git-diff(1)](git-diff.md) 매뉴얼 페이지에서 설명하는 대로 이동 및/또는 복사 감지를 수행하고, 이를 사용하여 출력 덤프에 이름 변경 명령과 복사 명령을 생성합니다.

    이 명령의 이전 버전은 이 옵션들을 지정해도 불평하지 않고 잘못된 결과를 만들어 냈다는 점에 유의하세요.

`--export-marks=<file>`

:   완료되면 내부 마크 테이블을 &lt;file&gt;에 덤프합니다. 마크는 한 줄에 하나씩 `:markid SHA-1` 형식으로 기록됩니다. 리비전의 마크만 덤프하고 블롭의 마크는 무시합니다. 백엔드는 이 파일을 사용하여 완료된 가져오기의 유효성을 검사하거나, 증분 실행 사이에 마크 테이블을 저장할 수 있습니다. &lt;file&gt;은 완료 시점에만 열려 비워지므로 같은 경로를 --import-marks에도 안전하게 지정할 수 있습니다. 새로 마크되거나 내보낸 객체가 없으면 파일을 기록하지 않습니다.

`--import-marks=<file>`

:   입력을 처리하기 전에 &lt;file&gt;에 지정된 마크를 불러옵니다. 입력 파일은 존재해야 하고, 읽을 수 있어야 하며, --export-marks가 만드는 것과 같은 형식을 사용해야 합니다.

`--mark-tags`

:   블롭과 커밋에 마크 ID를 붙이는 것에 더하여 태그에도 붙입니다. `--export-marks` 및 `--import-marks`와 함께 사용하면 유용하며, 중첩된 태그를 내보낼 때도 유용합니다(그리고 필요합니다). 다른 경우에도 해가 되지 않으므로 기본값이 될 만하지만, 많은 fast-import 프런트엔드가 마크 식별자가 있는 태그를 받아들일 준비가 되어 있지 않습니다.

    이미 마크된 커밋(또는 태그)은 다시 내보내지 않습니다. 백엔드가 비슷한 --import-marks 파일을 사용하면, 실행 사이에 마크를 같게 유지하여 저장소를 양방향으로 증분하여 내보낼 수 있습니다.

`--fake-missing-tagger`

:   일부 오래된 저장소에는 태거(tagger)가 없는 태그가 있습니다. fast-import 프로토콜은 이에 대해 상당히 엄격하여 허용하지 않았습니다. 따라서 출력을 fast-import할 수 있도록 가짜 태거를 만듭니다.

`--use-done-feature`

:   스트림을 *feature done* 구절로 시작하고 *done* 명령으로 종료합니다.

`--no-data`

:   블롭 객체의 출력을 건너뛰고 대신 원래 SHA-1 해시로 블롭을 참조합니다. 개별 파일의 내용을 건드리지 않고 저장소의 디렉터리 구조나 이력을 다시 쓸 때 유용합니다. 결과 스트림은 필요한 객체가 이미 들어 있는 저장소에서만 사용할 수 있다는 점에 유의하세요.

`--full-tree`

:   이 옵션을 사용하면 fast-export는 (커밋의 첫 번째 부모와 다른 파일만 나열하는 대신) 각 커밋에 대해 "deleteall" 지시문을 내보내고 그 뒤에 커밋의 모든 파일을 담은 전체 목록을 내보냅니다.

`--anonymize`

:   이력과 저장된 트리의 형태는 유지하면서 저장소의 내용을 익명화합니다. 아래의 [`ANONYMIZING`](#ANONYMIZING) 절을 참고하세요.

`--anonymize-map=<from>[:<to>]`

:   익명화된 출력에서 토큰 `<from>`을 `<to>`로 변환합니다. `<to>`를 생략하면 `<from>`을 그 자신에 매핑합니다(즉 익명화하지 않습니다). 아래의 [`ANONYMIZING`](#ANONYMIZING) 절을 참고하세요.

`--reference-excluded-parents`

:   기본적으로 `git fast-export master~5..master` 같은 명령을 실행하면 커밋 master~5는 포함되지 않으며, master~4는 더 이상 master~5를 부모로 갖지 않게 됩니다(다만 이전 master~4와 새 master~4는 모두 같은 파일을 가집니다). 대신 스트림이 이력에서 제외된 범위의 커밋을 sha1sum으로 참조하게 하려면 --reference-excluded-parents를 사용하세요. 결과 스트림은 필요한 부모 커밋이 이미 들어 있는 저장소에서만 사용할 수 있다는 점에 유의하세요.

`--show-original-ids`

:   커밋과 블롭의 출력에 추가 지시문 `original-oid <SHA1SUM>`을 추가합니다. 이런 지시문은 git-fast-import 같은 가져오기 도구에서 무시될 가능성이 높지만, 중간 필터에는 유용할 수 있습니다(예: 이전 커밋을 언급하는 커밋 메시지를 다시 쓰거나, ID로 블롭을 제거하는 경우).

`--reencode=(yes|no|abort)`

:   커밋 객체의 `encoding` 헤더를 처리하는 방법을 지정합니다. *abort*(기본값)를 요청하면 이 프로그램은 그런 커밋 객체를 만났을 때 중단됩니다. *yes*를 사용하면 커밋 메시지를 UTF-8로 다시 인코딩합니다. *no*를 사용하면 원래 인코딩을 유지합니다.

`--refspec`

:   내보내는 각 참조에 지정한 refspec을 적용합니다. 여러 개를 지정할 수 있습니다.

[&lt;git-rev-list-args&gt;…]

:   내보낼 특정 객체와 참조를 지정하는, *git rev-parse*와 *git rev-list*가 받아들이는 인수 목록입니다. 예를 들어 `master~10..master`는 현재 master 참조를, 그 10번째 조상 커밋 이후 추가된 모든 객체 및 (--reference-excluded-parents 옵션을 지정하지 않는 한) master~9와 master~10에 공통인 모든 파일과 함께 내보냅니다.

## 예제

```text
$ git fast-export --all | (cd /empty/repository && git fast-import)
```

저장소 전체를 내보내어 기존의 빈 저장소로 가져옵니다. UTF-8이 아닌 커밋을 다시 인코딩하는 것을 제외하면 일대일 미러가 됩니다.

```text
$ git fast-export master~5..master |
        sed "s|refs/heads/master|refs/heads/other|" |
        git fast-import
```

*master~5..master*로부터 *other*라는 새 브랜치를 만듭니다(즉 *master*의 이력이 선형이면 마지막 커밋 5개를 가져옵니다).

이는 해당 리비전 범위가 참조하는 블롭과 커밋 메시지에 문자열 *refs/heads/master*가 들어 있지 않다고 가정한다는 점에 유의하세요.

## 익명화 {#ANONYMIZING}

`--anonymize` 옵션을 지정하면 git은 일부 버그를 재현하기에 충분할 만큼 원래의 트리와 이력 패턴을 유지하면서 저장소에서 식별 정보를 모두 제거하려고 시도합니다. 목표는 비공개 저장소에서 발견된 git 버그가 익명화된 저장소에서도 그대로 나타나게 하여, 익명화된 저장소를 git 개발자와 공유해 버그 해결을 돕는 것입니다.

이 옵션을 사용하면 git은 출력에 있는 모든 참조 이름, 경로, 블롭 내용, 커밋 및 태그 메시지, 이름, 이메일 주소를 익명화된 데이터로 바꿉니다. 같은 문자열이 두 번 나오면 똑같이 바뀝니다(예를 들어 작성자가 같은 두 커밋은 출력에서 익명화된 작성자도 같지만, 원래 작성자 문자열과는 전혀 닮지 않습니다). 커밋, 브랜치, 태그 사이의 관계와 커밋 타임스탬프는 유지됩니다(하지만 커밋 메시지와 참조 이름은 원본과 전혀 닮지 않습니다). 트리의 상대적인 구성은 유지되지만(예를 들어 파일 10개와 트리 3개가 있는 루트 트리는 출력에서도 마찬가지입니다) 그 이름과 파일의 내용은 바뀝니다.

git 버그를 발견했다고 생각되면 먼저 저장소 전체의 익명화된 스트림을 내보내는 것으로 시작할 수 있습니다.

```text
$ git fast-export --anonymize --all >anon-stream
```

그런 다음 그 스트림으로 만든 저장소에서도 버그가 계속 나타나는지 확인합니다(많은 버그는 저장소의 정확한 내용에 실제로 의존하므로 나타나지 않을 것입니다).

```text
$ git init anon-repo
$ cd anon-repo
$ git fast-import <../anon-stream
$ ... test your bug ...
```

익명화된 저장소에서 버그가 나타나면 일반적인 버그 보고와 함께 `anon-stream`을 공유하는 것이 좋을 수 있습니다. 익명화된 스트림은 압축이 매우 잘 되므로 gzip으로 압축하는 것을 권장한다는 점에 유의하세요. 스트림에 비공개 데이터가 들어 있지 않은지 살펴보려면 보내기 전에 직접 훑어볼 수 있습니다. 다음을 시도해 볼 수도 있습니다.

```text
$ perl -pe 's/\d+/X/g' <anon-stream | sort -u | less
```

이 명령은 ("User 0", "User 1" 등을 "User X"로 합치기 위해 숫자를 "X"로 변환한) 고유한 줄을 모두 표시합니다. 이렇게 하면 출력이 훨씬 작아지며, 스트림에 비공개 데이터가 없는지 빠르게 확인하기가 보통 쉽습니다.

일부 버그를 재현하려면 특정 커밋이나 경로를 참조해야 할 수 있는데, 참조 이름과 경로가 익명화된 후에는 이것이 어려워집니다. 특정 토큰을 그대로 두거나 새 값에 매핑하도록 요청할 수 있습니다. 예를 들어 `git rev-list sensitive -- secret.c`로 재현되는 버그가 있으면 다음과 같이 실행할 수 있습니다.

```text
$ git fast-export --anonymize --all \
      --anonymize-map=sensitive:foo \
      --anonymize-map=secret.c:bar.c \
      >stream
```

스트림을 가져온 후에는 익명화된 저장소에서 `git rev-list foo -- bar.c`를 실행할 수 있습니다.

경로와 참조 이름은 슬래시 경계에서 토큰으로 나뉜다는 점에 유의하세요. 위 명령은 `subdir/secret.c`를 `path123/bar.c` 같은 것으로 익명화합니다. 그러면 익명화된 저장소에서 `bar.c`를 검색하여 최종 경로 이름을 알아낼 수 있습니다.

최종 경로 이름을 더 간단하게 참조하려면 각 경로 구성 요소를 매핑하면 됩니다. 따라서 `subdir`도 `publicdir`로 익명화하면 최종 경로 이름은 `publicdir/bar.c`가 됩니다.

## 제한 사항

*git fast-import*는 트리에 태그를 붙일 수 없으므로 linux.git 저장소는 완전히 내보낼 수 없습니다. 이 저장소에는 커밋 대신 트리를 참조하는 태그가 있기 때문입니다.

## 함께 보기

[git-fast-import(1)](git-fast-import.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
