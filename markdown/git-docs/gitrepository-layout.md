<!-- 원문: https://git-scm.com/docs/gitrepository-layout | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitrepository-layout(5)

## 이름

gitrepository-layout - Git 저장소 구조

## 개요

$GIT_DIR/\*

## 설명

Git 저장소에는 두 가지 형태가 있습니다.

- 작업 트리의 루트에 있는 `.git` 디렉터리
- *베어* 저장소(즉, 자체 작업 트리가 없는 저장소)인 `<project>.git` 디렉터리. 보통 여기로 푸시하고 여기에서 페치하여 다른 사람과 기록을 교환하는 데 사용합니다.

**참고**: 작업 트리의 루트에 일반 텍스트 파일 `.git`을 두고, 그 안에 `gitdir: <path>`를 넣어 저장소가 있는 실제 디렉터리를 가리키게 할 수도 있습니다. 이 메커니즘을 *gitfile*이라고 하며, 보통 `git submodule`과 `git worktree` 명령으로 관리합니다. 서브모듈 체크아웃의 작업 트리에 자주 사용되며, 이를 통해 이를 포함하는 상위 프로젝트에서 해당 서브모듈이 없는 브랜치를 `git checkout`할 수 있습니다. 이때 `checkout`은 서브모듈 저장소를 잃지 않으면서 서브모듈 작업 트리 전체를 제거해야 합니다.

Git 저장소에는 다음과 같은 것들이 있을 수 있습니다.

objects

:   이 저장소에 연관된 객체 저장소입니다. 보통 객체 저장소는 자급적이지만(즉, 그 안에 있는 객체가 참조하는 모든 객체도 그 안에 있음), 이를 위반하는 방법이 몇 가지 있습니다.

    1. 얕은 클론을 만들어, 불완전하지만 로컬에서 사용할 수 있는 저장소를 가질 수 있습니다. [git-clone(1)](git-clone.md)을 참고하세요.
    2. `objects/info/alternates` 또는 `$GIT_ALTERNATE_OBJECT_DIRECTORIES` 메커니즘을 사용하여 다른 객체 저장소에서 객체를 *빌려* 올 수 있습니다. 이런 종류의 불완전한 객체 저장소를 가진 저장소는 덤 전송용으로 게시하기에는 적합하지 않지만, 그 외에는 `objects/info/alternates`가 객체를 빌려 오는 객체 저장소를 가리키는 한 문제가 없습니다.

        $GIT_COMMON_DIR이 설정되어 있으면 이 디렉터리는 무시되고 대신 "$GIT_COMMON_DIR/objects"를 사용합니다.

objects/\[0-9a-f][0-9a-f]

:   새로 만든 객체는 각각 자체 파일에 저장됩니다. `objects` 자체의 디렉터리 항목 수를 관리 가능한 수로 유지하기 위해, 객체는 sha1 객체 이름의 처음 두 문자를 사용하여 256개의 하위 디렉터리에 분산됩니다. 여기에 있는 객체는 흔히 *팩되지 않은*(또는 *느슨한(loose)*) 객체라고 합니다.

objects/pack

:   팩(많은 객체를 압축된 형태로 저장하는 파일과, 이에 임의 접근할 수 있게 해 주는 인덱스 파일)이 이 디렉터리에 있습니다.

objects/info

:   객체 저장소에 관한 추가 정보가 이 디렉터리에 기록됩니다.

objects/info/packs

:   이 파일은 덤 전송이 이 객체 저장소에서 사용할 수 있는 팩을 찾는 데 도움을 줍니다. 저장소가 덤 전송용으로 게시되어 있으면, 팩이 추가되거나 제거될 때마다 이 파일을 최신 상태로 유지하기 위해 `git update-server-info`를 실행해야 합니다. *git repack*은 기본적으로 이를 수행합니다.

objects/info/alternates

