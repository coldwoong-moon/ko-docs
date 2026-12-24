<!-- 원문: https://git-scm.com/docs/git-clone | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-clone(1)

## 이름

git-clone - 저장소를 새 디렉터리로 클론하기

## 개요

```text
git clone [--template=<template-directory>]
	  [-l] [-s] [--no-hardlinks] [-q] [-n] [--bare] [--mirror]
	  [-o <name>] [-b <name>] [-u <upload-pack>] [--reference <repository>]
	  [--dissociate] [--separate-git-dir <git-dir>]
	  [--depth <depth>] [--[no-]single-branch] [--[no-]tags]
	  [--recurse-submodules[=<pathspec>]] [--[no-]shallow-submodules]
	  [--[no-]remote-submodules] [--jobs <n>] [--sparse] [--[no-]reject-shallow]
	  [--filter=<filter-spec> [--also-filter-submodules]] [--] <repository>
	  [<directory>]
```

## 설명

저장소를 새로 만든 디렉터리로 클론하고, 클론된 저장소의 각 브랜치에 대해 원격 추적 브랜치를 만들며(`git branch --remotes`로 볼 수 있음), 클론된 저장소의 현재 활성 브랜치에서 갈라져 나온 초기 브랜치를 만들어 체크아웃합니다.

클론 후 인수 없는 일반 `git fetch`는 모든 원격 추적 브랜치를 업데이트하고, 인수 없는 `git pull`은 그에 더해 원격 master 브랜치를 현재 master 브랜치가 있으면 그 브랜치에 병합합니다(`--single-branch`가 지정된 경우에는 그렇지 않습니다. 아래 참고).

이 기본 구성은 `refs/remotes/origin` 아래에 원격 브랜치 헤드에 대한 참조를 만들고 `remote.origin.url`과 `remote.origin.fetch` 구성 변수를 초기화하여 이루어집니다.

## 옵션

`-l`
`--local`

:   클론할 저장소가 로컬 컴퓨터에 있을 때, 이 플래그는 일반적인 "Git을 인식하는" 전송 메커니즘을 우회하고 `HEAD`와 objects 및 refs 디렉터리 아래의 모든 것을 복사하여 저장소를 클론합니다. `.git/objects/` 디렉터리 아래의 파일은 가능한 경우 공간을 절약하기 위해 하드 링크됩니다.

    저장소가 로컬 경로(예: `/path/to/repo`)로 지정되면 이것이 기본값이며, `--local`은 사실상 아무 동작도 하지 않습니다. 저장소가 URL로 지정되면 이 플래그는 무시됩니다(그리고 로컬 최적화는 절대 사용되지 않습니다). `--no-local`을 지정하면 `/path/to/repo`가 주어졌을 때 기본값을 재정의하여 대신 일반 Git 전송을 사용합니다.

    저장소의 `$GIT_DIR/objects`에 심볼릭 링크가 있거나 그 자체가 심볼릭 링크이면 클론이 실패합니다. 이는 심볼릭 링크를 역참조하여 의도하지 않게 파일을 복사하는 것을 방지하기 위한 보안 조치입니다.

    이 옵션은 보안상의 이유로 다른 사용자가 소유한 저장소에서는 동작하지 않으며, 클론이 성공하려면 `--no-local`을 지정해야 합니다.

    **참고**: 이 작업은 `<src>`를 수정하는 동안 `cp -r <src> <dst>`를 실행하는 것과 비슷하게, 원본 저장소에 대한 동시 수정과 경합할 수 있습니다.

`--no-hardlinks`

:   로컬 파일 시스템의 저장소에서 클론할 때 하드 링크를 사용하는 대신 `.git/objects` 디렉터리 아래의 파일을 복사하도록 강제합니다. 저장소의 백업을 만들려는 경우 이 방식이 바람직할 수 있습니다.

`-s`
`--shared`

