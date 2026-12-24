<!-- 원문: https://git-scm.com/docs/git-init | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-init(1)

## 이름

git-init - 빈 Git 저장소를 생성하거나 기존 저장소를 다시 초기화하기

## 개요

```text
git init [-q | --quiet] [--bare] [--template=<template-directory>]
	 [--separate-git-dir <git-dir>] [--object-format=<format>]
	 [--ref-storage-format=<format>] [--object-storage-format=<format>]
	 [-b <branch-name> | --initial-branch=<branch-name>]
	 [--shared[=<permissions>]] [<directory>]
```

## 설명

이 명령은 빈 Git 저장소를 생성합니다. 기본적으로 `objects`, `refs/heads`, `refs/tags`를 위한 하위 디렉터리와 템플릿 파일이 있는 `.git` 디렉터리입니다. 커밋이 없는 초기 브랜치가 생성됩니다(이름은 아래 `--initial-branch` 옵션 참고).

`GIT_DIR` 환경 변수가 설정되어 있으면 저장소의 기반으로 .`/.git` 대신 사용할 경로를 지정합니다.

`GIT_OBJECT_DIRECTORY` 환경 변수로 객체 저장 디렉터리를 지정하면 그 아래에 sha1 디렉터리가 생성됩니다. 그렇지 않으면 기본 `$GIT_DIR/objects` 디렉터리가 사용됩니다.

기존 저장소에서 `git init`을 실행하는 것은 안전합니다. 이미 있는 것을 덮어쓰지 않습니다. `git init`을 다시 실행하는 주된 이유는 새로 추가된 템플릿을 가져오기 위해서입니다(또는 `--separate-git-dir`이 주어진 경우 저장소를 다른 곳으로 옮기기 위해서입니다).

## 옵션

`-q`
`--quiet`

:   오류 메시지와 경고 메시지만 출력합니다. 다른 모든 출력은 표시되지 않습니다.

`--bare`

:   베어 저장소를 생성합니다. `GIT_DIR` 환경 변수가 설정되지 않은 경우 현재 작업 디렉터리로 설정됩니다.

`--object-format=<format>`

:   저장소에 대해 주어진 객체 `<format>`(해시 알고리즘)을 지정합니다. 유효한 값은 `sha1`과 (활성화된 경우) `sha256`입니다. 기본값은 `sha1`입니다.

    참고: 현재 SHA-256 저장소와 SHA-1 저장소 사이에는 상호 운용성이 없습니다.

과거에는 이러한 상호 운용성 기능을 도입할 때 SHA-256 저장소에 하위 호환되지 않는 변경이 필요할 수 있다고 경고했습니다. 현재는 호환되는 변경만 예상합니다. 또한 그러한 변경이 필요한 것으로 밝혀지더라도, 현재의 Git으로 생성한 SHA-256 저장소는 데이터 손실 없이 향후 버전의 Git에서 사용할 수 있을 것으로 예상됩니다.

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

`--template=<template-directory>`

:   템플릿을 가져올 디렉터리를 지정합니다. (아래 "템플릿 디렉터리" 절을 참고하세요.)

`--separate-git-dir=<git-dir>`

:   저장소를 `$GIT_DIR` 또는 .`/.git/`의 디렉터리로 초기화하는 대신, 실제 저장소의 경로가 담긴 텍스트 파일을 그곳에 생성합니다. 이 파일은 파일 시스템에 구애받지 않는 저장소에 대한 Git 심볼릭 링크 역할을 합니다.

    다시 초기화하는 경우 저장소는 지정한 경로로 옮겨집니다.

`-b <branch-name>`
`--initial-branch=<branch-name>`

:   새로 생성된 저장소의 초기 브랜치에 `<branch-name>`을 사용합니다. 지정하지 않으면 기본 이름을 사용합니다(현재 `master`이지만 Git 3.0이 출시되면 `main`으로 변경됩니다). 기본 이름은 `init.defaultBranch` 구성 변수로 사용자 지정할 수 있습니다.

`--shared[=(false|true|umask|group|all|world|everybody|<perm>)]`