:   이 객체 저장소가 객체를 빌려 오는 대체 객체 저장소의 경로를 한 줄에 하나씩 기록합니다. 기본 Git 도구가 로컬에서 이 파일을 사용할 뿐만 아니라 HTTP 페처도 원격에서 이 파일을 사용하려고 시도합니다. alternates 파일에 상대 경로(저장소가 아니라 객체 데이터베이스 기준!)가 있으면 보통 동작하지만, 절대 경로를 사용하면 파일 시스템의 절대 경로와 웹 URL이 같지 않은 한 동작하지 않습니다. `objects/info/http-alternates`도 참고하세요.

objects/info/http-alternates

:   이 객체 저장소가 객체를 빌려 오는 대체 객체 저장소의 URL을 기록하며, 저장소를 HTTP로 페치할 때 사용합니다.

refs

:   참조는 이 디렉터리의 하위 디렉터리에 저장됩니다. *git prune* 명령은 이 디렉터리와 그 하위 디렉터리에 있는 참조에서 도달 가능한 객체를 보존해야 함을 알고 있습니다. $GIT_COMMON_DIR이 설정되어 있으면 이 디렉터리는 (refs/bisect, refs/rewritten, refs/worktree를 제외하고) 무시되고 대신 "$GIT_COMMON_DIR/refs"를 사용합니다.

refs/heads/`name`

:   브랜치 `name`의 트리 끝 커밋 객체를 기록합니다.

refs/tags/`name`

:   임의의 객체 이름을 기록합니다(반드시 커밋 객체나 커밋 객체를 가리키는 태그 객체일 필요는 없음).

refs/remotes/`name`

:   원격 저장소에서 복사한 브랜치의 트리 끝 커밋 객체를 기록합니다.

refs/replace/`<obj-sha1>`

:   `<obj-sha1>`을 대체하는 객체의 SHA-1을 기록합니다. info/grafts와 비슷하며, [git-replace(1)](git-replace.md)가 내부적으로 사용하고 유지합니다. 이런 참조는 저장소 간에 교환할 수 있지만 그래프트는 교환할 수 없습니다.

packed-refs

:   refs/heads/, refs/tags/ 등이 기록하는 것과 같은 정보를 더 효율적인 방식으로 기록합니다. [git-pack-refs(1)](git-pack-refs.md)를 참고하세요. $GIT_COMMON_DIR이 설정되어 있으면 이 파일은 무시되고 대신 "$GIT_COMMON_DIR/packed-refs"를 사용합니다.

HEAD

:   현재 활성 브랜치를 나타내는, `refs/heads/` 네임스페이스에 대한 심볼릭 참조(용어집 참고)입니다. 저장소가 어떤 작업 트리와도 연관되어 있지 않으면(즉, *베어* 저장소) 큰 의미가 없지만, 유효한 Git 저장소에는 **반드시** HEAD 파일이 있어야 합니다. 일부 사용자용 명령은 이를 사용하여 저장소의 지정된 "기본" 브랜치(보통 *master*)를 추측할 수 있습니다. 지정된 브랜치 *name*이 (아직) 존재하지 않아도 됩니다. 일부 오래된 설정에서는 현재 브랜치를 가리키는 심볼릭 참조 대신 심볼릭 링크입니다.

    HEAD는 현재 브랜치를 가리키는 심볼릭 참조가 되는 대신 특정 커밋을 직접 기록할 수도 있습니다. 이런 상태를 흔히 *분리된 HEAD*라고 합니다. 자세한 내용은 [git-checkout(1)](git-checkout.md)을 참고하세요.

config

:   저장소별 구성 파일입니다. $GIT_COMMON_DIR이 설정되어 있으면 이 파일은 무시되고 대신 "$GIT_COMMON_DIR/config"를 사용합니다.

config.worktree

:   여러 작업 디렉터리를 사용하는 설정에서 주 작업 디렉터리에 대한 작업 디렉터리별 구성 파일입니다([git-worktree(1)](git-worktree.md) 참고).

branches