:   클론할 저장소가 로컬 컴퓨터에 있을 때, 하드 링크를 사용하는 대신 원본 저장소와 객체를 공유하도록 `.git/objects/info/alternates`를 자동으로 설정합니다. 결과 저장소는 자체 객체가 하나도 없는 상태로 시작합니다.

    !!! note "Note"

        이 작업은 위험할 수 있습니다. 무엇을 하는지 이해하지 못한다면 사용하지 **마세요**. 이 옵션으로 저장소를 클론한 다음 원본 저장소에서 브랜치를 삭제하면(또는 기존 커밋을 참조되지 않게 만드는 다른 Git 명령을 사용하면) 일부 객체가 참조되지 않는(dangling) 상태가 될 수 있습니다. 이러한 객체는 `git maintenance run --auto`를 자동으로 호출하는 일반적인 Git 작업(예: `git commit`)에 의해 제거될 수 있습니다. ([git-maintenance(1)](git-maintenance.md)을 참고하세요.) 클론된 저장소가 참조하던 객체가 제거되면 클론된 저장소는 손상됩니다.

    `--shared`로 클론한 저장소에서 `--local` 옵션 없이 `git repack`을 실행하면 원본 저장소의 객체가 클론된 저장소의 팩으로 복사되어 `clone --shared`의 디스크 공간 절약 효과가 사라진다는 점에 유의하세요. 하지만 기본적으로 `--local` 옵션을 사용하는 `git gc`는 실행해도 안전합니다.

    `--shared`로 클론한 저장소의 원본 저장소에 대한 의존성을 끊으려면, 간단히 `git repack -a`를 실행하여 원본 저장소의 모든 객체를 클론된 저장소의 팩으로 복사하면 됩니다.

`--reference=<repository>`
`--reference-if-able=<repository>`

:   참조 `<repository>`가 로컬 컴퓨터에 있으면, 참조 `<repository>`에서 객체를 얻도록 `.git/objects/info/alternates`를 자동으로 설정합니다. 이미 존재하는 저장소를 대체 저장소로 사용하면 클론하는 저장소에서 복사해야 하는 객체가 줄어들어 네트워크와 로컬 저장 비용이 감소합니다. `--reference-if-able`을 사용하면 존재하지 않는 디렉터리는 클론을 중단하는 대신 경고와 함께 건너뜁니다.

    !!! note "Note"

        `--shared` 옵션의 참고(NOTE)와 `--dissociate` 옵션도 확인하세요.

`--dissociate`

:   네트워크 전송을 줄이기 위해서만 `--reference` 옵션으로 지정한 참조 저장소에서 객체를 빌려 오고, 클론이 만들어진 후에는 빌려 온 객체의 필요한 로컬 사본을 만들어 더 이상 빌려 오지 않습니다. 이 옵션은 이미 다른 저장소에서 객체를 빌려 오고 있는 저장소에서 로컬로 클론할 때도 사용할 수 있습니다. 이 경우 새 저장소는 같은 저장소에서 객체를 빌려 오게 되는데, 이 옵션을 사용하여 빌려 오기를 중지할 수 있습니다.

`-q`
`--quiet`

:   조용히 동작합니다. 진행 상황을 표준 오류 스트림에 보고하지 않습니다.

`-v`
`--verbose`

:   상세하게 실행합니다. 표준 오류 스트림에 진행 상태를 보고하는 것에는 영향을 주지 않습니다.

`--progress`

:   `--quiet`를 지정하지 않으면, 터미널에 연결되어 있을 때 기본적으로 진행 상태를 표준 오류 스트림에 보고합니다. 이 플래그는 표준 오류 스트림이 터미널로 향하지 않더라도 진행 상태를 강제로 표시합니다.

`--server-option=<option>`

:   프로토콜 버전 2로 통신할 때 주어진 문자열을 서버에 전송합니다. 주어진 문자열은 *NUL* 또는 *LF* 문자를 포함해서는 안 됩니다. 알 수 없는 옵션을 포함하여 서버가 서버 옵션을 처리하는 방식은 서버마다 다릅니다. `--server-option=<option>`을 여러 개 지정하면 모두 명령줄에 나열된 순서대로 상대편에 전송됩니다. 명령줄에 `--server-option=<option>`을 지정하지 않으면 구성 변수 `remote.<name>.serverOption`의 값을 대신 사용합니다.

`-n`
`--no-checkout`

:   클론이 완료된 후 `HEAD`를 체크아웃하지 않습니다.

`--no-reject-shallow`
`--reject-shallow`

:   원본 저장소가 얕은 저장소이면 실패합니다. `clone.rejectShallow` 구성 변수를 사용하여 기본값을 지정할 수 있습니다.

