<!-- 원문: https://git-scm.com/docs/git-show-ref | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-show-ref(1)

## 이름

git-show-ref - 로컬 저장소의 참조 나열하기

## 개요

```text
git show-ref [--head] [-d | --dereference]
             [-s | --hash[=<n>]] [--abbrev[=<n>]] [--branches] [--tags]
             [--] [<pattern>…]
git show-ref --verify [-q | --quiet] [-d | --dereference]
             [-s | --hash[=<n>]] [--abbrev[=<n>]]
             [--] [<ref>…]
git show-ref --exclude-existing[=<pattern>]
git show-ref --exists <ref>
```

## 설명

로컬 저장소에서 사용할 수 있는 참조를 연결된 커밋 ID와 함께 표시합니다. 패턴을 사용하여 결과를 필터링할 수 있고, 태그를 객체 ID로 역참조할 수 있습니다. 또한 특정 참조가 존재하는지 테스트하는 데 사용할 수 있습니다.

기본적으로 태그, 헤드, 원격 참조를 표시합니다.

`--exclude-existing` 형식은 그 반대로 동작하는 필터입니다. 표준 입력에서 한 줄에 하나씩 참조를 읽어 로컬 저장소에 존재하지 않는 참조를 표시합니다.

`--exists` 형식은 단일 참조의 존재 여부를 확인하는 데 사용할 수 있습니다. 이 형식은 참조가 실제 객체로 해석되는지는 검증하지 않습니다.

`.git` 디렉터리 아래의 파일에 직접 접근하는 것보다 이 유틸리티를 사용하는 것을 권장합니다.

## 옵션

`--head`

:   보통이라면 필터링되어 제외될 경우에도 HEAD 참조를 표시합니다.

`--branches`
`--tags`

:   각각 로컬 브랜치와 로컬 태그로 제한합니다. 이 옵션들은 함께 사용할 수 있으며, 둘 다 지정하면 "refs/heads"와 "refs/tags"에 저장된 참조가 표시됩니다. `--heads`는 `--branches`의 사용 중단된 동의어이며 향후 제거될 수 있습니다.

`-d`
`--dereference`

:   태그를 객체 ID로도 역참조합니다. 이러한 항목은 `^{}`가 뒤에 붙어 표시됩니다.

`-s`
`--hash[=<n>]`

:   참조 이름 없이 OID만 표시합니다. `--dereference`와 함께 사용하면 역참조된 태그가 여전히 OID 뒤에 표시됩니다.

`--verify`

:   정확한 참조 경로를 요구하여 더 엄격한 참조 검사를 활성화합니다. 오류 코드 1을 반환하는 것 외에도, `--quiet`를 지정하지 않았다면 오류 메시지를 출력합니다.

`--exists`

:   주어진 참조가 존재하는지 확인합니다. 존재하면 종료 코드 0, 없으면 2를 반환하고, 참조가 없는 것 이외의 오류로 참조 조회에 실패한 경우 1을 반환합니다.

`--abbrev[=<n>]`

:   객체 이름을 축약합니다. `--hash`를 사용할 때는 `--hash --abbrev`라고 쓸 필요 없이 `--hash=n`으로 충분합니다.

`-q`
`--quiet`

:   결과를 표준 출력에 출력하지 않습니다. `--verify`와 함께 사용하여 참조가 존재하는지 조용히 확인할 수 있습니다.

`--exclude-existing[=<pattern>]`

:   `git show-ref`가 표준 입력에서 `^`(?:`<anything>\s`)?`<refname>`(?:\\^{})?$ 형식의 참조를 읽는 필터로 동작하게 하고, 각각에 대해 다음 작업을 수행합니다. (1) 줄 끝에 `^{}`가 있으면 제거합니다. (2) 패턴이 제공되었고 refname의 앞부분과 일치하지 않으면 무시합니다. (3) refname이 올바른 형식의 참조 이름이 아니면 경고하고 건너뜁니다. (4) refname이 로컬 저장소에 존재하는 참조이면 무시합니다. (5) 그 외에는 해당 줄을 출력합니다.

