<!-- 원문: https://git-scm.com/docs/git | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git(1)

## 이름

git - 단순한 콘텐츠 추적기(the stupid content tracker)

## 개요

```text
git [-v | --version] [-h | --help] [-C <path>] [-c <name>=<value>]
    [--exec-path[=<path>]] [--html-path] [--man-path] [--info-path]
    [-p | --paginate | -P | --no-pager] [--no-replace-objects] [--no-lazy-fetch]
    [--no-optional-locks] [--no-advice] [--bare] [--git-dir=<path>]
    [--work-tree=<path>] [--namespace=<name>] [--config-env=<name>=<envvar>]
    <command> [<args>]
```

## 설명

Git은 빠르고 확장성 있는 분산 리비전 관리 시스템으로, 고수준 작업과 내부 기능에 대한 완전한 접근을 모두 제공하는 유난히 풍부한 명령 모음을 갖추고 있습니다.

Git을 시작하려면 [gittutorial(7)](gittutorial.md)을 참고하세요. 데이터 모델과 중요한 용어를 배우려면 [gitdatamodel(7)](gitdatamodel.md)을 참고하세요.

Git 하위 명령의 도움말을 보는 방법은 두 가지입니다("push" 를 도움말이 필요한 명령으로 바꾸세요).

- `git push -h`: 짧은 도움말
- `git push --help` 또는 `git help push`: 전체 문서

Git의 개념 등을 설명하는 가이드도 있습니다.

- `git help` 는 가장 자주 쓰는 Git 하위 명령을 보여 줍니다.
- `git help --guides` 는 Git의 개념 가이드를 나열합니다.
- `git help --user-interfaces` 는 Git의 동작을 바꾸는 데 사용할 수 있는 여러 특수 파일에 대한 가이드를 나열합니다.

HTML 버전의 문서는 `git help --web`(예: `git help --web push`)으로 보거나 <https://git-scm.com/docs>에서 볼 수 있습니다.

## 옵션

`-v`
`--version`

:   *git* 프로그램이 속한 Git 제품군의 버전을 출력합니다.

    이 옵션은 내부적으로 `git version` ...으로 변환되며 [git-version(1)](git-version.md) 명령과 같은 옵션을 받습니다. `--help`도 함께 주어지면 `--version`보다 우선합니다.

`-h`
`--help`

:   개요와 가장 많이 쓰는 명령의 목록을 출력합니다. `--all` 또는 `-a` 옵션이 주어지면 사용 가능한 모든 명령을 출력합니다. Git 명령의 이름을 지정하면 이 옵션은 해당 명령의 매뉴얼 페이지를 표시합니다.

    매뉴얼 페이지를 표시하는 방식을 제어하는 다른 옵션도 있습니다. `git --help` ...는 내부적으로 `git help` ....로 변환되므로 자세한 내용은 [git-help(1)](git-help.md)을 참고하세요.

-C &lt;path&gt;

:   현재 작업 디렉터리 대신 `<path>`에서 git을 시작한 것처럼 실행합니다. `-C` 옵션을 여러 번 지정하면 뒤에 오는 절대 경로가 아닌 각 `-C <path>`는 앞의 `-C <path>`를 기준으로 해석됩니다. `-C` ""처럼 `<path>`가 있지만 비어 있으면 현재 작업 디렉터리는 바뀌지 않습니다.

    이 옵션은 `--git-dir`와 `--work-tree`처럼 경로 이름을 받는 옵션에 영향을 주어, 그 경로 이름이 `-C` 옵션으로 정해진 작업 디렉터리를 기준으로 해석되게 합니다. 예를 들어 다음 호출은 서로 동등합니다.

    ```text
    git --git-dir=a.git --work-tree=b -C c status
    git --git-dir=c/a.git --work-tree=c/b status
    ```

-c &lt;name&gt;=&lt;value&gt;

:   명령에 구성 매개변수를 전달합니다. 주어진 값은 구성 파일의 값을 재정의합니다. &lt;name&gt; 은 *git config* 가 나열하는 것과 같은 형식(하위 키를 점으로 구분)이어야 합니다.

    `git -c foo.bar` ...에서 `=`를 생략하는 것도 허용되며, 이 경우 `foo.bar`는 불리언 참 값으로 설정됩니다(구성 파일의 `[foo]bar`와 같습니다). (`git -c foo.bar=` ...처럼) 등호를 포함하되 값을 비워 두면 `foo.bar`는 빈 문자열로 설정되며, `git config --type=bool`은 이를 `false`로 변환합니다.

`--config-env=<name>=<envvar>`

:   `-c <name>=<value>`와 마찬가지로 구성 변수 `<name>`에 값을 지정합니다. 여기서 &lt;envvar&gt; 는 값을 가져올 환경 변수의 이름입니다. `-c`와 달리 값을 빈 문자열로 직접 설정하는 지름길은 없으며, 대신 환경 변수 자체를 빈 문자열로 설정해야 합니다. `<envvar>`가 환경에 없으면 오류입니다. 등호가 들어 있는 `<name>`과의 모호함을 피하기 위해 `<envvar>`에는 등호가 들어갈 수 없습니다.

    이는 git에 일시적인 구성 옵션을 전달하고 싶지만, 다른 프로세스가 명령줄(예: `/proc/self/cmdline`)은 읽을 수 있어도 환경(예: `/proc/self/environ`)은 읽을 수 없는 운영 체제에서 작업하는 경우에 유용합니다. 이는 Linux의 기본 동작이지만 사용 중인 시스템에서는 그렇지 않을 수 있습니다.

    이 방식은 민감한 정보가 값에 들어 있는 변수의 보안은 높일 수 있지만, 민감한 정보가 키에 들어갈 수 있는 `url.<base>.insteadOf` 같은 변수에는 그렇지 않습니다.

`--exec-path[=<path>]`

:   핵심 Git 프로그램이 설치된 위치의 경로입니다. GIT_EXEC_PATH 환경 변수를 설정하여 제어할 수도 있습니다. 경로를 지정하지 않으면 *git* 은 현재 설정을 출력하고 종료합니다.

`--html-path`

:   Git의 HTML 문서가 설치된 경로를 끝의 슬래시 없이 출력하고 종료합니다.

`--man-path`

:   이 버전의 Git man 페이지에 대한 manpath(`man`(`1`) 참고)를 출력하고 종료합니다.

`--info-path`

:   이 버전의 Git을 설명하는 Info 파일이 설치된 경로를 출력하고 종료합니다.

`-p`
`--paginate`

:   표준 출력이 터미널이면 모든 출력을 *less*(또는 설정된 경우 $PAGER)로 파이프합니다. 이는 `pager.<cmd>` 구성 옵션을 재정의합니다(아래 "구성 메커니즘" 절 참고).

`-P`
`--no-pager`

:   Git 출력을 페이저로 파이프하지 않습니다.

`--git-dir=<path>`

:   저장소(".git" 디렉터리)의 경로를 설정합니다. `GIT_DIR` 환경 변수를 설정하여 제어할 수도 있습니다. 절대 경로이거나 현재 작업 디렉터리를 기준으로 한 상대 경로일 수 있습니다.

    이 옵션(또는 `GIT_DIR` 환경 변수)으로 ".git" 디렉터리의 위치를 지정하면 ".git" 하위 디렉터리가 있는 디렉터리를 찾으려는 저장소 탐색(저장소와 작업 트리의 최상위를 찾아내는 방식)이 꺼지고, 현재 작업 트리의 최상위에 있다고 Git에 알리게 됩니다. 작업 트리의 최상위 디렉터리에 있지 않다면 `--work-tree=<path>` 옵션(또는 `GIT_WORK_TREE` 환경 변수)으로 작업 트리의 최상위가 어디인지 Git에 알려야 합니다.

    단지 `<path>`에서 시작한 것처럼 git을 실행하고 싶다면 `git -C <path>`를 사용하세요.

`--work-tree=<path>`

:   작업 트리의 경로를 설정합니다. 절대 경로이거나 현재 작업 디렉터리를 기준으로 한 상대 경로일 수 있습니다. GIT_WORK_TREE 환경 변수와 core.worktree 구성 변수를 설정하여 제어할 수도 있습니다(더 자세한 설명은 [git-config(1)](git-config.md)의 core.worktree 를 참고하세요).

`--namespace=<path>`

:   Git 네임스페이스를 설정합니다. 자세한 내용은 [gitnamespaces(7)](gitnamespaces.md)를 참고하세요. `GIT_NAMESPACE` 환경 변수를 설정하는 것과 동등합니다.

`--bare`

:   저장소를 베어 저장소로 취급합니다. GIT_DIR 환경 변수가 설정되어 있지 않으면 현재 작업 디렉터리로 설정됩니다.

`--no-replace-objects`

:   Git 객체를 대체할 때 대체 참조(replacement ref)를 사용하지 않습니다. `GIT_NO_REPLACE_OBJECTS` 환경 변수를 임의의 값으로 내보내는 것과 동등합니다. 자세한 내용은 [git-replace(1)](git-replace.md)을 참고하세요.

`--no-lazy-fetch`

:   누락된 객체를 필요할 때 프로미서 원격 저장소에서 페치하지 않습니다. `git cat-file -e <object>`와 함께 사용하면 객체가 로컬에 있는지 확인하는 데 유용합니다. `GIT_NO_LAZY_FETCH` 환경 변수를 `1`로 설정하는 것과 동등합니다.

`--no-optional-locks`

:   잠금이 필요한 선택적 작업을 수행하지 않습니다. `GIT_OPTIONAL_LOCKS`를 `0`으로 설정하는 것과 동등합니다.

`--no-advice`

:   모든 조언 힌트의 출력을 비활성화합니다.

`--literal-pathspecs`

:   pathspec을 문자 그대로 취급합니다(즉, 글로브도 pathspec 매직도 없음). `GIT_LITERAL_PATHSPECS` 환경 변수를 `1`로 설정하는 것과 동등합니다.

`--glob-pathspecs`

:   모든 pathspec에 "glob" 매직을 추가합니다. `GIT_GLOB_PATHSPECS` 환경 변수를 `1`로 설정하는 것과 동등합니다. 개별 pathspec의 글로브를 비활성화하려면 pathspec 매직 ":(literal)" 을 사용하면 됩니다.

`--noglob-pathspecs`

:   모든 pathspec에 "literal" 매직을 추가합니다. `GIT_NOGLOB_PATHSPECS` 환경 변수를 `1`로 설정하는 것과 동등합니다. 개별 pathspec의 글로브를 활성화하려면 pathspec 매직 ":(glob)" 을 사용하면 됩니다.

`--icase-pathspecs`

:   모든 pathspec에 "icase" 매직을 추가합니다. `GIT_ICASE_PATHSPECS` 환경 변수를 `1`로 설정하는 것과 동등합니다.