:   *git fetch*, *git pull*, *git push*에 URL을 지정하는 데 사용할 단축 표기를 저장하는 사용 중단된 방법입니다. 파일을 `branches/<name>`으로 저장하면 이 명령들에 *repository* 인수 대신 *name*을 지정할 수 있습니다. 자세한 내용은 [git-fetch(1)](git-fetch.md)의 REMOTES 절을 참고하세요. 이 메커니즘은 레거시이며 최신 저장소에서는 찾아보기 어렵습니다. $GIT_COMMON_DIR이 설정되어 있으면 이 디렉터리는 무시되고 대신 "$GIT_COMMON_DIR/branches"를 사용합니다.

    Git 3.0에서 Git은 이 디렉터리에서 원격 저장소를 읽는 것을 중단합니다.

hooks

:   훅은 여러 Git 명령이 사용하는 사용자 지정 스크립트입니다. *git init*을 실행하면 몇 가지 예제 훅이 설치되지만 기본적으로 모두 비활성화되어 있습니다. 활성화하려면 이름을 변경하여 파일 이름에서 `.sample` 접미사를 제거해야 합니다. 각 훅에 대한 자세한 내용은 [githooks(5)](githooks.md)를 읽어 보세요. $GIT_COMMON_DIR이 설정되어 있으면 이 디렉터리는 무시되고 대신 "$GIT_COMMON_DIR/hooks"를 사용합니다.

common

:   여러 작업 트리를 사용하는 경우, 알려진 몇 가지 예외를 제외하면 $GIT_DIR의 파일 대부분은 워크트리별로 존재합니다. 그러나 *common* 아래의 모든 파일은 모든 작업 트리가 공유합니다.

index

:   저장소의 현재 인덱스 파일입니다. 베어 저장소에는 보통 없습니다.

sharedindex.&lt;SHA-1&gt;

:   공유 인덱스 부분으로, $GIT_DIR/index와 다른 임시 인덱스 파일이 참조합니다. 분할 인덱스 모드에서만 유효합니다.

info

:   저장소에 관한 추가 정보가 이 디렉터리에 기록됩니다. $GIT_COMMON_DIR이 설정되어 있으면 이 디렉터리는 무시되고 대신 "$GIT_COMMON_DIR/info"를 사용합니다.

info/refs

:   이 파일은 덤 전송이 이 저장소에서 사용할 수 있는 참조를 찾는 데 도움을 줍니다. 저장소가 덤 전송용으로 게시되어 있으면, 태그나 브랜치가 만들어지거나 수정될 때마다 *git update-server-info*로 이 파일을 다시 생성해야 합니다. 이는 보통 저장소로 *git push*할 때 *git-receive-pack* 명령이 실행하는 `hooks/update` 훅에서 수행합니다.

info/grafts

:   이 파일은 커밋의 부모 집합이 커밋이 실제로 만들어진 방식과 다른 것처럼 보이게 하기 위한 가짜 커밋 조상 정보를 기록합니다. 한 줄에 하나의 레코드가 커밋과 그 가짜 부모를 나타내며, 40바이트 16진수 객체 이름을 공백으로 구분하여 나열하고 줄 바꿈으로 끝냅니다.

    그래프트 메커니즘은 오래된 방식이며 저장소 간에 객체를 전송할 때 문제를 일으킬 수 있습니다. 같은 일을 하는 더 유연하고 견고한 시스템은 [git-replace(1)](git-replace.md)을 참고하세요.

info/exclude

:   이 파일은 사용자용 명령 사이의 관례에 따라 제외 패턴 목록을 저장합니다. `.gitignore`는 디렉터리별 무시 파일입니다. *git status*, *git add*, *git rm*, *git clean*은 이 파일을 보지만 핵심 Git 명령은 보지 않습니다. 참고: [gitignore(5)](gitignore.md).

info/attributes

:   디렉터리별 `.gitattributes` 파일과 비슷하게, 경로에 어떤 어트리뷰트를 할당할지 정의합니다. 참고: [gitattributes(5)](gitattributes.md).

info/sparse-checkout

