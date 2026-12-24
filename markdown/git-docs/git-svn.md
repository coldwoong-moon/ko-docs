<!-- 원문: https://git-scm.com/docs/git-svn | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-svn(1)

## 이름

git-svn - Subversion 저장소와 Git 사이의 양방향 작업

## 개요

```text
git svn <command> [<options>] [<arguments>]
```

## 설명

*git svn*은 Subversion과 Git 사이에서 변경 집합을 전달하는 단순한 통로입니다. Subversion 저장소와 Git 저장소 사이에 변경 사항의 양방향 흐름을 제공합니다.

*git svn*은 --stdlayout 옵션을 사용하여, 일반적인 "trunk/branches/tags" 레이아웃을 따르는 표준 Subversion 저장소를 추적할 수 있습니다. 또한 -T/-t/-b 옵션을 사용하여 어떤 레이아웃의 브랜치와 태그든 따라갈 수 있습니다(아래 *init*의 옵션과 *clone* 명령 참고).

(위의 어떤 방법으로든) Subversion 저장소를 추적하고 나면, *fetch* 명령으로 Subversion에서 Git 저장소를 갱신하고 *dcommit* 명령으로 Git에서 Subversion을 갱신할 수 있습니다.

## 명령

*init*

:   *git svn*을 위한 추가 메타데이터 디렉터리가 있는 빈 Git 저장소를 초기화합니다. Subversion URL은 명령줄 인수로 지정하거나 -T/-t/-b에 대한 전체 URL 인수로 지정할 수 있습니다. 선택적으로 작업할 대상 디렉터리를 두 번째 인수로 지정할 수 있습니다. 보통 이 명령은 현재 디렉터리를 초기화합니다.

    `-T<trunk-subdir>`
    `--trunk=<trunk-subdir>`
    `-t<tags-subdir>`
    `--tags=<tags-subdir>`
    `-b<branches-subdir>`
    `--branches=<branches-subdir>`
    `-s`
    `--stdlayout`

    :   init의 선택적 명령줄 옵션입니다. 이러한 각 플래그는 상대 저장소 경로(--tags=project/tags) 또는 전체 url(--tags=https://foo.org/project/tags)을 가리킬 수 있습니다. Subversion 저장소가 여러 경로에 태그나 브랜치를 두는 경우 --tags 및/또는 --branches 옵션을 여러 개 지정할 수 있습니다. --stdlayout 옵션은 Subversion의 기본값인 trunk,tags,branches를 상대 경로로 설정하는 축약 방법입니다. 다른 옵션도 함께 지정하면 그 옵션이 우선합니다.

    `--no-metadata`

    :   [svn-remote] 구성에서 *noMetadata* 옵션을 설정합니다. 이 옵션은 권장하지 않습니다. 사용하기 전에 이 매뉴얼 페이지의 *svn.noMetadata* 절을 읽어보세요.

    `--use-svm-props`

    :   [svn-remote] 구성에서 *useSvmProps* 옵션을 설정합니다.

    `--use-svnsync-props`

    :   [svn-remote] 구성에서 *useSvnsyncProps* 옵션을 설정합니다.

    `--rewrite-root=<URL>`

    :   [svn-remote] 구성에서 *rewriteRoot* 옵션을 설정합니다.

    `--rewrite-uuid=<UUID>`

    :   [svn-remote] 구성에서 *rewriteUUID* 옵션을 설정합니다.

    `--username=<user>`

    :   SVN이 인증을 처리하는 전송 방식(http, https, 일반 svn)에 대해 사용자 이름을 지정합니다. 다른 전송 방식(예: `svn+ssh://`)에서는 URL에 사용자 이름을 포함해야 합니다. 예: `svn+ssh://foo@svn.bar.com/project`

    `--prefix=<prefix>`

    :   trunk/branches/tags를 지정한 경우 원격 이름 앞에 붙일 접두사를 지정할 수 있습니다. 접두사에는 후행 슬래시가 자동으로 포함되지 않으므로, 슬래시를 원한다면 인수에 반드시 포함하세요. --branches/-b를 지정하면 접두사에 후행 슬래시가 포함되어야 합니다. 어떤 경우든 (후행 슬래시가 있는) 접두사를 설정하는 것을 강력히 권장합니다. 그러면 SVN 추적 참조가 "refs/remotes/$prefix/**"에 위치하게 되어 Git 자체의 원격 추적 참조 레이아웃(refs/remotes/$remote/**)과 호환되기 때문입니다. 접두사를 설정하는 것은 공통 저장소를 공유하는 여러 프로젝트를 추적하려는 경우에도 유용합니다. 기본적으로 접두사는 *origin/*으로 설정됩니다.

        !!! note "Note"

            Git v2.0 이전에는 기본 접두사가 ""(접두사 없음)였습니다. 따라서 SVN 추적 ref가 "refs/remotes/\*"에 놓였는데, 이는 Git 자체의 원격 추적 ref가 구성되는 방식과 호환되지 않습니다. 이전 기본값을 계속 사용하려면 명령줄에서 `--prefix` ""를 전달하면 됩니다(Perl의 Getopt::Long이 v2.37 미만(&lt; v2.37)이면 `--prefix=`""가 동작하지 않을 수 있습니다).

    `--ignore-refs=<regex>`

    :   *init* 또는 *clone*에 전달하면 이 정규식은 구성 키로 보존됩니다. `--ignore-refs`에 대한 설명은 *fetch*를 참고하세요.

    `--ignore-paths=<regex>`

    :   *init* 또는 *clone*에 전달하면 이 정규식은 구성 키로 보존됩니다. `--ignore-paths`에 대한 설명은 *fetch*를 참고하세요.

    `--include-paths=<regex>`

    :   *init* 또는 *clone*에 전달하면 이 정규식은 구성 키로 보존됩니다. `--include-paths`에 대한 설명은 *fetch*를 참고하세요.

    `--no-minimize-url`

    :   여러 디렉터리를 추적할 때(--stdlayout, --branches 또는 --tags 옵션 사용) git svn은 Subversion 저장소의 루트(또는 허용된 가장 높은 수준)에 연결을 시도합니다. 이 기본 동작은 전체 프로젝트가 저장소 내에서 이동하는 경우 이력을 더 잘 추적할 수 있게 하지만, 읽기 접근 제한이 있는 저장소에서는 문제를 일으킬 수 있습니다. `--no-minimize-url`을 전달하면 git svn이 상위 수준 디렉터리에 연결을 시도하지 않고 URL을 있는 그대로 받아들입니다. URL/브랜치를 하나만 추적하는 경우 이 옵션은 기본적으로 꺼져 있습니다(별로 도움이 되지 않기 때문입니다).

*fetch*

:   추적 중인 Subversion 원격 저장소에서 아직 페치하지 않은 리비전을 페치합니다. $GIT_DIR/config 파일에 있는 [svn-remote "…"] 섹션의 이름을 선택적 명령줄 인수로 지정할 수 있습니다.

    필요한 경우 rev_map을 자동으로 갱신합니다(자세한 내용은 아래 [FILES](#FILES) 절의 *$GIT_DIR/svn/\*\*/.rev_map.\** 참고).

    `--localtime`

    :   Git 커밋 시각을 UTC 대신 로컬 시간대로 저장합니다. 이렇게 하면 *git log*가 (--date=local 없이도) `svn log`가 로컬 시간대로 표시하는 것과 같은 시각을 표시합니다.

        이는 클론해 온 Subversion 저장소와의 상호 운용을 방해하지 않습니다. 그러나 로컬 Git 저장소를 다른 사람의 로컬 Git 저장소와 상호 운용하고 싶다면, 이 옵션을 사용하지 않거나 두 사람 모두 같은 로컬 시간대에서 이 옵션을 사용해야 합니다.

    `--parent`

    :   현재 HEAD의 SVN 부모에서만 페치합니다.

    `--ignore-refs=<regex>`

    :   Perl 정규식과 일치하는 브랜치 또는 태그의 참조를 무시합니다. `^refs/remotes/origin/`(?!tags/wanted-tag|`wanted-branch`)`.*$`와 같은 "부정형 전방 탐색"을 사용하여 특정 참조만 허용할 수 있습니다.

        ```text
        config key: svn-remote.<name>.ignore-refs
        ```

        ignore-refs 구성 키가 설정되어 있고 명령줄 옵션도 지정한 경우 두 정규식이 모두 사용됩니다.

    `--ignore-paths=<regex>`

    :   SVN에서 체크아웃할 때 일치하는 모든 경로를 건너뛰게 할 Perl 정규식을 지정할 수 있습니다. 주어진 저장소에서 모든 *fetch*(*clone*, *dcommit*, *rebase* 등에 의한 자동 페치 포함)에 대해 `--ignore-paths` 옵션이 일치해야 합니다.

        ```text
        config key: svn-remote.<name>.ignore-paths
        ```

        ignore-paths 구성 키가 설정되어 있고 명령줄 옵션도 지정한 경우 두 정규식이 모두 사용됩니다.

        예:

        모든 페치에서 "doc\*" 디렉터리 건너뛰기

        :   <span></span>

            ```text
            --ignore-paths="^doc"
            ```

        최상위 디렉터리의 "branches"와 "tags" 건너뛰기

        :   <span></span>

            ```text
            --ignore-paths="^[^/]+/(?:branches|tags)"
            ```

    `--include-paths=<regex>`

    :   SVN에서 체크아웃할 때 일치하는 경로만 포함하게 할 Perl 정규식을 지정할 수 있습니다. 주어진 저장소에서 모든 *fetch*(*clone*, *dcommit*, *rebase* 등에 의한 자동 페치 포함)에 대해 `--include-paths` 옵션이 일치해야 합니다. `--ignore-paths`는 `--include-paths`보다 우선합니다.

        ```text
        config key: svn-remote.<name>.include-paths
        ```

    `--log-window-size=<n>`

    :   Subversion 이력을 검색할 때 요청당 &lt;n&gt;개의 로그 항목을 페치합니다. 기본값은 100입니다. 매우 큰 Subversion 저장소에서는 *clone*/*fetch*가 적당한 시간 안에 완료되도록 더 큰 값이 필요할 수 있습니다. 그러나 값이 지나치게 크면 메모리 사용량이 늘어나고 요청 타임아웃이 발생할 수 있습니다.

*clone*

:   *init*와 *fetch*를 실행합니다. 전달된 URL의 기본 이름을 바탕으로 디렉터리를 자동으로 생성합니다. 두 번째 인수를 전달하면 그 이름으로 디렉터리를 생성하고 그 안에서 작업합니다. `--fetch-all`과 `--parent`를 제외하고 *init*와 *fetch* 명령이 받는 모든 인수를 받습니다. 저장소를 클론한 후에는 *fetch* 명령으로 작업 트리에 영향을 주지 않고 리비전을 갱신할 수 있으며, *rebase* 명령으로 작업 트리를 최신 변경 사항으로 갱신할 수 있습니다.

    `--preserve-empty-dirs`

    :   Subversion에서 페치한 빈 디렉터리마다 로컬 Git 저장소에 자리 표시자 파일을 만듭니다. 여기에는 Subversion 저장소에서 (디렉터리 자체가 아니라) 모든 항목을 제거하여 비게 된 디렉터리도 포함됩니다. 자리 표시자 파일도 추적되며 더 이상 필요하지 않으면 제거됩니다.

    `--placeholder-filename=<filename>`

    :   --preserve-empty-dirs가 만드는 자리 표시자 파일의 이름을 설정합니다. 기본값: ".gitignore"

*rebase*

:   현재 HEAD의 SVN 부모에서 리비전을 페치하고, (SVN에 커밋되지 않은) 현재 작업을 그 위로 리베이스합니다.

    `svn update`나 *git pull*과 비슷하게 동작하지만, *git svn*으로 dcommit하기 쉽도록 *git merge* 대신 *git rebase*를 사용하여 선형 이력을 유지한다는 점이 다릅니다.

    *git svn fetch*와 *git rebase*가 받는 모든 옵션을 받습니다. 다만 `--fetch-all`은 모든 [svn-remote] 정의가 아니라 현재 [svn-remote]에서만 페치합니다.

    *git rebase*와 마찬가지로, 작업 트리가 깨끗하고 커밋되지 않은 변경 사항이 없어야 합니다.

    필요한 경우 rev_map을 자동으로 갱신합니다(자세한 내용은 아래 [FILES](#FILES) 절의 *$GIT_DIR/svn/\*\*/.rev_map.\** 참고).

    `-l`
    `--local`

    :   원격에서 페치하지 않습니다. 업스트림 SVN에서 마지막으로 페치한 커밋에 대해 *git rebase*만 실행합니다.