`--list-cmds=<group>[,<group>…]`

:   명령을 그룹별로 나열합니다. 이것은 내부용/실험적 옵션이며 앞으로 바뀌거나 제거될 수 있습니다. 지원되는 그룹은 builtins, parseopt(parse-options를 사용하는 내장 명령), deprecated(사용 중단된 내장 명령), main(libexec 디렉터리의 모든 명령), others(`$PATH`에 있는 git- 접두사가 붙은 그 밖의 모든 명령), list-&lt;category&gt;(command-list.txt의 범주 참고), nohelpers(헬퍼 명령 제외), alias, config(구성 변수 completion.commands에서 명령 목록을 가져옴)입니다.

`--attr-source=<tree-ish>`

:   워크트리 대신 &lt;tree-ish&gt; 에서 gitattributes를 읽습니다. [gitattributes(5)](gitattributes.md)를 참고하세요. `GIT_ATTR_SOURCE` 환경 변수를 설정하는 것과 동등합니다.

## GIT 명령

Git은 고수준("porcelain") 명령과 저수준("plumbing") 명령으로 나뉩니다. 명령 별칭을 정의하려면 [git-config(1)](git-config.md)에서 `alias.*`의 설명을 찾아보세요. 사용자 정의 "git" 하위 명령을 설치하려면 이 매뉴얼의 *PATH* 환경 변수 설명을 참고하세요.

## 고수준 명령(porcelain)

사용자용 명령은 주요 명령과 몇 가지 보조 사용자 유틸리티로 나뉩니다.

### 주요 사용자용 명령

[git-add(1)](git-add.md)

:   파일 내용을 인덱스에 추가합니다.

[git-am(1)](git-am.md)

:   메일함의 일련의 패치를 적용합니다.

[git-archive(1)](git-archive.md)

:   이름이 지정된 트리에서 파일 아카이브를 만듭니다.

[git-backfill(1)](git-backfill.md)

:   부분 클론에서 누락된 객체를 내려받습니다.

[git-bisect(1)](git-bisect.md)

:   이진 탐색으로 버그를 도입한 커밋을 찾습니다.

[git-branch(1)](git-branch.md)

:   브랜치를 나열하거나 만들거나 삭제합니다.

[git-bundle(1)](git-bundle.md)

:   아카이브로 객체와 참조를 옮깁니다.

[git-checkout(1)](git-checkout.md)

:   브랜치를 전환하거나 작업 트리 파일을 복원합니다.

[git-cherry-pick(1)](git-cherry-pick.md)

:   기존 커밋이 도입한 변경 사항을 적용합니다.

[git-citool(1)](git-citool.md)

:   git-commit을 대신하는 그래픽 도구입니다.

[git-clean(1)](git-clean.md)

:   추적되지 않는 파일을 작업 트리에서 제거합니다.

[git-clone(1)](git-clone.md)

:   저장소를 새 디렉터리에 클론합니다.

[git-commit(1)](git-commit.md)

:   변경 사항을 저장소에 기록합니다.

[git-describe(1)](git-describe.md)

:   사용 가능한 참조를 바탕으로 객체에 사람이 읽기 쉬운 이름을 부여합니다.

[git-diff(1)](git-diff.md)

:   커밋 사이, 커밋과 작업 트리 사이 등의 변경 사항을 보여 줍니다.

[git-fetch(1)](git-fetch.md)

:   다른 저장소에서 객체와 참조를 내려받습니다.

[git-format-patch(1)](git-format-patch.md)

:   이메일로 제출할 패치를 준비합니다.

[git-gc(1)](git-gc.md)

:   불필요한 파일을 정리하고 로컬 저장소를 최적화합니다.

[git-grep(1)](git-grep.md)

:   패턴과 일치하는 줄을 출력합니다.

[git-gui(1)](git-gui.md)

:   이식 가능한 Git 그래픽 인터페이스입니다.

[git-history(1)](git-history.md)

:   실험적: 이력을 다시 씁니다.

[git-init(1)](git-init.md)

:   빈 Git 저장소를 만들거나 기존 저장소를 다시 초기화합니다.

[git-log(1)](git-log.md)

:   커밋 로그를 보여 줍니다.

[git-maintenance(1)](git-maintenance.md)

:   Git 저장소 데이터를 최적화하는 작업을 실행합니다.

[git-merge(1)](git-merge.md)

:   둘 이상의 개발 이력을 하나로 합칩니다.

[git-mv(1)](git-mv.md)

:   파일, 디렉터리 또는 심볼릭 링크를 옮기거나 이름을 바꿉니다.

[git-notes(1)](git-notes.md)

:   객체 노트를 추가하거나 살펴봅니다.

[git-pull(1)](git-pull.md)

:   다른 저장소나 로컬 브랜치에서 페치하고 통합합니다.

[git-push(1)](git-push.md)

:   원격 참조와 관련 객체를 업데이트합니다.

[git-range-diff(1)](git-range-diff.md)

:   두 커밋 범위를 비교합니다(예: 한 브랜치의 두 버전).

[git-rebase(1)](git-rebase.md)

:   다른 기준 끝 위에 커밋을 다시 적용합니다.

[git-reset(1)](git-reset.md)

:   `HEAD` 또는 인덱스를 알려진 상태로 설정합니다.

[git-restore(1)](git-restore.md)

:   작업 트리 파일을 복원합니다.

[git-revert(1)](git-revert.md)

:   기존 커밋을 되돌립니다.

[git-rm(1)](git-rm.md)

:   작업 트리와 인덱스에서 파일을 제거합니다.

[git-shortlog(1)](git-shortlog.md)

:   `git log` 출력을 요약합니다.

[git-show(1)](git-show.md)

:   여러 유형의 객체를 보여 줍니다.

[git-sparse-checkout(1)](git-sparse-checkout.md)

:   작업 트리를 추적되는 파일의 일부로 줄입니다.

[git-stash(1)](git-stash.md)

:   변경된 작업 디렉터리의 변경 사항을 따로 치워 둡니다(stash).

[git-status(1)](git-status.md)

:   작업 트리의 상태를 보여 줍니다.

[git-submodule(1)](git-submodule.md)

:   서브모듈을 초기화하거나 업데이트하거나 살펴봅니다.

[git-switch(1)](git-switch.md)

:   브랜치를 전환합니다.

[git-tag(1)](git-tag.md)

:   태그를 만들거나 나열하거나 삭제하거나 검증합니다.

[git-worktree(1)](git-worktree.md)

:   여러 작업 트리를 관리합니다.

[gitk(1)](gitk.md)

:   Git 저장소 브라우저입니다.

[scalar(1)](scalar.md)

:   큰 Git 저장소를 관리하는 도구입니다.

### 보조 명령

조작 명령:

[git-config(1)](git-config.md)

:   저장소 또는 전역 옵션을 가져오고 설정합니다.

[git-fast-export(1)](git-fast-export.md)

:   Git 데이터 내보내기 도구입니다.

[git-fast-import(1)](git-fast-import.md)

:   빠른 Git 데이터 가져오기 도구를 위한 백엔드입니다.

[git-filter-branch(1)](git-filter-branch.md)

:   브랜치를 다시 씁니다.

[git-mergetool(1)](git-mergetool.md)

:   병합 충돌 해결 도구를 실행하여 병합 충돌을 해결합니다.

[git-pack-refs(1)](git-pack-refs.md)

:   저장소에 효율적으로 접근할 수 있도록 헤드와 태그를 팩으로 묶습니다.

[git-prune(1)](git-prune.md)

:   도달 불가능한 모든 객체를 객체 데이터베이스에서 정리합니다.

[git-reflog(1)](git-reflog.md)

:   reflog 정보를 관리합니다.

[git-refs(1)](git-refs.md)

:   참조에 저수준으로 접근합니다.

[git-remote(1)](git-remote.md)

:   추적하는 저장소의 집합을 관리합니다.

[git-repack(1)](git-repack.md)

:   저장소의 팩으로 묶이지 않은 객체를 팩으로 묶습니다.

[git-replace(1)](git-replace.md)

:   객체를 대체하는 참조를 만들거나 나열하거나 삭제합니다.

조회 명령:

[git-annotate(1)](git-annotate.md)

:   파일의 각 줄에 커밋 정보를 주석으로 붙입니다.

[git-blame(1)](git-blame.md)

:   파일의 각 줄을 마지막으로 수정한 리비전과 작성자를 보여 줍니다.

[git-bugreport(1)](git-bugreport.md)

:   사용자가 버그 보고서를 제출하는 데 필요한 정보를 수집합니다.

[git-count-objects(1)](git-count-objects.md)

:   팩으로 묶이지 않은 객체의 수와 디스크 사용량을 셉니다.

[git-diagnose(1)](git-diagnose.md)

:   진단 정보가 담긴 zip 아카이브를 생성합니다.

[git-difftool(1)](git-difftool.md)

:   일반적인 diff 도구로 변경 사항을 보여 줍니다.

[git-fsck(1)](git-fsck.md)

:   데이터베이스에 있는 객체의 연결성과 유효성을 검증합니다.

[git-help(1)](git-help.md)

:   Git에 관한 도움말 정보를 표시합니다.

[git-instaweb(1)](git-instaweb.md)

:   작업 저장소를 gitweb에서 바로 둘러봅니다.

[git-merge-tree(1)](git-merge-tree.md)

:   인덱스나 작업 트리를 건드리지 않고 병합을 수행합니다.

[git-rerere(1)](git-rerere.md)

:   충돌한 병합에 대해 기록된 해결 방법을 재사용합니다.

[git-show-branch(1)](git-show-branch.md)

:   브랜치와 그 커밋을 보여 줍니다.

[git-verify-commit(1)](git-verify-commit.md)

:   커밋의 GPG 서명을 확인합니다.

[git-verify-tag(1)](git-verify-tag.md)

:   태그의 GPG 서명을 확인합니다.

[git-version(1)](git-version.md)

:   Git의 버전 정보를 표시합니다.

[git-whatchanged(1)](git-whatchanged.md)

:   각 커밋이 도입한 차이와 함께 로그를 보여 줍니다.

[gitweb(1)](gitweb.md)

:   Git 웹 인터페이스(Git 저장소의 웹 프런트엔드)입니다.

### 다른 사람과 상호 작용하기

다음은 외부 SCM과 상호 작용하거나 이메일로 보내는 패치를 통해 다른 사람과 상호 작용하는 명령입니다.

[git-archimport(1)](git-archimport.md)

:   GNU Arch 저장소를 Git으로 가져옵니다.

[git-cvsexportcommit(1)](git-cvsexportcommit.md)

:   단일 커밋을 CVS 체크아웃으로 내보냅니다.

