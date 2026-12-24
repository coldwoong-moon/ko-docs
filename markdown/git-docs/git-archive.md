<!-- 원문: https://git-scm.com/docs/git-archive | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-archive(1)

## 이름

git-archive - 이름이 지정된 트리에서 파일 아카이브 만들기

## 개요

```text
git archive [--format=<fmt>] [--list] [--prefix=<prefix>/] [<extra>]
              [-o <file> | --output=<file>] [--worktree-attributes]
              [--remote=<repo> [--exec=<git-upload-archive>]] <tree-ish>
              [<path>…]
```

## 설명

이름이 지정된 트리의 트리 구조를 담은 지정된 형식의 아카이브를 만들어 표준 출력에 씁니다. &lt;prefix&gt;가 지정되면 아카이브의 파일 이름 앞에 붙습니다.

*git archive*는 트리 ID가 주어졌을 때와 커밋 ID나 태그 ID가 주어졌을 때 다르게 동작합니다. 트리 ID가 제공되면 현재 시각이 아카이브에 있는 각 파일의 수정 시각으로 사용됩니다. 반면 커밋 ID나 태그 ID가 제공되면 참조된 커밋 객체에 기록된 커밋 시각이 대신 사용됩니다. 또한 tar 형식을 사용하면 커밋 ID가 전역 확장 pax 헤더에 저장되며, *git get-tar-commit-id*를 사용하여 추출할 수 있습니다. ZIP 파일에서는 파일 주석으로 저장됩니다.

## 옵션

`--format=<fmt>`

:   결과 아카이브의 형식입니다. 가능한 값은 `tar`, `zip`, `tar.gz`, `tgz`와 구성 옵션 `tar.<format>.command`를 사용하여 정의된 모든 형식입니다. `--format`이 주어지지 않고 출력 파일이 지정되면 가능한 경우 파일 이름에서 형식을 추론합니다(예: `foo.zip`에 쓰면 출력이 `zip` 형식이 됩니다). 그렇지 않으면 출력 형식은 `tar`입니다.

`-l`
`--list`

:   사용 가능한 모든 형식을 표시합니다.

`-v`
`--verbose`

:   진행 상황을 stderr에 보고합니다.

`--prefix=<prefix>/`

:   아카이브의 경로 앞에 &lt;prefix&gt;/를 붙입니다. 반복할 수 있으며, 가장 오른쪽 값이 모든 추적 파일에 사용됩니다. `--add-file`이 어떤 값을 사용하는지는 아래를 참고하세요.

    &lt;prefix&gt;는 주어진 그대로 사용되며 정규화되지 않습니다. 앞에 오는 슬래시나 상위 디렉터리 구성 요소(예: `../`)를 포함할 수 있습니다. 일부 아카이브 소비자는 그러한 경로를 잠재적으로 안전하지 않은 것으로 취급하여 추출 중에 조정하거나 경고할 수 있습니다.

-o &lt;file&gt;
`--output=<file>`

:   아카이브를 stdout 대신 &lt;file&gt;에 씁니다.

`--add-file=<file>`

:   추적되지 않는 파일을 아카이브에 추가합니다. 여러 파일을 추가하기 위해 반복할 수 있습니다. 아카이브 안의 파일 경로는 이 `--add-file` 앞에 있는 마지막 `--prefix` 옵션(있는 경우)의 값과 &lt;file&gt;의 기본 이름(basename)을 이어 붙여 만들어집니다.

`--add-virtual-file=<path>:<content>`

