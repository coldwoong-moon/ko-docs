<!-- 원문: https://git-scm.com/docs/gitglossary | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitglossary(7)

## 이름

gitglossary - Git 용어집

## 설명

<a id="def_alternate_object_database"></a><a id="def_alternate_object_database"></a>대체 객체 데이터베이스(alternate object database)

:   alternates 메커니즘을 통해 [저장소](#def_repository)는 "alternate"라고 하는 다른 객체 데이터베이스에서 자신의 [객체 데이터베이스](#def_object_database) 일부를 상속할 수 있습니다.

베어 저장소(bare repository)

:   베어 저장소는 보통 `.git` 접미사가 붙은 적절한 이름의 [디렉터리](#def_directory)로, 리비전 관리 대상 파일의 로컬 체크아웃 사본이 전혀 없습니다. 즉, 보통은 숨겨진 `.git` 하위 디렉터리에 있을 모든 Git 관리 및 제어 파일이 대신 `repository.git` 디렉터리에 직접 있으며, 그 외의 파일은 존재하지도 체크아웃되어 있지도 않습니다. 공개 저장소를 게시하는 사람은 보통 베어 저장소를 제공합니다.

<a id="def_blob_object"></a><a id="def_blob_object"></a>블롭 객체(blob object)

:   유형이 없는 [객체](#def_object). 예: 파일의 내용.

<a id="def_branch"></a><a id="def_branch"></a>브랜치(branch)

:   "브랜치"는 하나의 개발 흐름입니다. 브랜치에서 가장 최근의 [커밋](#def_commit)을 그 브랜치의 끝(tip)이라고 합니다. 브랜치 끝은 브랜치 [헤드](#def_head)가 [참조](#def_ref)하며, 이 헤드는 브랜치에서 개발이 더 진행됨에 따라 앞으로 이동합니다. 하나의 Git [저장소](#def_repository)는 임의 개수의 브랜치를 추적할 수 있지만, [작업 트리](#def_working_tree)는 그중 하나("현재" 또는 "체크아웃된" 브랜치)에만 연결되며 [HEAD](#def_HEAD)는 그 브랜치를 가리킵니다.

cache

:   다음 용어의 옛말: [인덱스](#def_index).

<a id="def_chain"></a><a id="def_chain"></a>체인(chain)

:   객체의 목록으로, 목록의 각 [객체](#def_object)는 다음 객체에 대한 참조를 포함합니다(예를 들어 [커밋](#def_commit)의 다음 객체는 그 [부모](#def_parent) 중 하나일 수 있음).

<a id="def_changeset"></a><a id="def_changeset"></a>체인지셋(changeset)

:   "[커밋](#def_commit)"을 가리키는 BitKeeper/cvsps 용어입니다. Git은 변경 사항이 아니라 상태를 저장하므로 Git에서 "체인지셋"이라는 용어를 쓰는 것은 사실 맞지 않습니다.

<a id="def_checkout"></a><a id="def_checkout"></a>체크아웃(checkout)

:   [작업 트리](#def_working_tree)의 전체 또는 일부를 [객체 데이터베이스](#def_object_database)의 [트리 객체](#def_tree_object)나 [블롭](#def_blob_object)으로 업데이트하고, 작업 트리 전체가 새 [브랜치](#def_branch)를 가리키게 된 경우 [인덱스](#def_index)와 [HEAD](#def_HEAD)를 업데이트하는 작업입니다.

체리픽(cherry-picking)

:   [SCM](#def_SCM) 용어에서 "체리픽"은 일련의 변경 사항(보통 커밋)에서 일부를 골라 다른 코드베이스 위에 새로운 일련의 변경 사항으로 기록하는 것을 뜻합니다. Git에서는 "git cherry-pick" 명령으로 이 작업을 수행하여, 기존 [커밋](#def_commit)이 도입한 변경 사항을 추출하고 이를 현재 [브랜치](#def_branch) 끝을 기반으로 새 커밋으로 기록합니다.

clean

:   [작업 트리](#def_working_tree)가 현재 [헤드](#def_head)가 참조하는 [리비전](#def_revision)과 일치하면 깨끗한 상태입니다. "[더티](#def_dirty)"도 참고하세요.

<a id="def_commit"></a><a id="def_commit"></a>커밋(commit)

:   명사: Git 기록의 한 지점입니다. 프로젝트의 전체 기록은 서로 연관된 커밋의 집합으로 표현됩니다. Git에서는 다른 리비전 관리 시스템이 "리비전"이나 "버전"이라는 단어를 쓰는 자리에 "커밋"이라는 단어를 자주 씁니다. [커밋 객체](#def_commit_object)의 줄임말로도 쓰입니다.

    동사: [인덱스](#def_index)의 현재 상태를 나타내는 새 커밋을 만들고 [HEAD](#def_HEAD)가 새 커밋을 가리키도록 전진시켜, 프로젝트 상태의 새 스냅샷을 Git 기록에 저장하는 작업입니다.

<a id="def_commit_graph_general"></a><a id="def_commit_graph_general"></a>커밋 그래프(commit graph)의 개념, 표현, 사용

:   객체 데이터베이스의 커밋들이 이루는 [DAG](#def_DAG) 구조의 동의어로, 이 커밋들은 연결된 커밋의 [체인](#def_chain)을 통해 브랜치 끝에서 [참조](#def_ref)됩니다. 이 구조가 결정적인 커밋 그래프입니다. 이 그래프는 다른 방식으로도 표현할 수 있습니다. 예: ["commit-graph" 파일](#def_commit_graph_file).

<a id="def_commit_graph_file"></a><a id="def_commit_graph_file"></a>commit-graph 파일

:   "commit-graph"(보통 하이픈을 붙임) 파일은 [커밋 그래프](#def_commit_graph_general)의 보조 표현으로, 커밋 그래프 순회를 빠르게 합니다. "commit-graph" 파일은 .git/objects/info 디렉터리나 대체 객체 데이터베이스의 info 디렉터리에 저장됩니다.

<a id="def_commit_object"></a><a id="def_commit_object"></a>커밋 객체(commit object)

:   특정 [리비전](#def_revision)에 관한 정보를 담은 [객체](#def_object)입니다. [부모](#def_parent), 커미터, 작성자, 날짜, 그리고 저장된 리비전의 최상위 [디렉터리](#def_directory)에 해당하는 [트리 객체](#def_tree_object) 등의 정보가 들어 있습니다.

<a id="def_commit-ish"></a><a id="def_commit-ish"></a>commit-ish (committish라고도 함)

:   [커밋 객체](#def_commit_object)이거나, 재귀적으로 [역참조](#def_dereference)하여 커밋 객체에 이를 수 있는 [객체](#def_object)입니다. 다음은 모두 commit-ish입니다. 커밋 객체, 커밋 객체를 가리키는 [태그 객체](#def_tag_object), 커밋 객체를 가리키는 태그 객체를 가리키는 태그 객체 등.

<a id="def_core_git"></a><a id="def_core_git"></a>코어 Git(core Git)

:   Git의 기본 데이터 구조와 유틸리티입니다. 제한된 소스 코드 관리 도구만 노출합니다.

<a id="def_DAG"></a><a id="def_DAG"></a>DAG

:   방향성 비순환 그래프(Directed acyclic graph)입니다. [커밋 객체](#def_commit_object)는 부모가 있고(방향성), 커밋 객체의 그래프에는 순환이 없으므로(같은 [객체](#def_object)에서 시작하고 끝나는 [체인](#def_chain)이 없음) 방향성 비순환 그래프를 이룹니다.

댕글링 객체(dangling object)

:   다른 도달 불가능한 객체에서조차 [도달 가능](#def_reachable)하지 않은 [도달 불가능한 객체](#def_unreachable_object)입니다. 댕글링 객체는 [저장소](#def_repository)의 어떤 참조나 [객체](#def_object)에서도 참조되지 않습니다.

<a id="def_dereference"></a><a id="def_dereference"></a>역참조(dereference)

:   [심볼릭 참조](#def_symref)의 경우: 심볼릭 참조가 가리키는 [참조](#def_ref)에 접근하는 작업입니다. 재귀적 역참조는 심볼릭이 아닌 참조가 나올 때까지 결과 참조에 앞의 과정을 반복하는 것입니다.

    [태그 객체](#def_tag_object)의 경우: 태그가 가리키는 [객체](#def_object)에 접근하는 작업입니다. 태그의 재귀적 역참조는 결과가 지정된 [객체 유형](#def_object_type)(해당하는 경우)이나 "태그"가 아닌 임의의 객체 유형이 될 때까지 결과 객체에 이 작업을 반복하는 것입니다. 태그의 맥락에서 "재귀적 역참조"의 동의어는 "[peel](#def_peel)"입니다.

    [커밋 객체](#def_commit_object)의 경우: 커밋의 트리 객체에 접근하는 작업입니다. 커밋은 재귀적으로 역참조할 수 없습니다.

    달리 명시하지 않는 한, Git 명령이나 프로토콜의 맥락에서 사용하는 "역참조"는 암묵적으로 재귀적입니다.

<a id="def_detached_HEAD"></a><a id="def_detached_HEAD"></a>분리된 HEAD(detached HEAD)

:   보통 [HEAD](#def_HEAD)는 [브랜치](#def_branch) 이름을 저장하며, HEAD가 나타내는 기록에 작용하는 명령은 HEAD가 가리키는 브랜치의 끝에 이르는 기록에 작용합니다. 그러나 Git에서는 특정 브랜치의 끝이 아닐 수도 있는 임의의 [커밋](#def_commit)을 [체크아웃](#def_checkout)할 수도 있습니다. 이런 상태의 HEAD를 "분리된" HEAD라고 합니다.

    현재 브랜치의 기록에 작용하는 명령(예: 그 위에 새 기록을 쌓는 `git commit`)은 HEAD가 분리된 동안에도 동작합니다. 이런 명령은 어떤 브랜치에도 영향을 주지 않고 업데이트된 기록의 끝을 가리키도록 HEAD를 업데이트합니다. 현재 브랜치*에 관한* 정보를 업데이트하거나 조회하는 명령(예: 현재 브랜치가 어떤 원격 추적 브랜치와 통합되는지 설정하는 `git branch --set-upstream-to`)은 당연히 동작하지 않습니다. 이 상태에서는 조회할 (실제) 현재 브랜치가 없기 때문입니다.

<a id="def_directory"></a><a id="def_directory"></a>디렉터리(directory)

:   "ls"로 얻는 목록 :-)

<a id="def_dirty"></a><a id="def_dirty"></a>더티(dirty)

:   현재 [브랜치](#def_branch)에 [커밋](#def_commit)되지 않은 수정 사항이 있는 [작업 트리](#def_working_tree)를 "더티"하다고 합니다.

이블 병합(evil merge)

:   이블 병합은 어느 [부모](#def_parent)에도 없는 변경 사항을 도입하는 [병합](#def_merge)입니다.

<a id="def_fast_forward"></a><a id="def_fast_forward"></a>fast-forward

:   fast-forward는 특별한 유형의 [병합](#def_merge)으로, 어떤 [리비전](#def_revision)을 가진 상태에서 그 자손인 다른 [브랜치](#def_branch)의 변경 사항을 "병합"하는 경우입니다. 이런 경우에는 새 [병합](#def_merge) [커밋](#def_commit)을 만들지 않고, 병합하는 브랜치와 같은 리비전을 가리키도록 자신의 브랜치를 업데이트하기만 합니다. 이는 원격 [저장소](#def_repository)의 [원격 추적 브랜치](#def_remote_tracking_branch)에서 자주 일어납니다.

<a id="def_fetch"></a><a id="def_fetch"></a>페치(fetch)

:   [브랜치](#def_branch)를 페치한다는 것은 원격 [저장소](#def_repository)에서 브랜치의 [헤드 참조](#def_head_ref)를 가져오고, 로컬 [객체 데이터베이스](#def_object_database)에 어떤 객체가 없는지 알아내어 그 객체도 가져오는 것을 뜻합니다. [git-fetch(1)](git-fetch.md)도 참고하세요.

파일 시스템(file system)

:   Linus Torvalds는 원래 Git을 사용자 공간 파일 시스템, 즉 파일과 디렉터리를 담는 기반 구조로 설계했습니다. 이것이 Git의 효율성과 속도를 보장했습니다.

Git 아카이브(Git archive)

:   [저장소](#def_repository)의 동의어(arch 사용자를 위한 용어).

gitfile

:   작업 트리의 루트에 있는 일반 파일 `.git`으로, 실제 저장소인 디렉터리를 가리킵니다. 올바른 사용법은 [git-worktree(1)](git-worktree.md)이나 [git-submodule(1)](git-submodule.md)을 참고하세요. 구문은 [gitrepository-layout(5)](gitrepository-layout.md)을 참고하세요.

그래프트(grafts)

:   그래프트는 커밋에 가짜 조상 정보를 기록하여, 그렇지 않았다면 서로 다른 두 개발 흐름을 하나로 이을 수 있게 합니다. 이렇게 하면 [커밋](#def_commit)의 [부모](#def_parent) 집합이 커밋이 만들어질 때 기록된 것과 다른 것처럼 Git이 여기게 할 수 있습니다. `.git/info/grafts` 파일로 구성합니다.

    그래프트 메커니즘은 오래된 방식이며 저장소 간에 객체를 전송할 때 문제를 일으킬 수 있습니다. 같은 일을 하는 더 유연하고 견고한 시스템은 [git-replace(1)](git-replace.md)을 참고하세요.

해시(hash)

:   Git의 맥락에서는 [객체 이름](#def_object_name)의 동의어입니다.

<a id="def_head"></a><a id="def_head"></a>헤드(head)

:   [브랜치](#def_branch) 끝에 있는 [커밋](#def_commit)에 대한 [이름 있는 참조](#def_ref)입니다. 헤드는 팩된 참조(packed refs)를 사용하는 경우를 제외하고 `$GIT_DIR/refs/heads/` 디렉터리의 파일에 저장됩니다. ([git-pack-refs(1)](git-pack-refs.md) 참고.)

<a id="def_HEAD"></a><a id="def_HEAD"></a>HEAD

:   현재 [브랜치](#def_branch)입니다. 더 자세히 말하면, [작업 트리](#def_working_tree)는 보통 HEAD가 참조하는 트리의 상태에서 파생됩니다. HEAD는 저장소에 있는 [헤드](#def_head) 중 하나에 대한 참조입니다. 다만 [분리된 HEAD](#def_detached_HEAD)를 사용하는 경우에는 임의의 커밋을 직접 참조합니다.

<a id="def_head_ref"></a><a id="def_head_ref"></a>헤드 참조(head ref)

:   [헤드](#def_head)의 동의어입니다.

훅(hook)

:   여러 Git 명령이 정상적으로 실행되는 동안, 개발자가 기능이나 검사를 추가할 수 있게 해 주는 선택적 스크립트가 호출됩니다. 보통 훅은 명령을 사전에 검증하여 필요하면 중단할 수 있게 하고, 작업이 끝난 뒤 사후 알림을 보낼 수 있게 합니다. 훅 스크립트는 `$GIT_DIR/hooks/` 디렉터리에 있으며, 파일 이름에서 `.sample` 접미사를 제거하기만 하면 활성화됩니다. 이전 버전의 Git에서는 실행 가능하게 만들어야 했습니다.

<a id="def_index"></a><a id="def_index"></a>인덱스(index)

:   stat 정보가 있는 파일의 모음으로, 그 내용은 객체로 저장됩니다. 인덱스는 [작업 트리](#def_working_tree)의 저장된 버전입니다. 사실 인덱스에는 작업 트리의 두 번째, 심지어 세 번째 버전도 들어 있을 수 있으며, 이는 [병합](#def_merge)할 때 사용합니다. 자세한 내용은 [gitdatamodel(7)](gitdatamodel.md)의 "THE INDEX"를 참고하세요.

<a id="def_index_entry"></a><a id="def_index_entry"></a>인덱스 항목(index entry)

:   [인덱스](#def_index)에 저장된, 특정 파일에 관한 정보입니다. [병합](#def_merge)이 시작되었지만 아직 끝나지 않은 경우(즉, 인덱스에 그 파일의 여러 버전이 있는 경우) 인덱스 항목은 병합되지 않은(unmerged) 상태일 수 있습니다.

master

:   기본 개발 [브랜치](#def_branch)입니다. Git [저장소](#def_repository)를 만들 때마다 "master"라는 이름의 브랜치가 만들어지고 활성 브랜치가 됩니다. 대부분의 경우 여기에 로컬 개발 내용이 들어 있지만, 이는 순전히 관례이며 필수는 아닙니다.

<a id="def_merge"></a><a id="def_merge"></a>병합(merge)

:   동사: 다른 [브랜치](#def_branch)(외부 [저장소](#def_repository)의 브랜치일 수도 있음)의 내용을 현재 브랜치로 가져오는 것입니다. 병합할 브랜치가 다른 저장소에 있는 경우, 먼저 원격 브랜치를 [페치](#def_fetch)한 다음 그 결과를 현재 브랜치에 병합합니다. 이렇게 페치와 병합 작업을 조합한 것을 [풀](#def_pull)이라고 합니다. 병합은 브랜치가 갈라진 이후의 변경 사항을 식별한 다음 그 변경 사항을 모두 함께 적용하는 자동 과정으로 수행됩니다. 변경 사항이 충돌하는 경우에는 병합을 완료하기 위해 수동 개입이 필요할 수 있습니다.

    명사: [fast-forward](#def_fast_forward)가 아닌 한, 병합에 성공하면 병합 결과를 나타내고 병합된 [브랜치](#def_branch)의 끝들을 [부모](#def_parent)로 갖는 새 [커밋](#def_commit)이 만들어집니다. 이 커밋을 "병합 커밋" 또는 때로는 그냥 "병합"이라고 합니다.

<a id="def_object"></a><a id="def_object"></a>객체(object)

:   Git의 저장 단위입니다. 객체는 그 내용의 [SHA-1](#def_SHA1)로 고유하게 식별됩니다. 따라서 객체는 변경할 수 없습니다. 자세한 내용은 [gitdatamodel(7)](gitdatamodel.md)의 "OBJECTS"를 참고하세요.

<a id="def_object_database"></a><a id="def_object_database"></a>객체 데이터베이스(object database)

:   "객체"의 집합을 저장하며, 개별 [객체](#def_object)는 [객체 이름](#def_object_name)으로 식별됩니다. 객체는 보통 `$GIT_DIR/objects/`에 있습니다.

객체 식별자(object identifier), 객체 ID(object ID), oid

:   [객체 이름](#def_object_name)의 동의어입니다.

<a id="def_object_name"></a><a id="def_object_name"></a>객체 이름(object name)

:   [객체](#def_object)의 고유 식별자입니다. 객체 이름은 보통 40자 길이의 16진수 문자열로 표현됩니다. 일상적으로는 [SHA-1](#def_SHA1)이라고도 합니다.

<a id="def_object_type"></a><a id="def_object_type"></a>객체 유형(object type)

:   [객체](#def_object)의 유형을 나타내는 식별자 "[커밋](#def_commit_object)", "[트리](#def_tree_object)", "[태그](#def_tag_object)", "[블롭](#def_blob_object)" 중 하나입니다.

옥토퍼스(octopus)

:   셋 이상의 [브랜치](#def_branch)를 [병합](#def_merge)하는 것입니다.

<a id="def_orphan"></a><a id="def_orphan"></a>고아(orphan)

:   아직 존재하지 않는 [브랜치](#def_branch)(즉, [태어나지 않은](#def_unborn) 브랜치)로 이동하는 행위입니다. 이런 작업 후에 처음 만드는 커밋은 부모가 없는 커밋이 되어 새 기록을 시작합니다.

origin

:   기본 업스트림 [저장소](#def_repository)입니다. 대부분의 프로젝트에는 추적하는 업스트림 프로젝트가 하나 이상 있습니다. 기본적으로 *origin*을 그 용도로 사용합니다. 새 업스트림 업데이트는 origin/name-of-upstream-branch라는 이름의 [원격 추적 브랜치](#def_remote_tracking_branch)로 페치되며, `git branch -r`로 볼 수 있습니다.

오버레이(overlay)

:   *cp -R*이 대상 디렉터리의 내용을 업데이트하는 방식과 비슷하게, 작업 디렉터리에 파일을 업데이트하고 추가하기만 하고 삭제하지는 않습니다. 이는 [인덱스](#def_index)나 [tree-ish](#def_tree-ish)에서 파일을 체크아웃할 때 [체크아웃](#def_checkout)의 기본 모드입니다. 반대로 no-overlay 모드는 *rsync --delete*와 비슷하게, 원본에 없는 추적 파일도 삭제합니다.

<a id="def_pack"></a><a id="def_pack"></a>팩(pack)

:   하나의 파일로 압축한 객체의 집합입니다(공간을 절약하거나 효율적으로 전송하기 위함).

팩 인덱스(pack index)

:   [팩](#def_pack)에 있는 객체의 식별자와 기타 정보의 목록으로, 팩의 내용에 효율적으로 접근하는 데 도움을 줍니다.

pathspec

:   Git 명령에서 경로를 제한하는 데 사용하는 패턴입니다.

    Pathspec은 "git ls-files", "git ls-tree", "git add", "git grep", "git diff", "git checkout" 및 그 밖의 많은 명령의 명령줄에서 작업 범위를 트리나 작업 트리의 일부로 제한하는 데 사용합니다. 경로가 현재 디렉터리를 기준으로 하는지 최상위 디렉터리를 기준으로 하는지는 각 명령의 문서를 참고하세요. pathspec 구문은 다음과 같습니다.

    - 모든 경로는 자기 자신과 일치합니다.
    - 마지막 슬래시까지의 pathspec은 디렉터리 접두사를 나타냅니다. 그 pathspec의 범위는 해당 하위 트리로 제한됩니다.
    - pathspec의 나머지는 경로 이름의 나머지에 대한 패턴입니다. 디렉터리 접두사를 기준으로 한 상대 경로를 fnmatch(3)를 사용하여 그 패턴과 비교합니다. 특히 *\** 와 *?*는 디렉터리 구분자와 일치할 *수 있습니다*.

    예를 들어 Documentation/\*.jpg는 Documentation/chapter_1/figure_1.jpg를 포함하여 Documentation 하위 트리의 모든 .jpg 파일과 일치합니다.

    콜론 `:`으로 시작하는 pathspec에는 특별한 의미가 있습니다. 짧은 형식에서는 맨 앞의 콜론 `:` 뒤에 0개 이상의 "매직 시그니처" 문자가 오고(선택적으로 또 다른 콜론 `:`으로 끝남), 나머지는 경로와 비교할 패턴입니다. "매직 시그니처"는 영숫자도, glob 문자도, 정규식 특수 문자도, 콜론도 아닌 ASCII 기호로 이루어집니다. 패턴이 "매직 시그니처" 기호 집합에 속하지 않고 콜론도 아닌 문자로 시작하면 "매직 시그니처"를 끝내는 선택적 콜론을 생략할 수 있습니다.

    긴 형식에서는 맨 앞의 콜론 `:` 뒤에 여는 괄호 (, 쉼표로 구분한 0개 이상의 "매직 단어" 목록, 닫는 괄호 )가 오고, 나머지는 경로와 비교할 패턴입니다.

    콜론만 있는 pathspec은 "pathspec이 없음"을 뜻합니다. 이 형식은 다른 pathspec과 함께 사용하면 안 됩니다.

    top

    :   매직 단어 `top`(매직 시그니처: `/`)은 하위 디렉터리 안에서 명령을 실행하는 경우에도 패턴이 작업 트리의 루트부터 일치하게 합니다.

    literal

    :   패턴의 `*`나 ? 같은 와일드카드를 리터럴 문자로 취급합니다.

    icase

    :   대소문자를 구분하지 않고 일치시킵니다.

    glob

    :   Git은 패턴을 FNM_PATHNAME 플래그를 사용하는 fnmatch(3)로 처리하기에 적합한 셸 glob으로 취급합니다. 즉, 패턴의 와일드카드는 경로 이름의 /와 일치하지 않습니다. 예를 들어 "Documentation/\*.html"은 "Documentation/git.html"과 일치하지만 "Documentation/ppc/ppc.html"이나 "tools/perf/Documentation/perf.html"과는 일치하지 않습니다.

        전체 경로 이름과 비교하는 패턴에서 연속된 두 별표("`**`")는 특별한 의미를 가질 수 있습니다.

        - 맨 앞의 "`**`" 뒤에 슬래시가 오면 모든 디렉터리에서 일치함을 뜻합니다. 예를 들어 "`**/foo`"는 어디에 있든 파일이나 디렉터리 "`foo`"와 일치합니다. "`**/foo/bar`"는 디렉터리 "`foo`" 바로 아래에 있는 파일이나 디렉터리 "`bar`"와 어디서든 일치합니다.
        - 맨 뒤의 "`/**`"는 그 안의 모든 것과 일치합니다. 예를 들어 "`abc/**`"는 `.gitignore` 파일의 위치를 기준으로 디렉터리 "abc" 안의 모든 파일과 깊이 제한 없이 일치합니다.
        - 슬래시 뒤에 연속된 두 별표가 오고 다시 슬래시가 오면 0개 이상의 디렉터리와 일치합니다. 예를 들어 "`a/**/b`"는 "`a/b`", "`a/x/b`", "`a/x/y/b`" 등과 일치합니다.
        - 그 밖의 연속된 별표는 유효하지 않은 것으로 간주합니다.

        glob 매직은 literal 매직과 함께 사용할 수 없습니다.

    attr

    :   `attr:` 뒤에는 공백으로 구분한 "어트리뷰트 요구 사항" 목록이 오며, 경로가 일치하는 것으로 간주되려면 이를 모두 충족해야 합니다. 이는 매직이 아닌 일반적인 pathspec 패턴 비교에 추가로 적용됩니다. [gitattributes(5)](gitattributes.md)를 참고하세요.

        경로에 대한 각 어트리뷰트 요구 사항은 다음 형식 중 하나입니다.

        - "`ATTR`"은 어트리뷰트 `ATTR`이 설정되어 있을 것을 요구합니다.
        - "`-ATTR`"은 어트리뷰트 `ATTR`이 해제되어 있을 것을 요구합니다.
        - "`ATTR=VALUE`"는 어트리뷰트 `ATTR`이 문자열 `VALUE`로 설정되어 있을 것을 요구합니다.
        - "!ATTR"은 어트리뷰트 `ATTR`이 지정되지 않은 상태일 것을 요구합니다.

        트리 객체와 비교할 때도 어트리뷰트는 주어진 트리 객체가 아니라 작업 트리에서 가져옵니다.

    exclude

    :   경로가 exclude가 아닌 pathspec 중 하나와 일치하면, 그 경로를 모든 exclude pathspec(매직 시그니처: ! 또는 그 동의어 `^`)과 비교합니다. 일치하면 그 경로는 무시됩니다. exclude가 아닌 pathspec이 없으면, pathspec 없이 호출한 것과 같은 결과 집합에 제외를 적용합니다.

<a id="def_parent"></a><a id="def_parent"></a>부모(parent)

:   [커밋 객체](#def_commit_object)는 개발 흐름에서 논리적 선행 커밋, 즉 부모의 목록(비어 있을 수 있음)을 포함합니다.

<a id="def_peel"></a><a id="def_peel"></a>peel

:   [태그 객체](#def_tag_object)를 재귀적으로 [역참조](#def_dereference)하는 작업입니다.

<a id="def_pickaxe"></a><a id="def_pickaxe"></a>pickaxe

:   [pickaxe](#def_pickaxe)라는 용어는 주어진 텍스트 문자열을 추가하거나 삭제하는 변경 사항을 선택하는 데 도움이 되는 diffcore 루틴의 옵션을 가리킵니다. `--pickaxe-all` 옵션과 함께 사용하면 예를 들어 특정 텍스트 줄을 도입하거나 제거한 전체 [체인지셋](#def_changeset)을 볼 수 있습니다. [git-diff(1)](git-diff.md)를 참고하세요.

<a id="def_plumbing"></a><a id="def_plumbing"></a>저수준 명령(plumbing)

:   [코어 Git](#def_core_git)의 재미있는 별칭입니다.

<a id="def_porcelain"></a><a id="def_porcelain"></a>사용자용 명령(porcelain)

:   [코어 Git](#def_core_git)에 의존하면서 코어 Git에 대한 고수준 접근을 제공하는 프로그램과 프로그램 모음의 재미있는 별칭입니다. 사용자용 명령은 [저수준 명령](#def_plumbing)보다 [SCM](#def_SCM) 인터페이스에 더 가까운 모습을 노출합니다.

<a id="def_per_worktree_ref"></a><a id="def_per_worktree_ref"></a>워크트리별 참조(per-worktree ref)

:   모든 워크트리가 공유하지 않고 특정 [워크트리](#def_worktree)에 고유한 [참조](#def_ref)입니다. [HEAD](#def_HEAD)와 `ORIG_HEAD` 같은 모든 [루트 참조](#def_root_ref)는 워크트리별 참조이며, 다음 접두사가 붙은 참조도 마찬가지입니다.

    - `refs/bisect/`
    - `refs/rewritten/`
    - `refs/worktree/`

    이 목록은 앞으로 확장되지 않습니다. 새로운 워크트리별 참조는 `refs/worktree/` 아래에 생성됩니다.

    [의사 참조](#def_pseudoref)는 참조가 아니지만 역시 각 워크트리에 고유합니다.

    다른 워크트리의 워크트리별 참조에 접근하는 방법은 [git-worktree(1)](git-worktree.md)의 "REFS"를 참고하세요.

<a id="def_pseudoref"></a><a id="def_pseudoref"></a>의사 참조(pseudoref)

:   [참조](#def_ref)처럼 [객체](#def_object)를 가리키는 데 사용할 수 있지만 추가적인 의미를 갖는 이름입니다. 둘 이상의 객체 ID를 기록할 수 있고 추가 메타데이터를 담을 수 있습니다. 따라서 의사 참조는 참조 백엔드가 저장하거나 처리하지 않습니다.

    의사 참조는 [git-log(1)](git-log.md)이나 [git-diff(1)](git-diff.md) 같은 명령에 전달할 수 있지만, [git-update-ref(1)](git-update-ref.md)로 쓰거나 [git-for-each-ref(1)](git-for-each-ref.md)로 나열할 수는 없습니다. 의사 참조에 둘 이상의 객체 ID가 들어 있을 때 이를 객체를 가리키는 데 사용하면 첫 번째 객체 ID가 됩니다.

    Git은 다음 의사 참조를 알고 있습니다.

    - `FETCH_HEAD`는 [git-fetch(1)](git-fetch.md)나 [git-pull(1)](git-pull.md)이 페치한 객체를 기록하기 위해 씁니다. 각 객체에는 페치해 온 참조와 저장소, 그리고 풀할 때 병합할지 여부가 주석으로 붙습니다.
    - `MERGE_HEAD`는 [git-merge(1)](git-merge.md)나 [git-pull(1)](git-pull.md)이 병합이 진행되는 동안 병합 중인 커밋을 기록하기 위해 씁니다.

<a id="def_pull"></a><a id="def_pull"></a>풀(pull)

:   [브랜치](#def_branch)를 풀한다는 것은 브랜치를 [페치](#def_fetch)하고 [병합](#def_merge)하는 것을 뜻합니다. [git-pull(1)](git-pull.md)도 참고하세요.

<a id="def_push"></a><a id="def_push"></a>푸시(push)

:   [브랜치](#def_branch)를 푸시한다는 것은 원격 [저장소](#def_repository)에서 브랜치의 [헤드 참조](#def_head_ref)를 가져와 그것이 브랜치의 로컬 헤드 참조의 조상인지 알아낸 다음, 그런 경우 로컬 헤드 참조에서 [도달 가능](#def_reachable)하고 원격 저장소에 없는 모든 객체를 원격 [객체 데이터베이스](#def_object_database)에 넣고 원격 헤드 참조를 업데이트하는 것을 뜻합니다. 원격 [헤드](#def_head)가 로컬 헤드의 조상이 아니면 푸시는 실패합니다.

<a id="def_reachable"></a><a id="def_reachable"></a>도달 가능한(reachable)

:   주어진 [커밋](#def_commit)의 모든 조상은 그 커밋에서 "도달 가능"하다고 합니다. 더 일반적으로는, [태그](#def_tag)에서 태그가 가리키는 대상으로, [커밋](#def_commit_object)에서 부모나 트리로, [트리](#def_tree_object)에서 그 안에 있는 트리나 [블롭](#def_blob_object)으로 따라가는 [체인](#def_chain)을 통해 한 [객체](#def_object)에서 다른 객체에 이를 수 있으면 후자는 전자에서 도달 가능합니다.

도달 가능성 비트맵(reachability bitmaps)

:   도달 가능성 비트맵은 객체 검색 속도를 높이기 위해 팩 파일이나 다중 팩 인덱스(MIDX)에 있는 선택된 커밋 집합의 [도달 가능성](#def_reachable)에 관한 정보를 저장합니다. 비트맵은 ".bitmap" 파일에 저장됩니다. 저장소에서 사용 중인 비트맵 파일은 최대 하나일 수 있습니다. 비트맵 파일은 하나의 팩에 속하거나, 저장소의 다중 팩 인덱스(있는 경우)에 속할 수 있습니다.

rebase

:   [브랜치](#def_branch)의 일련의 변경 사항을 다른 기반(base)에 다시 적용하고, 그 브랜치의 [헤드](#def_head)를 결과로 재설정하는 것입니다.

<a id="def_ref"></a><a id="def_ref"></a>참조(ref)

:   [객체 이름](#def_object_name)이나 다른 참조를 가리키는 이름입니다(후자를 [심볼릭 참조](#def_symref)라고 함). 편의를 위해 Git 명령의 인수로 사용할 때 참조를 줄여 쓸 수 있는 경우도 있습니다. 자세한 내용은 [gitrevisions(7)](gitrevisions.md)을 참고하세요. 참조는 [저장소](#def_repository)에 저장됩니다.

    참조 네임스페이스는 계층적입니다. 참조 이름은 `refs/`로 시작하거나 계층의 루트에 있어야 하며, 후자의 경우 [루트 참조](#def_root_ref)의 이름 규칙을 따라야 합니다.

    서로 다른 하위 계층은 서로 다른 용도로 사용됩니다. 예를 들어 로컬 브랜치는 `refs/heads/` 아래에, 원격 추적 브랜치는 `refs/remotes/` 아래에, 태그는 `refs/tags/` 아래에 저장됩니다.

    [gitdatamodel(7)](gitdatamodel.md)의 "REFERENCES"도 참고하세요.

reflog

:   reflog는 참조의 로컬 "기록"을 보여 줍니다. 다시 말해, *이* 저장소에서 끝에서 세 번째 리비전이 무엇이었는지, 어제 오후 9시 14분에 *이* 저장소의 현재 상태가 무엇이었는지 알려 줄 수 있습니다.

    형식에 대한 짧은 설명은 [gitdatamodel(7)](gitdatamodel.md)의 "REFLOGS"를 참고하세요. 자세한 내용은 [git-reflog(1)](git-reflog.md)을 참고하세요.

<a id="def_refspec"></a><a id="def_refspec"></a>refspec

:   "refspec"은 [페치](#def_fetch)와 [푸시](#def_push)에서 원격 [참조](#def_ref)와 로컬 참조 사이의 매핑을 설명하는 데 사용합니다. 자세한 내용은 [git-fetch(1)](git-fetch.md)나 [git-push(1)](git-push.md)를 참고하세요.

원격 저장소(remote repository)

:   같은 프로젝트를 추적하는 데 사용하지만 다른 곳에 있는 [저장소](#def_repository)입니다. 원격 저장소와 통신하려면 [페치](#def_fetch)나 [푸시](#def_push)를 참고하세요.

<a id="def_remote_tracking_branch"></a><a id="def_remote_tracking_branch"></a>원격 추적 브랜치(remote-tracking branch)

:   다른 [저장소](#def_repository)의 변경 사항을 따라가는 데 사용하는 [참조](#def_ref)입니다. 보통 *refs/remotes/foo/bar*와 같은 모양이며(*foo*라는 이름의 원격 저장소에 있는 *bar*라는 이름의 브랜치를 추적함을 나타냄), 구성된 페치 [refspec](#def_refspec)의 오른쪽과 일치합니다. 원격 추적 브랜치에는 직접 수정한 내용이 들어 있거나 로컬 커밋이 만들어지면 안 됩니다.

<a id="def_repository"></a><a id="def_repository"></a>저장소(repository)

:   [참조](#def_ref)의 모음과, 그 참조에서 [도달 가능](#def_reachable)한 모든 객체를 담은 [객체 데이터베이스](#def_object_database)를 합친 것이며, 하나 이상의 [사용자용 명령](#def_porcelain)이 남긴 메타데이터가 함께 있을 수 있습니다. 저장소는 [alternates 메커니즘](#def_alternate_object_database)을 통해 다른 저장소와 객체 데이터베이스를 공유할 수 있습니다.

해결(resolve)

:   실패한 자동 [병합](#def_merge)이 남긴 것을 수동으로 바로잡는 작업입니다.

<a id="def_revision"></a><a id="def_revision"></a>리비전(revision)

:   [커밋](#def_commit)(명사)의 동의어입니다.

되감기(rewind)

:   개발 내용의 일부를 버리는 것, 즉 [헤드](#def_head)를 이전 [리비전](#def_revision)으로 지정하는 것입니다.

<a id="def_root_ref"></a><a id="def_root_ref"></a>루트 참조(root ref)

:   `refs/` 바깥, 참조 계층의 루트에 있는 [참조](#def_ref)입니다. 루트 참조 이름은 다음 규칙을 따라야 합니다.

    - 이름은 대문자나 밑줄로만 이루어집니다.
    - 이름은 "`_HEAD`"로 끝나거나 "`HEAD`"와 같습니다.

    다음 불규칙한 루트 참조는 이 규칙의 예외입니다. 이 목록은 전부이며 앞으로 확장되지 않습니다.

    - `AUTO_MERGE`
    - `BISECT_EXPECTED_REV`
    - `NOTES_MERGE_PARTIAL`
    - `NOTES_MERGE_REF`
    - `MERGE_AUTOSTASH`

    자주 사용하는 루트 참조에 대한 설명은 [gitrevisions(7)](gitrevisions.md)을 참고하세요.

<a id="def_SCM"></a><a id="def_SCM"></a>SCM

:   소스 코드 관리(Source code management) (도구).

<a id="def_SHA1"></a><a id="def_SHA1"></a>SHA-1

:   "Secure Hash Algorithm 1"의 약자로, 암호화 해시 함수입니다. Git의 맥락에서는 [객체 이름](#def_object_name)의 동의어로 사용합니다.

얕은 클론(shallow clone)

:   대체로 [얕은 저장소](#def_shallow_repository)의 동의어이지만, `git clone --depth=..`. 명령을 실행하여 만들었음을 더 명시적으로 나타내는 표현입니다.

<a id="def_shallow_repository"></a><a id="def_shallow_repository"></a>얕은 저장소(shallow repository)

:   얕은 [저장소](#def_repository)는 불완전한 기록을 가지며, 그중 일부 [커밋](#def_commit)은 [부모](#def_parent)가 잘려 나간 상태입니다(다시 말해, 부모가 [커밋 객체](#def_commit_object)에 기록되어 있더라도 이 커밋에 부모가 없는 것처럼 여기도록 Git에 지시한 상태). 업스트림에 기록된 실제 기록이 훨씬 크더라도 프로젝트의 최근 기록에만 관심이 있을 때 유용할 수 있습니다. 얕은 저장소는 [git-clone(1)](git-clone.md)에 `--depth` 옵션을 지정하여 만들며, 나중에 [git-fetch(1)](git-fetch.md)로 기록을 더 깊게 만들 수 있습니다.

스태시 항목(stash entry)

:   [더티](#def_dirty) 작업 디렉터리와 인덱스의 내용을 나중에 다시 사용하기 위해 임시로 저장하는 데 쓰는 [객체](#def_object)입니다.

<a id="def_submodule"></a><a id="def_submodule"></a>서브모듈(submodule)

:   다른 저장소 안에서 별도 프로젝트의 기록을 담고 있는 [저장소](#def_repository)입니다(바깥쪽 저장소를 [상위 프로젝트](#def_superproject)라고 함).

<a id="def_superproject"></a><a id="def_superproject"></a>상위 프로젝트(superproject)

:   작업 트리에서 다른 프로젝트의 저장소를 [서브모듈](#def_submodule)로 참조하는 [저장소](#def_repository)입니다. 상위 프로젝트는 포함된 서브모듈의 커밋 객체 이름을 알고 있지만 그 사본을 갖고 있지는 않습니다.

<a id="def_symref"></a><a id="def_symref"></a>심볼릭 참조(symref)

:   심볼릭 참조(Symbolic reference)는 [SHA-1](#def_SHA1) id 자체를 담는 대신 *ref: refs/some/thing* 형식이며, 참조되면 이 참조로 재귀적으로 [역참조](#def_dereference)됩니다. *[HEAD](#def_HEAD)*가 심볼릭 참조의 대표적인 예입니다. 심볼릭 참조는 [git-symbolic-ref(1)](git-symbolic-ref.md) 명령으로 조작합니다.

<a id="def_tag"></a><a id="def_tag"></a>태그(tag)

:   `refs/tags/` 네임스페이스 아래에 있으며 임의 유형의 객체를 가리키는 [참조](#def_ref)입니다(보통 태그는 [태그](#def_tag_object)나 [커밋 객체](#def_commit_object)를 가리킴). [헤드](#def_head)와 달리 태그는 `commit` 명령으로 업데이트되지 않습니다. Git 태그는 Lisp 태그(Git의 맥락에서는 [객체 유형](#def_object_type)에 해당함)와 아무 관련이 없습니다. 태그는 커밋 조상 [체인](#def_chain)에서 특정 지점을 표시하는 데 가장 흔히 사용합니다.

<a id="def_tag_object"></a><a id="def_tag_object"></a>태그 객체(tag object)

:   다른 객체를 가리키는 [참조](#def_ref)를 담은 [객체](#def_object)로, [커밋 객체](#def_commit_object)처럼 메시지를 포함할 수 있습니다. (PGP) 서명도 포함할 수 있으며, 이 경우 "서명된 태그 객체"라고 합니다.

토픽 브랜치(topic branch)

:   개발자가 개념적인 하나의 개발 흐름을 식별하는 데 사용하는 일반 Git [브랜치](#def_branch)입니다. 브랜치는 매우 쉽고 비용이 적으므로, 각각 매우 잘 정의된 개념이나 작고 점진적이면서 서로 관련된 변경 사항을 담은 작은 브랜치를 여러 개 두는 것이 바람직한 경우가 많습니다.

트레일러(trailer)

:   키-값 메타데이터입니다. 트레일러는 선택적으로 커밋 메시지의 끝에 있습니다. 다른 커뮤니티에서는 "푸터(footers)"나 "태그(tags)"라고도 합니다. [git-interpret-trailers(1)](git-interpret-trailers.md)을 참고하세요.

<a id="def_tree"></a><a id="def_tree"></a>트리(tree)

:   [작업 트리](#def_working_tree)이거나, [트리 객체](#def_tree_object)와 그에 딸린 [블롭](#def_blob_object) 및 트리 객체를 합친 것(즉, 작업 트리의 저장된 표현)입니다.

<a id="def_tree_object"></a><a id="def_tree_object"></a>트리 객체(tree object)

:   파일 이름과 모드의 목록을, 연관된 블롭 및 트리 객체에 대한 참조와 함께 담은 [객체](#def_object)입니다. [트리](#def_tree)는 [디렉터리](#def_directory)에 해당합니다.

<a id="def_tree-ish"></a><a id="def_tree-ish"></a>tree-ish (treeish라고도 함)

:   [트리 객체](#def_tree_object)이거나, 재귀적으로 [역참조](#def_dereference)하여 트리 객체에 이를 수 있는 [객체](#def_object)입니다. [커밋 객체](#def_commit_object)를 역참조하면 그 [리비전](#def_revision)의 최상위 [디렉터리](#def_directory)에 해당하는 트리 객체가 나옵니다. 다음은 모두 tree-ish입니다. [commit-ish](#def_commit-ish), 트리 객체, 트리 객체를 가리키는 [태그 객체](#def_tag_object), 트리 객체를 가리키는 태그 객체를 가리키는 태그 객체 등.

<a id="def_unborn"></a><a id="def_unborn"></a>태어나지 않은(unborn)

:   [HEAD](#def_HEAD)는 아직 존재하지 않고 아직 커밋도 없는 [브랜치](#def_branch)를 가리킬 수 있으며, 이런 브랜치를 태어나지 않은 브랜치라고 합니다. 사용자가 태어나지 않은 브랜치를 만나는 가장 전형적인 경우는 다른 곳에서 클론하지 않고 저장소를 새로 만들 때입니다. 이때 HEAD는 아직 태어나지 않은 *main*(구성에 따라 *master*) 브랜치를 가리킵니다. 또한 일부 작업은 [orphan](#def_orphan) 옵션을 사용하면 태어나지 않은 브랜치로 이동할 수 있습니다.

병합되지 않은 인덱스(unmerged index)

:   병합되지 않은 [인덱스 항목](#def_index_entry)이 있는 [인덱스](#def_index)입니다.

<a id="def_unreachable_object"></a><a id="def_unreachable_object"></a>도달 불가능한 객체(unreachable object)

:   [브랜치](#def_branch), [태그](#def_tag) 또는 그 밖의 어떤 참조에서도 [도달 가능](#def_reachable)하지 않은 [객체](#def_object)입니다.

업스트림 브랜치(upstream branch)

:   해당 브랜치에 병합되는(또는 해당 브랜치가 리베이스되는 기반이 되는) 기본 [브랜치](#def_branch)입니다. branch.&lt;name&gt;.remote와 branch.&lt;name&gt;.merge로 구성합니다. *A*의 업스트림 브랜치가 *origin/B*이면 "*A*가 *origin/B*를 추적한다"고 말하기도 합니다.

<a id="def_working_tree"></a><a id="def_working_tree"></a>작업 트리(working tree)

:   실제로 체크아웃된 파일의 트리입니다. 작업 트리에는 보통 [HEAD](#def_HEAD) 커밋 트리의 내용과, 변경했지만 아직 커밋하지 않은 로컬 변경 사항이 들어 있습니다.

<a id="def_worktree"></a><a id="def_worktree"></a>워크트리(worktree)

:   저장소에는 워크트리가 하나도 연결되어 있지 않거나(즉, 베어 저장소) 하나 이상 연결되어 있을 수 있습니다. 하나의 "워크트리"는 "작업 트리"와 저장소 메타데이터로 이루어집니다. 메타데이터 대부분은 한 저장소의 다른 워크트리와 공유되고, 일부(예: 인덱스, [워크트리별 참조](#def_per_worktree_ref), 워크트리별 구성 파일)는 워크트리마다 따로 유지됩니다.

## 함께 보기

[gitdatamodel(7)](gitdatamodel.md), [gittutorial(7)](gittutorial.md), [gitcvs-migration(7)](gitcvs-migration.md), [giteveryday(7)](giteveryday.md), [Git 사용자 매뉴얼](user-manual.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