*dcommit*

:   현재 브랜치의 각 diff를 SVN 저장소에 직접 커밋한 다음, (SVN과 head 사이에 diff가 있는지에 따라) 리베이스하거나 리셋합니다. 이렇게 하면 Git의 각 커밋마다 SVN에 리비전이 하나씩 생성됩니다.

    선택적인 Git 브랜치 이름(또는 Git 커밋 객체 이름)을 인수로 지정하면, 이 하위 명령은 현재 브랜치가 아니라 지정된 브랜치에서 작업합니다.

    *set-tree*(아래)보다 *dcommit*을 사용하는 것이 좋습니다.

    `--no-rebase`

    :   커밋한 후 리베이스하거나 리셋하지 않습니다.

    --commit-url &lt;URL&gt;

    :   이 SVN URL(전체 경로)에 커밋합니다. 한 전송 방법(예: 익명 읽기를 위한 `svn://` 또는 `http://`)으로 만든 기존 *git svn* 저장소를, 사용자가 나중에 커밋용으로 다른 전송 방법(예: `svn+ssh://` 또는 `https://`)에 대한 접근 권한을 받았을 때 재사용할 수 있게 하기 위한 것입니다.

        ```text
        config key: svn-remote.<name>.commiturl
        config key: svn.commiturl (overwrites all svn-remote.<name>.commiturl options)
        ```

        commiturl 구성 키의 SVN URL에는 SVN 브랜치가 포함됩니다. SVN 저장소 전체의 커밋 URL을 설정하려면 대신 svn-remote.&lt;name&gt;.pushurl을 사용하세요.

        이 옵션을 다른 목적으로 사용하는 것은(묻지 마세요) 매우 강력히 만류합니다.

    `--mergeinfo=<mergeinfo>`

    :   dcommit 중에 주어진 병합 정보를 추가합니다(예: `--mergeinfo=`"/branches/foo:1-10"). 모든 svn 서버 버전은 이 정보를 (속성으로) 저장할 수 있으며, 버전 1.5부터의 svn 클라이언트는 이를 활용할 수 있습니다. 여러 브랜치의 병합 정보를 지정하려면 브랜치 사이에 공백 문자 하나를 사용합니다(`--mergeinfo=`"/branches/foo:1-10 `/branches/bar:3,5-6,8`").

        ```text
        config key: svn.pushmergeinfo
        ```

        이 옵션은 가능한 경우 git-svn이 SVN 저장소의 svn:mergeinfo 속성을 자동으로 채우도록 시도하게 합니다. 현재는 첫 번째를 제외한 모든 부모가 이미 SVN에 푸시된 non-fast-forward 병합을 dcommit할 때만 가능합니다.

    `--interactive`

    :   패치 세트를 정말로 SVN에 보내야 하는지 사용자에게 확인을 요청합니다. 각 패치에 대해 "yes"(이 패치를 수락), "no"(이 패치를 버림), "all"(모든 패치를 수락) 또는 "quit"으로 답할 수 있습니다.

        *git svn dcommit*은 답이 "no" 또는 "quit"이면 SVN에 아무것도 커밋하지 않고 즉시 반환합니다.