:   지정한 내용을 아카이브에 추가합니다. 여러 파일을 추가하기 위해 반복할 수 있습니다.

    `<path>` 인수는 리터럴 큰따옴표 문자로 시작하고 끝날 수 있습니다. 그 안의 파일 이름은 C 스타일 문자열로 해석됩니다. 즉, 백슬래시가 이스케이프 문자로 해석됩니다. 경로에 콜론이 포함되어 있으면 콜론이 경로와 내용 사이의 구분자로 잘못 해석되지 않도록 경로를 따옴표로 묶어야 하며, 경로가 큰따옴표 문자로 시작하거나 끝나는 경우에도 묶어야 합니다.

    파일 모드는 일반 파일로 제한되며, 이 옵션은 플랫폼에 따른 명령줄 제한의 적용을 받을 수 있습니다. 단순하지 않은 경우에는 추적되지 않는 파일을 쓰고 대신 `--add-file`을 사용하세요.

    `--add-file`과 달리 아카이브에 만들어지는 경로는 `--prefix` 옵션의 영향을 받지 않습니다. 옵션의 값으로 전체 `<path>`를 줄 수 있기 때문입니다.

`--worktree-attributes`

:   작업 트리에 있는 .gitattributes 파일에서도 어트리뷰트를 찾습니다([어트리뷰트](#ATTRIBUTES) 참고).

`--mtime=<time>`

:   아카이브 항목의 수정 시각을 설정합니다. 이 옵션이 없으면 `<tree-ish>`가 커밋이나 태그인 경우 커미터 시각이 사용되고, 트리인 경우 현재 시각이 사용됩니다.

`<extra>`

:   아카이버 백엔드가 이해하는 모든 옵션이 될 수 있습니다. 다음 섹션을 참고하세요.

`--remote=<repo>`

:   로컬 저장소에서 tar 아카이브를 만드는 대신 원격 저장소에서 tar 아카이브를 가져옵니다. 원격 저장소는 `<tree-ish>`에 허용되는 sha1 표현식에 제한을 둘 수 있습니다. 자세한 내용은 [git-upload-archive(1)](git-upload-archive.md)를 참고하세요.

`--exec=<git-upload-archive>`

:   --remote와 함께 사용하여 원격 측의 *git-upload-archive* 경로를 지정합니다.

`<tree-ish>`

:   아카이브를 만들 트리 또는 커밋입니다.

`<path>`

:   선택적 경로 매개변수가 없으면 현재 작업 디렉터리의 모든 파일과 하위 디렉터리가 아카이브에 포함됩니다. 하나 이상의 경로가 지정되면 그것들만 포함됩니다.

## 백엔드 추가 옵션

### zip

`-<digit>`

:   압축 수준을 지정합니다. 값이 클수록 명령이 더 작은 크기로 압축하는 데 더 많은 시간을 쓸 수 있습니다. 지원되는 값은 `-0`(저장만)부터 `-9`(최고 압축률)까지입니다. 지정하지 않으면 기본값은 `-6`입니다.

### tar

`-<number>`

:   압축 수준을 지정합니다. 값은 `tar.<format>.command`에 구성된 압축 명령으로 전달됩니다. 지원되는 수준의 목록과 이 옵션을 지정하지 않았을 때의 기본 수준은 구성된 명령의 매뉴얼 페이지를 참고하세요.

## 구성

tar.umask

:   이 변수는 tar 아카이브 항목의 권한 비트를 제한하는 데 사용할 수 있습니다. 기본값은 0002이며, 기타 사용자(world) 쓰기 비트를 끕니다. 특수 값 "user"는 아카이브를 만드는 사용자의 umask를 대신 사용함을 나타냅니다. 자세한 내용은 umask(2)를 참고하세요. `--remote`를 사용하면 원격 저장소의 구성만 적용됩니다.

tar.&lt;format&gt;.command

:   이 변수는 `git archive`가 생성한 tar 출력을 파이프로 전달할 셸 명령을 지정합니다. 명령은 생성된 tar 파일을 표준 입력으로 하여 셸을 통해 실행되며, 최종 출력을 표준 출력으로 내보내야 합니다. 모든 압축 수준 옵션은 명령에 전달됩니다(예: `-9`).

    `tar.gz`와 `tgz` 형식은 자동으로 정의되며, 기본적으로 gzip의 내부 구현을 호출하는 특수 명령 `git archive gzip`을 사용합니다.

tar.&lt;format&gt;.remote

:   true이면 원격 클라이언트가 [git-upload-archive(1)](git-upload-archive.md)를 통해 이 형식을 사용할 수 있게 합니다. 사용자 정의 형식의 기본값은 false이지만, `tar.gz`와 `tgz` 형식의 기본값은 true입니다.

## 어트리뷰트 {#ATTRIBUTES}

export-ignore

:   export-ignore 어트리뷰트가 있는 파일과 디렉터리는 아카이브 파일에 추가되지 않습니다. 자세한 내용은 [gitattributes(5)](gitattributes.md)를 참고하세요.

export-subst

:   파일에 export-subst 어트리뷰트가 설정되어 있으면 Git은 이 파일을 아카이브에 추가할 때 여러 자리 표시자를 확장합니다. 자세한 내용은 [gitattributes(5)](gitattributes.md)를 참고하세요.

기본적으로 어트리뷰트는 아카이브하는 트리의 `.gitattributes` 파일에서 가져옵니다. 나중에 출력 생성 방식을 조정하고 싶다면(예: `.gitattributes`에 적절한 export-ignore를 추가하지 않고 커밋한 경우), 체크아웃된 `.gitattributes` 파일을 필요에 맞게 조정하고 `--worktree-attributes` 옵션을 사용하세요. 또는 모든 트리를 아카이브할 때 적용해야 하는 어트리뷰트를 `$GIT_DIR/info/attributes` 파일에 보관할 수 있습니다.

## 예제

`git archive --format=tar --prefix=junk/ HEAD | (cd /var/tmp/ && tar xf -)`

:   현재 브랜치의 최신 커밋 내용을 담은 tar 아카이브를 만들고 `/var/tmp/junk` 디렉터리에 추출합니다.

`git archive --format=tar --prefix=git-1.4.0/ v1.4.0 | gzip >git-1.4.0.tar.gz`

:   v1.4.0 릴리스의 압축된 tarball을 만듭니다.

`git archive --format=tar.gz --prefix=git-1.4.0/ v1.4.0 >git-1.4.0.tar.gz`

:   위와 같지만 내장 tar.gz 처리를 사용합니다.

`git archive --prefix=git-1.4.0/ -o git-1.4.0.tar.gz v1.4.0`

:   위와 같지만 출력 파일에서 형식을 추론합니다.

`git archive --format=tar --prefix=git-1.4.0/ v1.4.0^{tree} | gzip` &gt;`git-1.4.0.tar.gz`

:   v1.4.0 릴리스의 압축된 tarball을 만들지만 전역 확장 pax 헤더는 넣지 않습니다.

`git archive --format=zip --prefix=git-docs/ HEAD:Documentation/ > git-1.4.0-docs.zip`

:   현재 헤드의 Documentation/ 디렉터리에 있는 모든 것을 *git-docs/* 접두사를 붙여 *git-1.4.0-docs.zip*에 넣습니다.

`git archive -o latest.zip HEAD`

:   현재 브랜치의 최신 커밋 내용을 담은 Zip 아카이브를 만듭니다. 출력 형식은 출력 파일의 확장자로 추론됩니다.

`git archive -o latest.tar --prefix=build/ --add-file=configure --prefix= HEAD`

:   현재 브랜치의 최신 커밋 내용을 접두사 없이 담고, 추적되지 않는 파일 *configure*를 *build/* 접두사와 함께 담은 tar 아카이브를 만듭니다.

`git config tar.tar.xz.command` "xz `-c`"

:   LZMA로 압축된 tar 파일을 만들기 위한 "tar.xz" 형식을 구성합니다. `--format=tar.xz`를 지정하거나 `-o foo.tar.xz` 같은 출력 파일을 만들어 사용할 수 있습니다.

## 함께 보기

[gitattributes(5)](gitattributes.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
