<!-- 원문: https://git-scm.com/docs/git-remote | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-remote(1)

## 이름

git-remote - 추적하는 저장소 집합 관리하기

## 개요

```text
git remote [-v | --verbose]
git remote add [-t <branch>] [-m <master>] [-f] [--[no-]tags] [--mirror=(fetch|push)] <name> <URL>
git remote rename [--[no-]progress] <old> <new>
git remote remove <name>
git remote set-head <name> (-a | --auto | -d | --delete | <branch>)
git remote set-branches [--add] <name> <branch>…
git remote get-url [--push] [--all] <name>
git remote set-url [--push] <name> <newurl> [<oldurl>]
git remote set-url --add [--push] <name> <newurl>
git remote set-url --delete [--push] <name> <URL>
git remote [-v | --verbose] show [-n] <name>…
git remote prune [-n | --dry-run] <name>…
git remote [-v | --verbose] update [-p | --prune] [(<group> | <remote>)…]
```

## 설명

브랜치를 추적하는 저장소("원격 저장소")의 집합을 관리합니다.

`git remote`는 로컬 저장소, 즉 그 구성과 참조만 변경하며 원격 저장소는 절대 수정하지 않습니다. `show`, `prune`, `update`, `set-head --auto` 같은 일부 하위 명령은 원격 저장소에 접속하여 읽기를 합니다.

## 옵션

`-v`
`--verbose`

:   조금 더 자세하게 출력하며, 이름 뒤에 원격 URL을 표시합니다. 프로미서 원격 저장소의 경우 어떤 필터(`blob:none` 등)가 구성되어 있는지도 표시합니다. 참고: 이 옵션은 `remote`와 하위 명령 사이에 두어야 합니다.

## 명령

인수가 없으면 기존 원격 저장소의 목록을 표시합니다. 원격 저장소에 대한 작업을 수행하는 여러 하위 명령을 사용할 수 있습니다.

`add`

:   `<URL>`에 있는 저장소에 대해 이름이 `<name>`인 원격 저장소를 추가합니다. 그런 다음 `git fetch <name>` 명령을 사용하여 원격 추적 브랜치 `<name>/<branch>`를 만들고 업데이트할 수 있습니다.

    `-f` 옵션을 사용하면 원격 저장소 정보를 설정한 직후 `git fetch <name>`을 실행합니다.

    `--tags` 옵션을 사용하면 `git fetch <name>`이 원격 저장소의 모든 태그를 가져옵니다.

    `--no-tags` 옵션을 사용하면 `git fetch <name>`이 원격 저장소의 태그를 가져오지 않습니다.

    기본적으로 페치된 브랜치에 있는 태그만 가져옵니다([git-fetch(1)](git-fetch.md) 참고).

    `-t <branch>` 옵션을 사용하면, `refs/remotes/<name>/` 네임스페이스 아래에서 모든 브랜치를 추적하는 원격 저장소의 기본 글롭 refspec 대신, `<branch>`만 추적하는 refspec을 만듭니다. `-t <branch>`를 둘 이상 지정하면 모든 브랜치를 가져오지 않고 여러 브랜치를 추적할 수 있습니다.

    `-m <master>` 옵션을 사용하면 심볼릭 참조 `refs/remotes/<name>/HEAD`가 원격 저장소의 `<master>` 브랜치를 가리키도록 설정합니다. set-head 명령도 참고하세요.

    `--mirror=fetch`로 페치 미러를 만들면 참조가 `refs/remotes/` 네임스페이스에 저장되지 않고, 원격 저장소의 `refs/`에 있는 모든 것이 로컬 저장소의 `refs/`로 직접 미러링됩니다. 페치하면 로컬 커밋을 덮어쓰게 되므로, 이 옵션은 베어 저장소에서만 의미가 있습니다.

    `--mirror=push`로 푸시 미러를 만들면 `git push`는 항상 `--mirror`가 전달된 것처럼 동작합니다.

`rename`