`--bare`

:   *베어* Git 저장소를 만듭니다. 즉, `<directory>`를 만들고 관리 파일을 `<directory>/.git`에 두는 대신 `<directory>` 자체를 `$GIT_DIR`로 만듭니다. 작업 트리를 체크아웃할 곳이 없으므로 이는 당연히 `--no-checkout`을 암시합니다. 또한 원격 저장소의 브랜치 헤드는 `refs/remotes/origin/`으로 매핑되지 않고 대응하는 로컬 브랜치 헤드로 직접 복사됩니다. 이 옵션을 사용하면 원격 추적 브랜치도 관련 구성 변수도 만들어지지 않습니다.

`--sparse`

:   처음에는 최상위 디렉터리의 파일만 존재하는 희소 체크아웃을 사용합니다. 필요에 따라 [git-sparse-checkout(1)](git-sparse-checkout.md) 명령을 사용하여 작업 디렉터리를 늘려 갈 수 있습니다.

`--filter=<filter-spec>`

:   부분 클론 기능을 사용하여 서버에 주어진 객체 필터에 따라 도달 가능한 객체의 일부만 보내도록 요청합니다. `--filter`를 사용하면 제공된 `<filter-spec>`이 부분 클론 필터로 사용됩니다.

    `--filter=auto`를 사용하면 필터 명세가 *promisor-remote* 프로토콜([gitprotocol-v2(5)](gitprotocol-v2.md) 참고)을 통해 자동으로 결정됩니다. 이때 클라이언트가 받아들이는 프로미서 원격 저장소에 대해 서버가 알린 필터 명세를 결합합니다([git-config(1)](git-config.md)의 `promisor.acceptFromServer` 구성 옵션 참고). 이를 통해 서버는 사용할 수 있는 프로미서 원격 저장소에 최적인 필터를 제안할 수 있습니다.

    다른 필터 명세와 마찬가지로 "auto" 값은 구성에 유지됩니다. 이렇게 하면 이후의 페치가 서버의 현재 권장 사항에 계속 맞춰집니다.

    사용할 수 있는 다른 모든 필터 명세에 대한 자세한 내용은 [git-rev-list(1)](git-rev-list.md)의 `--filter=<filter-spec>` 옵션을 참고하세요.

    예를 들어 `--filter=blob:none`은 Git이 필요로 할 때까지 모든 블롭(파일 내용)을 걸러 냅니다. 또한 `--filter=blob:limit=<size>`는 크기가 최소 `<size>`인 모든 블롭을 걸러 냅니다.

`--also-filter-submodules`

:   저장소의 모든 서브모듈에도 부분 클론 필터를 적용합니다. `--filter`와 `--recurse-submodules`가 필요합니다. `clone.filterSubmodules` 구성 옵션을 설정하여 기본적으로 켤 수 있습니다.

`--mirror`

:   원본 저장소의 미러를 설정합니다. 이는 `--bare`를 암시합니다. `--bare`와 비교하면 `--mirror`는 원본의 로컬 브랜치를 대상의 로컬 브랜치로 매핑할 뿐 아니라, 모든 참조(원격 추적 브랜치, 노트 등 포함)를 매핑하고, 대상 저장소에서 `git remote update`를 실행하면 이 모든 참조를 덮어쓰도록 refspec 구성을 설정합니다.

`-o<name>`
`--origin=<name>`

:   업스트림 저장소를 추적하는 데 원격 저장소 이름 `origin`을 사용하는 대신 `<name>`을 사용합니다. 구성의 `clone.defaultRemoteName`을 재정의합니다.

`-b<name>`
`--branch=<name>`

:   새로 만든 `HEAD`가 클론된 저장소의 `HEAD`가 가리키는 브랜치 대신 `<name>` 브랜치를 가리키게 합니다. 베어가 아닌 저장소에서는 이 브랜치가 체크아웃됩니다. `--branch`에는 태그도 지정할 수 있으며, 이 경우 결과 저장소에서 `HEAD`가 해당 커밋으로 분리됩니다.

`--revision=<rev>`

