<!-- 원문: https://git-scm.com/docs/gitmodules | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitmodules(5)

## 이름

gitmodules - 서브모듈 속성 정의

## 개요

$GIT_WORK_TREE/.gitmodules

## 설명

Git 작업 트리의 최상위 디렉터리에 있는 `.gitmodules` 파일은 [git-config(1)](git-config.md)의 요구 사항에 맞는 구문을 사용하는 텍스트 파일입니다.

이 파일에는 서브모듈마다 하위 섹션이 하나씩 있으며, 하위 섹션 값은 서브모듈의 이름입니다. 이름은 *git submodule add*의 `--name` 옵션으로 지정하지 않은 한 서브모듈을 추가한 경로로 설정됩니다. 각 서브모듈 섹션에는 다음 필수 키도 들어 있습니다.

submodule.&lt;name&gt;.path

:   Git 작업 트리의 최상위 디렉터리를 기준으로, 서브모듈이 체크아웃될 것으로 예상되는 경로를 정의합니다. 경로 이름은 `/`로 끝나면 안 됩니다. 모든 서브모듈 경로는 `.gitmodules` 파일 안에서 고유해야 합니다.

submodule.&lt;name&gt;.url

:   서브모듈 저장소를 클론할 수 있는 URL을 정의합니다. [git-clone(1)](git-clone.md)에 바로 전달할 수 있는 절대 URL이거나, (.`/` 또는 `../`로 시작하는 경우) 상위 프로젝트의 origin 저장소를 기준으로 한 상대 위치일 수 있습니다.

그 밖에 여러 선택적 키가 있습니다.

submodule.&lt;name&gt;.update

:   지정한 서브모듈의 기본 업데이트 절차, 즉 상위 프로젝트에서 `git submodule update` 명령이 서브모듈을 어떻게 업데이트하는지 정의합니다. 이 값은 `git submodule init`이 같은 이름의 구성 변수를 초기화하는 데만 사용합니다. 여기서 허용되는 값은 *checkout*, *rebase*, *merge*, *none*이며, *!command*는 (보안상의 이유로) 허용되지 않습니다. 자세한 내용은 [git-submodule(1)](git-submodule.md)의 *update* 명령 설명을 참고하세요.

submodule.&lt;name&gt;.branch

:   업스트림 서브모듈의 업데이트를 추적하기 위한 원격 브랜치 이름입니다. 이 옵션을 지정하지 않으면 기본값은 원격 `HEAD`입니다. 특수 값 .은 서브모듈의 브랜치 이름이 현재 저장소의 현재 브랜치와 같은 이름이어야 함을 나타내는 데 사용합니다. 자세한 내용은 [git-submodule(1)](git-submodule.md)의 `--remote` 문서를 참고하세요.

submodule.&lt;name&gt;.fetchRecurseSubmodules

:   이 옵션은 이 서브모듈의 재귀적 페치를 제어하는 데 사용할 수 있습니다. 상위 프로젝트의 `.git/config`에 있는 서브모듈 항목에도 이 옵션이 있으면, 그 설정이 `.gitmodules`에 있는 설정을 재정의합니다. 두 설정 모두 명령줄에서 `git fetch`와 `git pull`에 `--[no-]recurse-submodules` 옵션을 사용하여 재정의할 수 있습니다.

submodule.&lt;name&gt;.ignore

:   `git status`와 diff 계열 명령이 어떤 상황에서 서브모듈을 수정된 것으로 표시하는지 정의합니다. 다음 값을 지원합니다.

    all

    :   서브모듈은 결코 수정된 것으로 간주되지 않습니다(다만 스테이징된 경우에는 status와 commit의 출력에 나타남). (`new commits`)가 있는 서브모듈의 추가는 `git add --force` &lt;submodule.`path`&gt;를 사용하여 재정의할 수 있습니다. 이 설정은 `status`, `update-index`, `diff`, 그리고 (내부적으로 `diff`를 사용하는) `log`에 영향을 줍니다.

    dirty

    :   서브모듈 작업 트리의 모든 변경 사항을 무시하고, 서브모듈의 `HEAD`와 상위 프로젝트에 기록된 상태 사이의 커밋된 차이만 고려합니다.

    untracked

    :   서브모듈의 추적되지 않는 파일만 무시합니다. 커밋된 차이와 추적 파일의 수정 사항은 표시됩니다.

    none

    :   서브모듈의 수정 사항을 무시하지 않으며, 커밋된 차이와 추적 파일 및 추적되지 않는 파일의 수정 사항을 모두 표시합니다. 이것이 기본 옵션입니다.

    상위 프로젝트의 `.git/config`에 있는 서브모듈 항목에도 이 옵션이 있으면, 그 설정이 `.gitmodules`에 있는 설정을 재정의합니다.

    두 설정 모두 명령줄에서 `--ignore-submodules` 옵션을 사용하여 재정의할 수 있습니다. `git submodule` 명령은 이 설정의 영향을 받지 않습니다.

submodule.&lt;name&gt;.shallow

:   true로 설정하면, 사용자가 얕지 않은 클론을 명시적으로 요청하지 않는 한 이 서브모듈은 얕은 클론(기록 깊이 1)으로 클론됩니다.

## 참고

Git은 작업 트리 안의 `.gitmodules` 파일이 심볼릭 링크인 것을 허용하지 않으며, 그런 트리 항목의 체크아웃을 거부합니다. 이렇게 하면 파일을 인덱스나 트리에서 접근할 때와 파일 시스템에서 접근할 때의 동작이 일관되게 유지되며, Git이 파일 내용의 보안 검사를 안정적으로 강제하는 데 도움이 됩니다.

## 예제

다음 `.gitmodules` 파일을 살펴보세요.

```text
[submodule "libfoo"]
        path = include/foo
        url = git://foo.com/git/lib.git

[submodule "libbar"]
        path = include/bar
        url = git://bar.com/git/lib.git
```

이 파일은 `libfoo`와 `libbar`라는 두 서브모듈을 정의합니다. 이들은 경로 `include/foo`와 `include/bar`에 체크아웃될 것으로 예상되며, 두 서브모듈 모두 클론에 사용할 수 있는 URL이 지정되어 있습니다.

## 함께 보기

[git-submodule(1)](git-submodule.md), [gitsubmodules(7)](gitsubmodules.md), [git-config(1)](git-config.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