:   이 파일은 희소 체크아웃 패턴을 저장합니다. 참고: [git-read-tree(1)](git-read-tree.md).

remotes

:   *git fetch*, *git pull*, *git push* 명령으로 원격 저장소와 상호작용할 때 사용할 URL과 기본 참조 이름의 단축 표기를 저장합니다. 자세한 내용은 [git-fetch(1)](git-fetch.md)의 REMOTES 절을 참고하세요. 이 메커니즘은 레거시이며 최신 저장소에서는 찾아보기 어렵습니다. $GIT_COMMON_DIR이 설정되어 있으면 이 디렉터리는 무시되고 대신 "$GIT_COMMON_DIR/remotes"를 사용합니다.

    Git 3.0에서 Git은 이 디렉터리에서 원격 저장소를 읽는 것을 중단합니다.

logs

:   참조에 대한 변경 기록이 이 디렉터리에 저장됩니다. 자세한 내용은 [git-update-ref(1)](git-update-ref.md)를 참고하세요. $GIT_COMMON_DIR이 설정되어 있으면 이 디렉터리는 (logs/HEAD를 제외하고) 무시되고 대신 "$GIT_COMMON_DIR/logs"를 사용합니다.

logs/refs/heads/`name`

:   이름이 `name`인 브랜치 끝에 대한 모든 변경을 기록합니다.

logs/refs/tags/`name`

:   이름이 `name`인 태그에 대한 모든 변경을 기록합니다.

shallow

:   `info/grafts`와 비슷하지만 얕은 클론 메커니즘이 내부적으로 사용하고 유지합니다. [git-clone(1)](git-clone.md)과 [git-fetch(1)](git-fetch.md)의 `--depth` 옵션을 참고하세요. $GIT_COMMON_DIR이 설정되어 있으면 이 파일은 무시되고 대신 "$GIT_COMMON_DIR/shallow"를 사용합니다.

commondir

:   이 파일이 있으면, $GIT_COMMON_DIR([git(1)](git.md) 참고)이 명시적으로 설정되지 않은 경우 이 파일에 지정된 경로로 설정됩니다. 지정된 경로가 상대 경로이면 $GIT_DIR을 기준으로 합니다. commondir이 있는 저장소는 "commondir"이 가리키는 저장소 없이는 불완전합니다.

modules

:   서브모듈의 git 저장소가 들어 있습니다.

worktrees

:   연결된 작업 트리의 관리 데이터가 들어 있습니다. 각 하위 디렉터리에는 연결된 작업 트리의 작업 트리 관련 부분이 들어 있습니다. $GIT_COMMON_DIR이 설정되어 있으면 이 디렉터리는 무시되고 대신 "$GIT_COMMON_DIR/worktrees"를 사용합니다.

worktrees/&lt;id&gt;/gitdir

:   여기를 가리키는 .git 파일로 돌아가는 절대 경로가 들어 있는 텍스트 파일입니다. 연결된 저장소가 수동으로 제거되어 이 디렉터리를 더 이상 유지할 필요가 없는지 확인하는 데 사용합니다. 연결된 저장소에 접근할 때마다 이 파일의 mtime을 업데이트해야 합니다.

worktrees/&lt;id&gt;/locked

:   이 파일이 있으면, 연결된 작업 트리가 이동식 장치에 있어 사용할 수 없는 상태일 수 있습니다. 이 파일이 있으면 `worktrees/<id>`가 자동으로든 `git worktree prune`을 통해 수동으로든 정리되지 않습니다. 파일에는 저장소가 잠긴 이유를 설명하는 문자열이 들어 있을 수 있습니다.

worktrees/&lt;id&gt;/config.worktree

:   작업 디렉터리별 구성 파일입니다.

## Git 저장소 형식 버전