:   새 저장소를 만들고, 원격 추적 브랜치나 로컬 브랜치를 만들지 않은 채 주어진 리비전 `<rev>`에 이르는 이력만(그 외에는 아무것도) 페치한 다음, `HEAD`를 `<rev>`로 분리합니다. 인수는 커밋으로 벗겨지는(peel) 참조 이름(예: `refs/heads/main` 또는 `refs/tags/v1.0`)이거나 16진수 객체 이름일 수 있습니다. 이 옵션은 `--branch` 및 `--mirror`와 함께 사용할 수 없습니다.

`-u<upload-pack>`
`--upload-pack=<upload-pack>`

:   클론할 저장소에 ssh로 접근할 때, 상대편에서 실행되는 명령에 대해 기본값이 아닌 경로를 지정합니다.

`--template=<template-directory>`

:   템플릿을 가져올 디렉터리를 지정합니다. ([git-init(1)](git-init.md)의 "템플릿 디렉터리" 절을 참고하세요.)

`-c<key>=<value>`
`--config=<key>=<value>`

:   새로 만든 저장소에 구성 변수를 설정합니다. 이는 저장소가 초기화된 직후, 원격 이력을 페치하거나 파일을 체크아웃하기 전에 적용됩니다. `<key>`는 [git-config(1)](git-config.md)이 요구하는 것과 같은 형식입니다(예: `core.eol=true`). 같은 키에 여러 값을 지정하면 각 값이 구성 파일에 기록됩니다. 따라서 예를 들어 origin 원격 저장소에 추가 페치 refspec을 안전하게 추가할 수 있습니다.

    현재 구현의 제한 때문에 일부 구성 변수는 최초의 페치와 체크아웃이 끝날 때까지 적용되지 않습니다. 적용되지 않는 것으로 알려진 구성 변수는 `remote.<name>.mirror`와 `remote.<name>.tagOpt`입니다. 대신 대응하는 `--mirror`와 `--no-tags` 옵션을 사용하세요.

`--depth=<depth>`

:   이력이 지정한 수의 커밋으로 잘린 *얕은* 클론을 만듭니다. 모든 브랜치 끝 근처의 이력을 페치하기 위해 `--no-single-branch`를 지정하지 않는 한 `--single-branch`를 암시합니다. 서브모듈도 얕게 클론하려면 `--shallow-submodules`도 전달하세요.

`--shallow-since=<date>`

:   지정한 시간 이후의 이력으로 얕은 클론을 만듭니다.

`--shallow-exclude=<ref>`

:   지정한 원격 브랜치 또는 태그에서 도달 가능한 커밋을 제외한 이력으로 얕은 클론을 만듭니다. 이 옵션은 여러 번 지정할 수 있습니다.

`--single-branch`
`--no-single-branch`

:   단일 브랜치의 끝에 이르는 이력만 클론합니다. 이 브랜치는 `--branch` 옵션으로 지정한 브랜치이거나 원격 저장소의 `HEAD`가 가리키는 기본 브랜치입니다. 결과 저장소로의 이후 페치는 최초 클론에 이 옵션을 사용한 브랜치의 원격 추적 브랜치만 업데이트합니다. `--single-branch` 클론을 만들 때 원격 저장소의 `HEAD`가 어떤 브랜치도 가리키지 않았다면 원격 추적 브랜치는 만들어지지 않습니다.

`--tags`
`--no-tags`

:   태그를 클론할지 여부를 제어합니다. `--no-tags`를 지정하면 `remote.<remote>.tagOpt=--no-tags` 구성을 설정하여 이 옵션이 영구적으로 적용됩니다. 이렇게 하면 이후의 `git pull`과 `git fetch`가 어떤 태그도 따라가지 않습니다. 이후의 명시적인 태그 페치는 여전히 동작합니다([git-fetch(1)](git-fetch.md) 참고).

    기본적으로 태그는 클론되므로 `--tags`를 전달하는 것은 앞에 나온 `--no-tags`를 취소하는 경우가 아니면 보통 아무 동작도 하지 않습니다.

    `--single-branch`와 함께 사용하여 클론된 단일 브랜치 외에 다른 참조가 없는 브랜치를 클론하고 유지할 수 있습니다. 이는 예를 들어 검색 인덱싱을 위해 어떤 저장소의 기본 브랜치에 대한 최소 클론을 유지하는 데 유용합니다.

`--recurse-submodules[=<pathspec>]`