:   이름이 `<old>`인 원격 저장소의 이름을 `<new>`로 바꿉니다. 원격 저장소의 모든 원격 추적 브랜치와 구성 설정이 업데이트됩니다.

    `<old>`와 `<new>`가 같고 `<old>`가 `$GIT_DIR/remotes` 또는 `$GIT_DIR/branches` 아래의 파일이면, 원격 저장소를 구성 파일 형식으로 변환합니다.

`remove`
`rm`

:   이름이 `<name>`인 원격 저장소를 제거합니다. 원격 저장소의 모든 원격 추적 브랜치와 구성 설정이 제거됩니다.

`set-head`

:   지정한 원격 저장소의 기본 브랜치(즉 심볼릭 참조 `refs/remotes/<name>/HEAD`의 대상)를 설정하거나 삭제합니다. 원격 저장소에 기본 브랜치가 반드시 있어야 하는 것은 아니지만, 있으면 특정 브랜치 대신 원격 저장소의 이름을 지정할 수 있습니다. 예를 들어 `origin`의 기본 브랜치가 `master`로 설정되어 있으면, 보통 `origin/master`를 지정하는 모든 곳에 `origin`을 지정할 수 있습니다.

    `-d` 또는 `--delete`를 사용하면 심볼릭 참조 `refs/remotes/<name>/HEAD`가 삭제됩니다.

    `-a` 또는 `--auto`를 사용하면 원격 저장소에 질의하여 `HEAD`를 확인한 다음, 심볼릭 참조 `refs/remotes/<name>/HEAD`를 같은 브랜치로 설정합니다. 예를 들어 원격 저장소의 `HEAD`가 `next`를 가리키면, `git remote set-head origin -a`는 심볼릭 참조 `refs/remotes/origin/HEAD`를 `refs/remotes/origin/next`로 설정합니다. 이는 `refs/remotes/origin/next`가 이미 존재할 때에만 동작합니다. 존재하지 않으면 먼저 페치해야 합니다.

    `<branch>`를 사용하면 심볼릭 참조 `refs/remotes/<name>/HEAD`를 명시적으로 설정합니다. 예를 들어 `git remote set-head origin master`는 심볼릭 참조 `refs/remotes/origin/HEAD`를 `refs/remotes/origin/master`로 설정합니다. 이는 `refs/remotes/origin/master`가 이미 존재할 때에만 동작합니다. 존재하지 않으면 먼저 페치해야 합니다.

`set-branches`

:   지정한 원격 저장소가 추적하는 브랜치 목록을 변경합니다. 이를 사용하면 원격 저장소를 처음 설정한 뒤에 사용 가능한 원격 브랜치의 일부만 추적할 수 있습니다.

    지정한 브랜치는 `git remote add` 명령줄에서 `-t` 옵션으로 지정한 것처럼 해석됩니다.

    `--add`를 사용하면 현재 추적하는 브랜치 목록을 대체하지 않고 그 목록에 추가합니다.

`get-url`

:   원격 저장소의 URL을 가져옵니다. 여기서 `insteadOf`와 `pushInsteadOf` 구성이 확장됩니다. 기본적으로 첫 번째 URL만 나열합니다.

    `--push`를 사용하면 페치 URL이 아니라 푸시 URL을 조회합니다.

    `--all`을 사용하면 원격 저장소의 모든 URL을 나열합니다.

`set-url`

:   원격 저장소의 URL을 변경합니다. 원격 저장소 `<name>`에서 정규식 `<oldurl>`과 일치하는 첫 번째 URL(`<oldurl>`을 지정하지 않으면 첫 번째 URL)을 `<newurl>`로 설정합니다. `<oldurl>`이 어떤 URL과도 일치하지 않으면 오류가 발생하고 아무것도 변경되지 않습니다.

    `--push`를 사용하면 페치 URL 대신 푸시 URL을 조작합니다.

    `--add`를 사용하면 기존 URL을 변경하는 대신 새 URL을 추가합니다.

    `--delete`를 사용하면 기존 URL을 변경하는 대신, 원격 저장소 `<name>`에서 정규식 `<URL>`과 일치하는 모든 URL을 삭제합니다. 푸시 URL이 아닌 URL을 모두 삭제하려고 하면 오류입니다.

    푸시 URL과 페치 URL은 서로 다르게 설정할 수 있지만, 여전히 같은 곳을 가리켜야 한다는 점에 유의하세요. 푸시 URL로 푸시한 것은 그 직후 페치 URL에서 페치했을 때 보이는 것이어야 합니다. 한 곳(예: 업스트림)에서 페치하고 다른 곳(예: 공개용 저장소)으로 푸시하려고 한다면 원격 저장소 두 개를 따로 사용하세요.