`<pattern>…`

:   하나 이상의 패턴과 일치하는 참조를 표시합니다. 패턴은 전체 이름의 끝에서부터 비교되며 완전한 부분만 일치합니다. 예를 들어 *master*는 *refs/heads/master*, *refs/remotes/origin/master*, *refs/tags/jedi/master*와 일치하지만 *refs/heads/mymaster*나 *refs/remotes/master/jedi*와는 일치하지 않습니다.

## 출력

출력의 형식은 다음과 같습니다.

```text
<oid> SP <ref> LF
```

예를 들어 다음은

```text
$ git show-ref --head --dereference
832e76a9899f560a90ffd62ae2ce83bbeff58f54 HEAD
832e76a9899f560a90ffd62ae2ce83bbeff58f54 refs/heads/master
832e76a9899f560a90ffd62ae2ce83bbeff58f54 refs/heads/origin
3521017556c5de4159da4615a39fa4d5d2c279b5 refs/tags/v0.99.9c
6ddc0964034342519a87fe013781abf31c6db6ad refs/tags/v0.99.9c^{}
055e4ae3ae6eb344cbabf2a5256a49ea66040131 refs/tags/v1.0rc4
423325a2d24638ddcc82ce47be5e40be550f4507 refs/tags/v1.0rc4^{}
...
```

`--hash`를 사용하고 `--dereference`를 사용하지 않을 때 출력 형식은 다음과 같습니다.

```text
<oid> LF
```

예를 들어 다음은

```text
$ git show-ref --branches --hash
2e3ba0114a1f52b47df29743d6915d056be13278
185008ae97960c8d551adcd9e23565194651b5d1
03adf42c988195b50e1a1935ba5fcbc39b2b029b
...
```

## 예제

태그든 헤드든 그 밖의 무엇이든, 그리고 참조 이름 계층에서 얼마나 깊이 있든 관계없이 "master"라는 이름의 모든 참조를 표시하려면 다음을 사용합니다.

```text
        git show-ref master
```

이 명령은 "refs/heads/master"를 표시하며, "refs/remote/other-repo/master"와 같은 참조가 존재하면 이것도 표시합니다.

`--verify` 플래그를 사용할 때는 명령에 정확한 경로가 필요합니다.

```text
        git show-ref --verify refs/heads/master
```

이 명령은 정확히 "master"라는 이름의 브랜치하고만 일치합니다.

일치하는 것이 없으면 `git show-ref`는 오류 코드 1을 반환하고, 검증의 경우에는 오류 메시지를 표시합니다.

스크립트에서는 `--quiet` 플래그로 출력을 하지 않도록 요청할 수 있으며, 이를 통해 다음과 같이

```text
        git show-ref --quiet --verify -- "refs/heads/$headname" ||
                echo "$headname is not a valid branch"
```

특정 브랜치가 존재하는지 여부를 확인할 수 있습니다(실제로는 결과를 표시하고 싶지 않으며, 모호한 부분 일치 문제를 일으키지 않기 위해 전체 참조 이름을 사용한다는 점에 주목하세요).

태그만 표시하거나 실제 브랜치 헤드만 표시하려면 각각 `--tags` 및/또는 `--branches`를 사용합니다(둘 다 사용하면 태그와 브랜치는 표시하지만 refs/ 하위 디렉터리 아래의 다른 임의의 참조는 표시하지 않습니다).

태그 객체를 자동으로 역참조하려면 `-d` 또는 `--dereference` 플래그를 사용합니다. 따라서 다음과 같이 하면

```text
        git show-ref --tags --dereference
```

모든 태그와 각 태그가 역참조하는 대상을 함께 나열할 수 있습니다.

## 파일

`.git/refs/*`, `.git/packed-refs`

## 함께 보기

[git-for-each-ref(1)](git-for-each-ref.md), [git-ls-remote(1)](git-ls-remote.md), [git-update-ref(1)](git-update-ref.md), [gitrepository-layout(5)](gitrepository-layout.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