*branch*

:   SVN 저장소에 브랜치를 생성합니다.

    `-m`
    `--message`

    :   커밋 메시지를 지정할 수 있습니다.

    `-t`
    `--tag`

    :   git svn init 중에 지정한 branches_subdir 대신 tags_subdir을 사용하여 태그를 생성합니다.

    `-d<path>`
    `--destination=<path>`

    :   *init* 또는 *clone* 명령에 --branches(또는 --tags) 옵션을 둘 이상 지정했다면, SVN 저장소에 생성하려는 브랜치(또는 태그)의 위치를 제공해야 합니다. &lt;path&gt;는 브랜치나 태그를 생성하는 데 사용할 경로를 지정하며, 구성된 브랜치 또는 태그 refspec 중 하나의 왼쪽에 있는 패턴과 일치해야 합니다. 이러한 refspec은 다음 명령으로 확인할 수 있습니다.

        ```text
        git config --get-all svn-remote.<name>.branches
        git config --get-all svn-remote.<name>.tags
        ```

        여기서 &lt;name&gt;은 *init*의 -R 옵션으로 지정한 SVN 저장소의 이름입니다(기본값은 "svn").

    `--username`

    :   커밋을 수행할 SVN 사용자 이름을 지정합니다. 이 옵션은 *username* 구성 속성을 재정의합니다.

    `--commit-url`

    :   지정된 URL을 사용하여 대상 Subversion 저장소에 연결합니다. 원본 SVN 저장소가 읽기 전용인 경우에 유용합니다. 이 옵션은 구성 속성 *commiturl*을 재정의합니다.

        ```text
        git config --get-all svn-remote.<name>.commiturl
        ```

    `--parents`

    :   부모 폴더를 생성합니다. 이 매개변수는 svn cp 명령의 --parents 매개변수와 같으며, 비표준 저장소 레이아웃에 유용합니다.

*tag*

:   SVN 저장소에 태그를 생성합니다. *branch -t*의 축약형입니다.

*log*

:   svn 사용자가 -r/--revision 번호를 언급할 때 svn 로그 메시지를 쉽게 찾아볼 수 있게 합니다.

    ‘svn log’의 다음 기능이 지원됩니다.

    -r &lt;n&gt;[:&lt;n&gt;]
    `--revision=<n>[:<n>]`

    :   지원됩니다. 숫자가 아닌 인수는 지원되지 않습니다: HEAD, NEXT, BASE, PREV 등

    `-v`
    `--verbose`

    :   svn log의 --verbose 출력과 완전히 호환되지는 않지만 상당히 비슷합니다.

    `--limit=<n>`

    :   --max-count와 같지 않으며, 병합되거나 제외된 커밋은 세지 않습니다.

    `--incremental`

    :   지원됩니다.

    새로운 기능:

    `--show-commit`

    :   Git 커밋 sha1도 표시합니다.

    `--oneline`

    :   --pretty=oneline의 자체 버전입니다.

    !!! note "Note"

        SVN 자체는 시각을 UTC로만 저장하고 다른 것은 저장하지 않습니다. 일반 svn 클라이언트는 UTC 시각을 로컬 시각으로(또는 TZ= 환경에 따라) 변환합니다. 이 명령도 같은 방식으로 동작합니다.

    다른 모든 인수는 *git log*에 직접 전달됩니다.

*blame*

:   파일의 각 줄을 마지막으로 수정한 리비전과 작성자를 표시합니다. 이 모드의 출력은 기본적으로 ‘svn blame’의 출력과 형식이 호환됩니다. SVN blame 명령과 마찬가지로 작업 트리의 커밋되지 않은 로컬 변경 사항은 무시되며, HEAD 리비전에 있는 파일 버전에 주석이 달립니다. 알 수 없는 인수는 *git blame*에 직접 전달됩니다.

    `--git-format`

    :   *git blame*과 같은 형식으로 출력하되, Git 커밋 해시 대신 SVN 리비전 번호를 사용합니다. 이 모드에서 SVN에 커밋되지 않은 변경 사항(로컬 작업 복사본의 편집 포함)은 리비전 0으로 표시됩니다.

*find-rev*

:   *rN* 형식의 SVN 리비전 번호가 주어지면 해당하는 Git 커밋 해시를 반환합니다(선택적으로 그 뒤에 tree-ish를 붙여 어떤 브랜치를 검색해야 하는지 지정할 수 있습니다). tree-ish가 주어지면 해당하는 SVN 리비전 번호를 반환합니다.

    `-B`
    `--before`

    :   SVN 리비전이 주어진 경우 정확한 일치를 요구하지 않고, 대신 지정된 리비전에서 (현재 브랜치의) SVN 저장소 상태에 해당하는 커밋을 찾습니다.

    `-A`
    `--after`

    :   SVN 리비전이 주어진 경우 정확한 일치를 요구하지 않습니다. 정확히 일치하는 것이 없으면 이력에서 앞으로 검색하여 가장 가까운 일치 항목을 반환합니다.

*set-tree*

:   이 명령 대신 *dcommit*을 사용하는 것을 고려해야 합니다. 지정된 커밋 또는 트리 객체를 SVN에 커밋합니다. 이 명령은 가져온 페치 데이터가 최신 상태라는 것에 의존합니다. SVN에 커밋할 때 패치를 시도하지 않으며, 단순히 트리나 커밋에 지정된 파일로 파일을 덮어씁니다. 모든 병합은 *git svn* 기능과 별개로 이미 이루어졌다고 가정합니다.

*create-ignore*

:   디렉터리의 svn:ignore와 svn:global-ignores 속성을 재귀적으로 찾아 그에 맞는 .gitignore 파일을 생성합니다. 생성된 파일은 커밋하기 위해 스테이징되지만 커밋되지는 않습니다. 특정 리비전을 참조하려면 -r/--revision을 사용합니다.

*show-ignore*

:   디렉터리의 svn:ignore와 svn:global-ignores 속성을 재귀적으로 찾아 나열합니다. 출력은 $GIT_COMMON_DIR/info/exclude 파일에 덧붙이기에 적합합니다.

*mkdirs*