`show`

:   원격 저장소 `<name>`에 대한 정보를 표시합니다.

    `-n` 옵션을 사용하면 먼저 `git ls-remote <name>`으로 원격 head를 조회하지 않고 캐시된 정보를 대신 사용합니다.

`prune`

:   `<name>`과 연결된 오래된 참조를 삭제합니다. 기본적으로 `<name>` 아래의 오래된 원격 추적 브랜치가 삭제되지만, 전역 구성과 원격 저장소의 구성에 따라 그곳으로 푸시되지 않은 로컬 태그까지 정리할 수도 있습니다. 새 참조를 페치하지 않는다는 점을 제외하면 `git fetch --prune <name>`과 동일합니다.

    다양한 구성에 따라 무엇을 정리하는지는 [git-fetch(1)](git-fetch.md)의 정리(PRUNING) 절을 참고하세요.

    `--dry-run` 옵션을 사용하면 어떤 브랜치가 정리될지 보고하지만 실제로 정리하지는 않습니다.

`update`

:   `remotes.<group>`으로 정의된 저장소의 원격 저장소 또는 원격 저장소 그룹의 업데이트를 페치합니다. 명령줄에 그룹도 원격 저장소도 지정하지 않으면 구성 매개변수 `remotes.default`를 사용합니다. `remotes.default`가 정의되어 있지 않으면, 구성 매개변수 `remote.<name>.skipDefaultUpdate`가 `true`로 설정되지 않은 모든 원격 저장소를 업데이트합니다. ([git-config(1)](git-config.md)를 참고하세요.)

    `--prune` 옵션을 사용하면 업데이트되는 모든 원격 저장소에 대해 정리를 실행합니다.

## 논의

원격 저장소 구성은 `remote.origin.url`과 `remote.origin.fetch` 구성 변수를 사용하여 이루어집니다. ([git-config(1)](git-config.md)를 참고하세요.)

## 종료 상태

성공하면 종료 상태는 `0`입니다.

`add`, `rename`, `remove` 같은 하위 명령이 해당 원격 저장소를 찾지 못하면 종료 상태는 `2`입니다. 원격 저장소가 이미 존재하면 종료 상태는 `3`입니다.

그 밖의 오류에서는 종료 상태가 0이 아닌 다른 어떤 값이든 될 수 있습니다.

## 예제

- 새 원격 저장소를 추가하고, 페치하고, 거기서 브랜치 체크아웃하기

    ```text
    $ git remote
    origin
    $ git branch -r
      origin/HEAD -> origin/master
      origin/master
    $ git remote add staging git://git.kernel.org/.../gregkh/staging.git
    $ git remote
    origin
    staging
    $ git fetch staging
    ...
    From git://git.kernel.org/pub/scm/linux/kernel/git/gregkh/staging
     * [new branch]      master     -> staging/master
     * [new branch]      staging-linus -> staging/staging-linus
     * [new branch]      staging-next -> staging/staging-next
    $ git branch -r
      origin/HEAD -> origin/master
      origin/master
      staging/master
      staging/staging-linus
      staging/staging-next
    $ git switch -c staging staging/master
    ...
    ```

- `git clone`을 흉내 내되 선택한 브랜치만 추적하기

    ```text
    $ mkdir project.git
    $ cd project.git
    $ git init
    $ git remote add -f -t master -m master origin git://example.com/git.git/
    $ git merge origin
    ```

## 함께 보기

[git-fetch(1)](git-fetch.md) [git-branch(1)](git-branch.md) [git-config(1)](git-config.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