모든 git 저장소는 `config` 파일의 `core.repositoryformatversion` 키에 숫자 버전으로 표시되어 있습니다. 이 버전은 디스크에 있는 저장소 데이터를 다루는 규칙을 지정합니다. 디스크에 있는 저장소가 알리는 특정 버전을 이해하지 못하는 git 구현은 그 저장소를 다루어서는 안 됩니다(MUST NOT). 그렇게 하면 잘못된 결과가 나올 뿐만 아니라 실제로 데이터를 잃을 위험이 있습니다.

이 규칙 때문에 버전 올리기는 최소한으로 유지해야 합니다. 대신 일반적으로 다음 전략을 선호합니다.

- 개별 데이터 파일(예: 인덱스, 팩 파일 등)의 형식 버전 번호를 올립니다. 이렇게 하면 비호환성이 그 파일로만 제한됩니다.
- 이전 클라이언트가 사용할 때 문제없이 기능만 낮아지는 새 데이터를 도입합니다(예: 이전 클라이언트는 팩 비트맵 파일을 무시하며, 단지 그것이 제공하는 최적화를 활용하지 못할 뿐임).

전체 저장소 형식의 버전 올리기는 독립적으로 버전을 관리할 수 없는 변경의 일부로만 이루어져야 합니다. 예를 들어 객체의 도달 가능성 규칙이나 참조 잠금 규칙을 변경한다면 저장소 형식 버전을 올려야 합니다.

이는 저장소의 디스크 내용에 직접 접근하는 경우에만 적용됩니다. 형식 `0`만 이해하는 이전 클라이언트도, 서버 프로세스가 형식 `1`을 이해하는 한 형식 `1`을 사용하는 저장소에 `git://`를 통해 연결할 수 있습니다.

버전 올리기를 배포할 때(전체 저장소든 단일 파일이든) 선호하는 전략은 git이 새 형식을 읽을 수 있게 하고, 구성 스위치나 명령줄 옵션으로 새 형식을 쓸 수 있게 하는 것입니다(실험용이거나 이전 git과의 하위 호환성에 신경 쓰지 않는 사람을 위함). 그런 다음 읽기 기능이 보편화될 만큼 오랜 기간이 지나면 기본적으로 새 형식을 쓰도록 전환할 수 있습니다.

현재 정의된 형식 버전은 다음과 같습니다.

### 버전 `0`

git의 최초 버전에서 정의한 형식으로, 저장소 디렉터리의 형식, 저장소 구성 파일, 객체 및 참조 저장 방식을 포함하며 이에 한정되지 않습니다. git의 전체 동작을 명시하는 것은 이 문서의 범위를 벗어납니다.

### 버전 `1`

이 형식은 다음 예외를 제외하면 버전 `0`과 동일합니다.

1. `core.repositoryformatversion` 변수를 읽을 때, 버전 1을 지원하는 git 구현은 구성 파일의 `extensions` 섹션에 있는 모든 구성 키도 읽어야 합니다(MUST).
2. 버전 1 저장소가 실행 중인 git이 구현하지 않은 `extensions.*` 키를 지정하면 작업을 진행해서는 안 됩니다(MUST NOT). 마찬가지로 알려진 키의 값을 구현이 이해하지 못하면 작업을 진행해서는 안 됩니다(MUST NOT).

구성 파일에 확장이 지정되어 있지 않으면 `core.repositoryformatversion`을 `0`으로 설정하는 것이 좋습니다(SHOULD)(`1`로 설정하면 이점이 없고 저장소가 이전 git 구현과 호환되지 않게 됨).

정의된 확장은 [git-config(1)](git-config.md)의 `extensions.*` 섹션에 나와 있습니다. 새 확장을 정의하려는 구현은 그 이름을 선점하기 위해 그곳에 기록해 두어야 합니다.

## 함께 보기

[git-init(1)](git-init.md), [git-clone(1)](git-clone.md), [git-config(1)](git-config.md), [git-fetch(1)](git-fetch.md), [git-pack-refs(1)](git-pack-refs.md), [git-gc(1)](git-gc.md), [git-checkout(1)](git-checkout.md), [gitglossary(7)](gitglossary.md), [Git 사용자 매뉴얼](user-manual.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