:   Git 저장소를 여러 사용자가 공유하도록 지정합니다. 이렇게 하면 같은 그룹에 속한 사용자가 해당 저장소로 푸시할 수 있습니다. 지정하면 `$GIT_DIR` 아래의 파일과 디렉터리가 요청된 권한으로 생성되도록 구성 변수 `core.sharedRepository`가 설정됩니다. 지정하지 않으면 Git은 `umask`(2)가 보고하는 권한을 사용합니다.

    이 옵션은 다음 값을 가질 수 있으며, 값이 주어지지 않으면 기본값은 `group`입니다.

    `umask`
    `false`

    :   `umask`(2)가 보고하는 권한을 사용합니다. `--shared`를 지정하지 않은 경우의 기본값입니다.

    `group`
    `true`

    :   저장소를 그룹이 쓸 수 있게 만듭니다(git 그룹이 모든 사용자의 기본 그룹이 아닐 수 있으므로 `g+sx`도 적용합니다). 이는 다른 면에서는 안전한 `umask`(2) 값의 권한을 완화하는 데 사용됩니다. umask는 다른 권한 비트에 여전히 적용됩니다(예: umask가 `0022`이면 `group`을 사용해도 다른(그룹 외) 사용자의 읽기 권한이 제거되지 않습니다). 저장소 권한을 정확하게 지정하는 방법은 `0xxx`를 참고하세요.

    `all`
    `world`
    `everybody`

    :   `group`과 같지만, 모든 사용자가 저장소를 읽을 수 있게 만듭니다.

    `<perm>`

    :   `<perm>`은 `0`이 앞에 붙은 3자리 8진수이며, 각 파일은 `<perm>` 모드를 갖습니다. `<perm>`은 (`group`이나 `all`처럼 권한을 완화하기만 하는 것이 아니라) 사용자의 `umask`(2) 값을 재정의합니다. `0640`은 그룹이 읽을 수 있지만 그룹이 쓸 수 없고 다른 사용자는 접근할 수 없는 저장소를 생성합니다. `0660`은 현재 사용자와 그룹이 읽고 쓸 수 있지만 다른 사용자는 접근할 수 없는 저장소를 생성합니다(디렉터리와 실행 파일은 해당 사용자 부류의 `r` 비트에서 `x` 비트를 얻습니다).

공유 저장소에서는 기본적으로 구성 플래그 `receive.denyNonFastForwards`가 활성화되어 있으므로, non fast-forward 푸시를 강제로 할 수 없습니다.

`<directory>`를 제공하면 명령이 그 안에서 실행됩니다. 이 디렉터리가 존재하지 않으면 생성됩니다.

## 템플릿 디렉터리

템플릿 디렉터리에서 이름이 점으로 시작하지 않는 파일과 디렉터리는 `$GIT_DIR`이 생성된 후 그곳에 복사됩니다.

템플릿 디렉터리는 다음 중 하나입니다(순서대로).

- `--template` 옵션으로 주어진 인수
- `$GIT_TEMPLATE_DIR` 환경 변수의 내용
- `init.templateDir` 구성 변수
- 기본 템플릿 디렉터리: `/usr/share/git-core/templates`

기본 템플릿 디렉터리에는 일부 디렉터리 구조, 권장 "제외 패턴"([gitignore(5)](gitignore.md) 참고), 샘플 훅 파일이 포함되어 있습니다.

샘플 훅은 기본적으로 모두 비활성화되어 있습니다. 샘플 훅 중 하나를 활성화하려면 `.sample` 접미사를 제거하여 이름을 바꿉니다.

훅 실행에 관한 더 일반적인 정보는 [githooks(5)](githooks.md)를 참고하세요.

## 예제

기존 코드베이스에 대한 새 Git 저장소 시작하기

:   <span></span>

    ```text
    $ cd /path/to/my/codebase
    $ git init      (1)
    $ git add .     (2)
    $ git commit    (3)
    ```

    1. `/path/to/my/codebase/.git` 디렉터리를 만듭니다.
    2. 기존 파일을 모두 인덱스에 추가합니다.
    3. 원래 상태를 히스토리의 첫 커밋으로 기록합니다.

## 구성

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

`init.templateDir`

:   템플릿을 복사해 올 디렉터리를 지정합니다.

`init.defaultBranch`

:   예를 들어 새 저장소를 초기화할 때 기본 브랜치 이름을 재정의할 수 있게 합니다.

`init.defaultObjectFormat`

:   새 저장소의 기본 객체 형식을 재정의할 수 있게 합니다. [git-init(1)](#)의 `--object-format=`을 참고하세요. 명령줄 옵션과 `GIT_DEFAULT_HASH` 환경 변수 모두 이 구성보다 우선합니다.

`init.defaultRefStorageFormat`

:   새 저장소의 기본 참조 저장 형식을 재정의할 수 있게 합니다. [git-init(1)](#)의 `--ref-storage-format=`을 참고하세요. 명령줄 옵션과 `GIT_DEFAULT_REF_STORAGE_FORMAT` 환경 변수 모두 이 구성보다 우선합니다.

`init.defaultRefFormat`

:   `init.defaultRefStorageFormat`의 사용 중단된 별칭입니다.

`init.defaultObjectStorageFormat`

:   새 저장소의 기본 객체 저장 형식을 재정의할 수 있게 합니다. [git-init(1)](#)의 `--object-storage-format=`을 참고하세요. 명령줄 옵션과 `GIT_DEFAULT_OBJECT_STORAGE_FORMAT` 환경 변수 모두 이 구성보다 우선합니다.

init.defaultSubmodulePathConfig

:   `git init`과 `git clone`이 `extensions.submodulePathConfig`를 자동으로 `true`로 설정할지 지정하는 불리언입니다. 이를 통해 모든 새 저장소가 서브모듈 경로 확장을 자동으로 사용할 수 있습니다. 설정하지 않으면 기본값은 `false`입니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
