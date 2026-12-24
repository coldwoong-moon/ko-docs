<!-- 원문: https://git-scm.com/docs/git-cvsimport | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-cvsimport(1)

## 이름

git-cvsimport - 사람들이 미워하기를 즐기는 다른 SCM에서 데이터를 구해 내기

## 개요

```text
git cvsimport [-o <branch-for-HEAD>] [-h] [-v] [-d <CVSROOT>]
              [-A <author-conv-file>] [-p <options-for-cvsps>] [-P <file>]
              [-C <git-repository>] [-z <fuzz>] [-i] [-k] [-u] [-s <subst>]
              [-a] [-m] [-M <regex>] [-S <regex>] [-L <commit-limit>]
              [-r <remote>] [-R] [<CVS-module>]
```

## 설명

**경고:** `git cvsimport`는 사용 중단된 것으로 간주되는 cvsps 버전 2를 사용하며, cvsps 버전 3 이상에서는 동작하지 않습니다. CVS 저장소를 한 번만 가져오려면 [cvs2git](http://cvs2svn.tigris.org/cvs2git.html)이나 [cvs-fast-export](https://gitlab.com/esr/cvs-fast-export)를 사용하는 것을 고려하세요.

CVS 저장소를 Git으로 가져옵니다. 새 저장소를 만들거나, 기존 저장소에 증분 방식으로 가져옵니다.

CVS 로그를 패치 집합으로 나누는 작업은 *cvsps*가 수행합니다. 버전 2.1 이상이 필요합니다.

**경고:** 특정 상황에서는 가져오기 결과가 올바르지 않습니다. 자세한 내용은 [문제점](#issues) 절을 참고하세요.

*git cvsimport*가 만든 브랜치에서는 **절대** 직접 작업하지 마세요. 기본적으로 최초 가져오기는 CVS 저장소의 주 브랜치로부터 "master" 브랜치를 만들어 채우며, 이 브랜치에서는 자유롭게 작업할 수 있습니다. 그 후에는 증분 가져오기나 CVS 브랜치를 직접 *git merge* 해야 합니다. 들어오는 브랜치를 분리하고 보호하기 위해 -r로 이름 있는 원격 저장소를 지정하는 것이 좋습니다.

모든 개발자가 읽고 쓸 수 있는 공유 공개 저장소를 설정하려 하거나 [git-cvsserver(1)](git-cvsserver.md)를 사용하려면, 가져온 저장소의 베어 클론을 만들어 그 클론을 공유 저장소로 사용하는 것이 좋을 것입니다. [gitcvs-migration(7)](gitcvs-migration.md)을 참고하세요.

## 옵션

`-v`

:   상세 출력: *cvsimport*가 무엇을 하고 있는지 보고하게 합니다.

-d &lt;CVSROOT&gt;

:   CVS 아카이브의 루트입니다. 로컬(단순 경로)이거나 원격일 수 있으며, 현재는 :local:, :ext:, :pserver: 접근 방식만 지원합니다. 지정하지 않으면 *git cvsimport*는 `CVS/Root`에서 읽으려고 시도합니다. 그런 파일이 없으면 `CVSROOT` 환경 변수를 확인합니다.

`<CVS-module>`

:   가져오려는 CVS 모듈입니다. &lt;CVSROOT&gt;를 기준으로 합니다. 지정하지 않으면 *git cvsimport*는 `CVS/Repository`에서 읽으려고 시도합니다.

-C &lt;target-dir&gt;

:   가져온 내용을 넣을 Git 저장소입니다. 디렉터리가 없으면 만듭니다. 기본값은 현재 디렉터리입니다.

-r &lt;remote&gt;

:   이 CVS 저장소를 가져올 Git 원격 저장소입니다. *git clone*이 기본적으로 *origin*을 사용하는 방식과 비슷하게, 모든 CVS 브랜치를 remotes/&lt;remote&gt;/&lt;branch&gt;로 옮깁니다.

-o &lt;branch-for-HEAD&gt;

:   (-r로) 원격 저장소를 지정하지 않으면, `HEAD`는 Git에서 이미 특별한 의미가 있으므로 CVS의 `HEAD` 브랜치를 Git 저장소의 *origin* 브랜치로 가져옵니다. 원격 저장소를 지정하면 *git clone*의 동작을 따라 `HEAD` 브랜치의 이름을 remotes/&lt;remote&gt;/master로 합니다. 다른 브랜치로 가져오려면 이 옵션을 사용하세요.

    예전의 cvs2git 도구로 처음 수행한 가져오기를 계속하려면 *-o master*를 사용하세요.

`-i`

:   가져오기만 합니다. 가져온 후 체크아웃을 수행하지 않습니다. 이 옵션은 작업 디렉터리와 인덱스를 건드리지 않은 상태로 유지하며, 이들이 없으면 만들지 않습니다.

`-k`

:   키워드를 제거합니다. 불필요한 변경 집합을 피하기 위해 CVS 아카이브에서 *-kk*로 파일을 추출합니다. 적극 권장하지만, 초기에 가져온 트리와의 호환성을 유지하기 위해 기본적으로 꺼져 있습니다.

`-u`

:   태그와 브랜치 이름의 밑줄을 점으로 변환합니다.

-s &lt;subst&gt;

:   브랜치 이름의 "/" 문자를 &lt;subst&gt;로 치환합니다.

-p &lt;options-for-cvsps&gt;

:   cvsps에 전달할 추가 옵션입니다. `-u`와 *-A* 옵션은 암시적으로 적용되므로 여기에 사용해서는 안 됩니다.

    여러 옵션을 전달해야 하면 쉼표로 구분하세요.

-z &lt;fuzz&gt;

:   타임스탬프 허용 오차(fuzz factor)를 초 단위로 cvsps에 전달합니다. 설정하지 않으면 cvsps의 기본값은 300초입니다.

-P &lt;cvsps-output-file&gt;

:   cvsps를 호출하는 대신 제공된 cvsps 출력 파일을 읽습니다. 디버깅하거나 cvsps를 cvsimport 외부에서 처리할 때 유용합니다.

`-m`

:   커밋 메시지를 바탕으로 병합을 감지하려고 시도합니다. 이 옵션은 커밋 메시지에서 소스 브랜치 이름을 캡처하려는 기본 정규식을 활성화합니다.

-M &lt;regex&gt;

:   사용자 지정 정규식을 사용해 커밋 메시지를 바탕으로 병합을 감지하려고 시도합니다. 기본 정규식도 함께 활성화하려면 `-m`과 같이 사용할 수 있습니다. 슬래시(/)는 이스케이프해야 합니다.

    정규식은 소스 브랜치 이름을 $1에 캡처해야 합니다.

    이 옵션을 여러 번 사용하여 감지용 정규식을 여러 개 제공할 수 있습니다.

-S &lt;regex&gt;

:   정규식과 일치하는 경로를 건너뜁니다.

`-a`

:   최근 커밋을 포함한 모든 커밋을 가져옵니다. cvsimport는 기본적으로 타임스탬프가 10분 이내인 커밋을 건너뜁니다.

-L &lt;limit&gt;

:   가져오는 커밋 수를 제한합니다. cvsimport에서 메모리 누수가 발생하는 경우를 위한 우회 방법입니다.

-A &lt;author-conv-file&gt;

:   CVS는 기본적으로 커밋 로그를 쓸 때 Unix 사용자 이름을 사용합니다. 이 옵션과 author-conv-file을 사용하면 CVS에 기록된 이름을 작성자 이름, 이메일, 그리고 선택적으로 시간대에 매핑합니다.

    ```text
            exon=Andreas Ericsson <ae@op5.se>
            spawn=Simon Pawn <spawn@frog-pond.org> America/Chicago
    ```

    *git cvsimport*는 그 작성자들이 처음부터 GIT_AUTHOR_NAME과 GIT_AUTHOR_EMAIL을 제대로 설정해 둔 것처럼 보이게 합니다. 시간대를 지정하면 GIT_AUTHOR_DATE에 해당 오프셋이 적용됩니다.

    편의를 위해 이 데이터는 *-A* 옵션을 제공할 때마다 `$GIT_DIR/cvs-authors`에 저장되며, *git cvsimport*를 실행할 때마다 같은 파일에서 읽습니다.

    나중에 *git cvsexportcommit*으로 변경 사항을 다시 CVS로 내보낼 계획이라면 이 기능을 사용하지 않는 것이 좋습니다.

`-R`

:   CVS 리비전 번호에서 새로 만든 Git 커밋 ID로의 매핑이 들어 있는 `$GIT_DIR/cvs-revisions` 파일을 생성합니다. 생성된 파일에는 가져온 각 (파일 이름, 리비전) 쌍마다 한 줄씩 들어가며, 각 줄은 다음과 같은 형태입니다.

    ```text
    src/widget.c 1.1 1d862f173cdc7325b6fa6d2ae1cfd61fd1b512b7
    ```

    증분 가져오기를 할 때 사용할 수 있도록, 파일이 이미 있으면 리비전 데이터를 파일 끝에 추가합니다.

    이 옵션은 커밋 메시지, 버그 추적 시스템, 이메일 아카이브 등에 CVS 리비전 번호를 저장해 둔 경우에 유용할 수 있습니다.

`-h`

:   짧은 사용법 메시지를 출력하고 종료합니다.

## 출력

`-v`를 지정하면 스크립트는 무엇을 하고 있는지 보고합니다.

지정하지 않으면 Unix 방식으로, 즉 단순히 종료 상태 0으로 종료하여 성공을 나타냅니다.

## 문제점

타임스탬프와 관련된 문제:

- CVS 저장소에 있는 커밋의 타임스탬프가 커밋 순서를 정하는 데 사용할 만큼 안정적이지 않으면 변경 사항이 잘못된 순서로 나타날 수 있습니다.
- "cvs import"를 두 번 이상 수행한 파일이 있으면(예: 벤더 릴리스를 둘 이상 가져온 경우) HEAD에 잘못된 내용이 들어갑니다.
- 커밋 일치 시간 창 안에서 서로 다른 파일의 타임스탬프 순서가 리비전 순서와 엇갈리면 커밋 순서가 잘못될 수 있습니다.

브랜치와 관련된 문제:

- 커밋이 없는 브랜치는 가져오지 않습니다.
- CVS에서 추가한 적이 없더라도 분기 지점의 모든 파일이 브랜치에 추가됩니다.
- 이는 파생 브랜치가 만들어진 **후에** 소스 브랜치에 추가된 파일에도 적용됩니다. 그 전에 파생 브랜치에 커밋이 없었다면 git에서 이 파일들이 파생 브랜치에 잘못 추가됩니다.

태그와 관련된 문제:

- 같은 리비전에 있는 여러 태그는 가져오지 않습니다.

가져오려는 저장소에 이런 문제가 해당할 것 같다면 cvs2git 사용을 고려하세요.

- cvs2git(cvs2svn의 일부), `https://subversion.apache.org/`

## GIT

[git(1)](git.md) 모음의 일부입니다.