[git-cvsimport(1)](git-cvsimport.md)

:   사람들이 미워하기를 즐기는 또 다른 SCM에서 데이터를 구해 냅니다.

[git-cvsserver(1)](git-cvsserver.md)

:   Git용 CVS 서버 에뮬레이터입니다.

[git-imap-send(1)](git-imap-send.md)

:   표준 입력으로 받은 패치 모음을 IMAP 폴더로 보냅니다.

[git-p4(1)](git-p4.md)

:   Perforce 저장소에서 가져오고 그곳에 제출합니다.

[git-quiltimport(1)](git-quiltimport.md)

:   quilt 패치 모음을 현재 브랜치에 적용합니다.

[git-request-pull(1)](git-request-pull.md)

:   대기 중인 변경 사항의 요약을 생성합니다.

[git-send-email(1)](git-send-email.md)

:   패치 모음을 이메일로 보냅니다.

[git-svn(1)](git-svn.md)

:   Subversion 저장소와 Git 사이의 양방향 작업을 수행합니다.

### reset, restore, revert

이름이 비슷한 명령이 세 가지 있습니다. `git reset`, `git restore`, `git revert`입니다.

- [git-revert(1)](git-revert.md)은 다른 커밋이 만든 변경 사항을 되돌리는 새 커밋을 만드는 명령입니다.
- [git-restore(1)](git-restore.md)은 인덱스나 다른 커밋에서 작업 트리의 파일을 복원하는 명령입니다. 이 명령은 브랜치를 업데이트하지 않습니다. 다른 커밋에서 인덱스의 파일을 복원하는 데에도 사용할 수 있습니다.
- [git-reset(1)](git-reset.md)은 브랜치에 커밋을 추가하거나 제거하기 위해 브랜치 끝을 옮겨 브랜치를 업데이트하는 명령입니다. 이 작업은 커밋 이력을 바꿉니다.

    `git reset`은 인덱스를 복원하는 데에도 사용할 수 있어 `git restore`와 겹치는 부분이 있습니다.

## 저수준 명령(plumbing)

Git에는 자체 porcelain 계층이 포함되어 있지만, 저수준 명령만으로도 다른 porcelain을 개발하기에 충분합니다. 그런 porcelain을 개발하는 사람은 [git-update-index(1)](git-update-index.md)와 [git-read-tree(1)](git-read-tree.md)를 읽는 것부터 시작할 수 있습니다.

저수준 명령은 주로 스크립트에서 사용하기 위한 것이므로 그 인터페이스(입력, 출력, 옵션의 집합과 의미)는 porcelain 수준의 명령보다 훨씬 안정적으로 유지하는 것을 목표로 합니다. 반면 porcelain 명령의 인터페이스는 최종 사용자의 경험을 개선하기 위해 바뀔 수 있습니다.

아래 설명에서는 저수준 명령을 (저장소, 인덱스, 작업 트리의) 객체를 조작하는 명령, 객체를 조회하고 비교하는 명령, 저장소 사이에서 객체와 참조를 옮기는 명령으로 나눕니다.

### 조작 명령

[git-apply(1)](git-apply.md)

:   파일이나 인덱스에 패치를 적용합니다.

[git-checkout-index(1)](git-checkout-index.md)

:   인덱스에서 작업 트리로 파일을 복사합니다.

[git-commit-graph(1)](git-commit-graph.md)

:   Git commit-graph 파일을 쓰고 검증합니다.

[git-commit-tree(1)](git-commit-tree.md)

:   새 커밋 객체를 만듭니다.

[git-hash-object(1)](git-hash-object.md)

:   객체 ID를 계산하고 선택적으로 파일에서 객체를 만듭니다.

[git-index-pack(1)](git-index-pack.md)

:   기존 팩 아카이브의 팩 인덱스 파일을 만듭니다.

[git-merge-file(1)](git-merge-file.md)

:   3-way 파일 병합을 실행합니다.

[git-merge-index(1)](git-merge-index.md)

:   병합이 필요한 파일에 대해 병합을 실행합니다.

[git-mktag(1)](git-mktag.md)

:   추가 유효성 검사를 거쳐 태그 객체를 만듭니다.

[git-mktree(1)](git-mktree.md)

:   ls-tree 형식의 텍스트에서 트리 객체를 만듭니다.

[git-multi-pack-index(1)](git-multi-pack-index.md)

:   multi-pack-index를 쓰고 검증합니다.

[git-pack-objects(1)](git-pack-objects.md)

:   객체의 팩 아카이브를 만듭니다.

[git-prune-packed(1)](git-prune-packed.md)

:   이미 팩 파일에 있는 여분의 객체를 제거합니다.

[git-read-tree(1)](git-read-tree.md)

:   트리 정보를 인덱스로 읽어 들입니다.

[git-replay(1)](git-replay.md)

:   실험적: 새로운 기준 위에 커밋을 재생합니다. 베어 저장소에서도 동작합니다.

[git-symbolic-ref(1)](git-symbolic-ref.md)

:   심볼릭 참조를 읽고 수정하고 삭제합니다.

[git-unpack-objects(1)](git-unpack-objects.md)

:   팩 아카이브에서 객체를 풉니다.

[git-update-index(1)](git-update-index.md)

:   작업 트리의 파일 내용을 인덱스에 등록합니다.

[git-update-ref(1)](git-update-ref.md)

:   참조에 저장된 객체 이름을 안전하게 업데이트합니다.

[git-write-tree(1)](git-write-tree.md)

:   현재 인덱스에서 트리 객체를 만듭니다.

### 조회 명령

[git-cat-file(1)](git-cat-file.md)

:   저장소 객체의 내용이나 세부 정보를 제공합니다.

[git-cherry(1)](git-cherry.md)

:   아직 업스트림에 적용되지 않은 커밋을 찾습니다.

[git-diff-files(1)](git-diff-files.md)

:   작업 트리와 인덱스의 파일을 비교합니다.

[git-diff-index(1)](git-diff-index.md)

:   트리를 작업 트리 또는 인덱스와 비교합니다.

[git-diff-pairs(1)](git-diff-pairs.md)

:   주어진 블롭 쌍의 내용과 모드를 비교합니다.

[git-diff-tree(1)](git-diff-tree.md)

:   두 트리 객체를 통해 찾은 블롭의 내용과 모드를 비교합니다.

[git-for-each-ref(1)](git-for-each-ref.md)

:   각 참조에 대한 정보를 출력합니다.

[git-for-each-repo(1)](git-for-each-repo.md)

:   저장소 목록에 대해 Git 명령을 실행합니다.

[git-format-rev(1)](git-format-rev.md)

:   실험적: 요청에 따라 리비전을 보기 좋게 서식화합니다.

[git-get-tar-commit-id(1)](git-get-tar-commit-id.md)

:   git-archive로 만든 아카이브에서 커밋 ID를 추출합니다.

[git-last-modified(1)](git-last-modified.md)

:   실험적: 파일이 마지막으로 수정된 시점을 보여 줍니다.

[git-ls-files(1)](git-ls-files.md)

:   인덱스와 작업 트리에 있는 파일의 정보를 보여 줍니다.

[git-ls-remote(1)](git-ls-remote.md)

:   원격 저장소의 참조를 나열합니다.

[git-ls-tree(1)](git-ls-tree.md)

:   트리 객체의 내용을 나열합니다.

[git-merge-base(1)](git-merge-base.md)

:   병합에 쓸 최대한 좋은 공통 조상을 찾습니다.

[git-name-rev(1)](git-name-rev.md)

:   주어진 리비전의 심볼릭 이름을 찾습니다.

[git-pack-redundant(1)](git-pack-redundant.md)

:   중복된 팩 파일을 찾습니다.

[git-repo(1)](git-repo.md)

:   저장소에 관한 정보를 가져옵니다.

[git-rev-list(1)](git-rev-list.md)

:   커밋 객체를 시간 역순으로 나열합니다.

[git-rev-parse(1)](git-rev-parse.md)

:   매개변수를 골라내고 가공합니다.

[git-show-index(1)](git-show-index.md)

:   팩 아카이브 인덱스를 보여 줍니다.

[git-show-ref(1)](git-show-ref.md)

:   로컬 저장소의 참조를 나열합니다.

[git-unpack-file(1)](git-unpack-file.md)

:   블롭의 내용으로 임시 파일을 만듭니다.

[git-var(1)](git-var.md)

:   Git 논리 변수를 보여 줍니다.

[git-verify-pack(1)](git-verify-pack.md)

:   팩으로 묶인 Git 아카이브 파일의 유효성을 검사합니다.

일반적으로 조회 명령은 작업 트리의 파일을 건드리지 않습니다.

### 저장소 동기화

[git-daemon(1)](git-daemon.md)

:   Git 저장소를 위한 아주 단순한 서버입니다.

[git-fetch-pack(1)](git-fetch-pack.md)

:   다른 저장소에서 누락된 객체를 받습니다.

[git-http-backend(1)](git-http-backend.md)

:   HTTP를 통한 Git의 서버 측 구현입니다.

[git-send-pack(1)](git-send-pack.md)

:   Git 프로토콜로 다른 저장소에 객체를 푸시합니다.

[git-update-server-info(1)](git-update-server-info.md)

:   덤(dumb) 서버를 돕는 보조 정보 파일을 업데이트합니다.

다음은 위의 명령이 사용하는 헬퍼 명령으로, 최종 사용자는 보통 직접 사용하지 않습니다.

[git-http-fetch(1)](git-http-fetch.md)

:   HTTP를 통해 원격 Git 저장소에서 내려받습니다.

[git-http-push(1)](git-http-push.md)

:   HTTP/DAV를 통해 다른 저장소에 객체를 푸시합니다.

[git-receive-pack(1)](git-receive-pack.md)

:   저장소로 푸시된 내용을 받습니다.

[git-shell(1)](git-shell.md)

:   Git 전용 SSH 접근을 위한 제한된 로그인 셸입니다.

[git-upload-archive(1)](git-upload-archive.md)

:   아카이브를 git-archive로 돌려보냅니다.

[git-upload-pack(1)](git-upload-pack.md)

:   팩으로 묶인 객체를 git-fetch-pack으로 돌려보냅니다.

### 내부 헬퍼 명령

다른 명령이 사용하는 내부 헬퍼 명령으로, 최종 사용자는 보통 직접 사용하지 않습니다.

[git-check-attr(1)](git-check-attr.md)

:   gitattributes 정보를 표시합니다.

[git-check-ignore(1)](git-check-ignore.md)

:   gitignore / 제외 파일을 디버그합니다.

[git-check-mailmap(1)](git-check-mailmap.md)

:   연락처의 정식 이름과 이메일 주소를 보여 줍니다.