:   $GIT_DIR/svn/&lt;refname&gt;/unhandled.log 파일의 정보를 바탕으로, 코어 Git이 추적할 수 없는 빈 디렉터리를 다시 만들려고 시도합니다. "git svn clone"과 "git svn rebase"를 사용할 때는 빈 디렉터리가 자동으로 다시 만들어지므로, "mkdirs"는 "git checkout"이나 "git reset" 같은 명령 이후에 사용하기 위한 것입니다. (자세한 내용은 svn-remote.&lt;name&gt;.automkdirs 구성 파일 옵션을 참고하세요.)

*commit-diff*

:   명령줄에서 지정한 두 tree-ish 인수의 diff를 커밋합니다. 이 명령은 `git svn init`을 실행한 저장소 안에 있어야 할 필요가 없습니다. 이 명령은 세 개의 인수를 받습니다. (a) diff의 기준이 되는 원래 트리, (b) 새 트리 결과, (c) 대상 Subversion 저장소의 URL입니다. (*git svn*으로 `init`된) *git svn*을 인식하는 저장소에서 작업하는 경우 마지막 인수(URL)는 생략할 수 있습니다. 이를 위해서는 -r&lt;revision&gt; 옵션이 필요합니다.

    커밋 메시지는 `-m` 또는 `-F` 옵션으로 직접 제공하거나, 두 번째 tree-ish가 태그 또는 커밋 객체를 나타내는 경우 그 객체에서 간접적으로 제공되거나, 편집기를 호출하여 요청합니다(아래의 `--edit` 옵션 참고).

    -m &lt;msg&gt;
    `--message=<msg>`

    :   주어진 `msg`를 커밋 메시지로 사용합니다. 이 옵션은 `--edit` 옵션을 비활성화합니다.

    -F &lt;filename&gt;
    `--file=<filename>`

    :   주어진 파일에서 커밋 메시지를 가져옵니다. 이 옵션은 `--edit` 옵션을 비활성화합니다.

*info*

:   ‘svn info’가 제공하는 것과 비슷한 파일 또는 디렉터리 정보를 표시합니다. 현재 -r/--revision 인수는 지원하지 않습니다. *URL:* 필드의 값만 출력하려면 --url 옵션을 사용합니다.

*proplist*

:   주어진 파일이나 디렉터리에 대해 Subversion 저장소에 저장된 속성을 나열합니다. 특정 Subversion 리비전을 참조하려면 -r/--revision을 사용합니다.

*propget*

:   첫 번째 인수로 지정한 Subversion 속성을 파일에 대해 가져옵니다. -r/--revision으로 특정 리비전을 지정할 수 있습니다.

*propset*

:   세 번째 인수로 지정한 파일에 대해, 첫 번째 인수로 지정한 Subversion 속성을 두 번째 인수로 지정한 값으로 설정합니다.

    예:

    ```text
    git svn propset svn:keywords "FreeBSD=%H" devel/py-tipper/Makefile
    ```

    이 명령은 *devel/py-tipper/Makefile* 파일의 속성 *svn:keywords*를 *FreeBSD=%H*로 설정합니다.

*show-externals*

:   Subversion externals를 표시합니다. 특정 리비전을 지정하려면 -r/--revision을 사용합니다.

*gc*

:   $GIT_DIR/svn/&lt;refname&gt;/unhandled.log 파일을 압축하고 $GIT_DIR/svn/&lt;refname&gt;/index 파일을 제거합니다.

*reset*

