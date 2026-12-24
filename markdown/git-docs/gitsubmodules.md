<!-- 원문: https://git-scm.com/docs/gitsubmodules | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitsubmodules(7)

## 이름

gitsubmodules - 저장소 안에 다른 저장소 마운트하기

## 개요

```text
.gitmodules, $GIT_DIR/config
```

```text
git submodule
git <command> --recurse-submodules
```

## 설명

서브모듈은 다른 저장소 안에 내장된 저장소입니다. 서브모듈에는 자체 기록이 있으며, 서브모듈이 내장된 저장소를 상위 프로젝트(superproject)라고 합니다.

파일 시스템에서 서브모듈은 보통(항상 그런 것은 아님. 아래 [형태](#FORMS) 참고) (i) 상위 프로젝트의 `$GIT_DIR/modules/` 디렉터리 아래에 있는 Git 디렉터리, (ii) 상위 프로젝트의 작업 디렉터리 안에 있는 작업 디렉터리, 그리고 (i)을 가리키는, 서브모듈 작업 디렉터리의 루트에 있는 `.git` 파일로 이루어집니다.

서브모듈의 Git 디렉터리가 `$GIT_DIR/modules/foo/`에 있고 작업 디렉터리가 `path/to/bar/`에 있다고 하면, 상위 프로젝트는 트리의 `path/to/bar`에 있는 `gitlink` 항목과 `.gitmodules` 파일([gitmodules(5)](gitmodules.md) 참고)에 있는 `submodule.foo.path = path/to/bar` 형식의 항목을 통해 서브모듈을 추적합니다.

`gitlink` 항목에는 상위 프로젝트가 서브모듈의 작업 디렉터리가 있어야 한다고 예상하는 커밋의 객체 이름이 들어 있습니다.

`.gitmodules` 파일의 `submodule.foo.*` 섹션은 Git의 사용자용 명령 계층에 추가 힌트를 제공합니다. 예를 들어 `submodule.foo.url` 설정은 서브모듈을 어디에서 얻을지 지정합니다.

서브모듈은 적어도 다음 두 가지 사용 사례에 사용할 수 있습니다.

1. 독립된 기록을 유지하면서 다른 프로젝트 사용하기. 서브모듈을 사용하면 두 프로젝트의 기록을 분리해 두면서 다른 프로젝트의 작업 트리를 자신의 작업 트리 안에 포함할 수 있습니다. 또한 서브모듈은 임의의 버전에 고정되므로, 다른 프로젝트를 상위 프로젝트에 영향을 주지 않고 독립적으로 개발할 수 있으며, 상위 프로젝트는 원할 때만 새 버전에 맞출 수 있습니다.
2. (논리적으로 단일한) 프로젝트를 여러 저장소로 나누고 다시 하나로 묶기. 더 세분화된 접근을 위해 Git 구현의 현재 한계를 극복하는 데 사용할 수 있습니다.

    - Git 저장소의 크기: 현재 형태의 Git은 트리 간 델타 계산으로 압축되지 않는 내용을 담은 대규모 저장소에서 확장성이 좋지 않습니다. 예를 들어 서브모듈을 사용하여 큰 바이너리 자산을 보관하고, 로컬에 큰 기록을 두지 않도록 이 저장소들을 얕게 클론할 수 있습니다.
    - 전송 크기: 현재 형태의 Git은 전체 작업 트리가 있어야 합니다. 페치나 클론에서 부분 트리의 전송을 허용하지 않습니다. 작업하는 프로젝트가 상위 프로젝트에 서브모듈로 함께 묶인 여러 저장소로 이루어져 있으면, 관심 없는 저장소의 작업 트리는 페치하지 않을 수 있습니다.
    - 접근 제어: 서브모듈에 대한 사용자 접근을 제한하여, 사용자마다 다른 읽기/쓰기 정책을 구현하는 데 사용할 수 있습니다.

## 서브모듈의 구성

서브모듈 작업은 다음 메커니즘을 사용하여 구성할 수 있습니다(우선순위가 높은 것부터 낮은 것 순).

- pathspec의 일부로 서브모듈을 받는 것을 지원하는 명령의 명령줄. 대부분의 명령에는 서브모듈로 재귀할지 지정하는 불리언 플래그 `--recurse-submodules`가 있습니다. `grep`과 `checkout`이 그 예입니다. `fetch`와 `push` 같은 일부 명령은 열거형 값을 받으며, 서브모듈이 어떻게 영향을 받는지 지정할 수 있습니다.
- 서브모듈 안의 구성. 여기에는 서브모듈의 `$GIT_DIR/config`뿐 아니라, 서브모듈 안에서 명령의 동작을 지정하는 `.gitattributes`나 `.gitignore` 파일 같은 트리 안의 설정도 포함됩니다.

    예를 들어 상위 프로젝트에서 `git status --ignore-submodules=none`을 실행하면 서브모듈의 `.gitignore` 파일의 효과를 볼 수 있습니다. 이 명령은 서브모듈의 `.gitignore` 파일에 주의를 기울이면서 서브모듈에서 `status`를 실행하여 서브모듈의 작업 디렉터리에서 정보를 수집합니다.

    서브모듈의 `$GIT_DIR/config` 파일은 상위 프로젝트에서 `git push --recurse-submodules=check`를 실행할 때 작용합니다. 이 명령은 어떤 원격 저장소에도 게시되지 않은 변경 사항이 서브모듈에 있는지 확인하기 때문입니다. 원격 저장소는 평소와 같이 서브모듈의 `$GIT_DIR/config` 파일에 구성됩니다.

- 상위 프로젝트의 구성 파일 `$GIT_DIR/config`. Git은 활성 서브모듈로만 재귀합니다(아래 ["활성 서브모듈"](#ACTIVE_SUBMODULES) 절 참고).

    서브모듈이 아직 초기화되지 않았으면 서브모듈 안의 구성이 아직 존재하지 않으므로, 예를 들어 서브모듈을 어디에서 얻을지는 여기에 구성됩니다.

- 상위 프로젝트 안의 `.gitmodules` 파일. 프로젝트는 보통 이 파일을 사용하여, 서브모듈의 이름과 경로 사이에 필요한 매핑과 업스트림 저장소 모음에 대한 기본값을 제안합니다.

    이 파일은 주로 상위 프로젝트에 있는 서브모듈의 이름과 경로 사이의 매핑 역할을 하며, 이를 통해 서브모듈의 Git 디렉터리를 찾을 수 있습니다.

    서브모듈이 한 번도 초기화되지 않았으면 이곳이 서브모듈 구성을 찾을 수 있는 유일한 곳입니다. 서브모듈을 어디에서 얻을지 지정하는 마지막 폴백 역할을 합니다.

## 형태 {#FORMS}

서브모듈은 다음과 같은 형태를 가질 수 있습니다.

- DESCRIPTION에 설명된 기본 형태로, Git 디렉터리, 작업 디렉터리, `gitlink`, `.gitmodules` 항목이 있습니다.
- "구형(Old-form)" 서브모듈: `.git` 디렉터리가 내장된 작업 디렉터리와, 상위 프로젝트의 추적용 `gitlink` 및 `.gitmodules` 항목. 보통 이전 버전의 Git으로 생성한 저장소에서 볼 수 있습니다.

    이런 구형 저장소를 수동으로 구성할 수도 있습니다.

    초기화를 해제하거나 삭제하면(아래 참고), 서브모듈의 Git 디렉터리는 상위 프로젝트의 `$GIT_DIR/modules/<name>/`으로 자동으로 옮겨집니다.

- 초기화 해제된 서브모듈: `gitlink`와 `.gitmodules` 항목은 있지만 서브모듈 작업 디렉터리가 없습니다. 초기화를 해제해도 Git 디렉터리는 유지되므로 서브모듈의 Git 디렉터리는 있을 수 있습니다. 작업 디렉터리여야 할 디렉터리는 대신 비어 있습니다.

    서브모듈은 `git submodule deinit`을 실행하여 초기화를 해제할 수 있습니다. 이 명령은 작업 디렉터리를 비우는 것 외에는 상위 프로젝트의 `$GIT_DIR/config` 파일만 수정하므로, 상위 프로젝트의 기록은 영향을 받지 않습니다. `git submodule init`으로 되돌릴 수 있습니다.

- 삭제된 서브모듈: 서브모듈은 `git rm <submodule-path>` &amp;&amp; `git commit`을 실행하여 삭제할 수 있습니다. `git revert`로 되돌릴 수 있습니다.

    삭제하면 상위 프로젝트의 추적 데이터, 즉 `gitlink` 항목과 `.gitmodules` 파일의 섹션이 모두 제거됩니다. 서브모듈의 작업 디렉터리는 파일 시스템에서 제거되지만, 다른 저장소에서 페치하지 않고도 과거 커밋을 체크아웃할 수 있도록 Git 디렉터리는 유지됩니다.

    서브모듈을 완전히 제거하려면 `$GIT_DIR/modules/<name>/`을 수동으로 삭제합니다.

## 활성 서브모듈 {#ACTIVE_SUBMODULES}

서브모듈은 다음과 같은 경우 활성으로 간주됩니다.

1. `submodule.<name>.active`가 `true`로 설정된 경우

    또는

2. 서브모듈의 경로가 `submodule.active`의 pathspec과 일치하는 경우

    또는

3. `submodule.<name>.url`이 설정된 경우

이 조건들은 이 순서대로 평가됩니다.

예를 들면 다음과 같습니다.

```text
[submodule "foo"]
  active = false
  url = https://example.org/foo
[submodule "bar"]
  active = true
  url = https://example.org/bar
[submodule "baz"]
  url = https://example.org/baz
```

위 구성에서는 서브모듈 *bar*와 *baz*만 활성입니다. *bar*는 (1) 때문이고 *baz*는 (3) 때문입니다. *foo*는 (1)이 (3)보다 우선하므로 비활성입니다.

(3)은 역사적인 잔재이며, (1)과 (2)가 서브모듈이 활성이 아니라고 지정하면 무시됩니다. 다시 말해, `submodule.<name>.active`가 `false`로 설정되어 있거나 서브모듈의 경로가 `submodule.active`의 pathspec에서 제외되어 있으면, url이 있는지 여부는 중요하지 않습니다. 다음 예가 이를 보여 줍니다.

```text
[submodule "foo"]
  active = true
  url = https://example.org/foo
[submodule "bar"]
  url = https://example.org/bar
[submodule "baz"]
  url = https://example.org/baz
[submodule "bob"]
  ignore = true
[submodule]
  active = b*
  active = :(exclude) baz
```

여기서는 *baz*를 제외한 모든 서브모듈(foo, bar, bob)이 활성입니다. *foo*는 자체 active 플래그 때문이고, 나머지는 모두 submodule active pathspec 때문입니다. 이 pathspec은 .url 필드의 유무와 관계없이 *baz*를 제외하고 *b*로 시작하는 모든 서브모듈도 활성임을 지정합니다.

## 서드파티 라이브러리를 위한 작업 흐름

```text
# Add a submodule
git submodule add <URL> <path>
```

```text
# Occasionally update the submodule to a new version:
git -C <path> checkout <new-version>
git add <path>
git commit -m "update submodule to new version"
```

```text
# See the list of submodules in a superproject
git submodule status
```

```text
# See FORMS on removing submodules
```

## 인위적으로 나눈 저장소를 위한 작업 흐름

```text
# Enable recursion for relevant commands, such that
# regular commands recurse into submodules by default
git config --global submodule.recurse true
```

```text
# Unlike most other commands below, clone still needs
# its own recurse flag:
git clone --recurse <URL> <directory>
cd <directory>
```

```text
# Get to know the code:
git grep foo
git ls-files --recurse-submodules
```

!!! note "Note"

    `git ls-files`에도 자체 `--recurse-submodules` 플래그가 필요합니다.

```text
# Get new code
git fetch
git pull --rebase
```

```text
# Change worktree
git checkout
git reset
```

## 구현 세부 사항

서브모듈이 있는 저장소를 클론하거나 풀할 때 서브모듈은 기본적으로 체크아웃되지 않습니다. `clone`이 서브모듈로 재귀하도록 지시할 수 있습니다. `git submodule`의 `init`과 `update` 하위 명령은 서브모듈이 작업 트리에 적절한 리비전으로 체크아웃된 상태를 유지합니다. 또는 `submodule.recurse`를 설정하여 `checkout`이 서브모듈로 재귀하게 할 수 있습니다(`submodule.recurse`는 다른 Git 명령에도 영향을 줍니다. 전체 목록은 [git-config(1)](git-config.md) 참고).

## 함께 보기

[git-submodule(1)](git-submodule.md), [gitmodules(5)](gitmodules.md).

## GIT

[git(1)](git.md) 모음의 일부입니다.