[git-check-ref-format(1)](git-check-ref-format.md)

:   참조 이름이 올바른 형식인지 확인합니다.

[git-column(1)](git-column.md)

:   데이터를 열로 표시합니다.

[git-credential(1)](git-credential.md)

:   사용자 자격 증명을 가져오고 저장합니다.

[git-credential-cache(1)](git-credential-cache.md)

:   비밀번호를 메모리에 임시로 저장하는 헬퍼입니다.

[git-credential-store(1)](git-credential-store.md)

:   자격 증명을 디스크에 저장하는 헬퍼입니다.

[git-fmt-merge-msg(1)](git-fmt-merge-msg.md)

:   병합 커밋 메시지를 생성합니다.

[git-hook(1)](git-hook.md)

:   Git 훅을 실행합니다.

[git-interpret-trailers(1)](git-interpret-trailers.md)

:   커밋 메시지에 메타데이터를 추가하거나 커밋 메시지의 메타데이터를 파싱합니다.

[git-mailinfo(1)](git-mailinfo.md)

:   단일 이메일 메시지에서 패치와 작성자 정보를 추출합니다.

[git-mailsplit(1)](git-mailsplit.md)

:   단순한 UNIX mbox 분할 프로그램입니다.

[git-merge-one-file(1)](git-merge-one-file.md)

:   git-merge-index와 함께 사용하는 표준 헬퍼 프로그램입니다.

[git-patch-id(1)](git-patch-id.md)

:   패치의 고유 ID를 계산합니다.

[git-sh-i18n(1)](git-sh-i18n.md)

:   셸 스크립트를 위한 Git의 i18n 설정 코드입니다.

[git-sh-setup(1)](git-sh-setup.md)

:   공통 Git 셸 스크립트 설정 코드입니다.

[git-stripspace(1)](git-stripspace.md)

:   불필요한 공백을 제거합니다.

[git-url-parse(1)](git-url-parse.md)

:   git URL 구성 요소를 파싱하고 추출합니다.

## 가이드

다음 문서 페이지는 Git 개념에 대한 가이드입니다.

[gitcore-tutorial(7)](gitcore-tutorial.md)

:   개발자를 위한 Git 핵심 자습서입니다.

[gitcredentials(7)](gitcredentials.md)

:   Git에 사용자 이름과 비밀번호를 제공하는 방법입니다.

[gitcvs-migration(7)](gitcvs-migration.md)

:   CVS 사용자를 위한 Git입니다.

[gitdatamodel(7)](gitdatamodel.md)

:   Git의 핵심 데이터 모델입니다.

[gitdiffcore(7)](gitdiffcore.md)

:   diff 출력을 조정하는 방법입니다.

[giteveryday(7)](giteveryday.md)

:   일상적인 Git 사용에 유용한 최소한의 명령 모음입니다.

[gitfaq(7)](gitfaq.md)

:   Git 사용에 관해 자주 묻는 질문입니다.

[gitglossary(7)](gitglossary.md)

:   Git 용어집입니다.

[gitmergeconflicts(7)](gitmergeconflicts.md)

:   병합 충돌 처리 가이드입니다.

[gitnamespaces(7)](gitnamespaces.md)

:   Git 네임스페이스입니다.

[gitremote-helpers(7)](gitremote-helpers.md)

:   원격 저장소와 상호 작용하는 헬퍼 프로그램입니다.

[gitsecurityboundary(7)](gitsecurityboundary.md)

:   Git의 보안 경계입니다.

[gitsubmodules(7)](gitsubmodules.md)

:   한 저장소를 다른 저장소 안에 마운트하는 방법입니다.

[gittutorial(7)](gittutorial.md)

:   초보자를 위한 Git 소개입니다.

[gitworkflows(7)](gitworkflows.md)

:   Git에서 권장하는 워크플로의 개요입니다.

## 저장소, 명령, 파일 인터페이스

이 문서는 사용자가 직접 상호 작용할 것으로 예상되는 저장소와 명령 인터페이스를 설명합니다. 기준에 대한 자세한 내용은 [git-help(1)](git-help.md)의 `--user-formats`를 참고하세요.

[gitattributes(5)](gitattributes.md)

:   경로별 어트리뷰트를 정의합니다.

[gitcli(7)](gitcli.md)

:   Git 명령줄 인터페이스와 관례입니다.

[githooks(5)](githooks.md)

:   Git이 사용하는 훅입니다.

[gitignore(5)](gitignore.md)

:   의도적으로 추적하지 않고 무시할 파일을 지정합니다.

[gitmailmap(5)](gitmailmap.md)

:   작성자/커미터의 이름이나 이메일 주소를 매핑합니다.

[gitmodules(5)](gitmodules.md)

:   서브모듈 속성을 정의합니다.

[gitrepository-layout(5)](gitrepository-layout.md)

:   Git 저장소의 레이아웃입니다.

[gitrevisions(7)](gitrevisions.md)

:   Git에서 리비전과 범위를 지정하는 방법입니다.

## 파일 형식, 프로토콜, 기타 개발자 인터페이스

이 문서는 파일 형식, 통신 프로토콜, 기타 git 개발자 인터페이스를 설명합니다. [git-help(1)](git-help.md)의 `--developer-interfaces`를 참고하세요.

[gitformat-bundle(5)](gitformat-bundle.md)

:   번들 파일 형식입니다.

[gitformat-chunk(5)](gitformat-chunk.md)

:   청크 기반 파일 형식입니다.

[gitformat-commit-graph(5)](gitformat-commit-graph.md)

:   Git commit-graph 형식입니다.

[gitformat-index(5)](gitformat-index.md)

:   Git 인덱스 형식입니다.

[gitformat-pack(5)](gitformat-pack.md)

:   Git 팩 형식입니다.

[gitformat-signature(5)](gitformat-signature.md)

:   Git 암호화 서명 형식입니다.

[gitprotocol-capabilities(5)](gitprotocol-capabilities.md)

:   프로토콜 v0과 v1의 기능(capabilities)입니다.

[gitprotocol-common(5)](gitprotocol-common.md)

:   여러 프로토콜에 공통된 사항입니다.

[gitprotocol-http(5)](gitprotocol-http.md)

:   Git의 HTTP 기반 프로토콜입니다.

[gitprotocol-pack(5)](gitprotocol-pack.md)

:   팩이 네트워크로 전송되는 방식입니다.

[gitprotocol-v2(5)](gitprotocol-v2.md)

:   Git 통신 프로토콜 버전 2입니다.

## 구성 메커니즘

Git은 저장소별, 사용자별 맞춤 설정을 저장하는 데 단순한 텍스트 형식을 사용합니다. 그런 구성 파일은 다음과 같은 모습일 수 있습니다.

```text
#
# A '#' or ';' character indicates a comment.
#

; core variables
[core]
        ; Don't trust file modes
        filemode = false

; user identity
[user]
        name = "Junio C Hamano"
        email = "gitster@pobox.com"
```

여러 명령이 구성 파일을 읽고 그에 따라 동작을 조정합니다. 구성 메커니즘에 대한 목록과 자세한 내용은 [git-config(1)](git-config.md)을 참고하세요.

## 식별자 용어

`<object>`

:   모든 유형의 객체에 대한 객체 이름을 나타냅니다.

`<blob>`

:   블롭 객체 이름을 나타냅니다.

`<tree>`

:   트리 객체 이름을 나타냅니다.

`<commit>`

:   커밋 객체 이름을 나타냅니다.

`<tree-ish>`

:   트리, 커밋 또는 태그 객체 이름을 나타냅니다. &lt;tree-ish&gt; 인수를 받는 명령은 궁극적으로 &lt;tree&gt; 객체를 다루려는 것이지만, &lt;tree&gt; 를 가리키는 &lt;commit&gt; 과 &lt;tag&gt; 객체를 자동으로 역참조합니다.

`<commit-ish>`

:   커밋 또는 태그 객체 이름을 나타냅니다. &lt;commit-ish&gt; 인수를 받는 명령은 궁극적으로 &lt;commit&gt; 객체를 다루려는 것이지만, &lt;commit&gt; 을 가리키는 &lt;tag&gt; 객체를 자동으로 역참조합니다.

`<type>`

:   객체 유형이 필요함을 나타냅니다. 현재 `blob`, `tree`, `commit`, `tag` 중 하나입니다.

`<file>`

:   파일 이름을 나타냅니다. 거의 항상 `GIT_INDEX_FILE`이 기술하는 트리 구조의 루트를 기준으로 합니다.

## 심볼릭 식별자

&lt;object&gt; 를 받는 모든 Git 명령은 다음 심볼릭 표기도 사용할 수 있습니다.

HEAD

:   현재 브랜치의 헤드를 나타냅니다.

`<tag>`

:   유효한 태그 *이름*(즉, `refs/tags/<tag>` 참조)입니다.

`<head>`

:   유효한 헤드 *이름*(즉, `refs/heads/<head>` 참조)입니다.

객체 이름을 표기하는 방법의 더 완전한 목록은 [gitrevisions(7)](gitrevisions.md)의 "리비전 지정하기" 절을 참고하세요.

## 파일/디렉터리 구조

[gitrepository-layout(5)](gitrepository-layout.md) 문서를 참고하세요.

각 훅에 대한 자세한 내용은 [githooks(5)](githooks.md)를 읽어 보세요.

상위 수준의 SCM은 `$GIT_DIR`에 추가 정보를 제공하고 관리할 수 있습니다.

## 용어

[gitglossary(7)](gitglossary.md)를 참고하세요. 문서 전체에서 사용하는 중요한 용어를 포함한 핵심 데이터 모델에 대한 설명은 [gitdatamodel(7)](gitdatamodel.md)을 참고하세요.

## 환경 변수

여러 Git 명령이 환경 변수에 주의를 기울이고 그에 따라 동작을 바꿉니다. "불리언"으로 표시된 환경 변수는 불리언 값을 갖는 구성 변수와 같은 방식으로 값을 받습니다. 즉, "true", "yes", "on" 과 양수는 "yes" 로, "false", "no", "off", "0" 은 "no" 로 받아들입니다.

변수는 다음과 같습니다.

### 시스템

`HOME`

:   사용자의 홈 디렉터리 경로를 지정합니다. Windows에서 설정되어 있지 않으면 Git은 프로세스 환경 변수를 다음과 같은 값으로 설정합니다. `$HOMEDRIVE`와 `$HOMEPATH`가 모두 있으면 `$HOMEDRIVE$HOMEPATH`로, 그렇지 않고 `$USERPROFILE`이 있으면 `$USERPROFILE`로 설정합니다.

`PATH`