:   지정된 리비전까지 *fetch*의 효과를 되돌립니다. 이를 통해 SVN 리비전을 다시 *fetch*할 수 있습니다. 보통 SVN 리비전의 내용은 절대 변경되지 않으므로 *reset*이 필요하지 않습니다. 그러나 SVN 권한이 변경되거나 --ignore-paths 옵션을 변경하면 *fetch*가 "not found in commit"(이전에는 보이지 않던 파일) 또는 "checksum mismatch"(수정 사항을 놓침)로 실패할 수 있습니다. 문제가 되는 파일을 (--ignore-paths로) 영원히 무시할 수 없다면, 저장소를 복구하는 유일한 방법은 *reset*을 사용하는 것입니다.

    rev_map과 refs/remotes/git-svn만 변경됩니다(자세한 내용은 아래 [FILES](#FILES) 절의 *$GIT_DIR/svn/\*\*/.rev_map.\** 참고). *reset* 다음에 *fetch*를 실행한 후, *git reset* 또는 *git rebase*를 실행하여 로컬 브랜치를 새 트리 위로 옮깁니다.

    -r &lt;n&gt;
    `--revision=<n>`

    :   유지할 가장 최근 리비전을 지정합니다. 그 이후의 모든 리비전은 버려집니다.

    `-p`
    `--parent`

    :   지정된 리비전도 버리고, 대신 가장 가까운 부모를 유지합니다.

    예:

    :   "master"에 로컬 변경 사항이 있지만 "r2"를 다시 페치해야 한다고 가정합니다.

        ```text
            r1---r2---r3 remotes/git-svn
                        \
                         A---B master
        ```

        애초에 "r2"가 불완전해진 원인인 ignore-paths 또는 SVN 권한 문제를 수정합니다. 그런 다음 다음을 실행합니다.

        ```text
        git svn reset -r2 -p
        git svn fetch
        ```

        ```text
            r1---r2'--r3' remotes/git-svn
              \
               r2---r3---A---B master
        ```

        그런 다음 *git rebase*로 "master"를 정리합니다. *git merge*를 사용하지 마세요. 그러면 이력이 이후의 *dcommit*과 호환되지 않게 됩니다!

        ```text
        git rebase --onto remotes/git-svn A^ master
        ```

        ```text
            r1---r2'--r3' remotes/git-svn
                        \
                         A'--B' master
        ```

## 옵션

`--shared[=(false|true|umask|group|all|world|everybody)]`
`--template=<template-directory>`

:   *init* 명령에만 사용됩니다. *git init*에 직접 전달됩니다.

-r &lt;arg&gt;
--revision &lt;arg&gt;

:   *fetch* 명령과 함께 사용합니다.

    부분적이거나 앞부분을 잘라낸 이력에 대한 리비전 범위를 지원할 수 있게 합니다. $NUMBER, $NUMBER1:$NUMBER2(숫자 범위), $NUMBER:HEAD, BASE:$NUMBER가 모두 지원됩니다.

    fetch를 실행할 때 부분 미러를 만들 수 있지만, 이력을 건너뛰어 잃게 되므로 일반적으로 권장하지 않습니다.

`-`
`--stdin`

:   *set-tree* 명령에만 사용됩니다.

    표준 입력에서 커밋 목록을 읽어 역순으로 커밋합니다. 각 줄에서 맨 앞의 sha1만 읽으므로 *git rev-list --pretty=oneline* 출력을 사용할 수 있습니다.

`--rmdir`

:   *dcommit*, *set-tree*, *commit-diff* 명령에만 사용됩니다.

    남은 파일이 없으면 SVN 트리에서 디렉터리를 제거합니다. SVN은 빈 디렉터리의 버전을 관리할 수 있으며, 남은 파일이 없더라도 기본적으로 제거하지 않습니다. Git은 빈 디렉터리의 버전을 관리할 수 없습니다. 이 플래그를 활성화하면 SVN에 대한 커밋이 Git처럼 동작합니다.

    ```text
    config key: svn.rmdir
    ```

`-e`
`--edit`

:   *dcommit*, *set-tree*, *commit-diff* 명령에만 사용됩니다.

    SVN에 커밋하기 전에 커밋 메시지를 편집합니다. 커밋 객체에 대해서는 기본적으로 꺼져 있고, 트리 객체를 커밋할 때는 강제로 켜집니다.

    ```text
    config key: svn.edit
    ```

`-l<num>`
`--find-copies-harder`

:   *dcommit*, *set-tree*, *commit-diff* 명령에만 사용됩니다.

    둘 다 *git diff-tree*에 직접 전달됩니다. 자세한 내용은 [git-diff-tree(1)](git-diff-tree.md)를 참고하세요.

    ```text
    config key: svn.l
    config key: svn.findcopiesharder
    ```

`-A<filename>`
`--authors-file=<filename>`

:   구문은 *git cvsimport*에서 사용하는 파일과 호환되지만, *&lt;&gt;*로 빈 이메일 주소를 제공할 수 있습니다.

    ```text
            loginname = Joe User <user@example.com>
    ```

    이 옵션을 지정했는데 *git svn*이 authors-file에 존재하지 않는 SVN 커미터 이름을 만나면 *git svn*은 작업을 중단합니다. 그러면 사용자가 적절한 항목을 추가해야 합니다. authors-file을 수정한 후 이전 *git svn* 명령을 다시 실행하면 작업이 계속됩니다.

    ```text
    config key: svn.authorsfile
    ```

`--authors-prog=<filename>`

:   이 옵션을 지정하면, authors 파일에 존재하지 않는 각 SVN 커미터 이름에 대해 커미터 이름을 첫 번째 인수로 하여 주어진 파일을 실행합니다. 이 프로그램은 "Name &lt;email&gt;" 또는 "Name &lt;&gt;" 형식의 한 줄을 반환해야 하며, 이는 authors 파일에 포함된 것처럼 취급됩니다.

    역사적인 이유로, 상대 경로인 *filename*은 *init*와 *clone*의 경우 먼저 현재 디렉터리를 기준으로, *fetch*의 경우 작업 트리의 루트를 기준으로 검색합니다. *filename*을 찾을 수 없으면 다른 명령과 마찬가지로 *$PATH*에서 검색합니다.

    ```text
    config key: svn.authorsProg
    ```

`-q`
`--quiet`

:   *git svn*의 출력을 줄입니다. 한 번 더 지정하면 출력을 더 줄입니다.

`-m`
`--merge`
`-s<strategy>`
`--strategy=<strategy>`
`-p`
`--rebase-merges`

:   *dcommit*과 *rebase* 명령에만 사용됩니다.

    *dcommit*을 사용할 때 *git reset*을 사용할 수 없으면 *git rebase*에 직접 전달됩니다(*dcommit* 참고).

`-n`
`--dry-run`

:   *dcommit*, *rebase*, *branch*, *tag* 명령과 함께 사용할 수 있습니다.

    *dcommit*의 경우, 어떤 diff가 SVN에 커밋될지 보여주는 일련의 Git 인수를 출력합니다.

    *rebase*의 경우, 현재 브랜치와 연결된 업스트림 svn 저장소에 연결된 로컬 브랜치와, 페치할 svn 저장소의 URL을 표시합니다.

    *branch*와 *tag*의 경우, 브랜치나 태그를 생성할 때 복사에 사용될 url을 표시합니다.

`--use-log-author`

:   svn 커밋을 Git으로 가져올 때(*fetch*, *rebase* 또는 *dcommit* 작업의 일부로), 로그 메시지에서 첫 번째 `From:` 줄 또는 `Signed-off-by` 트레일러를 찾아 작성자 문자열로 사용합니다.

    ```text
    config key: svn.useLogAuthor
    ```

`--add-author-from`

:   Git에서 svn으로 커밋할 때(*set-tree* 또는 *dcommit* 작업의 일부로), 기존 로그 메시지에 `From:` 또는 `Signed-off-by` 트레일러가 아직 없으면 Git 커밋의 작성자 문자열을 기반으로 `From:` 줄을 덧붙입니다. 이를 사용하면 `--use-log-author`가 모든 커밋에 대해 유효한 작성자 문자열을 가져옵니다.

    ```text
    config key: svn.addAuthorFrom
    ```

## 고급 옵션

`-i<GIT_SVN_ID>`
--id &lt;GIT_SVN_ID&gt;

:   (환경 변수를 사용하는 대신) GIT_SVN_ID를 설정합니다. 이를 통해 단일 URL을 추적할 때 페치해 올 기본 참조 이름을 재정의할 수 있습니다. *log*와 *dcommit* 명령에는 더 이상 이 스위치를 인수로 지정할 필요가 없습니다.

`-R<remote-name>`
--svn-remote &lt;remote-name&gt;

:   사용할 [svn-remote "&lt;remote-name&gt;"] 섹션을 지정합니다. 이를 통해 여러 SVN 저장소를 추적할 수 있습니다. 기본값: "svn"

`--follow-parent`

:   이 옵션은 (저장소 레이아웃 옵션 --trunk, --tags, --branches, --stdlayout 중 하나를 사용하여) 브랜치를 추적하는 경우에만 관련이 있습니다. 추적 중인 각 브랜치에 대해, 그 리비전이 어디에서 복사되었는지 찾아 브랜치의 첫 번째 Git 커밋에 적절한 부모를 설정하려고 시도합니다. 이는 저장소 내에서 이동한 적이 있는 디렉터리를 추적할 때 특히 유용합니다. 이 기능을 비활성화하면 *git svn*이 생성하는 브랜치는 모두 선형이 되고 어떤 이력도 공유하지 않으므로, 브랜치가 어디에서 갈라져 나왔는지 또는 병합되었는지에 대한 정보가 없게 됩니다. 그러나 길고 복잡한 이력을 따라가는 데는 시간이 오래 걸릴 수 있으므로, 이 기능을 비활성화하면 클론 과정이 빨라질 수 있습니다. 이 기능은 기본적으로 활성화되어 있으며, 비활성화하려면 --no-follow-parent를 사용합니다.

    ```text
    config key: svn.followparent
    ```

## 구성 파일 전용 옵션

svn.noMetadata
svn-remote.&lt;name&gt;.noMetadata

:   모든 커밋의 끝에 있는 *git-svn-id:* 줄을 없앱니다.

    메타데이터가 없으면 *git svn*이 다시 페치할 수 없으므로, 이 옵션은 일회성 가져오기에만 사용할 수 있습니다. 또한 *$GIT_DIR/svn/\*\*/.rev_map.\** 파일을 잃어버리면 *git svn*이 이를 다시 만들 수 없습니다.

    이를 사용하는 저장소에서는 *git svn log* 명령도 동작하지 않습니다. (아마도) 명백한 이유로 이를 사용하는 것은 *useSvmProps* 옵션과 충돌합니다.

    이 옵션은 기존 문서, 버그 보고, 아카이브에 있는 SVN 리비전 번호에 대한 오래된 참조를 추적하기 어렵게 만들므로 권장하지 않습니다. 궁극적으로 SVN에서 Git으로 마이그레이션할 계획이고 SVN 이력을 버리는 것이 확실하다면, 대신 [git-filter-repo](https://github.com/newren/git-filter-repo)를 고려하세요. filter-repo를 사용하면 읽기 쉽게 메타데이터의 형식을 다시 지정하고, "svn.authorsFile"을 사용하지 않는 사용자의 작성자 정보를 다시 작성할 수도 있습니다.

svn.useSvmProps
svn-remote.&lt;name&gt;.useSvmProps

:   *git svn*이 SVN::Mirror(또는 svk)로 만든 미러의 저장소 URL과 UUID를 메타데이터용으로 다시 매핑할 수 있게 합니다.

    SVN 리비전에 "svm:headrev" 속성이 있으면 그 리비전은 SVN::Mirror(SVK에서도 사용됨)가 만들었을 가능성이 높습니다. 이 속성에는 저장소 UUID와 리비전이 포함됩니다. 원래 URL을 미러링하는 것처럼 보이게 하고 싶으므로, 원래의 식별 URL과 UUID를 반환하는 도우미 함수를 도입하고 커밋 메시지에 메타데이터를 생성할 때 이를 사용합니다.

svn.useSvnsyncProps
svn-remote.&lt;name&gt;.useSvnsyncprops

:   useSvmProps 옵션과 비슷합니다. SVN 1.4.x 이상과 함께 배포되는 svnsync(1) 명령의 사용자를 위한 것입니다.

svn-remote.&lt;name&gt;.rewriteRoot

:   사용자가 대체 URL에서 저장소를 만들 수 있게 합니다. 예를 들어 관리자가 서버에서 로컬로(file://을 통해 접근하여) *git svn*을 실행하지만, 저장소 사용자가 공개 URL을 볼 수 있도록 메타데이터에 공개 http:// 또는 svn:// URL을 넣어 저장소를 배포하고 싶을 수 있습니다.

svn-remote.&lt;name&gt;.rewriteUUID

:   useSvmProps 옵션과 비슷합니다. UUID를 수동으로 다시 매핑해야 하는 사용자를 위한 것입니다. useSvmProps나 useSvnsyncProps로 원래 UUID를 얻을 수 없는 상황에서 유용할 수 있습니다.

svn-remote.&lt;name&gt;.pushurl

:   Git의 `remote.<name>.pushurl`과 비슷하게, 이 키는 *url*이 읽기 전용 전송 방식을 통해 SVN 저장소를 가리키는 경우 대체 읽기/쓰기 전송 방식을 제공하도록 설계되었습니다. 두 키는 같은 저장소를 가리킨다고 가정합니다. *commiturl*과 달리 *pushurl*은 기본 경로입니다. *commiturl*과 *pushurl*을 모두 사용할 수 있는 경우 *commiturl*이 우선합니다.

svn.brokenSymlinkWorkaround

:   손상된 클라이언트가 SVN에 체크인한 손상된 심볼릭 링크를 우회하기 위한, 비용이 많이 들 수 있는 검사를 비활성화합니다. 심볼릭 링크가 아닌 빈 블롭이 많은 SVN 저장소를 추적하는 경우 이 옵션을 "false"로 설정하세요. 이 옵션은 *git svn*이 실행 중일 때 변경할 수 있으며 다음에 페치하는 리비전부터 적용됩니다. 설정하지 않으면 *git svn*은 이 옵션을 "true"로 간주합니다.

svn.pathnameencoding

:   git svn이 경로 이름을 주어진 인코딩으로 다시 인코딩하도록 지시합니다. Windows 사용자나 utf8이 아닌 로캘에서 작업하는 사용자가 ASCII가 아닌 문자가 포함된 파일 이름이 손상되는 것을 피하는 데 사용할 수 있습니다. 유효한 인코딩은 Perl의 Encode 모듈이 지원하는 인코딩입니다.

svn-remote.&lt;name&gt;.automkdirs

:   보통 "git svn clone"과 "git svn rebase" 명령은 Subversion 저장소에 있는 빈 디렉터리를 다시 만들려고 시도합니다. 이 옵션을 "false"로 설정하면 "git svn mkdirs" 명령을 명시적으로 실행한 경우에만 빈 디렉터리가 생성됩니다. 설정하지 않으면 *git svn*은 이 옵션을 "true"로 간주합니다.

noMetadata, rewriteRoot, rewriteUUID, useSvnsyncProps, useSvmProps 옵션은 모두 *git svn*이 생성하고 사용하는 메타데이터에 영향을 주므로, 이력을 가져오기 전에 **반드시** 구성 파일에 설정해야 하며, 한 번 설정한 후에는 절대 변경해서는 안 됩니다.

또한 이러한 옵션은 *git-svn-id:* 메타데이터 줄에 영향을 주므로 svn-remote 섹션당 하나만 사용할 수 있습니다. 단, rewriteRoot와 rewriteUUID는 함께 사용할 수 있습니다.

## 기본 예제

Subversion으로 관리되는 프로젝트의 trunk를 추적하고 기여하기(태그와 브랜치는 무시):

```text
# Clone a repo (like git clone):
        git svn clone http://svn.example.com/project/trunk
# Enter the newly cloned directory:
        cd trunk
# You should be on master branch, double-check with 'git branch'
        git branch
# Do some work and commit locally to Git:
        git commit ...
# Something is committed to SVN, rebase your local changes against the
# latest changes in SVN:
        git svn rebase
# Now commit your changes (that were committed previously using Git) to SVN,
# as well as automatically updating your working HEAD:
        git svn dcommit
# Append svn:ignore and svn:global-ignores settings to the default Git exclude file:
        git svn show-ignore >> .git/info/exclude
```

Subversion으로 관리되는 프로젝트 전체(trunk, 태그, 브랜치 모두 포함)를 추적하고 기여하기:

```text
# Clone a repo with standard SVN directory layout (like git clone):
        git svn clone http://svn.example.com/project --stdlayout --prefix svn/
# Or, if the repo uses a non-standard directory layout:
        git svn clone http://svn.example.com/project -T tr -b branch -t tag --prefix svn/
# View all branches and tags you have cloned:
        git branch -r
# Create a new branch in SVN
        git svn branch waldo
# Reset your master to trunk (or any other branch, replacing 'trunk'
# with the appropriate name):
        git reset --hard svn/trunk
# You may only dcommit to one branch/tag/trunk at a time.  The usage
# of dcommit/rebase/show-ignore should be the same as above.
```

최초의 *git svn clone*은 시간이 상당히 오래 걸릴 수 있습니다(특히 큰 Subversion 저장소의 경우). 여러 사람(또는 여러 컴퓨터를 사용하는 한 사람)이 *git svn*을 사용하여 같은 Subversion 저장소와 상호작용하려는 경우, 최초의 *git svn clone*을 서버의 저장소에 수행하고 각자가 *git clone*으로 그 저장소를 클론할 수 있습니다.

```text
# Do the initial import on a server
        ssh server "cd /pub && git svn clone http://svn.example.com/project [options...]"
# Clone locally - make sure the refs/remotes/ space matches the server
        mkdir project
        cd project
        git init
        git remote add origin server:/pub/project
        git config --replace-all remote.origin.fetch '+refs/remotes/*:refs/remotes/*'
        git fetch
# Prevent fetch/pull from remote Git server in the future,
# we only want to use git svn for future updates
        git config --remove-section remote.origin
# Create a local branch from one of the branches just fetched
        git checkout -b master FETCH_HEAD
# Initialize 'git svn' locally (be sure to use the same URL and
# --stdlayout/-T/-b/-t/--prefix options as were used on server)
        git svn init http://svn.example.com/project [options...]
# Pull the latest changes from Subversion
        git svn rebase
```

## REBASE와 PULL/MERGE 비교

통합되지 않은 커밋을 *git svn* 브랜치와 동기화할 때는 *git pull*이나 *git merge*보다 *git svn rebase*나 *git rebase*를 사용하는 것이 좋습니다. 그렇게 하면 통합되지 않은 커밋의 이력이 업스트림 SVN 저장소를 기준으로 선형으로 유지되며, 권장되는 *git svn dcommit* 하위 명령을 사용하여 통합되지 않은 커밋을 다시 SVN으로 푸시할 수 있습니다.

원래 *git svn*은 개발자에게 *git svn* 브랜치에서 풀하거나 병합하도록 권장했습니다. 이는 작성자가 여러 커밋을 커밋하는 `git svn set-tree A..B` 표기보다 단일 헤드를 커밋하는 `git svn set-tree B`를 선호했기 때문입니다. `git svn set-tree A..B`와 함께 *git pull*이나 *git merge*를 사용하면 SVN에 커밋할 때 비선형 이력이 평탄화되며, 이로 인해 병합 커밋이 예기치 않게 SVN의 이전 커밋을 되돌릴 수 있습니다.

## 병합 추적

*git svn*은 표준 레이아웃을 채택한 저장소의 복사 이력(브랜치와 태그 포함)을 추적할 수 있지만, git 내부에서 일어난 병합 이력을 업스트림의 SVN 사용자에게 다시 표현할 수는 아직 없습니다. 따라서 SVN과의 호환성을 쉽게 유지하기 위해 Git 내부에서 이력을 가능한 한 선형으로 유지하는 것이 좋습니다(아래의 [CAVEATS](#CAVEATS) 절 참고).

## SVN 브랜치 처리

*git svn*이 브랜치를 페치하도록 구성되어 있으면(그리고 --follow-branches가 적용 중이면) 때때로 하나의 SVN 브랜치에 대해 여러 Git 브랜치를 생성하며, 추가 브랜치의 이름은 *branchname@nnn* 형식입니다(nnn은 SVN 리비전 번호). 이러한 추가 브랜치는 *git svn*이 SVN 브랜치의 첫 번째 커밋에 대한 부모 커밋을 찾아 그 브랜치를 다른 브랜치의 이력에 연결할 수 없는 경우에 생성됩니다.

보통 SVN 브랜치의 첫 번째 커밋은 복사 작업으로 이루어집니다. *git svn*은 이 커밋을 읽어 브랜치가 생성된 SVN 리비전을 알아냅니다. 그런 다음 이 SVN 리비전에 해당하는 Git 커밋을 찾아 브랜치의 부모로 사용하려고 시도합니다. 그러나 부모로 쓸 적절한 Git 커밋이 없을 수 있습니다. 여러 이유 중에서도, SVN 브랜치가 *git svn*이 페치하지 않은 리비전의 복사본이거나(예: `--revision`으로 건너뛴 오래된 리비전이어서), SVN에서 *git svn*이 추적하지 않는 디렉터리가 복사된 경우(전혀 추적되지 않는 브랜치나 추적 중인 브랜치의 하위 디렉터리 등)에 이런 일이 발생합니다. 이런 경우에도 *git svn*은 Git 브랜치를 생성하지만, 기존 Git 커밋을 브랜치의 부모로 사용하는 대신 브랜치가 복사된 디렉터리의 SVN 이력을 읽어 적절한 Git 커밋을 생성합니다. 이는 "Initializing parent: &lt;branchname&gt;" 메시지로 표시됩니다.

또한 *&lt;branchname&gt;@&lt;SVN-Revision&gt;*이라는 이름의 특수 브랜치를 생성합니다. 여기서 &lt;SVN-Revision&gt;은 브랜치가 복사된 SVN 리비전 번호입니다. 이 브랜치는 새로 생성된 브랜치의 부모 커밋을 가리킵니다. SVN에서 브랜치가 삭제되었다가 나중에 다른 버전에서 다시 생성되었다면, *@*가 있는 이러한 브랜치가 여러 개 있게 됩니다.

이는 단일 SVN 리비전에 대해 여러 Git 커밋이 생성될 수 있음을 의미합니다.

예를 들어 표준 trunk/tags/branches 레이아웃을 사용하는 SVN 저장소에서 r.100에 trunk/sub 디렉터리가 생성되었습니다. r.200에서 trunk/sub를 branches/로 복사하여 브랜치를 만들었습니다. 그러면 *git svn clone -s*는 *sub* 브랜치를 생성합니다. 또한 r.100부터 r.199까지에 대한 새 Git 커밋을 생성하여 *sub* 브랜치의 이력으로 사용합니다. 따라서 r.100부터 r.199까지의 각 리비전마다 두 개의 Git 커밋이 있게 됩니다(하나는 trunk/를 포함하고, 다른 하나는 trunk/sub/를 포함). 마지막으로 *sub* 브랜치의 새 부모 커밋(즉, r.200과 trunk/sub/에 대한 커밋)을 가리키는 *sub@200* 브랜치를 생성합니다.

## 주의 사항 {#CAVEATS}

단순함과 Subversion과의 상호 운용을 위해, 모든 *git svn* 사용자는 SVN 서버에서 직접 clone, fetch, dcommit을 수행하고, Git 저장소와 브랜치 사이의 *git clone*/*pull*/*merge*/*push* 작업은 모두 피하는 것이 좋습니다. Git 브랜치와 사용자 사이에서 코드를 교환하는 권장 방법은 *git format-patch*와 *git am*을 사용하거나, 그냥 SVN 저장소에 'dcommit’하는 것입니다.

*dcommit*할 계획인 브랜치에서 *git merge*나 *git pull*을 실행하는 것은 권장하지 않습니다. Subversion 사용자는 여러분이 수행한 병합을 볼 수 없기 때문입니다. 또한 SVN 브랜치의 미러인 Git 브랜치에서 병합하거나 풀하면 *dcommit*이 잘못된 브랜치에 커밋할 수 있습니다.

병합을 한다면 다음 규칙에 유의하세요. *git svn dcommit*은 다음에 표시된 이름의 SVN 커밋 위에 커밋하려고 시도합니다.

```text
git log --grep=^git-svn-id: --first-parent -1
```

따라서 dcommit하려는 브랜치의 가장 최근 커밋이 병합의 *첫 번째* 부모가 되도록 *반드시* 보장해야 합니다. 그렇지 않으면 혼란이 뒤따르며, 첫 번째 부모가 같은 SVN 브랜치의 더 오래된 커밋인 경우에는 특히 그렇습니다.

*git clone*은 refs/remotes/ 계층 아래의 브랜치나 *git svn* 메타데이터, 구성을 클론하지 않습니다. 따라서 *git svn*을 사용하여 생성하고 관리하는 저장소를 굳이 클론해야 한다면 *rsync*를 사용해야 합니다.

*dcommit*은 내부적으로 리베이스를 사용하므로, *dcommit*하기 전에 *git push*한 Git 브랜치는 원격 저장소에 있는 기존 참조를 강제로 덮어써야 합니다. 이는 일반적으로 나쁜 관행으로 간주됩니다. 자세한 내용은 [git-push(1)](git-push.md) 문서를 참고하세요.

이미 dcommit한 변경 사항에 [git-commit(1)](git-commit.md)의 --amend 옵션을 사용하지 마세요. 다른 사용자를 위해 이미 원격 저장소에 푸시한 커밋을 --amend하는 것은 나쁜 관행으로 간주되며, SVN에 dcommit하는 것도 이와 유사합니다.

SVN 저장소를 클론할 때 저장소 레이아웃을 설명하는 옵션(--trunk, --tags, --branches, --stdlayout)을 하나도 사용하지 않으면, *git svn clone*은 브랜치와 태그가 작업 복사본에서 별도의 디렉터리로 나타나는 완전히 선형적인 이력의 Git 저장소를 생성합니다. 이는 전체 저장소의 복사본을 얻는 가장 쉬운 방법이지만, 브랜치가 많은 프로젝트에서는 작업 복사본이 trunk만 있는 경우보다 몇 배나 커집니다. 따라서 표준 디렉터리 구조(trunk/branches/tags)를 사용하는 프로젝트에서는 `--stdlayout` 옵션으로 클론하는 것이 좋습니다. 프로젝트가 비표준 구조를 사용하거나 브랜치와 태그가 필요하지 않다면, 저장소 레이아웃 옵션을 지정하지 않고 디렉터리 하나(보통 trunk)만 클론하는 것이 가장 쉽습니다. 브랜치와 태그가 포함된 전체 이력이 필요하면 `--trunk` / `--branches` / `--tags` 옵션을 사용해야 합니다.

--branches나 --tags를 여러 개 사용할 때 *git svn*은 이름 충돌을 자동으로 처리하지 않습니다(예: 서로 다른 경로의 두 브랜치가 같은 이름을 가지거나, 브랜치와 태그가 같은 이름을 가지는 경우). 이런 경우에는 *init*를 사용하여 Git 저장소를 설정한 다음, 첫 번째 *fetch* 전에 $GIT_DIR/config 파일을 편집하여 브랜치와 태그가 서로 다른 네임스페이스와 연결되게 하세요. 예:

```text
branches = stable/*:refs/remotes/svn/stable/*
branches = debug/*:refs/remotes/svn/debug/*
```

## 구성

*git svn*은 저장소의 $GIT_DIR/config 파일에 [svn-remote] 구성 정보를 저장합니다. 이는 코어 Git의 [remote] 섹션과 비슷하지만, *fetch* 키는 glob 인수를 받지 않으며 대신 *branches*와 *tags* 키로 처리합니다. 일부 SVN 저장소는 여러 프로젝트가 특이하게 구성되어 있으므로, 아래에 나열된 것과 같은 glob 확장이 허용됩니다.

```text
[svn-remote "project-a"]
        url = http://server.org/svn
        fetch = trunk/project-a:refs/remotes/project-a/trunk
        branches = branches/*/project-a:refs/remotes/project-a/branches/*
        branches = branches/release_*:refs/remotes/project-a/branches/release_*
        branches = branches/re*se:refs/remotes/project-a/branches/*
        tags = tags/*/project-a:refs/remotes/project-a/tags/*
```

로컬 참조(`:`의 오른쪽)의 `*`(별표) 와일드카드는 **반드시** 가장 오른쪽 경로 구성 요소여야 합니다. 그러나 원격 와일드카드는 독립적인 경로 구성 요소(`/` 또는 EOL로 둘러싸인)이기만 하면 어디에나 있을 수 있습니다. 이러한 유형의 구성은 *init*가 자동으로 생성하지 않으므로, 텍스트 편집기나 *git config*를 사용하여 수동으로 입력해야 합니다.

또한 단어당 별표는 하나만 허용됩니다. 예를 들어

```text
branches = branches/re*se:refs/remotes/project-a/branches/*
```

이는 *release*, *rese*, *re123se* 브랜치와 일치하지만

```text
branches = branches/re*s*e:refs/remotes/project-a/branches/*
```

이는 오류를 발생시킵니다.

중괄호 안에 쉼표로 구분된 이름 목록을 사용하여 브랜치나 태그의 부분집합을 페치할 수도 있습니다. 예:

```text
[svn-remote "huge-project"]
        url = http://server.org/svn
        fetch = trunk/src:refs/remotes/trunk
        branches = branches/{red,green}/src:refs/remotes/project-a/branches/*
        tags = tags/{1.0,2.0}/src:refs/remotes/project-a/tags/*
```

여러 개의 fetch, branches, tags 키가 지원됩니다.

```text
[svn-remote "messy-repo"]
        url = http://server.org/svn
        fetch = trunk/project-a:refs/remotes/project-a/trunk
        fetch = branches/demos/june-project-a-demo:refs/remotes/project-a/demos/june-demo
        branches = branches/server/*:refs/remotes/project-a/branches/*
        branches = branches/demos/2011/*:refs/remotes/project-a/2011-demos/*
        tags = tags/server/*:refs/remotes/project-a/tags/*
```

이러한 구성에서 브랜치를 생성하려면 -d 또는 --destination 플래그를 사용하여 어느 위치를 사용할지 명확히 해야 합니다.

```text
$ git svn branch -d branches/server release-2-3-0
```

git-svn은 브랜치나 태그가 나타난 가장 높은 리비전을 추적합니다. 페치한 후 브랜치나 태그의 부분집합을 변경하면, $GIT_DIR/svn/.metadata를 수동으로 편집하여 branches-maxRev 및/또는 tags-maxRev를 적절히 제거(또는 재설정)해야 합니다.

## 파일 {#FILES}

`$GIT_DIR/svn/**/.rev_map.*`

:   Subversion 리비전 번호와 Git 커밋 이름 사이의 매핑입니다. noMetadata 옵션이 설정되지 않은 저장소에서는 모든 커밋의 끝에 있는 git-svn-id: 줄에서 이를 다시 만들 수 있습니다(자세한 내용은 위의 *svn.noMetadata* 절 참고).

    *git svn fetch*와 *git svn rebase*는 rev_map이 없거나 최신 상태가 아니면 자동으로 갱신합니다. *git svn reset*은 이를 자동으로 되감습니다.

## 버그

svn:executable을 제외한 모든 SVN 속성은 무시됩니다. 처리되지 않은 속성은 $GIT_DIR/svn/&lt;refname&gt;/unhandled.log에 기록됩니다.

이름이 변경되거나 복사된 디렉터리는 Git이 감지하지 못하므로 SVN에 커밋할 때 추적되지 않습니다. 가능한 모든 경계 사례에서 동작하게 만드는 것은 상당히 어렵고 시간이 많이 걸리므로 이에 대한 지원을 추가할 계획은 없습니다(Git도 하지 않습니다). 이름이 변경되거나 복사된 파일의 커밋은 Git이 감지할 수 있을 만큼 비슷하다면 완전히 지원됩니다.

SVN에서는 태그에 변경 사항을 커밋하는 것이 (권장되지는 않지만) 가능합니다(태그는 디렉터리 복사본일 뿐이므로 기술적으로 브랜치와 같기 때문입니다). SVN 저장소를 클론할 때 *git svn*은 태그에 대한 그러한 커밋이 앞으로 발생할지 알 수 없습니다. 따라서 보수적으로 동작하여 모든 SVN 태그를 브랜치로 가져오고 태그 이름 앞에 *tags/*를 붙입니다.

## 함께 보기

[git-rebase(1)](git-rebase.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