:   클론이 만들어진 후 제공된 `<pathspec>`을 기준으로 그 안의 서브모듈을 초기화하고 클론합니다. `=<pathspec>`을 제공하지 않으면 모든 서브모듈을 초기화하고 클론합니다. 여러 항목으로 구성된 pathspec의 경우 이 옵션을 여러 번 지정할 수 있습니다. 결과 클론의 `submodule.active`는 제공된 pathspec으로 설정되며, pathspec을 제공하지 않으면 "."(모든 서브모듈을 의미)으로 설정됩니다.

    서브모듈은 기본 설정을 사용하여 초기화되고 클론됩니다. 이는 클론이 끝난 직후 `git submodule update --init --recursive <pathspec>`을 실행하는 것과 같습니다. 클론된 저장소에 워크트리/체크아웃이 없으면(즉, `--no-checkout`/`-n`, `--bare`, `--mirror` 중 하나라도 지정된 경우) 이 옵션은 무시됩니다

`--shallow-submodules`
`--no-shallow-submodules`

:   클론되는 모든 서브모듈이 깊이 1의 얕은 클론이 됩니다.

`--remote-submodules`
`--no-remote-submodules`

:   클론되는 모든 서브모듈은 상위 프로젝트에 기록된 SHA-1 대신 서브모듈의 원격 추적 브랜치 상태를 사용하여 서브모듈을 업데이트합니다. `git submodule update`에 `--remote`를 전달하는 것과 같습니다.

`--separate-git-dir=<git-dir>`

:   클론된 저장소를 원래 있어야 할 곳에 두는 대신 지정한 디렉터리에 둔 다음, 그곳을 가리키는 파일 시스템 독립적인 Git 심볼릭 링크를 만듭니다. 그 결과 Git 저장소를 작업 트리와 분리할 수 있습니다.

`--ref-storage-format=<format>`

:   저장소에 사용할 참조 저장 `<format>`을 지정합니다. 추가 구성이 필요한 백엔드는 `<format>://<payload>` 형식으로 페이로드를 받습니다. 예를 들어 참조를 저장할 데이터베이스를 식별하는 연결 문자열입니다. 유효한 값은 다음과 같습니다.

    `files`

    :   packed-refs가 있는 느슨한 파일을 위한 형식입니다. 기본값입니다.

    `reftable`

    :   reftable 형식입니다.

`--ref-format=<format>`

:   `--ref-storage-format=<format>`의 사용 중단된 별칭입니다.

`--object-storage-format=<format>`

:   저장소에 사용할 객체 저장 `<format>`을 지정합니다. 추가 구성이 필요한 백엔드는 `<format>://<payload>` 형식으로 페이로드를 받습니다. 예를 들어 객체를 저장할 데이터베이스를 식별하는 경로나 연결 문자열입니다. 유효한 값은 다음과 같습니다.

    `files[://<path>]`

    :   느슨한 객체와 팩 파일을 위한 형식입니다. 기본값입니다.

        선택적 페이로드를 전달하여 객체를 저장할 다른 파일 시스템 경로를 지정할 수 있습니다. 상대 경로는 `$GIT_COMMON_DIR`을 기준으로 해석됩니다. 페이로드를 제공하지 않으면 기본값은 `$GIT_COMMON_DIR/objects`입니다. `GIT_OBJECT_DIRECTORY`가 설정되어 있으면 페이로드는 무시됩니다.

        로컬 클론(`--local` 참고)은 두 저장소 중 하나라도 기본값이 아닌 객체 저장 방식을 사용하면 일반 전송으로 대체됩니다.

`-j<n>`
`--jobs=<n>`

:   동시에 페치하는 서브모듈의 수입니다. 기본값은 `submodule.fetchJobs` 옵션입니다. 값이 0이면 적절한 기본값을 사용합니다.

`<repository>`