:   사용자가 (GIT_EXEC_PATH에 설치된) 핵심 Git 프로그램에 속하지 않는 *git &lt;command&gt;* 를 실행하면, `$PATH`에 있는 디렉터리에서 사용자가 실행할 수 있는 *git-&lt;command&gt;* 가 호출됩니다. 명령 이름 뒤에 전달된 인수는 그대로 프로그램에 전달됩니다. `git <foo>`를 실행할 때 `git`은 `foo`를 별칭으로 시도하기 전에 먼저 명령 `<foo>`(*GIT_EXEC_PATH* 에 있는 핵심 Git 프로그램이거나 *PATH* 의 디렉터리에 있는 사용자 정의 프로그램)를 찾습니다.

### Git 저장소

다음 환경 변수는 *모든* 핵심 Git 명령에 적용됩니다. 참고: Git 위에 놓인 SCMS가 이 변수를 사용하거나 재정의할 수 있으므로 외부 프런트엔드를 사용한다면 주의하세요.

`GIT_INDEX_FILE`

:   이 환경 변수는 대체 인덱스 파일을 지정합니다. 지정하지 않으면 기본값인 `$GIT_DIR/index`를 사용합니다.

`GIT_INDEX_VERSION`

:   이 환경 변수는 인덱스 파일을 쓸 때 사용할 인덱스 버전을 지정합니다. 기존 인덱스 파일에는 영향을 주지 않습니다. 기본적으로 인덱스 파일 버전 2 또는 3을 사용합니다. 자세한 내용은 [git-update-index(1)](git-update-index.md)를 참고하세요.

`GIT_OBJECT_DIRECTORY`

:   이 환경 변수로 객체 저장 디렉터리를 지정하면 그 아래에 sha1 디렉터리가 만들어집니다. 그렇지 않으면 기본값인 `$GIT_DIR/objects` 디렉터리를 사용합니다.

`GIT_ALTERNATE_OBJECT_DIRECTORIES`

:   Git 객체는 변경할 수 없는 특성을 지니므로 오래된 객체를 공유된 읽기 전용 디렉터리에 보관할 수 있습니다. 이 변수는 Git 객체를 검색하는 데 사용할 수 있는 Git 객체 디렉터리의 목록을 ":" 로 구분하여(Windows에서는 ";" 로 구분하여) 지정합니다. 새 객체는 이 디렉터리에 기록되지 않습니다.

    " (큰따옴표)로 시작하는 항목은 C 스타일로 인용된 경로로 해석되며, 앞뒤의 큰따옴표가 제거되고 백슬래시 이스케이프가 적용됩니다. 예를 들어 값 "path-with-\\"-and-:-in-it":vanilla-path 에는 두 개의 경로 `path-with-`"-and-:-in-it 과 `vanilla-path`가 있습니다.

`GIT_DIR`

:   `GIT_DIR` 환경 변수가 설정되어 있으면 저장소의 기준으로 기본값인 `.git` 대신 사용할 경로를 지정합니다. `--git-dir` 명령줄 옵션으로도 이 값을 설정합니다.

`GIT_WORK_TREE`

:   작업 트리의 루트 경로를 설정합니다. `--work-tree` 명령줄 옵션과 core.worktree 구성 변수로도 제어할 수 있습니다.

`GIT_NAMESPACE`

:   Git 네임스페이스를 설정합니다. 자세한 내용은 [gitnamespaces(7)](gitnamespaces.md)를 참고하세요. `--namespace` 명령줄 옵션으로도 이 값을 설정합니다.

`GIT_CEILING_DIRECTORIES`

:   콜론으로 구분된 절대 경로의 목록이어야 합니다. 설정하면 Git이 저장소 디렉터리를 찾는 동안 chdir로 올라가지 말아야 할 디렉터리의 목록이 됩니다(로드가 느린 네트워크 디렉터리를 제외하는 데 유용합니다). 현재 작업 디렉터리나 명령줄 또는 환경에서 설정한 GIT_DIR은 제외하지 않습니다. 일반적으로 Git은 이 목록의 항목을 현재 디렉터리와 비교하기 위해 항목을 읽고 그 안에 있을 수 있는 심볼릭 링크를 해석해야 합니다. 그러나 이러한 접근조차 느리다면 목록에 빈 항목을 추가하여 그 뒤의 항목은 심볼릭 링크가 아니므로 해석할 필요가 없다고 Git에 알릴 수 있습니다. 예: `GIT_CEILING_DIRECTORIES=/maybe/symlink::/very/slow/non/symlink`.

`GIT_DISCOVERY_ACROSS_FILESYSTEM`

:   ".git" 저장소 디렉터리가 없는 디렉터리에서 실행하면 Git은 작업 트리의 최상위를 찾기 위해 부모 디렉터리에서 그런 디렉터리를 찾으려 하지만, 기본적으로 파일 시스템 경계를 넘지는 않습니다. 이 불리언 환경 변수를 참으로 설정하면 파일 시스템 경계에서 멈추지 않도록 Git에 지시할 수 있습니다. `GIT_CEILING_DIRECTORIES`와 마찬가지로 `GIT_DIR`이나 명령줄로 명시적으로 설정한 저장소 디렉터리에는 영향을 주지 않습니다.

`GIT_COMMON_DIR`

:   이 변수를 경로로 설정하면 보통 $GIT_DIR에 있는 워크트리 전용이 아닌 파일을 그 경로에서 대신 가져옵니다. HEAD나 index 같은 워크트리별 파일은 $GIT_DIR에서 가져옵니다. 자세한 내용은 [gitrepository-layout(5)](gitrepository-layout.md)과 [git-worktree(1)](git-worktree.md)를 참고하세요. 이 변수는 GIT_INDEX_FILE, GIT_OBJECT_DIRECTORY… 같은 다른 경로 변수보다 우선순위가 낮습니다.

`GIT_DEFAULT_HASH`

:   이 변수를 설정하면 새 저장소의 기본 해시 알고리즘이 이 값으로 설정됩니다. 클론할 때는 이 값이 무시되고 항상 원격 저장소의 설정을 사용합니다. 기본값은 "sha1" 입니다. [git-init(1)](git-init.md)의 `--object-format`을 참고하세요.

`GIT_DEFAULT_REF_STORAGE_FORMAT`

:   이 변수를 설정하면 새 저장소의 기본 참조 저장 형식이 이 값으로 설정됩니다. 기본값은 "files" 입니다. [git-init(1)](git-init.md)의 `--ref-storage-format`을 참고하세요.

`GIT_DEFAULT_REF_FORMAT`

:   `GIT_DEFAULT_REF_STORAGE_FORMAT`의 사용 중단된 별칭입니다.

`GIT_REF_STORAGE_FORMAT`

:   사용할 참조 저장 형식을 URI와 함께 지정합니다. 자세한 내용은 [git-config(1)](git-config.md)의 `extensions.refStorage` 옵션을 참고하세요. 사용하면 구성 변수를 재정의합니다.

`GIT_REFERENCE_BACKEND`

:   `GIT_REF_STORAGE_FORMAT`의 사용 중단된 별칭입니다.

`GIT_DEFAULT_OBJECT_STORAGE_FORMAT`

:   이 변수를 설정하면 새 저장소의 기본 객체 저장 형식이 이 값으로 설정됩니다. 기본값은 "files" 입니다. [git-init(1)](git-init.md)의 `--object-storage-format`을 참고하세요.

`GIT_OBJECT_STORAGE_FORMAT`

:   사용할 객체 저장 형식을 URI와 함께 지정합니다. 자세한 내용은 [git-config(1)](git-config.md)의 `extensions.objectStorage` 옵션을 참고하세요. 사용하면 구성 변수를 재정의합니다.

### Git 커밋

`GIT_AUTHOR_NAME`

:   커밋이나 태그 객체를 만들거나 reflog를 쓸 때 작성자 신원에 사용하는 사람이 읽을 수 있는 이름입니다. `user.name`과 `author.name` 구성 설정을 재정의합니다.

`GIT_AUTHOR_EMAIL`

:   커밋이나 태그 객체를 만들거나 reflog를 쓸 때 작성자 신원에 사용하는 이메일 주소입니다. `user.email`과 `author.email` 구성 설정을 재정의합니다.

`GIT_AUTHOR_DATE`

:   커밋이나 태그 객체를 만들거나 reflog를 쓸 때 작성자 신원에 사용하는 날짜입니다. 유효한 형식은 [git-commit(1)](git-commit.md)을 참고하세요.

`GIT_COMMITTER_NAME`

:   커밋이나 태그 객체를 만들거나 reflog를 쓸 때 커미터 신원에 사용하는 사람이 읽을 수 있는 이름입니다. `user.name`과 `committer.name` 구성 설정을 재정의합니다.

`GIT_COMMITTER_EMAIL`

:   커밋이나 태그 객체를 만들거나 reflog를 쓸 때 작성자 신원에 사용하는 이메일 주소입니다. `user.email`과 `committer.email` 구성 설정을 재정의합니다.

`GIT_COMMITTER_DATE`

:   커밋이나 태그 객체를 만들거나 reflog를 쓸 때 커미터 신원에 사용하는 날짜입니다. 유효한 형식은 [git-commit(1)](git-commit.md)을 참고하세요.

`EMAIL`

:   관련된 다른 환경 변수나 구성 설정이 없을 때 작성자와 커미터 신원에 사용하는 이메일 주소입니다.

### Git Diff

`GIT_DIFF_OPTS`

:   유일하게 유효한 설정은 통합 diff를 만들 때 표시할 문맥 줄 수를 설정하는 "--unified=??" 또는 "-u??" 입니다. Git diff 명령줄에 전달된 "-U" 또는 "--unified" 옵션 값보다 우선합니다.

`GIT_EXTERNAL_DIFF`

:   환경 변수 `GIT_EXTERNAL_DIFF`가 설정되어 있으면 diff를 생성할 때 그 변수가 지정한 프로그램을 호출하며, Git은 내장 diff 기능을 사용하지 않습니다. 추가되거나 제거되거나 수정된 경로에 대해서는 `GIT_EXTERNAL_DIFF`가 7개의 매개변수와 함께 호출됩니다.

    ```text
    path old-file old-hex old-mode new-file new-hex new-mode
    ```

    여기서 각 항목은 다음과 같습니다.

`<old|new>-file`

:   GIT_EXTERNAL_DIFF가 &lt;old|new&gt; 의 내용을 읽는 데 사용할 수 있는 파일입니다.

`<old|new>-hex`

:   40자리 16진수 SHA-1 해시입니다.

`<old|new>-mode`

:   파일 모드의 8진수 표현입니다.

    파일 매개변수는 사용자의 작업 파일(예: "git-diff-files" 의 `new-file`), `/dev/null`(예: 새 파일이 추가될 때의 `old-file`) 또는 임시 파일(예: 인덱스의 `old-file`)을 가리킬 수 있습니다. `GIT_EXTERNAL_DIFF`는 임시 파일을 삭제하는 일을 신경 쓰지 않아도 됩니다. 임시 파일은 `GIT_EXTERNAL_DIFF`가 종료될 때 제거됩니다.

    병합되지 않은 경로에 대해서는 `GIT_EXTERNAL_DIFF`가 &lt;path&gt; 라는 매개변수 1개와 함께 호출됩니다.

    `GIT_EXTERNAL_DIFF`가 호출되는 각 경로에 대해 두 개의 환경 변수 `GIT_DIFF_PATH_COUNTER`와 `GIT_DIFF_PATH_TOTAL`이 설정됩니다.

`GIT_EXTERNAL_DIFF_TRUST_EXIT_CODE`

:   이 불리언 환경 변수를 참으로 설정하면, `GIT_EXTERNAL_DIFF` 명령은 `diff`(`1`)처럼 입력 파일이 같다고 판단하면 종료 코드 0을, 다르다고 판단하면 1을 반환해야 합니다. 기본값인 거짓으로 설정하면 명령은 같은지 여부와 관계없이 종료 코드 0을 반환해야 합니다. 그 밖의 종료 코드는 Git이 치명적 오류를 보고하게 합니다.

`GIT_DIFF_PATH_COUNTER`

:   경로마다 1씩 증가하는, 1부터 시작하는 카운터입니다.

`GIT_DIFF_PATH_TOTAL`

:   경로의 총개수입니다.

### 기타

`GIT_MERGE_VERBOSITY`

:   recursive 병합 전략이 표시하는 출력의 양을 제어하는 숫자입니다. merge.verbosity를 재정의합니다. [git-merge(1)](git-merge.md)를 참고하세요.

`GIT_PAGER`

:   이 환경 변수는 `$PAGER`를 재정의합니다. 빈 문자열이나 "cat" 값으로 설정하면 Git은 페이저를 실행하지 않습니다. [git-config(1)](git-config.md)의 `core.pager` 옵션도 참고하세요.

`GIT_PROGRESS_DELAY`

:   선택적인 진행률 표시를 보여 주기 전에 몇 초 지연할지 제어하는 숫자입니다. 기본값은 1입니다.

`GIT_EDITOR`

:   이 환경 변수는 `$EDITOR`와 `$VISUAL`을 재정의합니다. 대화형 모드에서 편집기를 실행해야 할 때 여러 Git 명령이 사용합니다. [git-var(1)](git-var.md)와 [git-config(1)](git-config.md)의 `core.editor` 옵션도 참고하세요.

`GIT_SEQUENCE_EDITOR`

:   이 환경 변수는 대화형 리베이스의 할 일 목록을 편집할 때 구성된 Git 편집기를 재정의합니다. [git-rebase(1)](git-rebase.md)와 [git-config(1)](git-config.md)의 `sequence.editor` 옵션도 참고하세요.

`GIT_SSH`
`GIT_SSH_COMMAND`

:   이 환경 변수 중 하나가 설정되어 있으면 *git fetch* 와 *git push* 는 원격 시스템에 연결해야 할 때 *ssh* 대신 지정된 명령을 사용합니다. 구성된 명령에 전달되는 명령줄 매개변수는 ssh 변형에 따라 결정됩니다. 자세한 내용은 [git-config(1)](git-config.md)의 `ssh.variant` 옵션을 참고하세요.

    `$GIT_SSH_COMMAND`는 `$GIT_SSH`보다 우선하며, 셸이 해석하므로 추가 인수를 포함할 수 있습니다. 반면 `$GIT_SSH`는 프로그램의 경로만 담아야 합니다(추가 인수가 필요하면 래퍼 셸 스크립트일 수 있습니다).

    보통은 개인 `.ssh/config` 파일로 원하는 옵션을 구성하는 편이 더 쉽습니다. 자세한 내용은 ssh 문서를 참고하세요.

`GIT_SSH_VARIANT`

:   이 환경 변수를 설정하면 `GIT_SSH`/`GIT_SSH_COMMAND`/`core.sshCommand`가 OpenSSH, plink, tortoiseplink 중 무엇을 가리키는지에 대한 Git의 자동 감지를 재정의합니다. 이 변수는 같은 목적을 가진 구성 설정 `ssh.variant`를 재정의합니다.

`GIT_SSL_NO_VERIFY`

:   이 환경 변수를 임의의 값으로 설정하고 내보내면 HTTPS로 페치하거나 푸시할 때 SSL 인증서를 검증하지 않도록 Git에 지시합니다.

`GIT_ATTR_SOURCE`

:   gitattributes를 읽을 treeish를 설정합니다.

`GIT_ASKPASS`

:   이 환경 변수를 설정하면 (HTTP 또는 IMAP 인증 등을 위해) 비밀번호나 암호 구문을 얻어야 하는 Git 명령이 적절한 프롬프트를 명령줄 인수로 하여 이 프로그램을 호출하고 그 표준 출력에서 비밀번호를 읽습니다. [git-config(1)](git-config.md)의 `core.askPass` 옵션도 참고하세요.

`GIT_TERMINAL_PROMPT`

:   이 불리언 환경 변수를 거짓으로 설정하면 git은 터미널에서 입력을 요청하지 않습니다(예: HTTP 인증을 요청할 때).

`GIT_CONFIG_GLOBAL`
`GIT_CONFIG_SYSTEM`

:   전역 또는 시스템 수준 구성 파일 대신 주어진 파일에서 구성을 가져옵니다. `GIT_CONFIG_SYSTEM`이 설정되어 있으면 빌드 시점에 정의된 시스템 구성 파일(보통 `/etc/gitconfig`)을 읽지 않습니다. 마찬가지로 `GIT_CONFIG_GLOBAL`이 설정되어 있으면 `$HOME/.gitconfig`와 `$XDG_CONFIG_HOME/git/config`를 모두 읽지 않습니다. 해당 수준의 구성 파일을 읽지 않으려면 `/dev/null`로 설정할 수 있습니다.

`GIT_CONFIG_NOSYSTEM`

:   시스템 전체의 `$`(`prefix`)`/etc/gitconfig` 파일에서 설정을 읽는 것을 건너뛸지 여부입니다. 이 불리언 환경 변수를 `$HOME`, `$XDG_CONFIG_HOME`과 함께 사용하여 까다로운 스크립트를 위한 예측 가능한 환경을 만들 수 있습니다. 또는 충분한 권한이 있는 사람이 버그가 있는 `/etc/gitconfig` 파일을 고칠 때까지 참으로 설정하여 그 파일의 사용을 일시적으로 피할 수 있습니다.

`GIT_FLUSH`

:   이 불리언 환경 변수를 참으로 설정하면 *git blame*(증분 모드), *git rev-list*, *git log*, *git check-attr*, *git check-ignore* 같은 명령이 각 레코드를 내보낸 뒤 출력 스트림을 강제로 플러시합니다. 이 변수를 거짓으로 설정하면 이 명령들의 출력은 완전히 버퍼링된 I/O로 수행됩니다. 이 환경 변수를 설정하지 않으면 Git은 표준 출력이 파일로 리디렉션된 것으로 보이는지에 따라 버퍼링 방식이나 레코드 단위 플러시를 선택합니다.

`GIT_TRACE`