:   클론할 (원격일 수도 있는) `<repository>`입니다. 저장소를 지정하는 방법에 대한 자세한 내용은 아래의 [GIT URL](#URLS) 절을 참고하세요.

`<directory>`

:   클론할 새 디렉터리의 이름입니다. `<directory>`를 명시적으로 지정하지 않으면 원본 저장소의 "사람이 읽기 좋은(humanish)" 부분이 사용됩니다(`/path/to/repo.git`의 경우 `repo`, `host.xz:foo/.git`의 경우 `foo`). 기존 디렉터리로 클론하는 것은 디렉터리가 비어 있는 경우에만 허용됩니다.

`--bundle-uri=<uri>`

:   원격 저장소에서 페치하기 전에 주어진 `<uri>`에서 번들을 페치하고 데이터를 로컬 저장소에 풉니다. 번들의 참조는 숨겨진 `refs/bundle/*` 네임스페이스에 저장됩니다. 이 옵션은 `--depth`, `--shallow-since`, `--shallow-exclude`와 함께 사용할 수 없습니다.

## GIT URL<a id="URLS"></a>

일반적으로 URL에는 전송 프로토콜, 원격 서버의 주소, 저장소의 경로에 관한 정보가 포함됩니다. 전송 프로토콜에 따라 이 정보 중 일부가 없을 수 있습니다.

Git은 ssh, git, http, https 프로토콜을 지원합니다(또한 페치에는 ftp와 ftps를 사용할 수 있지만, 비효율적이고 사용 중단되었으므로 사용하지 마세요).

네이티브 전송(즉, `git://` URL)은 인증을 하지 않으므로 안전하지 않은 네트워크에서는 주의해서 사용해야 합니다.

이들과 함께 다음 구문을 사용할 수 있습니다.

- `ssh://[<user>@]<host>[:<port>]/<path-to-git-repo>`
- `git://<host>[:<port>]/<path-to-git-repo>`
- `http[s]://<host>[:<port>]/<path-to-git-repo>`
- `ftp[s]://<host>[:<port>]/<path-to-git-repo>`

ssh 프로토콜에서는 scp와 비슷한 대체 구문도 사용할 수 있습니다.

- `[<user>@]<host>:/<path-to-git-repo>`

이 구문은 첫 번째 콜론 앞에 슬래시가 없는 경우에만 인식됩니다. 이는 콜론을 포함하는 로컬 경로를 구별하는 데 도움이 됩니다. 예를 들어 로컬 경로 `foo:bar`는 ssh url로 잘못 해석되지 않도록 절대 경로나 .`/foo:bar`로 지정할 수 있습니다.

ssh 및 git 프로토콜은 추가로 `~<username>` 확장을 지원합니다.

- `ssh://[<user>@]<host>[:<port>]/~<user>/<path-to-git-repo>`
- `git://<host>[:<port>]/~<user>/<path-to-git-repo>`
- `[<user>@]<host>:~<user>/<path-to-git-repo>`

역시 Git이 네이티브로 지원하는 로컬 저장소의 경우 다음 구문을 사용할 수 있습니다.

- `/path/to/repo.git/`
- `file:///path/to/repo.git/`

이 두 구문은 전자가 `--local` 옵션을 암시한다는 점을 제외하면 대체로 동일합니다.

`git clone`, `git fetch`, `git pull`은 적절한 번들 파일도 받아들이지만 `git push`는 그렇지 않습니다. [git-bundle(1)](git-bundle.md)을 참고하세요.

Git이 특정 전송 프로토콜을 처리하는 방법을 모르면 `remote-<transport>` 원격 헬퍼가 있는 경우 이를 사용하려고 시도합니다. 원격 헬퍼를 명시적으로 요청하려면 다음 구문을 사용할 수 있습니다.

- `<transport>::<address>`

여기서 `<address>`는 경로, 서버와 경로, 또는 호출되는 특정 원격 헬퍼가 인식하는 임의의 URL 형태 문자열일 수 있습니다. 자세한 내용은 [gitremote-helpers(7)](gitremote-helpers.md)를 참고하세요.

이름이 비슷한 원격 저장소가 많이 있고 이들에 다른 형식을 사용하고 싶다면(사용하는 URL이 동작하는 URL로 다시 작성되도록), 다음 형식의 구성 섹션을 만들 수 있습니다.

```text
        [url "<actual-url-base>"]
                insteadOf = <other-url-base>
```

예를 들어 다음과 같이 하면,

```text
        [url "git://git.host.xz/"]
                insteadOf = host.xz:/path/to/
                insteadOf = work:
```

"work:repo.git"이나 "host.xz:/path/to/repo.git" 같은 URL은 URL을 받는 모든 상황에서 "git://git.host.xz/repo.git"으로 다시 작성됩니다.

푸시에 대해서만 URL을 다시 작성하려면 다음 형식의 구성 섹션을 만들 수 있습니다.

```text
        [url "<actual-url-base>"]
                pushInsteadOf = <other-url-base>
```

예를 들어 다음과 같이 하면,

```text
        [url "ssh://example.org/"]
                pushInsteadOf = git://example.org/
```

"git://example.org/path/to/repo.git" 같은 URL은 푸시할 때 "ssh://example.org/path/to/repo.git"으로 다시 작성되지만, 풀할 때는 여전히 원래 URL을 사용합니다.

## 예제

- 업스트림에서 클론하기:

    ```text
    $ git clone git://git.kernel.org/pub/scm/.../linux.git my-linux
    $ cd my-linux
    $ make
    ```

- 체크아웃하지 않고 현재 디렉터리에서 객체를 빌려 오는 로컬 클론 만들기:

    ```text
    $ git clone -l -s -n . ../copy
    $ cd ../copy
    $ git show-branch
    ```

- 기존 로컬 디렉터리에서 객체를 빌려 오면서 업스트림에서 클론하기:

    ```text
    $ git clone --reference /git/linux.git \
            git://git.kernel.org/pub/scm/.../linux.git \
            my-linux
    $ cd my-linux
    ```

- 변경 사항을 공개적으로 게시하기 위한 베어 저장소 만들기:

    ```text
    $ git clone --bare -l /home/proj/.git /pub/scm/proj.git
    ```

- 다른 사용자의 로컬 저장소 클론하기:

    ```text
    $ git clone --no-local /home/otheruser/proj.git /pub/scm/proj.git
    ```

## 구성

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

`init.templateDir`

:   템플릿을 복사해 올 디렉터리를 지정합니다. ([git-init(1)](git-init.md)의 "TEMPLATE DIRECTORY" 섹션을 참고하세요.)

`init.defaultBranch`

:   예를 들어 새 저장소를 초기화할 때 기본 브랜치 이름을 재정의할 수 있게 합니다.

`init.defaultObjectFormat`

:   새 저장소의 기본 객체 형식을 재정의할 수 있게 합니다. [git-init(1)](git-init.md)의 `--object-format=`을 참고하세요. 명령줄 옵션과 `GIT_DEFAULT_HASH` 환경 변수 모두 이 구성보다 우선합니다.

`init.defaultRefStorageFormat`

:   새 저장소의 기본 참조 저장 형식을 재정의할 수 있게 합니다. [git-init(1)](git-init.md)의 `--ref-storage-format=`을 참고하세요. 명령줄 옵션과 `GIT_DEFAULT_REF_STORAGE_FORMAT` 환경 변수 모두 이 구성보다 우선합니다.

`init.defaultRefFormat`

:   `init.defaultRefStorageFormat`의 사용 중단된 별칭입니다.

`init.defaultObjectStorageFormat`

:   새 저장소의 기본 객체 저장 형식을 재정의할 수 있게 합니다. [git-init(1)](git-init.md)의 `--object-storage-format=`을 참고하세요. 명령줄 옵션과 `GIT_DEFAULT_OBJECT_STORAGE_FORMAT` 환경 변수 모두 이 구성보다 우선합니다.

init.defaultSubmodulePathConfig

:   `git init`과 `git clone`이 `extensions.submodulePathConfig`를 자동으로 `true`로 설정할지 지정하는 불리언입니다. 이를 통해 모든 새 저장소가 서브모듈 경로 확장을 자동으로 사용할 수 있습니다. 설정하지 않으면 기본값은 `false`입니다.

`clone.defaultRemoteName`

:   저장소를 클론할 때 만들 원격 저장소의 이름입니다. 기본값은 `origin`입니다. 명령줄 옵션 `--origin`을 전달하여 재정의할 수 있습니다.

`clone.rejectShallow`

:   얕은 저장소이면 저장소 클론을 거부합니다. 명령줄에 `--reject-shallow` 옵션을 전달하여 재정의할 수 있습니다.

`clone.filterSubmodules`

:   부분 클론 필터가 제공되고([git-rev-list(1)](git-rev-list.md)의 `--filter` 참고) `--recurse-submodules`를 사용하면 서브모듈에도 필터를 적용합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