:   별칭 확장, 내장 명령 실행, 외부 명령 실행 등 일반적인 추적 메시지를 활성화합니다.

    이 변수를 "1", "2" 또는 "true"(대소문자를 구분하지 않음)로 설정하면 추적 메시지가 표준 오류로 출력됩니다.

    변수를 2보다 크고 10보다 작은 정수 값으로 설정하면 Git은 이 값을 열린 파일 디스크립터로 해석하고 추적 메시지를 그 파일 디스크립터에 쓰려고 합니다.

    또는 변수를 절대 경로(*/* 문자로 시작)로 설정하면 Git은 이를 파일 경로로 해석하고 추적 메시지를 그 파일에 덧붙이려고 합니다.

    변수를 설정 해제하거나 빈 값, "0" 또는 "false"(대소문자를 구분하지 않음)로 설정하면 추적 메시지가 비활성화됩니다.

`GIT_TRACE_FSMONITOR`

:   파일 시스템 모니터 확장에 대한 추적 메시지를 활성화합니다. 사용 가능한 추적 출력 옵션은 `GIT_TRACE`를 참고하세요.

`GIT_TRACE_PACK_ACCESS`

:   모든 팩에 대한 모든 접근의 추적 메시지를 활성화합니다. 접근할 때마다 팩 파일 이름과 팩 안의 오프셋이 기록됩니다. 팩과 관련된 일부 성능 문제를 해결하는 데 도움이 될 수 있습니다. 사용 가능한 추적 출력 옵션은 `GIT_TRACE`를 참고하세요.

`GIT_TRACE_PACKET`

:   주어진 프로그램으로 들어오거나 나가는 모든 패킷의 추적 메시지를 활성화합니다. 객체 협상이나 다른 프로토콜 문제를 디버그하는 데 도움이 될 수 있습니다. "PACK" 으로 시작하는 패킷에서 추적이 꺼집니다(단, 아래의 `GIT_TRACE_PACKFILE` 참고). 사용 가능한 추적 출력 옵션은 `GIT_TRACE`를 참고하세요.

`GIT_TRACE_PACKFILE`

:   주어진 프로그램이 보내거나 받는 팩 파일의 추적을 활성화합니다. 다른 추적 출력과 달리 이 추적은 있는 그대로 기록되며, 헤더도 없고 바이너리 데이터를 인용 처리하지도 않습니다. 터미널에 표시하거나 다른 추적 출력과 섞기보다는 파일로 보내는(예: `GIT_TRACE_PACKFILE=/tmp/my.pack`) 편이 거의 확실히 좋습니다.

    현재는 클론과 페치의 클라이언트 측에만 구현되어 있습니다.

`GIT_TRACE_PERFORMANCE`

:   각 Git 명령의 총 실행 시간 등 성능 관련 추적 메시지를 활성화합니다. 사용 가능한 추적 출력 옵션은 `GIT_TRACE`를 참고하세요.

`GIT_TRACE_REFS`

:   참조 데이터베이스에 대한 작업의 추적 메시지를 활성화합니다. 사용 가능한 추적 출력 옵션은 `GIT_TRACE`를 참고하세요.

`GIT_TRACE_SETUP`

:   Git이 설정 단계를 마친 뒤 .git, 작업 트리, 현재 작업 디렉터리를 출력하는 추적 메시지를 활성화합니다. 사용 가능한 추적 출력 옵션은 `GIT_TRACE`를 참고하세요.

`GIT_TRACE_SHALLOW`

:   얕은 저장소의 페치/클론을 디버그하는 데 도움이 되는 추적 메시지를 활성화합니다. 사용 가능한 추적 출력 옵션은 `GIT_TRACE`를 참고하세요.

`GIT_TRACE_CURL`

:   git 전송 프로토콜의 모든 수신 및 송신 데이터를 설명 정보까지 포함하여 curl 전체 추적 덤프로 출력하도록 활성화합니다. 명령줄에서 curl `--trace-ascii`를 실행하는 것과 비슷합니다. 사용 가능한 추적 출력 옵션은 `GIT_TRACE`를 참고하세요.

`GIT_TRACE_CURL_NO_DATA`

:   curl 추적이 활성화되어 있을 때(위의 `GIT_TRACE_CURL` 참고) 데이터를 덤프하지 않습니다(즉, 정보 줄과 헤더만 덤프합니다).

`GIT_TRACE2`

:   "trace2" 라이브러리의 더 자세한 추적 메시지를 활성화합니다. `GIT_TRACE2`의 출력은 사람이 읽기 쉬운 단순한 텍스트 기반 형식입니다.

    이 변수를 "1", "2" 또는 "true"(대소문자를 구분하지 않음)로 설정하면 추적 메시지가 표준 오류로 출력됩니다.

    변수를 2보다 크고 10보다 작은 정수 값으로 설정하면 Git은 이 값을 열린 파일 디스크립터로 해석하고 추적 메시지를 그 파일 디스크립터에 쓰려고 합니다.

    또는 변수를 절대 경로(*/* 문자로 시작)로 설정하면 Git은 이를 파일 경로로 해석하고 추적 메시지를 그 파일에 덧붙이려고 합니다. 경로가 이미 존재하고 디렉터리이면 추적 메시지는 그 디렉터리의 파일(프로세스당 하나)에 기록되며, 파일 이름은 SID의 마지막 구성 요소와 (파일 이름 충돌을 피하기 위한) 선택적 카운터로 정해집니다.

    또한 변수를 `af_unix:[<socket-type>:]<absolute-pathname>`으로 설정하면 Git은 그 경로를 Unix 도메인 소켓으로 열려고 합니다. 소켓 유형은 `stream` 또는 `dgram`일 수 있습니다.

    변수를 설정 해제하거나 빈 값, "0" 또는 "false"(대소문자를 구분하지 않음)로 설정하면 추적 메시지가 비활성화됩니다.

    전체 내용은 [Trace2 문서](https://github.com/git/git/blob/v2.98.0/Documentation/technical/api-trace2.adoc)를 참고하세요.

`GIT_TRACE2_EVENT`

:   이 설정은 기계가 해석하기에 적합한 JSON 기반 형식을 씁니다. 사용 가능한 추적 출력 옵션은 `GIT_TRACE2`를, 전체 내용은 [Trace2 문서](https://github.com/git/git/blob/v2.98.0/Documentation/technical/api-trace2.adoc)를 참고하세요.

`GIT_TRACE2_PERF`

:   `GIT_TRACE2`에서 제공하는 텍스트 기반 메시지에 더해, 이 설정은 중첩된 영역을 이해하기 위한 열 기반 형식을 씁니다. 사용 가능한 추적 출력 옵션은 `GIT_TRACE2`를, 전체 내용은 [Trace2 문서](https://github.com/git/git/blob/v2.98.0/Documentation/technical/api-trace2.adoc)를 참고하세요.

`GIT_TRACE_REDACT`

:   추적이 활성화되면 기본적으로 Git은 쿠키 값, "Authorization:" 헤더, "Proxy-Authorization:" 헤더, 팩 파일 URI를 가립니다. 이렇게 가리지 않게 하려면 이 불리언 환경 변수를 거짓으로 설정하세요.

`GIT_NO_REPLACE_OBJECTS`

:   이 환경 변수를 설정하고 내보내면 대체 참조를 무시하고 Git 객체를 대체하지 않도록 Git에 지시합니다.

`GIT_LITERAL_PATHSPECS`

:   이 불리언 환경 변수를 참으로 설정하면 Git은 모든 pathspec을 글로브 패턴이 아니라 문자 그대로 취급합니다. 예를 들어 `GIT_LITERAL_PATHSPECS=1 git log --` '\*`.c`' 를 실행하면 글로브 `*.c`와 일치하는 경로가 아니라 경로 `*.c`를 건드리는 커밋을 검색합니다. 리터럴 경로(예: 이전에 `git ls-tree`, `--raw` diff 출력 등에서 얻은 경로)를 Git에 전달하는 경우에 이 기능이 필요할 수 있습니다.

`GIT_GLOB_PATHSPECS`

:   이 불리언 환경 변수를 참으로 설정하면 Git은 모든 pathspec을 글로브 패턴으로 취급합니다(일명 "glob" 매직).

`GIT_NOGLOB_PATHSPECS`

:   이 불리언 환경 변수를 참으로 설정하면 Git은 모든 pathspec을 리터럴로 취급합니다(일명 "literal" 매직).

`GIT_ICASE_PATHSPECS`

:   이 불리언 환경 변수를 참으로 설정하면 Git은 모든 pathspec에서 대소문자를 구분하지 않습니다.

`GIT_NO_LAZY_FETCH`

:   이 불리언 환경 변수를 참으로 설정하면 누락된 객체를 필요할 때 프로미서 원격 저장소에서 지연 페치하지 않도록 Git에 지시합니다. 서버 측에서는 `uploadpack.lazyFetchTrusted` 구성 변수로 저장소별로 이를 제어할 수 있습니다. [git-upload-pack(1)](git-upload-pack.md)을 참고하세요.

`GIT_REFLOG_ACTION`

:   참조가 업데이트되면 참조의 이전 값과 새 값에 더해 참조가 업데이트된 이유(보통 참조를 업데이트한 고수준 명령의 이름)를 추적하기 위해 reflog 항목이 만들어집니다. 스크립트로 작성된 porcelain 명령은 최종 사용자가 최상위 명령으로 호출했을 때 `git-sh-setup`의 set_reflog_action 헬퍼 함수를 사용하여 자신의 이름을 이 변수에 설정하고, 그 이름이 reflog 본문에 기록되게 할 수 있습니다.

`GIT_REF_PARANOIA`

:   이 불리언 환경 변수를 거짓으로 설정하면 참조 목록을 순회할 때 깨졌거나 이름이 잘못된 참조를 무시합니다. 일반적으로 Git은 그런 참조도 포함하려고 하며, 이 때문에 일부 작업이 실패할 수 있습니다. 파괴적일 수 있는 작업(예: [git-prune(1)](git-prune.md))은 깨진 참조를 무시하는(그래서 그 참조가 가리키는 이력을 저장할 가치가 없다고 간주하는) 것보다 중단하는 편이 나으므로 보통은 이 동작이 바람직합니다. 기본값은 `1`입니다(즉, 문제를 감지하고 모든 작업을 중단하는 데 매우 조심스럽게 동작합니다). 보통은 이 값을 `0`으로 설정할 필요가 없지만, 손상된 저장소에서 데이터를 구해 내려 할 때 유용할 수 있습니다.

`GIT_COMMIT_GRAPH_PARANOIA`

:   commit-graph에서 커밋 객체를 로드할 때 Git은 객체 데이터베이스에 그 객체가 존재하는지 검사합니다. 이는 이미 삭제된 커밋에 대한 참조가 담긴 오래된 commit-graph로 인한 문제를 피하기 위한 것이지만, 성능 저하가 따릅니다.

    기본값은 "false" 이며, 이 경우 앞에서 설명한 동작이 비활성화됩니다. "true" 로 설정하면 존재 검사가 활성화되어, 성능을 희생하는 대신 commit-graph에서 오래된 커밋이 반환되는 일이 없습니다.

`GIT_ALLOW_PROTOCOL`

:   콜론으로 구분된 프로토콜 목록으로 설정하면, `protocol.allow`가 `never`로 설정되고 나열된 각 프로토콜의 `protocol.<name>.allow`가 `always`로 설정된 것처럼 동작합니다(기존 구성을 재정의합니다). 자세한 내용은 [git-config(1)](git-config.md)의 `protocol.allow` 설명을 참고하세요.

`GIT_PROTOCOL_FROM_USER`

:   페치/푸시/클론에 사용하는 프로토콜 중 `user` 상태로 구성된 것을 막으려면 이 불리언 환경 변수를 거짓으로 설정하세요. 신뢰할 수 없는 저장소에서 재귀적 서브모듈 초기화를 제한하거나, 신뢰할 수 없을 가능성이 있는 URL을 git 명령에 전달하는 프로그램에 유용합니다. 자세한 내용은 [git-config(1)](git-config.md)을 참고하세요.

`GIT_PROTOCOL`

:   내부 전용입니다. 통신 프로토콜의 핸드셰이크에 사용됩니다. 선택적 값이 있는 키 *&lt;key&gt;[=&lt;value&gt;]* 의 목록을 콜론 *:* 으로 구분하여 담습니다. 알 수 없는 키와 값이 있으면 무시해야 합니다.

    일부 전송 방식에서는 이 변수가 전달되도록 서버를 구성해야 할 수 있습니다. 로컬 저장소(즉, `file://` 또는 파일 시스템 경로)에 접근할 때와 `git://` 프로토콜을 통할 때는 자동으로 전파됩니다. git-over-http의 경우 대부분의 구성에서 자동으로 동작하지만, [git-http-backend(1)](git-http-backend.md)의 설명을 참고하세요. git-over-ssh의 경우 클라이언트가 이 변수를 전달할 수 있도록 ssh 서버를 구성해야 할 수 있습니다(예: OpenSSH에서 `AcceptEnv GIT_PROTOCOL` 사용).

    이 구성은 선택 사항입니다. 변수가 전파되지 않으면 클라이언트는 원래의 "v0" 프로토콜로 대체합니다(다만 일부 성능 개선이나 기능을 이용하지 못할 수 있습니다). 이 변수는 현재 클론과 페치에만 영향을 주며, 푸시에는 아직 사용되지 않습니다(앞으로 사용될 수 있습니다).

`GIT_OPTIONAL_LOCKS`

:   이 불리언 환경 변수를 거짓으로 설정하면 Git은 잠금이 필요한 선택적 하위 작업을 수행하지 않고 요청된 작업을 완료합니다. 예를 들어 `git status`가 부수 효과로 인덱스를 새로 고치는 것을 막습니다. 저장소의 다른 작업과 잠금 경합을 일으키고 싶지 않은, 백그라운드에서 실행되는 프로세스에 유용합니다. 기본값은 `1`입니다.

`GIT_REDIRECT_STDIN`
`GIT_REDIRECT_STDOUT`
`GIT_REDIRECT_STDERR`

:   Windows 전용: 표준 입력/출력/오류 핸들을 환경 변수로 지정한 경로로 리디렉션할 수 있게 합니다. 이는 `CreateProcess`() 로 표준 핸들을 전달하는 정석적인 방법을 쓸 수 없는 멀티스레드 애플리케이션에서 특히 유용합니다. 그 방법은 핸들을 상속 가능하도록 표시해야 하기 때문입니다(그 결과 생성된 **모든** 프로세스가 핸들을 상속하여 일반적인 Git 작업을 막을 수 있습니다). 주된 용도는 통신에 명명된 파이프(예: `\\.\pipe\my-git-stdin-123`)를 사용하는 것입니다.

    두 가지 특수 값이 지원됩니다. `off`는 해당 표준 핸들을 단순히 닫으며, `GIT_REDIRECT_STDERR`가 `2`&gt;&amp;1 이면 표준 오류가 표준 출력과 같은 핸들로 리디렉션됩니다.

`GIT_PRINT_SHA1_ELLIPSIS` (사용 중단)

:   `yes`로 설정하면 (축약된) SHA-1 값 뒤에 줄임표를 출력합니다. 분리된 HEAD의 표시([git-checkout(1)](git-checkout.md))와 원시 diff 출력([git-diff(1)](git-diff.md))에 영향을 줍니다. 언급한 경우에 줄임표를 출력하는 것은 더 이상 적절하지 않다고 보며, 이에 대한 지원은 가까운 미래에 (이 변수와 함께) 제거될 가능성이 큽니다.

`GIT_ADVICE`

:   `0`으로 설정하면 모든 조언 메시지를 비활성화합니다. 이 메시지는 사용자가 문제 상황에서 벗어나거나 새 기능을 활용하는 데 도움이 될 힌트를 제공하기 위한 것입니다. 사용자는 `advice.*` 구성 키로 개별 메시지를 비활성화할 수 있습니다. 이 메시지는 Git 프로세스를 실행하는 도구에 방해가 될 수 있으므로, 메시지를 비활성화할 수 있도록 이 변수가 제공됩니다. (`--no-advice` 전역 옵션도 사용할 수 있지만, 이전 Git 버전은 이 옵션을 이해하지 못하면 실패할 수 있습니다. 환경 변수는 이를 이해하지 못하는 Git 버전에서 무시됩니다.)

## 설명

다음 내용에 대한 더 자세한 설명은 [사용자 매뉴얼의 Git 개념 장](user-manual.md#git-concepts)과 [gitcore-tutorial(7)](gitcore-tutorial.md)에서 볼 수 있습니다.

Git 프로젝트는 보통 최상위에 ".git" 하위 디렉터리가 있는 작업 디렉터리로 이루어집니다. .git 디렉터리에는 무엇보다도 프로젝트의 전체 이력을 나타내는 압축된 객체 데이터베이스, 그 이력을 작업 트리의 현재 내용과 연결하는 "인덱스" 파일, 그리고 태그와 브랜치 헤드처럼 그 이력을 가리키는 이름 있는 포인터가 들어 있습니다.

객체 데이터베이스에는 세 가지 주요 유형의 객체가 있습니다. 파일 데이터를 담는 블롭, 블롭과 다른 트리를 가리켜 디렉터리 계층을 이루는 트리, 그리고 각각 하나의 트리와 몇 개의 부모 커밋을 참조하는 커밋입니다.

커밋은 다른 시스템에서 "체인지셋"이나 "버전"이라고 부르는 것과 같으며, 프로젝트 이력의 한 단계를 나타냅니다. 각 부모는 바로 앞 단계를 나타냅니다. 부모가 둘 이상인 커밋은 독립적인 개발 흐름의 병합을 나타냅니다.

모든 객체의 이름은 그 내용의 SHA-1 해시로 정해지며, 보통 40자리 16진수 문자열로 씁니다. 이런 이름은 전역적으로 고유합니다. 어떤 커밋에 서명하는 것만으로 그 커밋에 이르는 전체 이력을 보증할 수 있습니다. 이를 위해 네 번째 객체 유형인 태그가 제공됩니다.

객체는 처음 만들어질 때 개별 파일에 저장되지만, 효율성을 위해 나중에 "팩 파일"로 함께 압축될 수 있습니다.

참조(ref)라고 하는 이름 있는 포인터는 이력에서 관심 있는 지점을 표시합니다. 참조에는 객체의 SHA-1 이름이나 다른 참조의 이름이 들어 있을 수 있습니다(후자를 "심볼릭 참조"라고 합니다). 이름이 `refs/head/`로 시작하는 참조에는 개발 중인 브랜치의 가장 최근 커밋(즉, "헤드")의 SHA-1 이름이 들어 있습니다. 관심 있는 태그의 SHA-1 이름은 `refs/tags/` 아래에 저장됩니다. `HEAD`라는 심볼릭 참조에는 현재 체크아웃된 브랜치의 이름이 들어 있습니다.

인덱스 파일은 모든 경로의 목록과, 각 경로에 대한 블롭 객체 및 어트리뷰트 집합으로 초기화됩니다. 블롭 객체는 현재 브랜치의 헤드 시점의 파일 내용을 나타냅니다. 어트리뷰트(마지막 수정 시각, 크기 등)는 작업 트리의 해당 파일에서 가져옵니다. 이후 작업 트리의 변경 사항은 이 어트리뷰트를 비교하여 찾을 수 있습니다. 인덱스는 새 내용으로 업데이트할 수 있으며, 인덱스에 저장된 내용으로 새 커밋을 만들 수 있습니다.

인덱스는 주어진 경로 이름에 대해 여러 항목("스테이지"라고 함)을 저장할 수도 있습니다. 이 스테이지는 병합이 진행 중일 때 파일의 병합되지 않은 여러 버전을 보관하는 데 사용됩니다.

## 보안

Git의 보안 모델에 대한 더 폭넓은 설명은 [gitsecurityboundary(7)](gitsecurityboundary.md)를 참고하세요.

일부 구성 옵션과 훅 파일은 Git이 임의의 셸 명령을 실행하게 할 수 있습니다. 구성과 훅은 `git clone`으로 복사되지 않으므로, 신뢰할 수 없는 내용이 있는 원격 저장소를 클론하고 `git log` 등으로 살펴보는 것은 일반적으로 안전합니다.

그러나 `.git` 디렉터리 자체가 신뢰할 수 없는 출처에서 온 경우 그 `.git` 디렉터리(또는 이를 둘러싼 작업 트리)에서 Git 명령을 실행하는 것은 안전하지 않습니다. 그 구성과 훅에 있는 명령이 평소와 같은 방식으로 실행됩니다.

기본적으로 Git은 저장소의 소유자가 명령을 실행하는 사용자가 아니면 실행을 거부합니다. [git-config(1)](git-config.md)의 `safe.directory` 항목을 참고하세요. 이는 다중 사용자 환경에서 보호에 도움이 되지만, 자신이 소유한 신뢰할 수 없는 저장소를 얻게 될 수도 있다는 점에 유의하세요(예: 신뢰할 수 없는 출처의 zip 파일이나 tarball의 압축을 푸는 경우). 그런 경우에는 먼저 신뢰할 수 없는 저장소를 "정화"해야 합니다.

신뢰할 수 없는 `.git` 디렉터리가 있다면 먼저 `git clone --no-local`로 클론하여 깨끗한 사본을 얻어야 합니다. Git은 클론이나 페치의 서버 측을 처리하는 `upload-pack`이 실행할 옵션과 훅의 집합을 제한하지만, `upload-pack`에 대한 공격 표면이 넓으므로 어느 정도 위험이 따른다는 점에 주의하세요. 가장 안전한 방법은 권한이 없는 사용자로 저장소를 제공하는 것입니다([git-daemon(1)](git-daemon.md)이나 ssh를 통하거나, 사용자 ID를 바꾸는 다른 도구를 사용). [git-upload-pack(1)](git-upload-pack.md)의 `SECURITY` 절에 있는 설명을 참고하세요.

## 추가 문서

Git을 시작하려면 "설명" 절의 참고 문서를 보세요. 다음은 처음 사용하는 사람에게는 필요 이상으로 자세할 수 있습니다.

[사용자 매뉴얼의 Git 개념 장](user-manual.md#git-concepts)과 [gitcore-tutorial(7)](gitcore-tutorial.md)은 모두 Git의 기반 아키텍처를 소개합니다.

권장 워크플로의 개요는 [gitworkflows(7)](gitworkflows.md)를 참고하세요.

유용한 예제는 [howto](https://github.com/git/git/blob/v2.98.0/Documentation/howto-index.adoc) 문서도 참고하세요.

내부 구조는 [Git API 문서](https://github.com/git/git/blob/v2.98.0/Documentation/technical/api-index.adoc)에 설명되어 있습니다.

CVS에서 옮겨 오는 사용자는 [gitcvs-migration(7)](gitcvs-migration.md)도 읽어 보면 좋습니다.

## 작성자

Git은 Linus Torvalds가 시작했으며 현재 Junio C Hamano가 관리하고 있습니다. Git 메일링 리스트 &lt;[git@vger.kernel.org](mailto:git@vger.kernel.org)&gt; 에서 수많은 기여가 이루어졌습니다. <https://openhub.net/p/git/contributors/summary>에서 더 완전한 기여자 목록을 볼 수 있습니다.

git.git 자체의 클론이 있다면 [git-shortlog(1)](git-shortlog.md)와 [git-blame(1)](git-blame.md)의 출력으로 프로젝트의 특정 부분을 작성한 사람을 볼 수 있습니다.

## 버그 보고

버그는 개발과 유지 관리가 주로 이루어지는 Git 메일링 리스트 &lt;[git@vger.kernel.org](mailto:git@vger.kernel.org)&gt; 에 보고하세요. 메시지를 보내기 위해 리스트를 구독할 필요는 없습니다. 이전 버그 보고와 그 밖의 토론은 <https://lore.kernel.org/git>의 리스트 아카이브를 참고하세요.

보안과 관련된 문제는 Git 보안 메일링 리스트 &lt;[git-security@googlegroups.com](mailto:git-security@googlegroups.com)&gt; 에 비공개로 알려야 합니다.

## 함께 보기

[gittutorial(7)](gittutorial.md), [giteveryday(7)](giteveryday.md), [gitcvs-migration(7)](gitcvs-migration.md), [gitglossary(7)](gitglossary.md), [gitdatamodel(7)](gitdatamodel.md), [gitcore-tutorial(7)](gitcore-tutorial.md), [gitcli(7)](gitcli.md), [Git 사용자 매뉴얼](user-manual.md), [gitworkflows(7)](gitworkflows.md)

## GIT

[git(1)](#) 모음의 일부입니다.
